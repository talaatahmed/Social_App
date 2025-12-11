"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FriendshipModel = void 0;
const mongoose_1 = require("mongoose");
const Common_1 = require("../../Common");
const FriendshipSchema = new mongoose_1.Schema({
    requestFromId: { type: mongoose_1.Schema.Types.ObjectId, ref: "User", required: true },
    requestToId: { type: mongoose_1.Schema.Types.ObjectId, ref: "User", required: true },
    status: { type: String, enum: Object.values(Common_1.FriendShipStatusEnum), default: Common_1.FriendShipStatusEnum.PENDING },
}, { timestamps: true });
exports.FriendshipModel = (0, mongoose_1.model)("Friendship", FriendshipSchema);
