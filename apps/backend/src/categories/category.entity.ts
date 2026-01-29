import { Column, CreateDateColumn, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Entity({ name: "categories" })
export class Category {
  @PrimaryGeneratedColumn()
  id: number;

  @Index({ unique: true })
  @Column({ length: 80 })
  name: string;

  @Index({ unique: true })
  @Column({ length: 120 })
  slug: string;

  @CreateDateColumn({ name: "created_at" })
  createdAt: Date;
}
