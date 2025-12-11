"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.decrypt = exports.encrypt = void 0;
const node_crypto_1 = __importDefault(require("node:crypto"));
const EncryptionSecretKey = Buffer.from(process.env.ENCRYPTION_SECRET_KEY); //32 bytes
const IV_LENGTH = +process.env.IV_LENGTH; // For AES, this is always 16
/*
create cipher
update cipher
final cipher
*/
const encrypt = (text) => {
    const iv = node_crypto_1.default.randomBytes(IV_LENGTH);
    const cipher = node_crypto_1.default.createCipheriv("aes-256-cbc", EncryptionSecretKey, iv);
    let encrypted = cipher.update(text, "utf8", "hex");
    encrypted += cipher.final("hex");
    return iv.toString("hex") + ":" + encrypted;
};
exports.encrypt = encrypt;
const decrypt = (encryptedData) => {
    // console.log("the encrypted data in decrypt function: ", encryptedData);
    const [iv, encryptedText] = encryptedData.split(":");
    const binaryLikeIv = Buffer.from(iv, "hex");
    const decipher = node_crypto_1.default.createDecipheriv("aes-256-cbc", EncryptionSecretKey, binaryLikeIv);
    let decryptedData = decipher.update(encryptedText, "hex", "utf8");
    decryptedData += decipher.final("utf8");
    return decryptedData;
};
exports.decrypt = decrypt;
