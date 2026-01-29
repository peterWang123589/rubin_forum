import {
  Controller,
  Get,
  Post,
  Delete,
  Param,
  Query,
  UseGuards,
  Req,
} from "@nestjs/common";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { HistoryService } from "./history.service";

interface AuthRequest extends Request {
  user: { userId: number; username: string };
}

@UseGuards(JwtAuthGuard)
@Controller("history")
export class HistoryController {
  constructor(private readonly historyService: HistoryService) {}

  @Post(":postId")
  async record(@Req() req: AuthRequest, @Param("postId") postId: string) {
    console.log(`[History] Recording: user ${req.user.userId}, post ${postId}`);
    return this.historyService.record(req.user.userId, Number(postId));
  }

  @Get()
  async findAll(@Req() req: AuthRequest, @Query("keyword") keyword?: string) {
    console.log(`[History] Fetching: user ${req.user.userId}`);
    return this.historyService.findAll(req.user.userId, keyword);
  }

  @Delete()
  async clearAll(@Req() req: AuthRequest) {
    return this.historyService.clearAll(req.user.userId);
  }
}
