import {
  Controller,
  Get,
  Put,
  Query,
  UseGuards,
  Request,
  Body,
  Delete,
  Param,
  ParseIntPipe,
} from "@nestjs/common";
import { NotificationsService } from "./notifications.service";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { NotificationType } from "./entities/notification.entity";

@Controller("notifications")
@UseGuards(JwtAuthGuard)
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @Get()
  findAll(@Request() req: any, @Query("type") type?: NotificationType) {
    return this.notificationsService.findAll(req.user.userId, type);
  }

  @Get("stats")
  getStats(@Request() req: any) {
    return this.notificationsService.getStats(req.user.userId);
  }

  // Mark single notification as read - must be before "read" to avoid route conflict
  @Put("mark/:id")
  markOneAsRead(@Request() req: any, @Param("id", ParseIntPipe) id: number) {
    return this.notificationsService.markOneAsRead(id, req.user.userId);
  }

  // Mark all notifications of a type as read
  @Put("read")
  markReader(@Request() req: any, @Body("type") type?: NotificationType) {
    return this.notificationsService.markAsRead(req.user.userId, type);
  }

  @Delete("clear")
  clear(@Request() req: any, @Query("type") type?: NotificationType) {
    return this.notificationsService.clear(req.user.userId, type);
  }
}
