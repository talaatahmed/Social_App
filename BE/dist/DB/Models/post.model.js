"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PostModel = void 0;
const mongoose_1 = require("mongoose");
const mongoose_paginate_v2_1 = __importDefault(require("mongoose-paginate-v2"));
const attachmentSchema = new mongoose_1.Schema({
    secureUrl: { type: String, required: true },
    publicId: { type: String, required: true },
}, { _id: false });
const postSchema = new mongoose_1.Schema({
    description: String,
    attachments: [attachmentSchema],
    ownerId: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },
    tags: [{ type: mongoose_1.Schema.Types.ObjectId, ref: "User" }],
    allowComments: Boolean,
}, { timestamps: true });
postSchema.plugin(mongoose_paginate_v2_1.default);
exports.PostModel = (0, mongoose_1.model)("Post", postSchema);
