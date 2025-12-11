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
exports.uploadManyFilesOnCloudinary = exports.DeleteFileFromCloudinary = exports.uploadFileOnCloudinary = void 0;
const cloudinary_1 = require("cloudinary");
cloudinary_1.v2.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
});
const uploadFileOnCloudinary = (file, options) => __awaiter(void 0, void 0, void 0, function* () {
    const result = yield cloudinary_1.v2.uploader.upload(file, options);
    return result;
});
exports.uploadFileOnCloudinary = uploadFileOnCloudinary;
const DeleteFileFromCloudinary = (public_id) => __awaiter(void 0, void 0, void 0, function* () {
    const result = yield cloudinary_1.v2.uploader.destroy(public_id);
    return result;
});
exports.DeleteFileFromCloudinary = DeleteFileFromCloudinary;
const uploadManyFilesOnCloudinary = (files, options) => __awaiter(void 0, void 0, void 0, function* () {
    const result = [];
    for (const file of files) {
        const uploadResult = yield (0, exports.uploadFileOnCloudinary)(file, options);
        result.push({
            secure_url: uploadResult.secure_url,
            public_id: uploadResult.public_id,
        });
    }
    return result;
});
exports.uploadManyFilesOnCloudinary = uploadManyFilesOnCloudinary;
