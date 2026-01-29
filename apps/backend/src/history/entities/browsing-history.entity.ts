import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
  Unique,
} from "typeorm";
import { User } from "../../users/user.entity";
import { Post } from "../../posts/post.entity";

@Entity({ name: "browsing_history" })
@Unique(["userId", "postId"]) // 每个用户对每篇文章只有一条记录
export class BrowsingHistory {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: "user_id" })
  userId: number;

  @Column({ name: "post_id" })
  postId: number;

  @Column({
    name: "viewed_at",
    type: "datetime",
    default: () => "CURRENT_TIMESTAMP",
  })
  @Index()
  viewedAt: Date;

  @UpdateDateColumn({ name: "updated_at" })
  updatedAt: Date;

  @ManyToOne(() => User)
  @JoinColumn({ name: "user_id" })
  user: User;

  @ManyToOne(() => Post, { onDelete: "CASCADE" })
  @JoinColumn({ name: "post_id" })
  post: Post;
}
