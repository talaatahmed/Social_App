import z from "zod";
import { GenderEnum } from "../../Common";
import { isValidObjectId } from "mongoose";

export const SignUpValidator = {
  body: z
    .object({
      firstName: z
        .string("First Name is requird")
        .min(3, { error: "the length of the first name must be greater than or equal to 3" })
        .max(10),
      lastName: z.string().min(3).max(10),
      email: z.email(),
      password: z.string().min(6).max(10),
      passwordConfirmation: z.string().min(6).max(10),
      gender: z.enum(GenderEnum),
      DOB: z.date().optional(),
      phoneNumber: z.string().min(10).max(11),
    })
    .safeExtend({
      userId: z.string().optional(),
    })
    .superRefine((val, cxt) => {
      if (val.password !== val.passwordConfirmation) {
        cxt.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Password do not match",
          path: ["passwordConfirmation"],
        });
      }
      if (val.userId && !isValidObjectId(val.userId)) {
        cxt.addIssue({
          code: z.ZodIssueCode.custom,
          message: "invalid user id",
          path: ["userId"],
        });
      }
    }),
};
