import { Router } from "express";
import { authentication, hostUpload } from "../../../Middlewares";
import profileService from "../Services/profile.service";
const profileController = Router();

//Upload profile picture
profileController.post(
  "/upload-profile-host",
  authentication,
  hostUpload({ folderPath: "Profiles" }).single("profile"),
  profileService.uploadProfilePicture
);

//Update Profile
profileController.put("/update-profile-by-id", profileService.updateAccountById);
profileController.put("/update-profile-by-email", profileService.updateAccountByEmail);

//Get Profile
profileController.get("/get-profile/:id", profileService.getProfile);

//Delete Profile
profileController.delete("/delete-profile", authentication, profileService.deleteAccount);

//List All Users
profileController.get("/list-all-users", profileService.listUsers);

//Send friend request
profileController.post("/send-friend-request", authentication, profileService.sendFriendRequest);

//List friend requests
profileController.get("/list-friend-requests", authentication, profileService.listRequests);

//Respond to friend request
profileController.patch("/respond-to-friend-request", authentication, profileService.respondToFriendRequest);

//Create Group
profileController.post("/create-group", authentication, profileService.createGroup);

export { profileController };
