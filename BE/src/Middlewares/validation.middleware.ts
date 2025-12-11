import { log } from "console";
import { NextFunction, Request, Response } from "express";
import { ZodType } from "zod";
import { BadRequestException } from "../Utils";

type RequestKeyType = keyof Request;
type SchemaType = Partial<Record<RequestKeyType, ZodType>>;
type ValidationErrorType = {
  key: RequestKeyType;
  issues: {
    path: PropertyKey[];
    message: string;
  }[];
};

export const validationMiddleware = (schema: SchemaType) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const reqKey: RequestKeyType[] = ["body", "params", "query", "headers"];
    const validationErrors: ValidationErrorType[] = [];
    for (const key of reqKey) {
      if (schema[key]) {
        const result = schema[key].safeParse(req[key]);
        if (!result.success) {
          const issues = result.error.issues?.map((issue) => ({
            path: issue.path,
            message: issue.message,
          }));
          validationErrors.push({ key, issues });
        }
      }
    }
    if (validationErrors.length) throw new BadRequestException(" ZOD validation falid ... ", { validationErrors });
    next();
  };
};
