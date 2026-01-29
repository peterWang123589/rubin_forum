import { Body, Controller, Get, Post, Patch, Param, ParseIntPipe, UseGuards } from "@nestjs/common";
import { TagsService } from "./tags.service";
import { CreateTagDto, UpdateTagDto } from "./dto";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";

@Controller("tags")
export class TagsController {
  constructor(private readonly service: TagsService) {}

  @Get()
  list() {
    return this.service.findAll();
  }

  @UseGuards(JwtAuthGuard)
  @Post()
  create(@Body() dto: CreateTagDto) {
    return this.service.create(dto);
  }

  @UseGuards(JwtAuthGuard)
  @Patch(":id")
  update(@Param("id", ParseIntPipe) id: number, @Body() dto: UpdateTagDto) {
    return this.service.update(id, dto);
  }
}
