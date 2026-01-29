import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
  Req,
  UseGuards,
} from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";
import { CommentsService } from "./comments.service";
import { CreateCommentDto } from "./dto/create-comment.dto";

@Controller("comments")
export class CommentsController {
  constructor(private readonly commentsService: CommentsService) {}

  @Post()
  @UseGuards(AuthGuard("jwt"))
  create(@Body() createCommentDto: CreateCommentDto, @Req() req: any) {
    return this.commentsService.create(createCommentDto, req.user);
  }

  @Get()
  findAll(
    @Query("postId") postId: string,
    @Query("page") page: string = "1",
    @Query("limit") limit: string = "20"
  ) {
    return this.commentsService.findAll(+postId, +page, +limit);
  }

  @Get(":id/replies")
  findReplies(
    @Param("id") id: string,
    @Query("page") page: string = "1",
    @Query("limit") limit: string = "10"
  ) {
    return this.commentsService.findReplies(+id, +page, +limit);
  }

  @Get(":id")
  findOne(@Param("id") id: string) {
    return this.commentsService.findOne(+id);
  }

  @Post(":id/like")
  @UseGuards(AuthGuard("jwt"))
  like(@Param("id") id: string) {
    return this.commentsService.like(+id);
  }

  @Post(":id/pin")
  @UseGuards(AuthGuard("jwt"))
  pin(@Param("id") id: string, @Req() req: any) {
    return this.commentsService.togglePin(+id, req.user.userId);
  }

  @Post(":id/delete")
  @UseGuards(AuthGuard("jwt"))
  remove(@Param("id") id: string, @Req() req: any) {
    return this.commentsService.remove(+id, req.user.userId);
  }
}
