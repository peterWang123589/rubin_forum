import { Column, CreateDateColumn, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Entity({ name: "post_tags" })
@Index(["postId", "tagId"], { unique: true })
export class PostTag {
  @PrimaryGeneratedColumn()
  id: number;

  @Index()
  @Column({ name: "post_id" })
  postId: number;

  @Index()
  @Column({ name: "tag_id" })
  tagId: number;

  @CreateDateColumn({ name: "created_at" })
  createdAt: Date;
}
