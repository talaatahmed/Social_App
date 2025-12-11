"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.commentController = void 0;
const express_1 = require("express");
const comments_service_1 = __importDefault(require("./Services/comments.service"));
const Middlewares_1 = require("../../Middlewares");
const commentController = (0, express_1.Router)();
exports.commentController = commentController;
// Add a new comment (either on a Post or another Comment)
commentController.post("/", Middlewares_1.authentication, comments_service_1.default.addComment);
// Get all comments for a specific Post or Comment ID
commentController.get("/:PostOrCommentId", comments_service_1.default.getComments);
// Update a specific comment (by the owner)
commentController.put("/:commentId", Middlewares_1.authentication, comments_service_1.default.updateComment);
// Delete a specific comment (by the owner)
commentController.delete("/:commentId", Middlewares_1.authentication, comments_service_1.default.deleteComment);
