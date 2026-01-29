import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post as HttpPost,
  Patch,
  Delete,
  Query,
  UseGuards,
  Request,
} from "@nestjs/common";
import { PostsService } from "./posts.service";
import { CreatePostDto, UpdatePostDto } from "./dto";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";

@Controller("posts")
export class PostsController {
  constructor(private readonly service: PostsService) {}

  @Get()
  list(
    @Query("categoryId") categoryId?: number,
    @Query("tagIds") tagIdsStr?: string,
    @Query("keyword") keyword?: string,
    @Query("page") page = "1",
    @Query("pageSize") pageSize = "10"
  ) {
    const tagIds = tagIdsStr
      ? tagIdsStr
          .split(",")
          .map((x) => Number(x))
          .filter(Boolean)
      : undefined;
    return this.service.list({
      categoryId: categoryId ? Number(categoryId) : undefined,
      tagIds,
      keyword,
      page: Number(page),
      pageSize: Number(pageSize),
    });
  }

  @Get(":id")
  detail(@Param("id", ParseIntPipe) id: number) {
    return this.service.findOne(id);
  }

  @Get("user/:userId")
  listByUser(
    @Param("userId", ParseIntPipe) userId: number,
    @Query("page") page = "1",
    @Query("pageSize") pageSize = "10",
    @Query("sort") sort: "latest" | "hot" = "latest"
  ) {
    return this.service.listByUser(userId, {
      page: Number(page),
      pageSize: Number(pageSize),
      sort,
    });
  }

  @UseGuards(JwtAuthGuard)
  @HttpPost()
  create(@Request() req: any, @Body() dto: CreatePostDto) {
    return this.service.create(req.user.userId, dto);
  }

  @UseGuards(JwtAuthGuard)
  @Patch(":id")
  update(
    @Request() req: any,
    @Param("id", ParseIntPipe) id: number,
    @Body() dto: UpdatePostDto
  ) {
    return this.service.update(id, req.user.userId, dto);
  }

  @UseGuards(JwtAuthGuard)
  @Delete(":id")
  delete(@Request() req: any, @Param("id", ParseIntPipe) id: number) {
    return this.service.delete(id, req.user.userId);
  }
}
