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
exports.ChatService = void 0;
const conversation_repository_1 = require("../../../DB/Repositories/conversation.repository");
const messages_repositories_1 = require("../../../DB/Repositories/messages.repositories");
const Gateways_1 = require("../../../Gateways");
class ChatService {
    constructor() {
        // sayHello(data: string) {
        //   console.log(data);
        // }
        this.conversationRepository = new conversation_repository_1.ConversationRepository();
        this.messageRepository = new messages_repositories_1.MessageRepository();
    }
    joinPrivateChat(socket, targetUserId) {
        return __awaiter(this, void 0, void 0, function* () {
            let conversation = yield this.conversationRepository.findOneDocument({
                type: "direct",
                members: { $all: [socket.data.userId, targetUserId] },
            });
            if (!conversation) {
                conversation = yield this.conversationRepository.createNewDocument({
                    type: "direct",
                    members: [socket.data.userId, targetUserId],
                });
            }
            socket.join(conversation._id.toString());
            return conversation;
        });
    }
    sendPrivateMessage(socket, data) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a;
            const { text, targetUserId } = data;
            const conversation = yield this.joinPrivateChat(socket, targetUserId);
            const message = yield this.messageRepository.createNewDocument({
                text,
                conversationId: conversation._id,
                senderId: socket.data.userId,
            });
            (_a = (0, Gateways_1.getIo)()) === null || _a === void 0 ? void 0 : _a.to(conversation._id.toString()).emit("message-sent", message);
        });
    }
    getConversationMessages(socket, targetUserId) {
        return __awaiter(this, void 0, void 0, function* () {
            const conversation = yield this.joinPrivateChat(socket, targetUserId);
            const messages = yield this.messageRepository.findDocuments({ conversationId: conversation._id });
            socket.emit("chat-history", messages);
        });
    }
    joinChatGroup(socket, targetGroupId) {
        return __awaiter(this, void 0, void 0, function* () {
            let conversation = yield this.conversationRepository.findOneDocument({
                type: "group",
                _id: targetGroupId,
            });
            if (conversation)
                socket.join(conversation._id.toString());
            return conversation;
        });
    }
    sendGroupMessage(socket, data) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a;
            const { text, targetGroupId } = data;
            const conversation = yield this.joinChatGroup(socket, targetGroupId);
            //create message
            const message = yield this.messageRepository.createNewDocument({
                text,
                senderId: socket.data.userId,
                conversationId: conversation === null || conversation === void 0 ? void 0 : conversation._id,
            });
            if (conversation)
                (_a = (0, Gateways_1.getIo)()) === null || _a === void 0 ? void 0 : _a.to(conversation === null || conversation === void 0 ? void 0 : conversation._id.toString()).emit("message-sent", message);
        });
    }
    getGroupHistory(socket, targetGroupId) {
        return __awaiter(this, void 0, void 0, function* () {
            const messages = yield this.messageRepository.findDocuments({
                conversationId: targetGroupId,
            });
            socket.emit("group-chat-history", messages);
        });
    }
}
exports.ChatService = ChatService;
