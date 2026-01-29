import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from "typeorm";
import { User } from "../users/user.entity";
import { Post } from "../posts/post.entity";

@Entity({ name: "comments" })
export class Comment {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: "text" })
  content: string;

  @Column({ default: 0, type: "int" })
  likeCount: number;

  @Column({ default: 0, type: "int" })
  @Column({ default: 0, type: "int" })
  dislikeCount: number;

  @Column({ default: false })
  isTop: boolean;

  @Column({ type: "datetime", nullable: true })
  pinnedAt: Date | null;

  // Logical Links
  @Column({ name: "post_id", type: "int" })
  postId: number;

  @Column({ name: "author_id", type: "int" })
  authorId: number;

  @Column({ name: "parent_id", type: "int", nullable: true })
  parentId: number | null;

  @Column({ name: "root_id", type: "int", nullable: true })
  rootId: number | null;

  @Column({ name: "reply_to_user_id", type: "int", nullable: true })
  replyToUserId: number | null;

  // Relations (No Foreign Keys in DB)
  @ManyToOne(() => User, { createForeignKeyConstraints: false })
  @JoinColumn({ name: "author_id" })
  author: User;

  @ManyToOne(() => Post, { createForeignKeyConstraints: false })
  @JoinColumn({ name: "post_id" })
  post: Post;

  @ManyToOne(() => User, { createForeignKeyConstraints: false })
  @JoinColumn({ name: "reply_to_user_id" })
  replyToUser: User;

  // Self-referencing relations
  @ManyToOne(() => Comment, (comment) => comment.replies, {
    createForeignKeyConstraints: false,
  })
  @JoinColumn({ name: "parent_id" })
  parent: Comment;

  @OneToMany(() => Comment, (comment) => comment.parent)
  replies: Comment[];

  @CreateDateColumn({ name: "created_at" })
  createdAt: Date;

  @UpdateDateColumn({ name: "updated_at" })
  updatedAt: Date;
}
