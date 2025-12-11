import { Document, Types } from "mongoose";
import { FriendShipStatusEnum, GenderEnum, OtpTypesEnum, ProviderEnum, RoleEnum } from "..";
import { Request } from "express";
import { JwtPayload } from "jsonwebtoken";

interface IOTP {
  value: string;
  expiresAt: number;
  otpType: OtpTypesEnum;
}

interface IUser extends Document {
  // readonly _id: string;
  readonly _id: Types.ObjectId;
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  role?: RoleEnum; // default: "admin"
  DOB?: Date;
  coverPicture?: string;
  gender?: GenderEnum; // default: "other"
  provider?: ProviderEnum; // default: "local"
  googleId?: string;
  phoneNumber?: string;
  isVerified?: boolean; // default: false
  OTPS?: IOTP[];
  profilePicture: {
    secure_url: string;
    public_id: string;
  };
}

interface IEmailArgument {
  to: string;
  cc?: string;
  subject: string;
  content: string;
  attachments?: [];
}

interface IRequest extends Request {
  loggedInUser: { user: IUser; token: JwtPayload };
}

interface IBlackListedToken extends Document {
  tokenId: string;
  expiresAt: Date;
}

interface IFriendship extends Document {
  requestFromId: Types.ObjectId;
  requestToId: Types.ObjectId;
  status: FriendShipStatusEnum;
}

export { IUser, IEmailArgument, IRequest, IBlackListedToken, IFriendship };
