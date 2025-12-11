import jwt, { JsonWebTokenError, JwtPayload, Secret, SignOptions, VerifyOptions } from "jsonwebtoken";

export const generateToken = (
  payload: string | Buffer | object,
  secretOrPrivateKey: Secret = process.env.JWT_SECRET as string,
  options?: SignOptions
): string => {
  return jwt.sign(payload, secretOrPrivateKey, options);
};

export const verifyToken = (
  token: string,
  secretOrPublicKey: Secret = process.env.JWT_SECRET as string,
  options?: VerifyOptions
): JwtPayload => {
  try {
    return jwt.verify(token, secretOrPublicKey, options) as JwtPayload;
  } catch (error) {
    console.warn("token ===>", token);
    console.warn("can not verify token ===> ", error);
    return new JsonWebTokenError("can not verify token");
  }
};
