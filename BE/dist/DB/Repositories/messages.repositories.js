"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MessageRepository = void 0;
const messages_model_1 = require("../Models/messages.model");
const base_repository_1 = require("./base.repository");
class MessageRepository extends base_repository_1.BaseRepository {
    constructor() {
        super(messages_model_1.MessageModel);
    }
}
exports.MessageRepository = MessageRepository;
