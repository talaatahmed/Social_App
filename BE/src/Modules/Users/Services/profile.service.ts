import { Request, Response } from "express";
import { FilterQuery, Types } from "mongoose";
import { UploadApiOptions } from "cloudinary";
import { BadRequestException, NotFoundException } from "../../../Utils";
import { FriendShipStatusEnum, IFriendship, IRequest, IUser, uploadFileOnCloudinary } from "../../../Common";
import { FriendShipRepository, UserRepository } from "../../../DB/Repositories";
import { UserModel } from "../../../DB/Models";
import { ConversationRepository } from "../../../DB/Repositories";
import { SuccessResponse } from "../../../Utils";

class ProfileService {
  private userRepo: UserRepository = new UserRepository(UserModel);
  private friendShipRepo: FriendShipRepository = new FriendShipRepository();
  private conversationRepository: ConversationRepository = new ConversationRepository();

  uploadProfilePicture = async (req: Request, res: Response) => {
    const {
      user: { _id },
    } = (req as unknown as IRequest).loggedInUser;

    const { file } = req;
    if (!file) throw new BadRequestException("please upload a file.");

    const uploadOptions: UploadApiOptions = {
      folder: `Saraha_App/Users/Profiles/${_id}`,
      resource_type: "image",
      use_filename: true,
      unique_filename: true,
    };
    const uploadResult = await uploadFileOnCloudinary(file.path, uploadOptions);

    const user = await this.userRepo.findDocumentByIdAndUpdate(
      _id,
      {
        profilePicture: {
          secure_url: uploadResult.secure_url,
          public_id: uploadResult.public_id,
        },
      },
      { new: true }
    );
    if (!user) throw new NotFoundException("unable to update profile picture user not found.");

    return res.status(201).json(SuccessResponse<IUser>("Profile picture uploaded successfully", 201, user));
  };

  deleteAccount = async (req: Request, res: Response) => {
    const { user } = (req as unknown as IRequest).loggedInUser;

    const deletedUser = await this.userRepo.deleteDocumentById(user._id);
    if (!deletedUser) throw new NotFoundException("user not found");

    /****moved to user model post delete middleware****/
    //const result = await DeleteFileFromCloudinary(deletedUser.profilePictue.public_id);

    return res.json(SuccessResponse("Profile Deleted Successfully", 200, deletedUser));
  };

  updateAccountByEmail = async (req: Request, res: Response) => {
    const { firstName, lastName, email, password, gender, phoneNumber, DOB }: IUser = req.body;
    const updatedUser = await this.userRepo.updateOneDocument(
      { email },
      { $set: { firstName, lastName, email, password, gender, phoneNumber, DOB } },
      { new: true }
    );
    res.json(SuccessResponse<IUser>("Profile updated successfully", 200, updatedUser as IUser));
  };

  updateAccountById = async (req: Request, res: Response) => {
    const {
      user: { _id },
    } = (req as unknown as IRequest).loggedInUser;
    const { firstName, lastName, email, password, gender, phoneNumber, DOB }: IUser = req.body;
    const user = await this.userRepo.findDocumentById(_id);
    if (!user) throw new BadRequestException("user not found");

    if (firstName) user.firstName = firstName;
    if (lastName) user.lastName = lastName;
    if (email) user.email = email;
    if (password) user.password = password;
    if (gender) user.gender = gender;
    if (phoneNumber) user.phoneNumber = phoneNumber;
    if (DOB) user.DOB = DOB;

    await user.save();
    res.json(SuccessResponse<IUser>("Profile updated successfully", 200, user));
  };

  getProfile = async (req: Request, res: Response) => {
    const user = await this.userRepo.findDocumentById(req.params.id as unknown as Types.ObjectId);
    if (!user) throw new NotFoundException("user not found");
    res.json(SuccessResponse<IUser>("User profile fetched successfully", 200, user));
  };

  listUsers = async (req: Request, res: Response) => {
    const users = await this.userRepo.findDocuments();
    if (!users) throw new NotFoundException("users not found");
    return res.json(SuccessResponse<IUser[]>("users found", 200, users));
  };

  // Send Friend Ship
  sendFriendRequest = async (req: Request, res: Response) => {
    const {
      user: { _id },
    } = (req as IRequest).loggedInUser; // talaat
    const { requestToId } = req.body; // osama

    const user = await this.userRepo.findDocumentById(requestToId as Types.ObjectId);
    if (!user) throw new BadRequestException("user not found");

    await this.friendShipRepo.createNewDocument({ requestFromId: _id, requestToId: requestToId });

    res.json(SuccessResponse("Friend Ship request sent successfully", 200));
  };

  // List Requests
  listRequests = async (req: Request, res: Response) => {
    const {
      user: { _id },
    } = (req as IRequest).loggedInUser;
    const { status } = req.query;

    const filters: FilterQuery<IFriendship> = { status: status ? status : FriendShipStatusEnum.PENDING };
    if (filters.status == FriendShipStatusEnum.ACCEPTED) filters.$or = [{ requestFromId: _id }, { requestToId: _id }];
    else filters.requestToId = _id;

    const requests = await this.friendShipRepo.findDocuments(filters, undefined, {
      populate: [
        { path: "requestFromId", select: "firstName lastName" },
        { path: "requestToId", select: "firstName lastName" },
      ],
    });

    const groups = await this.conversationRepository.findDocuments({ type: "group", members: { $in: _id } });
    res.json(SuccessResponse("Requests fetched successfully ... ", 200, { requests, groups }));
  };

  // Respond to Requests
  respondToFriendRequest = async (req: Request, res: Response) => {
    const {
      user: { _id },
    } = (req as IRequest).loggedInUser;
    const { friendRequestId, response } = req.body;
    const friendRequest = await this.friendShipRepo.findOneDocument({
      _id: friendRequestId,
      requestToId: _id,
      status: FriendShipStatusEnum.PENDING,
    });
    if (!friendRequest) throw new BadRequestException("no such pending request with this id to this account");
    friendRequest.status = response;
    await friendRequest.save();
    return res.json(SuccessResponse<IFriendship>(`Friend Request Updated to ${response}`, 200, friendRequest));
  };

  // Create chat group
  createGroup = async (req: Request, res: Response) => {
    const {
      user: { _id },
    } = (req as IRequest).loggedInUser;
    const { name, memberIds } = req.body;

    const members = await this.userRepo.findDocuments({ _id: { $in: memberIds } });
    if (members.length !== memberIds.length) throw new BadRequestException("members not found");
    const friendShip = await this.friendShipRepo.findDocuments({
      $or: [
        { requestFromId: _id, requestToId: { $in: memberIds } },
        { requestFromId: { $in: memberIds }, requestToId: _id },
      ],
      status: FriendShipStatusEnum.ACCEPTED,
    });
    if (friendShip.length !== memberIds.length) throw new BadRequestException("members not found");
    const group = await this.conversationRepository.createNewDocument({
      type: "group",
      name,
      members: [_id, ...memberIds],
    });
    res.json(SuccessResponse("Group created successfully", 201, group));
    //end of createGroup
  };
}

export default new ProfileService();
