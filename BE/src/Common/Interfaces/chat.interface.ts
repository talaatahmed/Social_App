import { Types } from "mongoose";
import { IUser } from "./user.interface";

interface IConversation extends Document {
  readonly _id: Types.ObjectId;
  type: string;
  name?: string;
  members: (Types.ObjectId | IUser)[];
}

interface IMessage extends Document {
  readonly _id: Types.ObjectId;
  text: string;
  conversationId: Types.ObjectId; // or IConversation if populated
  senderId: Types.ObjectId; // or IUser if populated
  attachments?: string[];
  createdAt?: Date;
  updatedAt?: Date;
}

export { IConversation, IMessage };
