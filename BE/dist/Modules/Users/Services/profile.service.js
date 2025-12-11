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
const Utils_1 = require("../../../Utils");
const Common_1 = require("../../../Common");
const Repositories_1 = require("../../../DB/Repositories");
const Models_1 = require("../../../DB/Models");
const Repositories_2 = require("../../../DB/Repositories");
const Utils_2 = require("../../../Utils");
class ProfileService {
    constructor() {
        this.userRepo = new Repositories_1.UserRepository(Models_1.UserModel);
        this.friendShipRepo = new Repositories_1.FriendShipRepository();
        this.conversationRepository = new Repositories_2.ConversationRepository();
        this.uploadProfilePicture = (req, res) => __awaiter(this, void 0, void 0, function* () {
            const { user: { _id }, } = req.loggedInUser;
            const { file } = req;
            if (!file)
                throw new Utils_1.BadRequestException("please upload a file.");
            const uploadOptions = {
                folder: `Saraha_App/Users/Profiles/${_id}`,
                resource_type: "image",
                use_filename: true,
                unique_filename: true,
            };
            const uploadResult = yield (0, Common_1.uploadFileOnCloudinary)(file.path, uploadOptions);
            const user = yield this.userRepo.findDocumentByIdAndUpdate(_id, {
                profilePicture: {
                    secure_url: uploadResult.secure_url,
                    public_id: uploadResult.public_id,
                },
            }, { new: true });
            if (!user)
                throw new Utils_1.NotFoundException("unable to update profile picture user not found.");
            return res.status(201).json((0, Utils_2.SuccessResponse)("Profile picture uploaded successfully", 201, user));
        });
        this.deleteAccount = (req, res) => __awaiter(this, void 0, void 0, function* () {
            const { user } = req.loggedInUser;
            const deletedUser = yield this.userRepo.deleteDocumentById(user._id);
            if (!deletedUser)
                throw new Utils_1.NotFoundException("user not found");
            /****moved to user model post delete middleware****/
            //const result = await DeleteFileFromCloudinary(deletedUser.profilePictue.public_id);
            return res.json((0, Utils_2.SuccessResponse)("Profile Deleted Successfully", 200, deletedUser));
        });
        this.updateAccountByEmail = (req, res) => __awaiter(this, void 0, void 0, function* () {
            const { firstName, lastName, email, password, gender, phoneNumber, DOB } = req.body;
            const updatedUser = yield this.userRepo.updateOneDocument({ email }, { $set: { firstName, lastName, email, password, gender, phoneNumber, DOB } }, { new: true });
            res.json((0, Utils_2.SuccessResponse)("Profile updated successfully", 200, updatedUser));
        });
        this.updateAccountById = (req, res) => __awaiter(this, void 0, void 0, function* () {
            const { user: { _id }, } = req.loggedInUser;
            const { firstName, lastName, email, password, gender, phoneNumber, DOB } = req.body;
            const user = yield this.userRepo.findDocumentById(_id);
            if (!user)
                throw new Utils_1.BadRequestException("user not found");
            if (firstName)
                user.firstName = firstName;
            if (lastName)
                user.lastName = lastName;
            if (email)
                user.email = email;
            if (password)
                user.password = password;
            if (gender)
                user.gender = gender;
            if (phoneNumber)
                user.phoneNumber = phoneNumber;
            if (DOB)
                user.DOB = DOB;
            yield user.save();
            res.json((0, Utils_2.SuccessResponse)("Profile updated successfully", 200, user));
        });
        this.getProfile = (req, res) => __awaiter(this, void 0, void 0, function* () {
            const user = yield this.userRepo.findDocumentById(req.params.id);
            if (!user)
                throw new Utils_1.NotFoundException("user not found");
            res.json((0, Utils_2.SuccessResponse)("User profile fetched successfully", 200, user));
        });
        this.listUsers = (req, res) => __awaiter(this, void 0, void 0, function* () {
            const users = yield this.userRepo.findDocuments();
            if (!users)
                throw new Utils_1.NotFoundException("users not found");
            return res.json((0, Utils_2.SuccessResponse)("users found", 200, users));
        });
        // Send Friend Ship
        this.sendFriendRequest = (req, res) => __awaiter(this, void 0, void 0, function* () {
            const { user: { _id }, } = req.loggedInUser; // talaat
            const { requestToId } = req.body; // osama
            const user = yield this.userRepo.findDocumentById(requestToId);
            if (!user)
                throw new Utils_1.BadRequestException("user not found");
            yield this.friendShipRepo.createNewDocument({ requestFromId: _id, requestToId: requestToId });
            res.json((0, Utils_2.SuccessResponse)("Friend Ship request sent successfully", 200));
        });
        // List Requests
        this.listRequests = (req, res) => __awaiter(this, void 0, void 0, function* () {
            const { user: { _id }, } = req.loggedInUser;
            const { status } = req.query;
            const filters = { status: status ? status : Common_1.FriendShipStatusEnum.PENDING };
            if (filters.status == Common_1.FriendShipStatusEnum.ACCEPTED)
                filters.$or = [{ requestFromId: _id }, { requestToId: _id }];
            else
                filters.requestToId = _id;
            const requests = yield this.friendShipRepo.findDocuments(filters, undefined, {
                populate: [
                    { path: "requestFromId", select: "firstName lastName" },
                    { path: "requestToId", select: "firstName lastName" },
                ],
            });
            const groups = yield this.conversationRepository.findDocuments({ type: "group", members: { $in: _id } });
            res.json((0, Utils_2.SuccessResponse)("Requests fetched successfully ... ", 200, { requests, groups }));
        });
        // Respond to Requests
        this.respondToFriendRequest = (req, res) => __awaiter(this, void 0, void 0, function* () {
            const { user: { _id }, } = req.loggedInUser;
            const { friendRequestId, response } = req.body;
            const friendRequest = yield this.friendShipRepo.findOneDocument({
                _id: friendRequestId,
                requestToId: _id,
                status: Common_1.FriendShipStatusEnum.PENDING,
            });
            if (!friendRequest)
                throw new Utils_1.BadRequestException("no such pending request with this id to this account");
            friendRequest.status = response;
            yield friendRequest.save();
            return res.json((0, Utils_2.SuccessResponse)(`Friend Request Updated to ${response}`, 200, friendRequest));
        });
        // Create chat group
        this.createGroup = (req, res) => __awaiter(this, void 0, void 0, function* () {
            const { user: { _id }, } = req.loggedInUser;
            const { name, memberIds } = req.body;
            const members = yield this.userRepo.findDocuments({ _id: { $in: memberIds } });
            if (members.length !== memberIds.length)
                throw new Utils_1.BadRequestException("members not found");
            const friendShip = yield this.friendShipRepo.findDocuments({
                $or: [
                    { requestFromId: _id, requestToId: { $in: memberIds } },
                    { requestFromId: { $in: memberIds }, requestToId: _id },
                ],
                status: Common_1.FriendShipStatusEnum.ACCEPTED,
            });
            if (friendShip.length !== memberIds.length)
                throw new Utils_1.BadRequestException("members not found");
            const group = yield this.conversationRepository.createNewDocument({
                type: "group",
                name,
                members: [_id, ...memberIds],
            });
            res.json((0, Utils_2.SuccessResponse)("Group created successfully", 201, group));
            //end of createGroup
        });
    }
}
exports.default = new ProfileService();
