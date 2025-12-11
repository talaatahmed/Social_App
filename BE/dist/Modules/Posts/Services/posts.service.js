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
const post_repository_1 = require("../../../DB/Repositories/post.repository");
const Common_1 = require("../../../Common");
const Utils_1 = require("../../../Utils");
const Repositories_1 = require("../../../DB/Repositories");
const mongoose_1 = require("mongoose");
const response_helper_utils_1 = require("../../../Utils/Response/response-helper.utils");
const Models_1 = require("../../../DB/Models");
class PostService {
    constructor() {
        this.postRepository = new post_repository_1.PostRepository();
        this.friendShipRepository = new Repositories_1.FriendShipRepository();
        this.userRepoistory = new Repositories_1.UserRepository(Models_1.UserModel);
        this.addPost = (req, res, next) => __awaiter(this, void 0, void 0, function* () {
            const { user: { _id }, } = req.loggedInUser;
            if (!req.body)
                throw new Utils_1.BadRequestException("There is no body");
            const { description, allowComments, tags } = req.body;
            const files = req.files;
            if (!description && !files.length) {
                throw new Utils_1.BadRequestException("Description or files is required ");
            }
            let uniqueTags = [];
            let attachments = [];
            if (tags) {
                //extract the unique tags for optimization
                Array.isArray(tags) ? (uniqueTags = Array.from(new Set(tags))) : (uniqueTags = [tags]);
                //validate users in tags
                const users = yield this.userRepoistory.findDocuments({ _id: { $in: uniqueTags } });
                if (users.length !== uniqueTags.length)
                    throw new Utils_1.BadRequestException("Invalid Tags not found users ");
                //validate friends in tags
                const friends = yield this.friendShipRepository.findDocuments({
                    status: Common_1.FriendShipStatusEnum.ACCEPTED,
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
                if (friends.length !== uniqueTags.length)
                    throw new Utils_1.BadRequestException("Invalid Tags not friends ");
            }
            if (files === null || files === void 0 ? void 0 : files.length) {
                const uploadOptions = {
                    folder: `Saraha_App/Users/Posts/${_id}`,
                    resource_type: "auto",
                    use_filename: true,
                    unique_filename: true,
                };
                // Map the Multer file objects to their paths (strings)
                const filePaths = files.map((file) => file.path);
                // Upload to Cloudinary
                const uploadResults = yield (0, Common_1.uploadManyFilesOnCloudinary)(filePaths, uploadOptions);
                attachments = uploadResults.map((result) => ({
                    secureUrl: result.secure_url,
                    publicId: result.public_id,
                }));
            }
            //Create the Post in Database
            const newPost = yield this.postRepository.createNewDocument({
                description,
                ownerId: _id,
                tags: uniqueTags,
                attachments,
                allowComments,
            });
            //Send Response
            res.json((0, response_helper_utils_1.SuccessResponse)("Post created successfully", 201, newPost));
        });
        this.listHomePosts = (req, res, next) => __awaiter(this, void 0, void 0, function* () {
            const { page, limit } = req.query;
            const pageNumber = Number(page);
            const limitNumber = Number(limit);
            const { limit: currentLimit, skip } = (0, Utils_1.pagination)({ page: pageNumber, limit: limitNumber });
            // const totalPages = (await this.postRepository.countDocuments()) / Number(limit);
            // const posts = await this.postRepository.findDocuments({}, {}, { limit: currentLimit, skip });
            const posts = yield this.postRepository.postPagination({}, { limit: currentLimit, page: pageNumber, populate: [{ path: "ownerId", select: "firstName lastName" }] });
            res.json((0, response_helper_utils_1.SuccessResponse)("Posts fetched successfully", 200, posts));
        });
        this.updatePost = (req, res, next) => __awaiter(this, void 0, void 0, function* () {
            const { user: { _id }, } = req.loggedInUser;
            const { description, tags, allowComments } = req.body;
            const { postId } = req.params;
            const postIdObject = new mongoose_1.Types.ObjectId(postId);
            const post = yield this.postRepository.findDocumentById(postIdObject);
            if (!post)
                throw new Utils_1.NotFoundException("Post not found");
            if (!post.ownerId.equals(_id))
                throw new Utils_1.UnauthorizedException("You not authorized to update this post");
            const files = req.files;
            let uniqueTags = [];
            let newAttachments = [];
            let deleteCloudniaryResult = {};
            if (description)
                post.description = description;
            if (allowComments)
                post.allowComments = allowComments;
            if (tags) {
                const uniqueStringTags = Array.isArray(tags) ? Array.from(new Set(tags)) : [tags];
                uniqueTags = uniqueStringTags.map((tagId) => new mongoose_1.Types.ObjectId(tagId));
                // Validate users in tags (Reuse logic from addPost)
                const users = yield this.userRepoistory.findDocuments({ _id: { $in: uniqueTags } });
                if (users.length !== uniqueTags.length)
                    throw new Utils_1.BadRequestException("Invalid Tags not found users ");
                // Validate friends in tags (Reuse logic from addPost)
                // NOTE: This logic should ideally be extracted to a reusable validation function
                const friends = yield this.friendShipRepository.findDocuments({
                    status: Common_1.FriendShipStatusEnum.ACCEPTED,
                    $or: [
                        { requestFromId: _id, requestToId: { $in: uniqueTags } },
                        { requestFromId: { $in: uniqueTags }, requestToId: _id },
                    ],
                });
                if (friends.length !== uniqueTags.length)
                    throw new Utils_1.BadRequestException("Invalid Tags not friends ");
                post.tags = uniqueTags;
            }
            if (files === null || files === void 0 ? void 0 : files.length) {
                const uploadOptions = {
                    folder: `Saraha_App/Users/Posts/${_id}`,
                    resource_type: "auto",
                    use_filename: true,
                    unique_filename: true,
                };
                const filePaths = files.map((file) => file.path);
                const uploadResults = yield (0, Common_1.uploadManyFilesOnCloudinary)(filePaths, uploadOptions);
                newAttachments = uploadResults.map((result) => ({
                    secureUrl: result.secure_url,
                    publicId: result.public_id,
                }));
                // Only after successful upload, remove old attachments from Cloudinary
                const oldAttachments = Array.isArray(post.attachments) ? [...post.attachments] : [];
                if (oldAttachments.length) {
                    for (const att of oldAttachments) {
                        deleteCloudniaryResult = yield (0, Common_1.DeleteFileFromCloudinary)(att.publicId);
                    }
                }
                post.attachments = newAttachments;
            }
            const updatedPost = yield post.save();
            return res
                .status(200)
                .json((0, response_helper_utils_1.SuccessResponse)("Post updated successfully", 200, { updatedPost, deleteCloudniaryResult }));
        });
        this.deletePost = (req, res, next) => __awaiter(this, void 0, void 0, function* () {
            const { user: { _id }, } = req.loggedInUser;
            const { postId } = req.params;
            const postObjectId = new mongoose_1.Types.ObjectId(postId);
            const post = yield this.postRepository.findDocumentById(postObjectId);
            if (!post)
                throw new Utils_1.NotFoundException("Post Not Found");
            if (!post.ownerId.equals(_id))
                throw new Utils_1.ForbiddenException("you are not the post creator");
            const oldAttachments = Array.isArray(post.attachments) ? [...post.attachments] : [];
            const deleteCloudinaryResults = [];
            if (oldAttachments.length) {
                for (const att of oldAttachments) {
                    const result = yield (0, Common_1.DeleteFileFromCloudinary)(att.publicId);
                    deleteCloudinaryResults.push(result);
                }
            }
            const deletedPost = yield this.postRepository.deleteDocumentById(postObjectId);
            return res
                .status(200)
                .json((0, response_helper_utils_1.SuccessResponse)("post deleted successfully", 200, { deletedPost, deleteCloudinary: deleteCloudinaryResults }));
        });
        this.getPostById = (req, res, next) => __awaiter(this, void 0, void 0, function* () {
            const { postId } = req.params;
            const postObjectId = new mongoose_1.Types.ObjectId(postId);
            const post = yield this.postRepository.findDocumentById(postObjectId, {}, {
                populate: [
                    { path: "ownerId", select: "firstName lastName avatar" },
                    { path: "tags", select: "firstName lastName" },
                ],
            });
            if (!post)
                throw new Utils_1.NotFoundException("Post not found");
            return res.status(200).json((0, response_helper_utils_1.SuccessResponse)("Post found successfully", 200, post));
        });
        this.getUserPosts = (req, res, next) => __awaiter(this, void 0, void 0, function* () {
            const { user: { _id }, } = req.loggedInUser;
            const { page, limit } = req.query;
            console.log(page, limit);
            const pageNumber = Number(page);
            const limitNumber = Number(limit);
            const { limit: currentLimit, skip } = (0, Utils_1.pagination)({ page: pageNumber, limit: limitNumber });
            // const posts = await this.postRepository.findDocuments({ ownerId: _id });
            const posts = yield this.postRepository.postPagination({ ownerId: _id }, {
                limit: currentLimit,
                page: pageNumber,
                populate: [
                    { path: "ownerId", select: "firstName lastName" },
                    { path: "tags", select: "firstName lastName" },
                ],
            });
            return res.status(200).json((0, response_helper_utils_1.SuccessResponse)("Posts fetched successfully", 200, posts));
        });
    }
}
exports.default = PostService;
