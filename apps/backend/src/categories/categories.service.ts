import { Injectable, ConflictException, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { Category } from "./category.entity";
import { CreateCategoryDto, UpdateCategoryDto } from "./dto";

@Injectable()
export class CategoriesService {
  constructor(
    @InjectRepository(Category)
    private readonly repo: Repository<Category>
  ) {}

  async create(dto: CreateCategoryDto) {
    const exists = await this.repo.findOne({ where: [{ name: dto.name }, { slug: dto.slug }] });
    if (exists) throw new ConflictException("分类已存在");
    const cat = this.repo.create(dto);
    return this.repo.save(cat);
  }

  async update(id: number, dto: UpdateCategoryDto) {
    const cat = await this.repo.findOne({ where: { id } });
    if (!cat) throw new NotFoundException("分类不存在");
    Object.assign(cat, dto);
    return this.repo.save(cat);
  }

  async findAll() {
    return this.repo.find({ order: { id: "ASC" } });
  }
}
