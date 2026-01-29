import {
  Injectable,
  ForbiddenException,
  NotFoundException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository, In, Like } from "typeorm";
import { Post } from "./post.entity";
import { PostTag } from "./post-tag.entity";
import { User } from "../users/user.entity";
import { CreatePostDto, UpdatePostDto } from "./dto";

@Injectable()
export class PostsService {
  constructor(
    @InjectRepository(Post)
    private readonly postsRepo: Repository<Post>,
    @InjectRepository(PostTag)
    private readonly postTagsRepo: Repository<PostTag>,
    @InjectRepository(User)
    private readonly usersRepo: Repository<User>
  ) {}

  async create(authorId: number, dto: CreatePostDto) {
    const post = this.postsRepo.create({ ...dto, authorId });
    const saved = await this.postsRepo.save(post);
    await this.syncTags(saved.id, dto.tags || []);
    return this.findOne(saved.id);
  }

  async update(id: number, authorId: number, dto: UpdatePostDto) {
    const post = await this.postsRepo.findOne({ where: { id } });
    if (!post) throw new NotFoundException("帖子不存在");
    if (post.authorId !== authorId)
      throw new ForbiddenException("无权操作该帖子");
    Object.assign(post, dto);
    await this.postsRepo.save(post);
    if (dto.tags) {
      await this.syncTags(id, dto.tags);
    }
    return this.findOne(id);
  }

  async findOne(id: number) {
    const post = await this.postsRepo.findOne({ where: { id } });
    if (!post) throw new NotFoundException("帖子不存在");
    const tags = await this.postTagsRepo.find({ where: { postId: id } });
    const author = await this.usersRepo.findOne({
      where: { id: post.authorId },
    });
    return {
      ...post,
      tagIds: tags.map((t) => t.tagId),
      author: author ? { id: author.id, username: author.username } : null,
    };
  }

  async list(params: {
    categoryId?: number;
    tagIds?: number[];
    keyword?: string;
    page?: number;
    pageSize?: number;
  }) {
    const { categoryId, tagIds, keyword, page = 1, pageSize = 10 } = params;
    const where: any = {};
    if (categoryId) where.categoryId = categoryId;
    if (keyword) {
      where.title = Like(`%${keyword}%`);
    }
    const [items, total] = await this.postsRepo.findAndCount({
      where,
      order: { createdAt: "DESC" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    });
    let filtered = items;
    if (tagIds?.length) {
      const postIds = items.map((p) => p.id);
      if (postIds.length) {
        const matched = await this.postTagsRepo.find({
          where: { postId: In(postIds), tagId: In(tagIds) },
        });
        const keep = new Set(matched.map((m) => m.postId));
        filtered = items.filter((p) => keep.has(p.id));
      } else {
        filtered = [];
      }
    }
    // 为每个帖子附加 tagIds
    const postIds = filtered.map((p) => p.id);
    const allPostTags = postIds.length
      ? await this.postTagsRepo.find({ where: { postId: In(postIds) } })
      : [];
    const tagMap = new Map<number, number[]>();
    for (const pt of allPostTags) {
      if (!tagMap.has(pt.postId)) tagMap.set(pt.postId, []);
      tagMap.get(pt.postId)!.push(pt.tagId);
    }
    // 获取所有作者信息
    const authorIds = [...new Set(filtered.map((p) => p.authorId))];
    const authors = authorIds.length
      ? await this.usersRepo.find({ where: { id: In(authorIds) } })
      : [];
    const authorMap = new Map(
      authors.map((u) => [u.id, { id: u.id, username: u.username }])
    );
    const itemsWithTags = filtered.map((p) => ({
      ...p,
      tagIds: tagMap.get(p.id) || [],
      author: authorMap.get(p.authorId) || null,
    }));
    return { items: itemsWithTags, total, page, pageSize };
  }

  async listByUser(
    userId: number,
    params: { page?: number; pageSize?: number; sort?: "latest" | "hot" }
  ) {
    const { page = 1, pageSize = 10, sort = "latest" } = params;
    const order: any =
      sort === "hot" ? { viewCount: "DESC" } : { createdAt: "DESC" };

    const [items, total] = await this.postsRepo.findAndCount({
      where: { authorId: userId },
      order,
      skip: (page - 1) * pageSize,
      take: pageSize,
    });

    // Attach tagIds to each post
    const postIds = items.map((p) => p.id);
    const allPostTags = postIds.length
      ? await this.postTagsRepo.find({ where: { postId: In(postIds) } })
      : [];
    const tagMap = new Map<number, number[]>();
    for (const pt of allPostTags) {
      if (!tagMap.has(pt.postId)) tagMap.set(pt.postId, []);
      tagMap.get(pt.postId)!.push(pt.tagId);
    }

    const itemsWithTags = items.map((p) => ({
      ...p,
      tagIds: tagMap.get(p.id) || [],
    }));

    return { items: itemsWithTags, total, page, pageSize };
  }

  async delete(id: number, userId: number) {
    const post = await this.postsRepo.findOne({ where: { id } });
    if (!post) throw new NotFoundException("帖子不存在");
    if (post.authorId !== userId)
      throw new ForbiddenException("无权删除该帖子");
    await this.postTagsRepo.delete({ postId: id });
    await this.postsRepo.delete(id);
    return { success: true };
  }

  private async syncTags(postId: number, tagIds: number[]) {
    await this.postTagsRepo.delete({ postId });
    if (!tagIds.length) return;
    const rows = tagIds.map((tagId) =>
      this.postTagsRepo.create({ postId, tagId })
    );
    await this.postTagsRepo.insert(rows);
  }
}
