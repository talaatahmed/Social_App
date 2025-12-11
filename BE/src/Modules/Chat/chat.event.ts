import { Socket } from "socket.io";
import { ChatService } from "./Services/chat.service";
import { signleMessageMetaDataType } from "../../Common";

export class ChatEvents {
  private chatService: ChatService = new ChatService();
  constructor(private socket: Socket) {}

  // sayHelloEvent() {
  //   this.socket.on("say-hello", (data) => {
  //     //this.chatService.sayHello(data);
  //   });
  // }

  sendPrivateMessageEvent() {
    this.socket.on("send-private-message", (data: signleMessageMetaDataType) => {
      this.chatService.sendPrivateMessage(this.socket, data);
    });
  }

  getConversationMessagesEvent() {
    this.socket.on("get-chat-history", (data) => {
      this.chatService.getConversationMessages(this.socket, data);
    });
  }

  sendGroupMessageEvent() {
    this.socket.on("send-group-message", (data) => {
      this.chatService.sendGroupMessage(this.socket, data);
    });
  }

  getGroupHistoryEvent() {
    this.socket.on("get-group-chat", (data) => {
      this.chatService.getGroupHistory(this.socket, data);
    });
  }
}
