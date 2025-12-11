"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
const node_crypto_1 = require("node:crypto");
const Common_1 = require("../../../Common");
const Repositories_1 = require("../../../DB/Repositories");
const Models_1 = require("../../../DB/Models");
const Utils_1 = require("../../../Utils");
const Utils_2 = require("../../../Utils");
const Repositories_2 = require("../../../DB/Repositories");
const Utils_3 = require("../../../Utils");
const Utils_4 = require("../../../Utils");
class AuthService {
    constructor() {
        this.userRepo = new Repositories_1.UserRepository(Models_1.UserModel);
        this.blackListedTokenRepo = new Repositories_2.BlackListedTokenRepository(Models_1.BlackListedTokenModel);
        this.signUp = (req, res, next) => __awaiter(this, void 0, void 0, function* () {
            const { firstName, lastName, email, password, gender, DOB, phoneNumber } = req.body;
            const isEmailExists = yield this.userRepo.findOneDocument({ email }, "email");
            if (isEmailExists) {
                throw new Utils_3.ConflictException("email is already existes", { invalidEmail: email });
            }
            /****moved to user model pre save middleware****/
            /****Encrypt phone number****/
            // const encryptedNumber = encrypt(phoneNumber as string);
            /****Hash Password****/
            // const hashPassword = generateHash(password as string);
            //calc OTP
            const otp = Math.floor(1000 + Math.random() * 9000).toString();
            //Send OTP
            Utils_1.emailEmitter.emit("sendEmail", {
                to: email,
                subject: "OTP for SignUp",
                content: `Your OTP is ${otp}`,
            });
            //Hash OTP
            const confirmationOTP = {
                value: (0, Utils_1.generateHash)(otp),
                expiresAt: Date.now() + 10 * 60 * 1000,
                otpType: Common_1.OtpTypesEnum.CONFIRMATION,
            };
            //create new user
            const newUser = yield this.userRepo.createNewDocument({
                firstName,
                lastName,
                email,
                password,
                gender,
                DOB,
                phoneNumber,
                OTPS: [confirmationOTP],
            });
            return res.status(201).json((0, Utils_4.SuccessResponse)("user created successfully", 201, newUser));
        });
        this.signIn = (req, res, next) => __awaiter(this, void 0, void 0, function* () {
            const { email, password } = req.body;
            if (!email || !password) {
                throw new Utils_3.UnauthorizedException("Email and password are required");
            }
            //check user existence
            const user = yield this.userRepo.findOneDocument({ email });
            if (!user) {
                throw new Utils_3.UnauthorizedException("Invalid email or password");
            }
            //check password validation
            const isPasswordValid = (0, Utils_1.compareHash)(password.toString(), user.password);
            if (!isPasswordValid) {
                throw new Utils_3.UnauthorizedException("Invalid email or password");
            }
            //check user verification
            if (!user.isVerified) {
                throw new Utils_3.ForbiddenException("Please verify your email before signing in.");
            }
            // Generate JWT access token
            const accessToken = (0, Utils_2.generateToken)({
                _id: user.id,
                firstName: user.firstName,
                lastName: user.lastName,
                email: user.email,
                provider: user.provider,
                role: user.role,
            }, process.env.JWT_ACCESS_SECRET, {
                expiresIn: process.env.JWT_ACCESS_EXPIRES_IN,
                jwtid: (0, node_crypto_1.randomUUID)(),
            });
            // Generate JWT refresh token
            const refreshToken = (0, Utils_2.generateToken)({
                _id: user.id,
                firstName: user.firstName,
                lastName: user.lastName,
                email: user.email,
                provider: user.provider,
                role: user.role,
            }, process.env.JWT_REFRESH_SECRET, {
                expiresIn: process.env.JWT_REFRESH_EXPIRES_IN,
                jwtid: (0, node_crypto_1.randomUUID)(),
            });
            //return the response
            return res
                .status(200)
                .json({ message: "Sign in successful", data: { user, tokens: { accessToken, refreshToken } } });
        });
        this.confirmEmail = (req, res, next) => __awaiter(this, void 0, void 0, function* () {
            var _a, _b;
            const { email, otp } = req.body;
            if (!email || !otp) {
                throw new Utils_3.BadRequestException("Email and OTP are required");
            }
            //check user existence
            const user = yield this.userRepo.findOneDocument({ email });
            if (!user) {
                throw new Utils_3.NotFoundException("User not found");
            }
            // Find the latest confirmation OTP
            const confirmationOTP = (_a = user.OTPS) === null || _a === void 0 ? void 0 : _a.find((o) => o.otpType === Common_1.OtpTypesEnum.CONFIRMATION);
            if (!confirmationOTP) {
                throw new Utils_3.BadRequestException("No confirmation OTP found");
            }
            // Check if OTP is expired
            if (confirmationOTP.expiresAt < Date.now()) {
                throw new Utils_3.BadRequestException("OTP has expired");
            }
            // Check OTP validation
            const isOtpValid = (0, Utils_1.compareHash)(otp, confirmationOTP.value);
            if (!isOtpValid) {
                throw new Utils_3.BadRequestException("Invalid OTP");
            }
            // Update user as verified and remove confirmation OTP
            user.isVerified = true;
            user.OTPS = (_b = user.OTPS) === null || _b === void 0 ? void 0 : _b.filter((o) => o.otpType !== Common_1.OtpTypesEnum.CONFIRMATION);
            yield user.save();
            return res.status(200).json((0, Utils_4.SuccessResponse)("Email confirmed successfully", 200));
        });
        this.logout = (req, res, next) => __awaiter(this, void 0, void 0, function* () {
            const { loggedInUser } = req;
            const { token } = loggedInUser;
            const blackListedToken = yield this.blackListedTokenRepo.createNewDocument({
                tokenId: token.jti,
                expiresAt: new Date(token.exp * 1000),
            });
            return res.status(200).json((0, Utils_4.SuccessResponse)("Logged out successfully", 200, { blackListedToken }));
        });
        this.forgetPassword = (req, res, next) => __awaiter(this, void 0, void 0, function* () {
            const { email } = req.body;
            if (!email) {
                throw new Utils_3.BadRequestException("Email is required");
            }
            const user = yield this.userRepo.findOneDocument({ email });
            if (!user) {
                throw new Utils_3.NotFoundException("User not found");
            }
            //Calculate OTP
            const otp = Math.floor(1000 + Math.random() * 9000).toString();
            //Send OTP
            Utils_1.emailEmitter.emit("sendEmail", {
                to: email,
                subject: "OTP for RESET PASSWORD",
                content: `Your OTP is ${otp}`,
            });
            //Hash OTP
            const resetPasswordOTP = {
                value: (0, Utils_1.generateHash)(otp),
                expiresAt: Date.now() + 10 * 60 * 1000,
                otpType: Common_1.OtpTypesEnum.RESET_PASSWORD,
            };
            // Remove any previous RESET_PASSWORD OTPs and add the new one
            user.OTPS = (user.OTPS || []).filter((o) => o.otpType !== Common_1.OtpTypesEnum.RESET_PASSWORD);
            user.OTPS.push(resetPasswordOTP);
            yield user.save();
            return res.status(200).json((0, Utils_4.SuccessResponse)("Password reset OTP sent to email", 200));
        });
        this.resetPassword = (req, res, next) => __awaiter(this, void 0, void 0, function* () {
            var _a, _b;
            const { email, otp, newPassword } = req.body;
            if (!email || !otp || !newPassword) {
                throw new Utils_3.BadRequestException("Email, OTP, and new password are required");
            }
            // Find user by email
            const user = yield this.userRepo.findOneDocument({ email });
            if (!user) {
                throw new Utils_3.NotFoundException("User not found");
            }
            // Find the latest RESET_PASSWORD OTP
            const resetPasswordOTP = (_a = user.OTPS) === null || _a === void 0 ? void 0 : _a.find((otp) => otp.otpType === Common_1.OtpTypesEnum.RESET_PASSWORD);
            if (!resetPasswordOTP)
                throw new Utils_3.BadRequestException("No reset password OTP found, Please use forgetPassword to send otp to your email ");
            // Check expiry
            if (resetPasswordOTP.expiresAt < Date.now()) {
                throw new Utils_3.BadRequestException("OTP has expired");
            }
            // Check OTP validation
            const otpCompare = (0, Utils_1.compareHash)(otp, resetPasswordOTP.value);
            if (!otpCompare)
                throw new Utils_3.BadRequestException("OTP not valid");
            // Remove used OTP
            user.OTPS = (_b = user.OTPS) === null || _b === void 0 ? void 0 : _b.filter((o) => o.otpType !== Common_1.OtpTypesEnum.RESET_PASSWORD);
            /**** hashing password moved to user model pre save middleware****/
            // user.password = generateHash(newPassword);
            //update the user password
            user.password = newPassword;
            yield user.save();
            res.status(200).json((0, Utils_4.SuccessResponse)("Password updated successfully", 200));
        });
    }
}
exports.default = new AuthService();
