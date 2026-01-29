import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository, Like } from "typeorm";
import { BrowsingHistory } from "./entities/browsing-history.entity";

@Injectable()
export class HistoryService {
  constructor(
    @InjectRepository(BrowsingHistory)
    private readonly historyRepo: Repository<BrowsingHistory>
  ) {}

  /**
   * Record a post visit.
   * 每个用户对每篇文章只保留一条记录，更新最近浏览时间。
   */
  async record(userId: number, postId: number) {
    // 查找是否已有记录
    const existing = await this.historyRepo.findOne({
      where: { userId, postId },
    });

    if (existing) {
      // 更新浏览时间
      existing.viewedAt = new Date();
      return this.historyRepo.save(existing);
    }

    // 首次浏览 - 创建新记录
    const history = this.historyRepo.create({
      userId,
      postId,
      viewedAt: new Date(),
    });
    return this.historyRepo.save(history);
  }

  /**
   * Find history for user with post details, support keyword search on title.
   */
  async findAll(userId: number, keyword?: string) {
    const query = this.historyRepo
      .createQueryBuilder("history")
      .innerJoinAndSelect("history.post", "post")
      .leftJoinAndSelect("post.author", "author")
      .leftJoinAndSelect("post.comments", "comments")
      .where("history.userId = :userId", { userId })
      .orderBy("history.viewedAt", "DESC");

    if (keyword) {
      query.andWhere("post.title LIKE :keyword", { keyword: `%${keyword}%` });
    }

    return query.getMany();
  }

  async clearAll(userId: number) {
    await this.historyRepo.delete({ userId });
    return { success: true };
  }
}
