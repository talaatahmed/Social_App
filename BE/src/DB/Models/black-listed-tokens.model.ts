import { model, Schema } from "mongoose";
import { IBlackListedToken } from "../../Common";

const blackListedTokensSchema = new Schema<IBlackListedToken>({
  tokenId: {
    type: String,
    required: true,
  },
  expiresAt: {
    type: Date,
    required: true,
  },
});

export const BlackListedTokenModel = model<IBlackListedToken>("BlackListedTokens", blackListedTokensSchema);
