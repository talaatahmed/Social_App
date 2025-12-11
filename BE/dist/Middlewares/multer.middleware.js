"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.hostUpload = exports.localUpload = exports.allowedFileExtensions = exports.fileTypes = void 0;
const multer_1 = __importDefault(require("multer"));
const node_fs_1 = __importDefault(require("node:fs"));
const node_path_1 = __importDefault(require("node:path"));
exports.fileTypes = {
    image: "image",
    video: "video",
    audio: "audio",
    application: "application",
};
exports.allowedFileExtensions = {
    image: ["png", "jpg", "jpeg", "gif", "webp"],
    video: ["mp4"],
    audio: ["mp3"],
    application: ["pdf", "doc", "docx", "xls", "xlsx", "ppt", "pptx"],
};
function checkOrCreateDir(folderPath) {
    console.log("🔎 Checking folder:", folderPath);
    if (!node_fs_1.default.existsSync(folderPath)) {
        console.log("⚠️ Folder not found, creating:", folderPath);
        node_fs_1.default.mkdirSync(folderPath, { recursive: true });
        console.log("✅ Folder created:", folderPath);
    }
    else {
        console.log("✅ Folder already exists:", folderPath);
    }
}
const localUpload = ({ folderPath = "samples" }, limits = {}) => {
    const fileDir = `Uploads/${folderPath}`;
    checkOrCreateDir(fileDir);
    const storage = multer_1.default.diskStorage({
        destination: (req, file, cb) => {
            cb(null, fileDir);
        },
        filename: (req, file, cb) => {
            const uniqueSuffix = Date.now();
            cb(null, uniqueSuffix + "__" + file.originalname);
        },
    });
    const fileFilter = (req, file, cb) => {
        var _a;
        const fileKey = file.mimetype.split("/")[0];
        const fileType = exports.fileTypes[fileKey];
        if (!fileType) {
            return cb(null, false);
        }
        const fileExtention = file.mimetype.split("/")[1];
        if (!((_a = exports.allowedFileExtensions[fileKey]) === null || _a === void 0 ? void 0 : _a.includes(fileExtention !== null && fileExtention !== void 0 ? fileExtention : ""))) {
            return cb(null, false);
        }
        return cb(null, true);
    };
    return (0, multer_1.default)({ fileFilter, storage, limits });
};
exports.localUpload = localUpload;
const hostUpload = ({ limits = {}, folderPath = "General" }) => {
    const storage = multer_1.default.diskStorage({
        destination: (req, file, cb) => {
            // Now it uses the dynamic folderPath passed in arguments
            const uploadDir = node_path_1.default.join(__dirname, `../../Uploads/${folderPath}`);
            checkOrCreateDir(uploadDir);
            cb(null, uploadDir);
        },
        filename: (req, file, cb) => {
            cb(null, file.originalname);
        },
    });
    const fileFilter = (req, file, cb) => {
        var _a;
        const fileKey = file.mimetype.split("/")[0];
        const fileType = exports.fileTypes[fileKey];
        if (!fileType) {
            return cb(null, false);
        }
        const fileExtention = file.mimetype.split("/")[1];
        if (!((_a = exports.allowedFileExtensions[fileKey]) === null || _a === void 0 ? void 0 : _a.includes(fileExtention !== null && fileExtention !== void 0 ? fileExtention : ""))) {
            return cb(null, false);
        }
        return cb(null, true);
    };
    return (0, multer_1.default)({ limits, fileFilter, storage });
};
exports.hostUpload = hostUpload;
