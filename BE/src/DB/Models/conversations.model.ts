import { model, Schema } from "mongoose";
import { IConversation } from "../../Common";

const conversationSchema = new Schema({
  type: {
    type: String,
    default: "direct",
    enum: ["direct", "group"],
  },
  name: { type: String },
  members: [{ type: Schema.Types.ObjectId, ref: "User" }],
});

export const ConversationModel = model<IConversation>("Conversation", conversationSchema);
