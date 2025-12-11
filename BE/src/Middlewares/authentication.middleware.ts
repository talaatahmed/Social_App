import { NextFunction, Request, Response } from "express";
import { JwtPayload } from "jsonwebtoken";

import { verifyToken } from "../Utils/Encryption";
import { IRequest, IUser } from "../Common";
import { BlackListedTokenRepository, UserRepository } from "../DB/Repositories";
import { BlackListedTokenModel, UserModel } from "../DB/Models";
import { BadRequestException } from "../Utils/Errors/exceptions.utils";

const userRepo = new UserRepository(UserModel);
const blackListedRepo = new BlackListedTokenRepository(BlackListedTokenModel);

export const authentication = async (req: Request, res: Response, next: NextFunction) => {
  const { authorization: accessToken } = req.headers;

  if (!accessToken) throw new BadRequestException("Please login first...");

  const [prefix, token] = accessToken.split(" ");
  if (prefix !== process.env.JWT_PREFIX) return res.status(401).json({ message: "invalid token" });
  const decodedData = verifyToken(token, process.env.JWT_ACCESS_SECRET as string);

  if (!decodedData._id) {
    return res.status(401).json({ message: "invalid payload" });
  }

  const blackListedToken = await blackListedRepo.findOneDocument({ tokenId: decodedData.jti });
  if (blackListedToken) return res.status(401).json({ message: "your session is expired please login again" });

  const user: IUser | null = await userRepo.findDocumentById(decodedData._id, "-password");
  if (!user) return res.status(404).json({ message: "Please register first" });

  (req as unknown as IRequest).loggedInUser = { user, token: decodedData as JwtPayload };
  return next();
};
