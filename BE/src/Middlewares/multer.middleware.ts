import { Request, Response, NextFunction } from "express";
import multer from "multer";
import fs from "node:fs";
import path from "node:path";

export const fileTypes = {
  image: "image",
  video: "video",
  audio: "audio",
  application: "application",
} as const;

export type FileType = (typeof fileTypes)[keyof typeof fileTypes];

export const allowedFileExtensions: Record<FileType, string[]> = {
  image: ["png", "jpg", "jpeg", "gif", "webp"],
  video: ["mp4"],
  audio: ["mp3"],
  application: ["pdf", "doc", "docx", "xls", "xlsx", "ppt", "pptx"],
};

function checkOrCreateDir(folderPath: string): void {
  console.log("🔎 Checking folder:", folderPath);
  if (!fs.existsSync(folderPath)) {
    console.log("⚠️ Folder not found, creating:", folderPath);
    fs.mkdirSync(folderPath, { recursive: true });
    console.log("✅ Folder created:", folderPath);
  } else {
    console.log("✅ Folder already exists:", folderPath);
  }
}

interface LocalUploadOptions {
  folderPath?: string;
}

interface StorageOptions {
  limits?: multer.Options["limits"];
}

export const localUpload = ({ folderPath = "samples" }: LocalUploadOptions, limits: multer.Options["limits"] = {}) => {
  const fileDir = `Uploads/${folderPath}`;
  checkOrCreateDir(fileDir);

  const storage = multer.diskStorage({
    destination: (req, file, cb) => {
      cb(null, fileDir);
    },
    filename: (req, file, cb) => {
      const uniqueSuffix = Date.now();
      cb(null, uniqueSuffix + "__" + file.originalname);
    },
  });

  const fileFilter = (req: Express.Request, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
    const fileKey = file.mimetype.split("/")[0] as FileType;
    const fileType = fileTypes[fileKey as keyof typeof fileTypes];
    if (!fileType) {
      return cb(null, false);
    }
    const fileExtention = file.mimetype.split("/")[1];
    if (!allowedFileExtensions[fileKey]?.includes(fileExtention ?? "")) {
      return cb(null, false);
    }
    return cb(null, true);
  };

  return multer({ fileFilter, storage, limits });
};

// Add folderPath to the interface options
interface HostStorageOptions extends StorageOptions {
  folderPath?: string;
}
export const hostUpload = ({ limits = {}, folderPath = "General" }: HostStorageOptions) => {
  const storage = multer.diskStorage({
    destination: (req, file, cb) => {
      // Now it uses the dynamic folderPath passed in arguments
      const uploadDir = path.join(__dirname, `../../Uploads/${folderPath}`);
      checkOrCreateDir(uploadDir);
      cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
      cb(null, file.originalname);
    },
  });

  const fileFilter = (req: Request, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
    const fileKey = file.mimetype.split("/")[0] as FileType;
    const fileType = fileTypes[fileKey as keyof typeof fileTypes];
    if (!fileType) {
      return cb(null, false);
    }

    const fileExtention = file.mimetype.split("/")[1];
    if (!allowedFileExtensions[fileKey]?.includes(fileExtention ?? "")) {
      return cb(null, false);
    }
    return cb(null, true);
  };

  return multer({ limits, fileFilter, storage });
};
