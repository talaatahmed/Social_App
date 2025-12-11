import { Types, Document } from "mongoose";

export interface IAttachment {
  secureUrl: string;
  publicId: string;
}
export interface IPost extends Document {
  readonly _id: Types.ObjectId;
  description: string;
  attachments: IAttachment[];
  ownerId: Types.ObjectId;
  tags: Types.ObjectId[];
  allowComments: boolean;
}
