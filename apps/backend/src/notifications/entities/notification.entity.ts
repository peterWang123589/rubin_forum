import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from "typeorm";
import { User } from "../../users/user.entity";

export enum NotificationType {
  COMMENT_REPLY = "COMMENT_REPLY", // Reply to user's comment
  POST_COMMENT = "POST_COMMENT", // Comment on user's post
  NEW_FOLLOWER = "NEW_FOLLOWER", // User followed
  SYSTEM = "SYSTEM", // System message
  LIKE = "LIKE", // Like on post/comment
  DM = "DM", // New DM message (optional, might be handled by chat module)
}

@Entity("notifications")
@Index(["recipient", "isRead"]) // Optimization for unread count
export class Notification {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({
    type: "enum",
    enum: NotificationType,
  })
  type: NotificationType;

  // The actor (who commented, who followed)
  @ManyToOne(() => User, { onDelete: "CASCADE" })
  @JoinColumn({ name: "senderId" })
  sender: User;

  @Column()
  senderId: number;

  // The receiver (who gets the notification)
  @ManyToOne(() => User, { onDelete: "CASCADE" })
  @JoinColumn({ name: "recipientId" })
  recipient: User;

  @Column()
  recipientId: number;

  // ID of the related entity (Post ID, Comment ID, etc.)
  @Column({ nullable: true })
  relatedEntityId: number;

  // Additional context (e.g. comment content snippet)
  @Column({ nullable: true })
  content: string;

  @Column({ default: false })
  isRead: boolean;

  @CreateDateColumn()
  createdAt: Date;
}
