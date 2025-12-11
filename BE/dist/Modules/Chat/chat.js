"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.chatInitiation = void 0;
const chat_event_1 = require("./chat.event");
const chatInitiation = (socket) => {
    const chatEvents = new chat_event_1.ChatEvents(socket);
    // chatEvents.sayHelloEvent();
    chatEvents.sendPrivateMessageEvent();
    chatEvents.getConversationMessagesEvent();
    chatEvents.getGroupHistoryEvent();
    chatEvents.sendGroupMessageEvent();
};
exports.chatInitiation = chatInitiation;
0;
