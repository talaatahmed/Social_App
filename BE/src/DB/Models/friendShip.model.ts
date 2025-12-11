import mongoose, { model, Schema } from "mongoose";
import { FriendShipStatusEnum, IFriendship } from "../../Common";

const FriendshipSchema = new Schema<IFriendship>(
  {
    requestFromId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    requestToId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    status: { type: String, enum: Object.values(FriendShipStatusEnum), default: FriendShipStatusEnum.PENDING },
  },
  { timestamps: true }
);
export const FriendshipModel = model<IFriendship>("Friendship", FriendshipSchema);
