"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.authController = void 0;
const express_1 = require("express");
const auth_service_1 = __importDefault(require("../Services/auth.service"));
const Middlewares_1 = require("../../../Middlewares");
const Validators_1 = require("../../../Validators");
const authController = (0, express_1.Router)();
exports.authController = authController;
//SignUp
authController.post("/signUp", (0, Middlewares_1.validationMiddleware)(Validators_1.SignUpValidator), auth_service_1.default.signUp);
// Signin
authController.post("/signIn", auth_service_1.default.signIn);
// Confirm Email
authController.post("/confirmEmail", auth_service_1.default.confirmEmail);
//Forget Password -> Send OTP
authController.post("/forgetPassword", auth_service_1.default.forgetPassword);
// Reset Password -> verify OTP and set new password
authController.post("/resetPassword", auth_service_1.default.resetPassword);
//Logout
authController.post("/logout", Middlewares_1.authentication, auth_service_1.default.logout);
