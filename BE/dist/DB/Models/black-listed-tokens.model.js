"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BlackListedTokenModel = void 0;
const mongoose_1 = require("mongoose");
const blackListedTokensSchema = new mongoose_1.Schema({
    tokenId: {
        type: String,
        required: true,
    },
    expiresAt: {
        type: Date,
        required: true,
    },
});
exports.BlackListedTokenModel = (0, mongoose_1.model)("BlackListedTokens", blackListedTokensSchema);
