import { Router } from "express";
import { authentication, hostUpload } from "../../Middlewares";
import PostService from "./Services/posts.service";
const postController = Router();
const postsService = new PostService();

//Get All Posts
// postController.get("/home", postsService.listHomePosts);
postController.get("/home", authentication, postsService.listHomePosts);

//Add Post
postController.post(
  "/add",
  authentication,
  hostUpload({ folderPath: "Posts" }).array("postFiles", 5),
  postsService.addPost
);

//Update Post
postController.put(
  "/update-post/:postId",
  authentication,
  hostUpload({ folderPath: "Posts" }).array("postFiles", 5),
  postsService.updatePost
);

//Delete Post
postController.delete("/delete-post/:postId", authentication, postsService.deletePost);

//Get Post by Id
postController.get("/get-post/:postId", postsService.getPostById);

//Get All Posts For Specific User
postController.get("/user-posts", authentication, postsService.getUserPosts);

export { postController };
