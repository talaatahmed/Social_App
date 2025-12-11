"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ConversationModel = void 0;
const mongoose_1 = require("mongoose");
const conversationSchema = new mongoose_1.Schema({
    type: {
        type: String,
        default: "direct",
        enum: ["direct", "group"],
    },
    name: { type: String },
    members: [{ type: mongoose_1.Schema.Types.ObjectId, ref: "User" }],
});
exports.ConversationModel = (0, mongoose_1.model)("Conversation", conversationSchema);
