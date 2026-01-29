import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
  OneToMany,
  ManyToOne,
  JoinColumn,
} from "typeorm";
import { Comment } from "../comments/comment.entity";
import { User } from "../users/user.entity";

@Entity({ name: "posts" })
export class Post {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 200 })
  title: string;

  @Column({ type: "longtext" })
  content: string;

  @Column({ name: "raw_content", type: "longtext", nullable: true })
  rawContent?: string;

  @Column({ length: 10, default: "rich" })
  format: "rich" | "markdown";

  @Column({ name: "cover_url", nullable: true })
  coverUrl?: string;

  @Column({ name: "attachments", type: "json", nullable: true })
  attachments?: any[];

  @Index()
  @Column({ name: "category_id", nullable: true })
  categoryId?: number;

  @Index()
  @Column({ name: "author_id" })
  authorId: number;

  @Column({ name: "view_count", default: 0 })
  viewCount: number;

  @Column({ name: "like_count", default: 0 })
  likeCount: number;

  @CreateDateColumn({ name: "created_at" })
  createdAt: Date;

  @UpdateDateColumn({ name: "updated_at" })
  updatedAt: Date;

  @ManyToOne(() => User)
  @JoinColumn({ name: "author_id" })
  author: User;

  @OneToMany(() => Comment, (comment) => comment.post)
  comments: Comment[];
}
