import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { Notification, NotificationType } from "./entities/notification.entity";
import { ChatGateway } from "../chat/chat.gateway";

@Injectable()
export class NotificationsService {
  constructor(
    @InjectRepository(Notification)
    private notificationsRepository: Repository<Notification>,
    private chatGateway: ChatGateway
  ) {}

  async create(data: {
    type: NotificationType;
    senderId: number;
    recipientId: number;
    relatedEntityId?: number;
    content?: string;
  }) {
    if (data.senderId === data.recipientId) return; // Don't notify self

    const notification = this.notificationsRepository.create(data);
    const saved = await this.notificationsRepository.save(notification);

    // Fetch the saved notification with relations to ensure real-time push has all data (like sender avatar)
    const fullNotification = await this.notificationsRepository.findOne({
      where: { id: saved.id },
      relations: ["sender"],
    });

    // Real-time push via Socket.IO
    // Emit to "user_{recipientId}" room
    this.chatGateway.server
      .to(`user_${data.recipientId}`)
      .emit("newNotification", fullNotification);

    return fullNotification;
  }

  async findAll(userId: number, type?: NotificationType) {
    const query = this.notificationsRepository
      .createQueryBuilder("notification")
      .leftJoinAndSelect("notification.sender", "sender")
      .where("notification.recipientId = :userId", { userId })
      .orderBy("notification.createdAt", "DESC");

    if (type) {
      query.andWhere("notification.type = :type", { type });
    }

    return query.getMany();
  }

  async getStats(userId: number) {
    const stats = await this.notificationsRepository
      .createQueryBuilder("notification")
      .select("notification.type", "type")
      .addSelect("COUNT(*)", "count")
      .where("notification.recipientId = :userId", { userId })
      .andWhere("notification.isRead = :isRead", { isRead: false })
      .groupBy("notification.type")
      .getRawMany();

    // Transform to friendly object
    // e.g. [{ type: 'NEW_FOLLOWER', count: '2' }] -> { NEW_FOLLOWER: 2 }
    const result = {
      total: 0,
      counts: {} as Record<string, number>,
    };

    stats.forEach((item) => {
      const count = Number(item.count);
      result.counts[item.type] = count;
      result.total += count;
    });

    return result;
  }

  async markAsRead(userId: number, type?: NotificationType) {
    const query = this.notificationsRepository
      .createQueryBuilder()
      .update(Notification)
      .set({ isRead: true })
      .where("recipientId = :userId", { userId })
      .andWhere("isRead = :isRead", { isRead: false });

    if (type) {
      query.andWhere("type = :type", { type });
    }

    await query.execute();
    return { success: true };
  }
  async clear(userId: number, type?: NotificationType) {
    const query = this.notificationsRepository
      .createQueryBuilder()
      .delete()
      .from(Notification)
      .where("recipientId = :userId", { userId });

    if (type) {
      query.andWhere("type = :type", { type });
    }

    await query.execute();
    return { success: true };
  }

  async markOneAsRead(notificationId: number, userId: number) {
    const result = await this.notificationsRepository.update(
      { id: notificationId, recipientId: userId, isRead: false },
      { isRead: true }
    );
    return { success: (result.affected ?? 0) > 0 };
  }

  async removeNotification(
    senderId: number,
    recipientId: number,
    type: NotificationType
  ) {
    await this.notificationsRepository.delete({
      senderId,
      recipientId,
      type,
    });

    // Notify recipient to remove from UI in real-time
    this.chatGateway.server
      .to(`user_${recipientId}`)
      .emit("notificationDeleted", { senderId, type });
  }
}
