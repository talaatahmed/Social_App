import { Types } from "mongoose";

export interface IComment {
  readonly _id: Types.ObjectId;
  content: string;
  attchments: string;
  ownerId: Types.ObjectId;
  PostOrCommentId: Types.ObjectId;
  onModel: string;
}
