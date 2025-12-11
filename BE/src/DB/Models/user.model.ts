import mongoose, { model, Schema } from "mongoose";
import { DeleteFileFromCloudinary, GenderEnum, IUser, OtpTypesEnum, ProviderEnum, RoleEnum } from "../../Common";
import { decrypt, encrypt, generateHash } from "../../Utils";

const userSchema = new Schema<IUser>({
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
    enum: RoleEnum,
    default: RoleEnum.USER,
  },
  gender: {
    type: String,
    enum: GenderEnum,
    default: GenderEnum.OTHER,
  },
  DOB: {
    type: Date,
  },
  coverPicture: {
    type: String,
  },
  provider: {
    type: String,
    enum: ProviderEnum,
    default: ProviderEnum.LOCAL,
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
        enum: OtpTypesEnum,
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
    this.password = generateHash(this.password as string);
  }
  if (this.isModified("phoneNumber")) {
    //Encrypt phone number
    this.phoneNumber = encrypt(this.phoneNumber as string);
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
  if ((this as unknown as { op: string }).op == "find") {
    doc.forEach((user: IUser) => {
      user.phoneNumber ? (user.phoneNumber = decrypt(user.phoneNumber as string)) : null;
    });
  } else {
    if (doc) {
      doc.phoneNumber ? (doc.phoneNumber = decrypt(doc.phoneNumber as string)) : null;
    }
  }
});

userSchema.post("findOneAndDelete", async function (doc) {
  if (doc.profilePicture) {
    const result = await DeleteFileFromCloudinary(doc.profilePicture.public_id);
    console.log("Profile picture deleted from cloudinary => ", result);
  }
});

export const UserModel = model<IUser>("User", userSchema);
