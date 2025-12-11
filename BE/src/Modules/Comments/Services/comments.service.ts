import { Types } from "mongoose";
import { CommentRepository, PostRepository } from "../../../DB/Repositories";
import {
  BadRequestException,
  ForbiddenException,
  NotFoundException,
  pagination,
  SuccessResponse,
} from "../../../Utils";
import { NextFunction, Request, Response } from "express";
import { IRequest } from "../../../Common";
import path from "path";

class CommentService {
  private commentRepository: CommentRepository = new CommentRepository();
  private postRepository: PostRepository = new PostRepository();

  private async checkParentEligibility(id: Types.ObjectId, onModel: string) {
    if (onModel === "Post") {
      const post = await this.postRepository.findDocumentById(id, {
        allowComments: 1,
      });
      if (!post) throw new NotFoundException("Post not found or Comments are disabled for this post.");
    } else if (onModel === "Comment") {
      const parentComment = await this.commentRepository.findDocumentById(id);
      if (!parentComment) throw new NotFoundException("Parent comment not found.");
    }
  }

  addComment = async (req: Request, res: Response, next: NextFunction) => {
    const {
      user: { _id: ownerId },
    } = (req as IRequest).loggedInUser;

    const { content, PostOrCommentId, onModel } = req.body;
    const parentId = new Types.ObjectId(PostOrCommentId);

    // 1. Check if the parent exists and allows commenting
    await this.checkParentEligibility(parentId, onModel);

    // 2. Create the comment document
    const newComment = await this.commentRepository.createNewDocument({
      content,
      ownerId,
      PostOrCommentId: parentId,
      onModel,
    });

    // 3. Populate the owner details for the immediate response
    const populatedComment = await this.commentRepository.findDocumentById(
      newComment._id,
      {},
      {
        populate: {
          path: "ownerId",
          select: "firstName lastName profilePicture",
        },
      }
    );

    return res.status(201).json(SuccessResponse("Comment added successfully", 201, populatedComment));
  };

  getComments = async (req: Request, res: Response, next: NextFunction) => {
    const { PostOrCommentId } = req.params;
    const { page, limit } = req.query;

    const parentId = new Types.ObjectId(PostOrCommentId);
    const { limit: currentLimit, skip } = pagination({
      page: Number(page),
      limit: Number(limit),
    });

    // Find comments associated with the parent ID
    const comments = await this.commentRepository.findDocuments(
      { PostOrCommentId: parentId },
      {},
      {
        limit: currentLimit,
        skip,
        populate: {
          path: "ownerId",
          select: "firstName lastName profilePicture",
        },
      }
    );

    if (!comments.length) throw new NotFoundException("No comments found");

    return res.status(200).json(SuccessResponse("Comments retrieved successfully", 200, comments));
  };

  updateComment = async (req: Request, res: Response, next: NextFunction) => {
    const {
      user: { _id: currentUserId },
    } = (req as IRequest).loggedInUser;
    const { commentId } = req.params;
    const { content } = req.body;

    if (!content) throw new BadRequestException("Content is required for comment update.");

    const commentObjectId = new Types.ObjectId(commentId);

    // 1. Find the comment and check ownership
    const comment = await this.commentRepository.findDocumentById(commentObjectId, { ownerId: 1 });
    if (!comment) throw new NotFoundException("Comment not found.");

    if (comment.ownerId.toString() !== currentUserId.toString()) {
      throw new ForbiddenException("You are not authorized to update this comment.");
    }

    // 2. Update the comment content
    const updatedComment = await this.commentRepository.findDocumentByIdAndUpdate(
      commentObjectId,
      { content },
      { new: true, populate: [{ path: "ownerId", select: "firstName lastName" }] }
    );

    return res.status(200).json(SuccessResponse("Comment updated successfully", 200, updatedComment));
  };

  deleteComment = async (req: Request, res: Response, next: NextFunction) => {
    const {
      user: { _id: currentUserId },
    } = (req as IRequest).loggedInUser;
    const { commentId } = req.params;
    const commentObjectId = new Types.ObjectId(commentId);

    // 1. Find the comment and check ownership
    const comment = await this.commentRepository.findDocumentById(commentObjectId, { ownerId: 1 });
    if (!comment) throw new NotFoundException("Comment not found.");

    if (comment.ownerId.toString() !== currentUserId.toString()) {
      throw new ForbiddenException("You are not authorized to delete this comment.");
    }

    // 2. Delete the comment
    const deletedComment = await this.commentRepository.deleteDocumentById(comment._id);

    return res.status(200).json(SuccessResponse("Comment deleted successfully", 200, deletedComment));
  };
}

export default new CommentService();
