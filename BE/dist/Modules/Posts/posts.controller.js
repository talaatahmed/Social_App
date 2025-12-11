"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.postController = void 0;
const express_1 = require("express");
const Middlewares_1 = require("../../Middlewares");
const posts_service_1 = __importDefault(require("./Services/posts.service"));
const postController = (0, express_1.Router)();
exports.postController = postController;
const postsService = new posts_service_1.default();
//Get All Posts
// postController.get("/home", postsService.listHomePosts);
postController.get("/home", Middlewares_1.authentication, postsService.listHomePosts);
//Add Post
postController.post("/add", Middlewares_1.authentication, (0, Middlewares_1.hostUpload)({ folderPath: "Posts" }).array("postFiles", 5), postsService.addPost);
//Update Post
postController.put("/update-post/:postId", Middlewares_1.authentication, (0, Middlewares_1.hostUpload)({ folderPath: "Posts" }).array("postFiles", 5), postsService.updatePost);
//Delete Post
postController.delete("/delete-post/:postId", Middlewares_1.authentication, postsService.deletePost);
//Get Post by Id
postController.get("/get-post/:postId", postsService.getPostById);
//Get All Posts For Specific User
postController.get("/user-posts", Middlewares_1.authentication, postsService.getUserPosts);
