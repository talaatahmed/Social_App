"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
require("dotenv/config");
const node_fs_1 = __importDefault(require("node:fs"));
const node_path_1 = __importDefault(require("node:path"));
const cors_1 = __importDefault(require("cors"));
const morgan_1 = __importDefault(require("morgan"));
const express_1 = __importDefault(require("express"));
const express_2 = require("graphql-http/lib/use/express");
const controllers = __importStar(require("./Modules/controllers.index"));
const db_connection_1 = require("./DB/db.connection");
const Utils_1 = require("./Utils");
const response_helper_utils_1 = require("./Utils/Response/response-helper.utils");
const Gateways_1 = require("./Gateways");
const main_gql_1 = require("./GraphQL/main.gql");
const Middlewares_1 = require("./Middlewares");
const logPath = node_path_1.default.join("logs", "access.log");
if (!node_fs_1.default.existsSync("logs"))
    node_fs_1.default.mkdirSync("logs");
const accessLogStream = node_fs_1.default.createWriteStream(logPath, { flags: "a" });
const app = (0, express_1.default)();
app.use(express_1.default.json());
app.use((0, cors_1.default)(Middlewares_1.corsOptions));
app.use((0, morgan_1.default)("dev", { stream: accessLogStream }));
app.all("/graphql", Middlewares_1.authentication, (0, express_2.createHandler)({
    schema: main_gql_1.MainSchema,
    context: (req) => ({ user: req.raw.loggedInUser }),
}));
(0, db_connection_1.dbConnection)();
app.use("/api/auth", controllers.authController);
app.use("/api/users", controllers.profileController);
app.use("/api/posts", controllers.postController);
app.use("/api/comments", controllers.commentController);
app.use("/api/reacts", controllers.reactController);
//error hangling middleware
app.use((err, req, res, next) => {
    if (err) {
        if (err instanceof Utils_1.HttpException)
            return res.status(err.statusCode).json((0, response_helper_utils_1.FailedResponse)(err.message, err.statusCode, err.error));
        else
            return res.status(500).json((0, response_helper_utils_1.FailedResponse)("Something went wrong", 500, err));
    }
    return res.status(500).json({ message: "Something went wrong" });
});
const server = app.listen(process.env.PORT, () => {
    console.log("Server is running on port", process.env.PORT);
});
(0, Gateways_1.ioInializer)(server);
