import { Injectable, ConflictException, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { Tag } from "./tag.entity";
import { CreateTagDto, UpdateTagDto } from "./dto";
import { randomUUID } from "crypto";

@Injectable()
export class TagsService {
  constructor(
    @InjectRepository(Tag)
    private readonly repo: Repository<Tag>
  ) {}

  private toSlug(value: string) {
    const slug = value
      .trim()
      .toLowerCase()
      .replace(/\s+/g, "-")
      .replace(/[^a-z0-9\-]/g, "");
    // 非拉丁文字会被清空，这里用随机短码兜底，避免所有中文标签共用同一 slug
    return slug || `tag-${randomUUID().slice(0, 8)}`;
  }

  async create(dto: CreateTagDto) {
    const name = dto.name.trim();
    const slug = this.toSlug(dto.slug || dto.name);

    // 已存在则直接返回，避免重复
    const exists = await this.repo.findOne({ where: [{ name }, { slug }] });
    if (exists) return exists;

    // 使用原生 INSERT IGNORE 规避并发重复
    await this.repo.query(
      "INSERT IGNORE INTO tags (name, slug, created_at) VALUES (?, ?, NOW())",
      [name, slug]
    );

    const tag = await this.repo.findOne({ where: { slug } });
    if (!tag) throw new ConflictException("标签创建失败");
    return tag;
  }

  async update(id: number, dto: UpdateTagDto) {
    const tag = await this.repo.findOne({ where: { id } });
    if (!tag) throw new NotFoundException("标签不存在");
    Object.assign(tag, dto);
    return this.repo.save(tag);
  }

  async findAll() {
    return this.repo.find({ order: { id: "ASC" } });
  }
}
