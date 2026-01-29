import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from "typeorm";
import { User } from "./user.entity";

@Entity("follows")
@Index(["followerId", "followingId"], { unique: true })
export class Follow {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  followerId: number;

  @Column()
  followingId: number;

  @CreateDateColumn()
  createdAt: Date;

  // Logical Relations (No Physical Foreign Key)
  @ManyToOne(() => User, (user) => user.following, {
    createForeignKeyConstraints: false, // Disable physical FK constraint
  })
  @JoinColumn({ name: "followerId" })
  follower: User;

  @ManyToOne(() => User, (user) => user.followers, {
    createForeignKeyConstraints: false, // Disable physical FK constraint
  })
  @JoinColumn({ name: "followingId" })
  following: User;
}
