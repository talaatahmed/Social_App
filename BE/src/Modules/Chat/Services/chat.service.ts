import { Socket } from "socket.io";
import { ConversationRepository } from "../../../DB/Repositories/conversation.repository";
import { MessageRepository } from "../../../DB/Repositories/messages.repositories";
import { Types } from "mongoose";
import { getIo } from "../../../Gateways";
import { groupMessageMetaDataType, signleMessageMetaDataType } from "../../../Common";

export class ChatService {
  // sayHello(data: string) {
  //   console.log(data);
  // }
  private conversationRepository: ConversationRepository = new ConversationRepository();
  private messageRepository: MessageRepository = new MessageRepository();

  async joinPrivateChat(socket: Socket, targetUserId: Types.ObjectId) {
    let conversation = await this.conversationRepository.findOneDocument({
      type: "direct",
      members: { $all: [socket.data.userId, targetUserId] },
    });
    if (!conversation) {
      conversation = await this.conversationRepository.createNewDocument({
        type: "direct",
        members: [socket.data.userId, targetUserId],
      });
    }
    socket.join(conversation._id.toString());
    return conversation;
  }

  async sendPrivateMessage(socket: Socket, data: signleMessageMetaDataType) {
    const { text, targetUserId } = data;
    const conversation = await this.joinPrivateChat(socket, targetUserId);
    const message = await this.messageRepository.createNewDocument({
      text,
      conversationId: conversation._id,
      senderId: socket.data.userId,
    });

    getIo()?.to(conversation._id.toString()).emit("message-sent", message);
  }

  async getConversationMessages(socket: Socket, targetUserId: Types.ObjectId) {
    const conversation = await this.joinPrivateChat(socket, targetUserId);
    const messages = await this.messageRepository.findDocuments({ conversationId: conversation._id });
    socket.emit("chat-history", messages);
  }

  async joinChatGroup(socket: Socket, targetGroupId: Types.ObjectId) {
    let conversation = await this.conversationRepository.findOneDocument({
      type: "group",
      _id: targetGroupId,
    });
    if (conversation) socket.join(conversation._id.toString());
    return conversation;
  }

  async sendGroupMessage(socket: Socket, data: groupMessageMetaDataType) {
    const { text, targetGroupId } = data;
    const conversation = await this.joinChatGroup(socket, targetGroupId);
    //create message
    const message = await this.messageRepository.createNewDocument({
      text,
      senderId: socket.data.userId,
      conversationId: conversation?._id,
    });
    if (conversation) getIo()?.to(conversation?._id.toString()).emit("message-sent", message);
  }

  async getGroupHistory(socket: Socket, targetGroupId: Types.ObjectId) {
    const messages = await this.messageRepository.findDocuments({
      conversationId: targetGroupId,
    });
    socket.emit("group-chat-history", messages);
  }
}
