import { Router } from "express";
import commentService from "./Services/comments.service";
import { authentication, validationMiddleware } from "../../Middlewares";

const commentController = Router();

// Add a new comment (either on a Post or another Comment)
commentController.post("/", authentication, commentService.addComment);

// Get all comments for a specific Post or Comment ID
commentController.get("/:PostOrCommentId", commentService.getComments);

// Update a specific comment (by the owner)
commentController.put("/:commentId", authentication, commentService.updateComment);

// Delete a specific comment (by the owner)
commentController.delete("/:commentId", authentication, commentService.deleteComment);

export { commentController };
