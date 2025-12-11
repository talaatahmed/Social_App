import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import cors from "cors";
import morgan from "morgan";
import express, { Request, Response, NextFunction } from "express";
import { createHandler } from "graphql-http/lib/use/express";

import * as controllers from "./Modules/controllers.index";
import { dbConnection } from "./DB/db.connection";
import { HttpException } from "./Utils";
import { FailedResponse } from "./Utils/Response/response-helper.utils";
import { ioInializer } from "./Gateways";
import { MainSchema } from "./GraphQL/main.gql";
import { authentication, corsOptions } from "./Middlewares";
import { IRequest } from "./Common";

const logPath = path.join("logs", "access.log");
if (!fs.existsSync("logs")) fs.mkdirSync("logs");
const accessLogStream = fs.createWriteStream(logPath, { flags: "a" });

const app = express();
app.use(express.json());
app.use(cors(corsOptions));
app.use(morgan("dev", { stream: accessLogStream }));
app.all(
  "/graphql",
  authentication,
  createHandler({
    schema: MainSchema,
    context: (req) => ({ user: (req.raw as IRequest).loggedInUser }),
  })
);

dbConnection();

app.use("/api/auth", controllers.authController);
app.use("/api/users", controllers.profileController);
app.use("/api/posts", controllers.postController);
app.use("/api/comments", controllers.commentController);
app.use("/api/reacts", controllers.reactController);

//error hangling middleware
app.use((err: HttpException | Error | null, req: Request, res: Response, next: NextFunction) => {
  if (err) {
    if (err instanceof HttpException)
      return res.status(err.statusCode).json(FailedResponse(err.message, err.statusCode, err.error));
    else return res.status(500).json(FailedResponse("Something went wrong", 500, err));
  }
  return res.status(500).json({ message: "Something went wrong" });
});

const server = app.listen(process.env.PORT, () => {
  console.log("Server is running on port", process.env.PORT);
});

ioInializer(server);
