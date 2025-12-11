"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.profileController = void 0;
const express_1 = require("express");
const Middlewares_1 = require("../../../Middlewares");
const profile_service_1 = __importDefault(require("../Services/profile.service"));
const profileController = (0, express_1.Router)();
exports.profileController = profileController;
//Upload profile picture
profileController.post("/upload-profile-host", Middlewares_1.authentication, (0, Middlewares_1.hostUpload)({ folderPath: "Profiles" }).single("profile"), profile_service_1.default.uploadProfilePicture);
//Update Profile
profileController.put("/update-profile-by-id", profile_service_1.default.updateAccountById);
profileController.put("/update-profile-by-email", profile_service_1.default.updateAccountByEmail);
//Get Profile
profileController.get("/get-profile/:id", profile_service_1.default.getProfile);
//Delete Profile
profileController.delete("/delete-profile", Middlewares_1.authentication, profile_service_1.default.deleteAccount);
//List All Users
profileController.get("/list-all-users", profile_service_1.default.listUsers);
//Send friend request
profileController.post("/send-friend-request", Middlewares_1.authentication, profile_service_1.default.sendFriendRequest);
//List friend requests
profileController.get("/list-friend-requests", Middlewares_1.authentication, profile_service_1.default.listRequests);
//Respond to friend request
profileController.patch("/respond-to-friend-request", Middlewares_1.authentication, profile_service_1.default.respondToFriendRequest);
//Create Group
profileController.post("/create-group", Middlewares_1.authentication, profile_service_1.default.createGroup);
