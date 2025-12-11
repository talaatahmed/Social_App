"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CommentModel = void 0;
const mongoose_1 = require("mongoose");
const commentSchema = new mongoose_1.Schema({
    content: String,
    attchments: String,
    ownerId: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },
    PostOrCommentId: {
        type: mongoose_1.Schema.Types.ObjectId,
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
commentSchema.post("findOneAndDelete", function (doc, next) {
    return __awaiter(this, void 0, void 0, function* () {
        if (doc) {
            try {
                console.log(`[HOOK] Comment ${doc._id} deleted. Checking for replies...`);
                // Recursively delete all replies (where PostOrCommentId is the deleted comment's ID
                // and onModel is 'Comment').
                // We must use the model directly to perform the recursive deletion.
                const CommentModelRef = this.model;
                const deleteResult = yield CommentModelRef.deleteMany({
                    PostOrCommentId: doc._id,
                    onModel: "Comment",
                });
                console.log(`[HOOK] Successfully deleted ${deleteResult.deletedCount} nested replies for comment ${doc._id}`);
            }
            catch (error) {
                console.error("[HOOK ERROR] Error deleting nested replies:", error);
            }
        }
        next();
    });
});
exports.CommentModel = (0, mongoose_1.model)("Comment", commentSchema);
