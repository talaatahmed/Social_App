import { model, Schema } from "mongoose";
import { IMessage } from "../../Common";

const messageSchema = new Schema({
  text: String,
  conversationId: {
    type: Schema.Types.ObjectId,
    ref: "Conversation",
    required: true,
  },
  senderId: {
    type: Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  attachments: [String],
});

export const MessageModel = model<IMessage>("Message", messageSchema);
