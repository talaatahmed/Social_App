import { Router } from "express";
import authService from "../Services/auth.service";
import { authentication, validationMiddleware } from "../../../Middlewares";
import { SignUpValidator } from "../../../Validators";
const authController = Router();

//SignUp
authController.post("/signUp", validationMiddleware(SignUpValidator), authService.signUp);

// Signin
authController.post("/signIn", authService.signIn);

// Confirm Email
authController.post("/confirmEmail", authService.confirmEmail);

//Forget Password -> Send OTP
authController.post("/forgetPassword", authService.forgetPassword);

// Reset Password -> verify OTP and set new password
authController.post("/resetPassword", authService.resetPassword);

//Logout
authController.post("/logout", authentication, authService.logout);

export { authController };
