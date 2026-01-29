import { Injectable, Inject, forwardRef, HttpStatus } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { Conversation } from "./entities/conversation.entity";
import { Message } from "./entities/message.entity";
import { User } from "../users/user.entity";
import { UsersService } from "../users/users.service";
import { ChatGateway } from "./chat.gateway";
import { BusinessException, ErrorCodes } from "../common/exceptions";

@Injectable()
export class ChatService {
  constructor(
    @InjectRepository(Conversation)
    private conversationRepo: Repository<Conversation>,
    @InjectRepository(Message)
    private messageRepo: Repository<Message>,
    @InjectRepository(User)
    private userRepo: Repository<User>,
    @Inject(forwardRef(() => UsersService))
    private usersService: UsersService,
    @Inject(forwardRef(() => ChatGateway))
    private chatGateway: ChatGateway
  ) {}

  async getConversations(userId: number) {
    // Find all conversations
    const conversations = await this.conversationRepo.find({
      where: [{ user1Id: userId }, { user2Id: userId }],
      order: { lastMessageAt: "DESC" },
      relations: ["user1", "user2"],
    });

    // Get unread counts for each conversation
    const unreadCounts = await this.messageRepo
      .createQueryBuilder("message")
      .select("message.conversationId", "conversationId")
      .addSelect("COUNT(*)", "count")
      .where("message.senderId != :userId", { userId })
      .andWhere("message.isRead = :isRead", { isRead: false })
      .andWhere("message.conversationId IN (:...ids)", {
        ids:
          conversations.map((c) => c.id).length > 0
            ? conversations.map((c) => c.id)
            : [-1],
      })
      .groupBy("message.conversationId")
      .getRawMany();

    // Map counts to dictionary
    const countMap = new Map<number, number>();
    unreadCounts.forEach((row) => {
      countMap.set(row.conversationId, parseInt(row.count, 10));
    });

    // Attach count to conversation
    return conversations.map((c) => ({
      ...c,
      unreadCount: countMap.get(c.id) || 0,
    }));
  }

  async getMessages(conversationId: number, limit = 50, offset = 0) {
    return this.messageRepo.find({
      where: { conversationId },
      order: { createdAt: "ASC" },
      take: limit,
      skip: offset,
      relations: ["sender"],
    });
  }

  async getOrCreateConversation(user1Id: number, user2Id: number) {
    const u1 = Math.min(user1Id, user2Id);
    const u2 = Math.max(user1Id, user2Id);

    let conv = await this.conversationRepo.findOne({
      where: { user1Id: u1, user2Id: u2 },
      relations: ["user1", "user2"],
    });

    if (!conv) {
      conv = this.conversationRepo.create({
        user1Id: u1,
        user2Id: u2,
        lastMessageAt: new Date(),
      });
      await this.conversationRepo.save(conv);
      conv = (await this.conversationRepo.findOne({
        where: { id: conv.id },
        relations: ["user1", "user2"],
      })) as Conversation;
    }
    return conv;
  }

  async sendMessage(
    senderId: number,
    receiverId: number,
    content: string,
    type: "text" | "image" = "text"
  ) {
    const conv = await this.getOrCreateConversation(senderId, receiverId);

    // Restriction Logic
    // 1. Check if I am following the receiver
    const isFollowing = await this.usersService.isFollowing(
      senderId,
      receiverId
    );

    // 2. If NOT following, check restrictions
    if (!isFollowing) {
      // Check if receiver (partner) has ever sent a message in this conversation
      // If partner has sent messages, it means they replied or initiated, restriction lifted (mutual chat)
      const partnerMsgCount = await this.messageRepo.count({
        where: { conversationId: conv.id, senderId: receiverId },
      });

      if (partnerMsgCount === 0) {
        // Partner hasn't replied yet.
        // Check how many messages I have sent
        const myMsgCount = await this.messageRepo.count({
          where: { conversationId: conv.id, senderId: senderId },
        });

        if (myMsgCount >= 1) {
          throw BusinessException.forbidden(ErrorCodes.CHAT_LIMIT_EXCEEDED);
        }
      }
    }

    // Create message
    const msg = this.messageRepo.create({
      conversationId: conv.id,
      senderId,
      content,
      type,
      isRead: false,
    });
    const savedMsg = await this.messageRepo.save(msg);

    // Update conversation
    conv.lastMessageContent = type === "image" ? "[图片]" : content;
    conv.lastMessageAt = new Date();
    await this.conversationRepo.save(conv);

    const fullMsg = await this.messageRepo.findOne({
      where: { id: savedMsg.id },
      relations: ["sender"],
    });
    return fullMsg;
  }

  async getUnreadCount(userId: number): Promise<number> {
    // Count messages where:
    // 1. The message is NOT sent by me (senderId != userId)
    // 2. The message is NOT read (isRead = false)
    // 3. The message belongs to a conversation where I am a participant
    // Using QueryBuilder for efficient join
    const count = await this.messageRepo
      .createQueryBuilder("message")
      .innerJoin("message.conversation", "conversation")
      .where("message.senderId != :userId", { userId })
      .andWhere("message.isRead = :isRead", { isRead: false })
      .andWhere(
        "(conversation.user1Id = :userId OR conversation.user2Id = :userId)",
        { userId }
      )
      .getCount();

    return count;
    return count;
  }

  async markAsRead(userId: number, conversationId: number) {
    // Update all messages in this conversation
    // where sender is NOT me (i.e. I am the recipient)
    // and isRead is false
    const result = await this.messageRepo
      .createQueryBuilder()
      .update(Message)
      .set({ isRead: true })
      .where("conversationId = :conversationId", { conversationId })
      .andWhere("senderId != :userId", { userId })
      .andWhere("isRead = :isRead", { isRead: false })
      .execute();

    if (result.affected && result.affected > 0) {
      // Notify via socket
      this.chatGateway.notifyMessagesRead(conversationId, userId);
    }

    return { success: true, updated: result.affected };
  }
}
