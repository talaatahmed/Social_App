import { Types } from "mongoose";

export type signleMessageMetaDataType = {
  text: string;
  targetUserId: Types.ObjectId;
};

export type groupMessageMetaDataType = {
  text: string;
  targetGroupId: Types.ObjectId;
};
