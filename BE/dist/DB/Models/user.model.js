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
exports.UserModel = void 0;
const mongoose_1 = require("mongoose");
const Common_1 = require("../../Common");
const Utils_1 = require("../../Utils");
const userSchema = new mongoose_1.Schema({
    firstName: {
        type: String,
        required: true,
        minLength: [3, "DB validation error: first name must be at least 3 characters long"],
    },
    lastName: {
        type: String,
        required: true,
        minLength: [3, "last name must be at least 3 characters long"],
    },
    email: {
        type: String,
        required: true,
        index: {
            unique: true,
            name: "idx_email_unique",
        },
    },
    isVerified: {
        type: Boolean,
        default: false,
    },
    password: {
        type: String,
        required: true,
    },
    role: {
        type: String,
        enum: Common_1.RoleEnum,
        default: Common_1.RoleEnum.USER,
    },
    gender: {
        type: String,
        enum: Common_1.GenderEnum,
        default: Common_1.GenderEnum.OTHER,
    },
    DOB: {
        type: Date,
    },
    coverPicture: {
        type: String,
    },
    provider: {
        type: String,
        enum: Common_1.ProviderEnum,
        default: Common_1.ProviderEnum.LOCAL,
    },
    googleId: {
        type: String,
    },
    phoneNumber: {
        type: String,
    },
    OTPS: [
        {
            value: {
                type: String,
                required: true,
            },
            expiresAt: {
                type: Date,
                default: Date.now() + 10 * 60 * 1000,
            },
            otpType: {
                type: String,
                enum: Common_1.OtpTypesEnum,
                required: true,
            },
        },
    ],
    profilePicture: {
        secure_url: {
            type: String,
            default: "",
        },
        public_id: {
            type: String,
            default: "",
        },
    },
});
/*
Pre: save: hashing password - encrypt phone number
Post: find: decrypt phone number
Post: delete: delete from host profile pictures
*/
//////////////////////////// Document middleware /////////////////////////////////////
userSchema.pre("save", function () {
    // console.log("Before saving user this => ", this);
    // console.log('this.isModified("password") => ', this.isModified("password"));
    if (this.isModified("password")) {
        //Hash Password
        this.password = (0, Utils_1.generateHash)(this.password);
    }
    if (this.isModified("phoneNumber")) {
        //Encrypt phone number
        this.phoneNumber = (0, Utils_1.encrypt)(this.phoneNumber);
    }
});
//////////////////////////// Query middleware /////////////////////////////////////
// userSchema.pre(["findOne", "findOneAndUpdate"], function () {
//   console.log("this.getQuery() =>", this.getQuery());
//   console.log("this.getOptions() =>", this.getOptions());
//   console.log("this.getUpdate() =>", this.getUpdate());
// });
userSchema.post(/^find/, function (doc) {
    // console.log("User found this =>", this);
    // console.log("User found doc =>", doc);
    if (this.op == "find") {
        doc.forEach((user) => {
            user.phoneNumber ? (user.phoneNumber = (0, Utils_1.decrypt)(user.phoneNumber)) : null;
        });
    }
    else {
        if (doc) {
            doc.phoneNumber ? (doc.phoneNumber = (0, Utils_1.decrypt)(doc.phoneNumber)) : null;
        }
    }
});
userSchema.post("findOneAndDelete", function (doc) {
    return __awaiter(this, void 0, void 0, function* () {
        if (doc.profilePicture) {
            const result = yield (0, Common_1.DeleteFileFromCloudinary)(doc.profilePicture.public_id);
            console.log("Profile picture deleted from cloudinary => ", result);
        }
    });
});
exports.UserModel = (0, mongoose_1.model)("User", userSchema);
