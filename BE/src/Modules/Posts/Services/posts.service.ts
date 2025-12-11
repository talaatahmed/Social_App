import { NextFunction, Request, Response } from "express";
import { PostRepository } from "../../../DB/Repositories/post.repository";
import {
  DeleteFileFromCloudinary,
  FriendShipStatusEnum,
  IPost,
  IRequest,
  uploadManyFilesOnCloudinary,
} from "../../../Common";
import {
  BadRequestException,
  ForbiddenException,
  NotFoundException,
  pagination,
  UnauthorizedException,
} from "../../../Utils";
import { FriendShipRepository, UserRepository } from "../../../DB/Repositories";
import { Types } from "mongoose";
import { UploadApiOptions } from "cloudinary";
import { SuccessResponse } from "../../../Utils/Response/response-helper.utils";
import { UserModel } from "../../../DB/Models";

class PostService {
  postRepository: PostRepository = new PostRepository();
  friendShipRepository: FriendShipRepository = new FriendShipRepository();
  userRepoistory: UserRepository = new UserRepository(UserModel);

  addPost = async (req: Request, res: Response, next: NextFunction) => {
    const {
      user: { _id },
    } = (req as IRequest).loggedInUser;

    if (!req.body) throw new BadRequestException("There is no body");
    const { description, allowComments, tags } = req.body;

    const files = req.files as Express.Multer.File[];

    if (!description && !files.length) {
      throw new BadRequestException("Description or files is required ");
    }

    let uniqueTags: Types.ObjectId[] = [];
    let attachments: { secureUrl: string; publicId: string }[] = [];

    if (tags) {
      //extract the unique tags for optimization
      Array.isArray(tags) ? (uniqueTags = Array.from(new Set(tags))) : (uniqueTags = [tags]);

      //validate users in tags
      const users = await this.userRepoistory.findDocuments({ _id: { $in: uniqueTags } });
      if (users.length !== uniqueTags.length) throw new BadRequestException("Invalid Tags not found users ");

      //validate friends in tags
      const friends = await this.friendShipRepository.findDocuments({
        status: FriendShipStatusEnum.ACCEPTED,
        $or: [
          {
            requestFromId: _id,
            requestToId: { $in: uniqueTags },
          },
          {
            requestFromId: { $in: uniqueTags },
            requestToId: _id,
          },
        ],
      });
      if (friends.length !== uniqueTags.length) throw new BadRequestException("Invalid Tags not friends ");
    }

    if (files?.length) {
      const uploadOptions: UploadApiOptions = {
        folder: `Saraha_App/Users/Posts/${_id}`,
        resource_type: "auto",
        use_filename: true,
        unique_filename: true,
      };

      // Map the Multer file objects to their paths (strings)
      const filePaths = files.map((file) => file.path);
      // Upload to Cloudinary
      const uploadResults = await uploadManyFilesOnCloudinary(filePaths, uploadOptions);

      attachments = uploadResults.map((result) => ({
        secureUrl: result.secure_url,
        publicId: result.public_id,
      }));
    }

    //Create the Post in Database
    const newPost = await this.postRepository.createNewDocument({
      description,
      ownerId: _id,
      tags: uniqueTags,
      attachments,
      allowComments,
    });

    //Send Response
    res.json(SuccessResponse("Post created successfully", 201, newPost));
  };

  listHomePosts = async (req: Request, res: Response, next: NextFunction) => {
    const { page, limit } = req.query;
    const pageNumber: number = Number(page);
    const limitNumber: number = Number(limit);

    const { limit: currentLimit, skip } = pagination({ page: pageNumber, limit: limitNumber });

    // const totalPages = (await this.postRepository.countDocuments()) / Number(limit);
    // const posts = await this.postRepository.findDocuments({}, {}, { limit: currentLimit, skip });

    const posts = await this.postRepository.postPagination(
      {},
      { limit: currentLimit, page: pageNumber, populate: [{ path: "ownerId", select: "firstName lastName" }] }
    );

    res.json(SuccessResponse("Posts fetched successfully", 200, posts));
  };

  updatePost = async (req: Request, res: Response, next: NextFunction) => {
    const {
      user: { _id },
    } = (req as IRequest).loggedInUser;

    const { description, tags, allowComments } = req.body;
    const { postId } = req.params;
    const postIdObject = new Types.ObjectId(postId);

    const post = await this.postRepository.findDocumentById(postIdObject);

    if (!post) throw new NotFoundException("Post not found");

    if (!post.ownerId.equals(_id)) throw new UnauthorizedException("You not authorized to update this post");

    const files = req.files as Express.Multer.File[];

    let uniqueTags: Types.ObjectId[] = [];
    let newAttachments: { secureUrl: string; publicId: string }[] = [];
    let deleteCloudniaryResult: any = {};

    if (description) post.description = description;
    if (allowComments) post.allowComments = allowComments;

    if (tags) {
      const uniqueStringTags = Array.isArray(tags) ? Array.from(new Set(tags)) : [tags];
      uniqueTags = uniqueStringTags.map((tagId) => new Types.ObjectId(tagId));

      // Validate users in tags (Reuse logic from addPost)
      const users = await this.userRepoistory.findDocuments({ _id: { $in: uniqueTags } });
      if (users.length !== uniqueTags.length) throw new BadRequestException("Invalid Tags not found users ");

      // Validate friends in tags (Reuse logic from addPost)
      // NOTE: This logic should ideally be extracted to a reusable validation function
      const friends = await this.friendShipRepository.findDocuments({
        status: FriendShipStatusEnum.ACCEPTED,
        $or: [
          { requestFromId: _id, requestToId: { $in: uniqueTags } },
          { requestFromId: { $in: uniqueTags }, requestToId: _id },
        ],
      });
      if (friends.length !== uniqueTags.length) throw new BadRequestException("Invalid Tags not friends ");

      post.tags = uniqueTags;
    }

    if (files?.length) {
      const uploadOptions: UploadApiOptions = {
        folder: `Saraha_App/Users/Posts/${_id}`,
        resource_type: "auto",
        use_filename: true,
        unique_filename: true,
      };

      const filePaths = files.map((file) => file.path);
      const uploadResults = await uploadManyFilesOnCloudinary(filePaths, uploadOptions);
      newAttachments = uploadResults.map((result) => ({
        secureUrl: result.secure_url,
        publicId: result.public_id,
      }));

      // Only after successful upload, remove old attachments from Cloudinary
      const oldAttachments = Array.isArray(post.attachments) ? [...post.attachments] : [];

      if (oldAttachments.length) {
        for (const att of oldAttachments) {
          deleteCloudniaryResult = await DeleteFileFromCloudinary(att.publicId);
        }
      }

      post.attachments = newAttachments;
    }

    const updatedPost = await post.save();
    return res
      .status(200)
      .json(SuccessResponse("Post updated successfully", 200, { updatedPost, deleteCloudniaryResult }));
  };

  deletePost = async (req: Request, res: Response, next: NextFunction) => {
    const {
      user: { _id },
    } = (req as IRequest).loggedInUser;
    const { postId } = req.params;
    const postObjectId = new Types.ObjectId(postId);

    const post = await this.postRepository.findDocumentById(postObjectId);
    if (!post) throw new NotFoundException("Post Not Found");
    if (!post.ownerId.equals(_id)) throw new ForbiddenException("you are not the post creator");

    const oldAttachments = Array.isArray(post.attachments) ? [...post.attachments] : [];
    const deleteCloudinaryResults: any[] = [];
    if (oldAttachments.length) {
      for (const att of oldAttachments) {
        const result = await DeleteFileFromCloudinary(att.publicId);
        deleteCloudinaryResults.push(result);
      }
    }
    const deletedPost = await this.postRepository.deleteDocumentById(postObjectId);

    return res
      .status(200)
      .json(
        SuccessResponse("post deleted successfully", 200, { deletedPost, deleteCloudinary: deleteCloudinaryResults })
      );
  };

  getPostById = async (req: Request, res: Response, next: NextFunction) => {
    const { postId } = req.params;
    const postObjectId = new Types.ObjectId(postId);
    const post = await this.postRepository.findDocumentById(
      postObjectId,
      {},
      {
        populate: [
          { path: "ownerId", select: "firstName lastName avatar" },
          { path: "tags", select: "firstName lastName" },
        ],
      }
    );
    if (!post) throw new NotFoundException("Post not found");
    return res.status(200).json(SuccessResponse("Post found successfully", 200, post));
  };

  getUserPosts = async (req: Request, res: Response, next: NextFunction) => {
    const {
      user: { _id },
    } = (req as IRequest).loggedInUser;
    const { page, limit } = req.query;
    console.log(page, limit);

    const pageNumber: number = Number(page);
    const limitNumber: number = Number(limit);
    const { limit: currentLimit, skip } = pagination({ page: pageNumber, limit: limitNumber });

    // const posts = await this.postRepository.findDocuments({ ownerId: _id });
    const posts = await this.postRepository.postPagination(
      { ownerId: _id },
      {
        limit: currentLimit,
        page: pageNumber,
        populate: [
          { path: "ownerId", select: "firstName lastName" },
          { path: "tags", select: "firstName lastName" },
        ],
      }
    );

    return res.status(200).json(SuccessResponse("Posts fetched successfully", 200, posts));
  };
}

export default PostService;
