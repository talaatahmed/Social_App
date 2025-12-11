"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SignUpValidator = void 0;
const zod_1 = __importDefault(require("zod"));
const Common_1 = require("../../Common");
const mongoose_1 = require("mongoose");
exports.SignUpValidator = {
    body: zod_1.default
        .object({
        firstName: zod_1.default
            .string("First Name is requird")
            .min(3, { error: "the length of the first name must be greater than or equal to 3" })
            .max(10),
        lastName: zod_1.default.string().min(3).max(10),
        email: zod_1.default.email(),
        password: zod_1.default.string().min(6).max(10),
        passwordConfirmation: zod_1.default.string().min(6).max(10),
        gender: zod_1.default.enum(Common_1.GenderEnum),
        DOB: zod_1.default.date().optional(),
        phoneNumber: zod_1.default.string().min(10).max(11),
    })
        .safeExtend({
        userId: zod_1.default.string().optional(),
    })
        .superRefine((val, cxt) => {
        if (val.password !== val.passwordConfirmation) {
            cxt.addIssue({
                code: zod_1.default.ZodIssueCode.custom,
                message: "Password do not match",
                path: ["passwordConfirmation"],
            });
        }
        if (val.userId && !(0, mongoose_1.isValidObjectId)(val.userId)) {
            cxt.addIssue({
                code: zod_1.default.ZodIssueCode.custom,
                message: "invalid user id",
                path: ["userId"],
            });
        }
    }),
};
