import { Controller, Get, Post, Param, Req, UseGuards } from "@nestjs/common";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { ChatService } from "./chat.service";
import { Request } from "express";

type AuthRequest = Request & { user: { userId: number } };

@Controller("chat")
export class ChatController {
  constructor(private readonly chatService: ChatService) {}

  @Get("ping")
  async ping() {
    return "pong";
  }

  @UseGuards(JwtAuthGuard)
  @Get("conversations")
  async getConversations(@Req() req: AuthRequest) {
    return this.chatService.getConversations(req.user.userId);
  }

  @UseGuards(JwtAuthGuard)
  @Get("conversations/:id/messages")
  async getMessages(@Param("id") conversationId: string) {
    return this.chatService.getMessages(Number(conversationId));
  }

  @UseGuards(JwtAuthGuard)
  @Get("stats")
  async getStats(@Req() req: AuthRequest) {
    const unreadCount = await this.chatService.getUnreadCount(req.user.userId);
    return { unreadCount };
  }

  @UseGuards(JwtAuthGuard)
  @Post("conversations/:id/read")
  async markAsRead(
    @Param("id") conversationId: string,
    @Req() req: AuthRequest
  ) {
    return this.chatService.markAsRead(req.user.userId, Number(conversationId));
  }
}
