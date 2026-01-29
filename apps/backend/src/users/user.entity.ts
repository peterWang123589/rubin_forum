import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
  OneToMany,
} from "typeorm";
import { Comment } from "../comments/comment.entity";
import { Follow } from "./follow.entity";

@Entity({ name: "users" })
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Index({ unique: true })
  @Column({ length: 160 })
  email: string;

  @Column({ length: 80 })
  username: string;

  @Column({ name: "avatar_url", type: "varchar", length: 300, nullable: true })
  avatarUrl?: string | null;

  @Column({ name: "password_hash", length: 200 })
  passwordHash: string;

  @Column({ type: "text", nullable: true })
  bio: string;

  @Column({ default: 1 })
  level: number;

  @Column("simple-array", { nullable: true })
  tags: string[];

  @Column({ default: 0 })
  followerCount: number;

  @Column({ default: 0 })
  followingCount: number;

  @CreateDateColumn({ name: "created_at" })
  createdAt: Date;

  @UpdateDateColumn({ name: "updated_at" })
  updatedAt: Date;

  @OneToMany(() => Comment, (comment) => comment.author)
  comments: Comment[];

  @OneToMany(() => Follow, (follow) => follow.follower)
  following: Follow[];

  @OneToMany(() => Follow, (follow) => follow.following)
  followers: Follow[];
}
