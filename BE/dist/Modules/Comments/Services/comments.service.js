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
const mongoose_1 = require("mongoose");
const Repositories_1 = require("../../../DB/Repositories");
const Utils_1 = require("../../../Utils");
class CommentService {
    constructor() {
        this.commentRepository = new Repositories_1.CommentRepository();
        this.postRepository = new Repositories_1.PostRepository();
        this.addComment = (req, res, next) => __awaiter(this, void 0, void 0, function* () {
            const { user: { _id: ownerId }, } = req.loggedInUser;
            const { content, PostOrCommentId, onModel } = req.body;
            const parentId = new mongoose_1.Types.ObjectId(PostOrCommentId);
            // 1. Check if the parent exists and allows commenting
            yield this.checkParentEligibility(parentId, onModel);
            // 2. Create the comment document
            const newComment = yield this.commentRepository.createNewDocument({
                content,
                ownerId,
                PostOrCommentId: parentId,
                onModel,
            });
            // 3. Populate the owner details for the immediate response
            const populatedComment = yield this.commentRepository.findDocumentById(newComment._id, {}, {
                populate: {
                    path: "ownerId",
                    select: "firstName lastName profilePicture",
                },
            });
            return res.status(201).json((0, Utils_1.SuccessResponse)("Comment added successfully", 201, populatedComment));
        });
        this.getComments = (req, res, next) => __awaiter(this, void 0, void 0, function* () {
            const { PostOrCommentId } = req.params;
            const { page, limit } = req.query;
            const parentId = new mongoose_1.Types.ObjectId(PostOrCommentId);
            const { limit: currentLimit, skip } = (0, Utils_1.pagination)({
                page: Number(page),
                limit: Number(limit),
            });
            // Find comments associated with the parent ID
            const comments = yield this.commentRepository.findDocuments({ PostOrCommentId: parentId }, {}, {
                limit: currentLimit,
                skip,
                populate: {
                    path: "ownerId",
                    select: "firstName lastName profilePicture",
                },
            });
            if (!comments.length)
                throw new Utils_1.NotFoundException("No comments found");
            return res.status(200).json((0, Utils_1.SuccessResponse)("Comments retrieved successfully", 200, comments));
        });
        this.updateComment = (req, res, next) => __awaiter(this, void 0, void 0, function* () {
            const { user: { _id: currentUserId }, } = req.loggedInUser;
            const { commentId } = req.params;
            const { content } = req.body;
            if (!content)
                throw new Utils_1.BadRequestException("Content is required for comment update.");
            const commentObjectId = new mongoose_1.Types.ObjectId(commentId);
            // 1. Find the comment and check ownership
            const comment = yield this.commentRepository.findDocumentById(commentObjectId, { ownerId: 1 });
            if (!comment)
                throw new Utils_1.NotFoundException("Comment not found.");
            if (comment.ownerId.toString() !== currentUserId.toString()) {
                throw new Utils_1.ForbiddenException("You are not authorized to update this comment.");
            }
            // 2. Update the comment content
            const updatedComment = yield this.commentRepository.findDocumentByIdAndUpdate(commentObjectId, { content }, { new: true, populate: [{ path: "ownerId", select: "firstName lastName" }] });
            return res.status(200).json((0, Utils_1.SuccessResponse)("Comment updated successfully", 200, updatedComment));
        });
        this.deleteComment = (req, res, next) => __awaiter(this, void 0, void 0, function* () {
            const { user: { _id: currentUserId }, } = req.loggedInUser;
            const { commentId } = req.params;
            const commentObjectId = new mongoose_1.Types.ObjectId(commentId);
            // 1. Find the comment and check ownership
            const comment = yield this.commentRepository.findDocumentById(commentObjectId, { ownerId: 1 });
            if (!comment)
                throw new Utils_1.NotFoundException("Comment not found.");
            if (comment.ownerId.toString() !== currentUserId.toString()) {
                throw new Utils_1.ForbiddenException("You are not authorized to delete this comment.");
            }
            // 2. Delete the comment
            const deletedComment = yield this.commentRepository.deleteDocumentById(comment._id);
            return res.status(200).json((0, Utils_1.SuccessResponse)("Comment deleted successfully", 200, deletedComment));
        });
    }
    checkParentEligibility(id, onModel) {
        return __awaiter(this, void 0, void 0, function* () {
            if (onModel === "Post") {
                const post = yield this.postRepository.findDocumentById(id, {
                    allowComments: 1,
                });
                if (!post)
                    throw new Utils_1.NotFoundException("Post not found or Comments are disabled for this post.");
            }
            else if (onModel === "Comment") {
                const parentComment = yield this.commentRepository.findDocumentById(id);
                if (!parentComment)
                    throw new Utils_1.NotFoundException("Parent comment not found.");
            }
        });
    }
}
exports.default = new CommentService();
