import { NextFunction, Request, Response } from "express";
import { SignOptions } from "jsonwebtoken";
import { randomUUID } from "node:crypto";
import { IRequest, IUser, OtpTypesEnum, SignUpBodyType } from "../../../Common";
import { UserRepository } from "../../../DB/Repositories";
import { BlackListedTokenModel, UserModel } from "../../../DB/Models";
import { generateHash, compareHash, emailEmitter } from "../../../Utils";
import { generateToken } from "../../../Utils";
import { BlackListedTokenRepository } from "../../../DB/Repositories";
import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  NotFoundException,
  UnauthorizedException,
} from "../../../Utils";
import { SuccessResponse } from "../../../Utils";

class AuthService {
  private userRepo: UserRepository = new UserRepository(UserModel);
  private blackListedTokenRepo: BlackListedTokenRepository = new BlackListedTokenRepository(BlackListedTokenModel);

  signUp = async (req: Request, res: Response, next: NextFunction) => {
    const { firstName, lastName, email, password, gender, DOB, phoneNumber }: SignUpBodyType = req.body;

    const isEmailExists = await this.userRepo.findOneDocument({ email }, "email");

    if (isEmailExists) {
      throw new ConflictException("email is already existes", { invalidEmail: email });
    }

    /****moved to user model pre save middleware****/
    /****Encrypt phone number****/
    // const encryptedNumber = encrypt(phoneNumber as string);
    /****Hash Password****/
    // const hashPassword = generateHash(password as string);

    //calc OTP
    const otp = Math.floor(1000 + Math.random() * 9000).toString();
    //Send OTP
    emailEmitter.emit("sendEmail", {
      to: email,
      subject: "OTP for SignUp",
      content: `Your OTP is ${otp}`,
    });
    //Hash OTP
    const confirmationOTP = {
      value: generateHash(otp),
      expiresAt: Date.now() + 10 * 60 * 1000,
      otpType: OtpTypesEnum.CONFIRMATION,
    };

    //create new user
    const newUser = await this.userRepo.createNewDocument({
      firstName,
      lastName,
      email,
      password,
      gender,
      DOB,
      phoneNumber,
      OTPS: [confirmationOTP],
    });

    return res.status(201).json(SuccessResponse<IUser>("user created successfully", 201, newUser));
  };

  signIn = async (req: Request, res: Response, next: NextFunction) => {
    const { email, password } = req.body;

    if (!email || !password) {
      throw new UnauthorizedException("Email and password are required");
    }

    //check user existence
    const user: IUser | null = await this.userRepo.findOneDocument({ email });
    if (!user) {
      throw new UnauthorizedException("Invalid email or password");
    }

    //check password validation
    const isPasswordValid = compareHash(password.toString(), user.password);
    if (!isPasswordValid) {
      throw new UnauthorizedException("Invalid email or password");
    }

    //check user verification
    if (!user.isVerified) {
      throw new ForbiddenException("Please verify your email before signing in.");
    }

    // Generate JWT access token
    const accessToken = generateToken(
      {
        _id: user.id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        provider: user.provider,
        role: user.role,
      },
      process.env.JWT_ACCESS_SECRET,
      {
        expiresIn: process.env.JWT_ACCESS_EXPIRES_IN as SignOptions["expiresIn"],
        jwtid: randomUUID(),
      }
    );

    // Generate JWT refresh token
    const refreshToken = generateToken(
      {
        _id: user.id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        provider: user.provider,
        role: user.role,
      },
      process.env.JWT_REFRESH_SECRET,
      {
        expiresIn: process.env.JWT_REFRESH_EXPIRES_IN as SignOptions["expiresIn"],
        jwtid: randomUUID(),
      }
    );

    //return the response
    return res
      .status(200)
      .json({ message: "Sign in successful", data: { user, tokens: { accessToken, refreshToken } } });
  };

  confirmEmail = async (req: Request, res: Response, next: NextFunction) => {
    const { email, otp } = req.body;

    if (!email || !otp) {
      throw new BadRequestException("Email and OTP are required");
    }

    //check user existence
    const user = await this.userRepo.findOneDocument({ email });
    if (!user) {
      throw new NotFoundException("User not found");
    }

    // Find the latest confirmation OTP
    const confirmationOTP = user.OTPS?.find((o) => o.otpType === OtpTypesEnum.CONFIRMATION);
    if (!confirmationOTP) {
      throw new BadRequestException("No confirmation OTP found");
    }

    // Check if OTP is expired
    if (confirmationOTP.expiresAt < Date.now()) {
      throw new BadRequestException("OTP has expired");
    }

    // Check OTP validation
    const isOtpValid = compareHash(otp, confirmationOTP.value);
    if (!isOtpValid) {
      throw new BadRequestException("Invalid OTP");
    }

    // Update user as verified and remove confirmation OTP
    user.isVerified = true;
    user.OTPS = user.OTPS?.filter((o) => o.otpType !== OtpTypesEnum.CONFIRMATION);
    await user.save();

    return res.status(200).json(SuccessResponse("Email confirmed successfully", 200));
  };

  logout = async (req: Request, res: Response, next: NextFunction) => {
    const { loggedInUser } = req as unknown as IRequest;
    const { token } = loggedInUser;
    const blackListedToken = await this.blackListedTokenRepo.createNewDocument({
      tokenId: token.jti,
      expiresAt: new Date((token.exp as number) * 1000),
    });
    return res.status(200).json(SuccessResponse("Logged out successfully", 200, { blackListedToken }));
  };

  forgetPassword = async (req: Request, res: Response, next: NextFunction) => {
    const { email } = req.body;
    if (!email) {
      throw new BadRequestException("Email is required");
    }
    const user: IUser | null = await this.userRepo.findOneDocument({ email });
    if (!user) {
      throw new NotFoundException("User not found");
    }

    //Calculate OTP
    const otp = Math.floor(1000 + Math.random() * 9000).toString();
    //Send OTP
    emailEmitter.emit("sendEmail", {
      to: email,
      subject: "OTP for RESET PASSWORD",
      content: `Your OTP is ${otp}`,
    });
    //Hash OTP
    const resetPasswordOTP = {
      value: generateHash(otp),
      expiresAt: Date.now() + 10 * 60 * 1000,
      otpType: OtpTypesEnum.RESET_PASSWORD,
    };

    // Remove any previous RESET_PASSWORD OTPs and add the new one
    user.OTPS = (user.OTPS || []).filter((o) => o.otpType !== OtpTypesEnum.RESET_PASSWORD);
    user.OTPS.push(resetPasswordOTP);
    await user.save();

    return res.status(200).json(SuccessResponse("Password reset OTP sent to email", 200));
  };

  resetPassword = async (req: Request, res: Response, next: NextFunction) => {
    const { email, otp, newPassword } = req.body;
    if (!email || !otp || !newPassword) {
      throw new BadRequestException("Email, OTP, and new password are required");
    }

    // Find user by email
    const user: IUser | null = await this.userRepo.findOneDocument({ email });
    if (!user) {
      throw new NotFoundException("User not found");
    }

    // Find the latest RESET_PASSWORD OTP
    const resetPasswordOTP = user.OTPS?.find((otp) => otp.otpType === OtpTypesEnum.RESET_PASSWORD);
    if (!resetPasswordOTP)
      throw new BadRequestException(
        "No reset password OTP found, Please use forgetPassword to send otp to your email "
      );

    // Check expiry
    if (resetPasswordOTP.expiresAt < Date.now()) {
      throw new BadRequestException("OTP has expired");
    }

    // Check OTP validation
    const otpCompare: boolean = compareHash(otp, resetPasswordOTP.value);
    if (!otpCompare) throw new BadRequestException("OTP not valid");

    // Remove used OTP
    user.OTPS = user.OTPS?.filter((o) => o.otpType !== OtpTypesEnum.RESET_PASSWORD);

    /**** hashing password moved to user model pre save middleware****/
    // user.password = generateHash(newPassword);

    //update the user password
    user.password = newPassword;
    await user.save();

    res.status(200).json(SuccessResponse("Password updated successfully", 200));
  };
}

export default new AuthService();
