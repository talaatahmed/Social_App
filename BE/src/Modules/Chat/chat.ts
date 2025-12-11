import { Socket } from "socket.io";
import { ChatEvents } from "./chat.event";

export const chatInitiation = (socket: Socket) => {
  const chatEvents = new ChatEvents(socket);
  // chatEvents.sayHelloEvent();
  chatEvents.sendPrivateMessageEvent();
  chatEvents.getConversationMessagesEvent();
  chatEvents.getGroupHistoryEvent();
  chatEvents.sendGroupMessageEvent();
};
0;
