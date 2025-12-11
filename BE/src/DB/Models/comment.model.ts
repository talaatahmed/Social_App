import { model, Schema } from "mongoose";
import { IComment } from "../../Common";

const commentSchema = new Schema<IComment>({
  content: String,
  attchments: String,
  ownerId: {
    type: Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  PostOrCommentId: {
    type: Schema.Types.ObjectId,
    ref: "onModel",
    required: true,
  },
  onModel: {
    type: String,
    enum: ["Post", "Comment"],
    required: true,
  },
});

// Mongoose Post Hook for findOneAndDelete
commentSchema.post("findOneAndDelete", async function (doc, next) {
  if (doc) {
    try {
      console.log(`[HOOK] Comment ${doc._id} deleted. Checking for replies...`);

      // Recursively delete all replies (where PostOrCommentId is the deleted comment's ID
      // and onModel is 'Comment').
      // We must use the model directly to perform the recursive deletion.
      const CommentModelRef = this.model;
      const deleteResult = await CommentModelRef.deleteMany({
        PostOrCommentId: doc._id,
        onModel: "Comment",
      });

      console.log(`[HOOK] Successfully deleted ${deleteResult.deletedCount} nested replies for comment ${doc._id}`);
    } catch (error) {
      console.error("[HOOK ERROR] Error deleting nested replies:", error);
    }
  }
  next();
});

export const CommentModel = model<IComment>("Comment", commentSchema);
