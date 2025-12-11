"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ConversationRepository = void 0;
const conversations_model_1 = require("../Models/conversations.model");
const base_repository_1 = require("./base.repository");
class ConversationRepository extends base_repository_1.BaseRepository {
    constructor() {
        super(conversations_model_1.ConversationModel);
    }
}
exports.ConversationRepository = ConversationRepository;
