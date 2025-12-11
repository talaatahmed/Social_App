import { model, PaginateModel, Schema } from "mongoose";
import { IPost } from "../../Common";
import mongoosePaginate from "mongoose-paginate-v2";

const attachmentSchema = new Schema(
  {
    secureUrl: { type: String, required: true },
    publicId: { type: String, required: true },
  },
  { _id: false }
);

const postSchema = new Schema(
  {
    description: String,
    attachments: [attachmentSchema],
    ownerId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    tags: [{ type: Schema.Types.ObjectId, ref: "User" }],
    allowComments: Boolean,
  },
  { timestamps: true }
);
postSchema.plugin(mongoosePaginate);
export const PostModel = model<IPost, PaginateModel<IPost>>("Post", postSchema);
