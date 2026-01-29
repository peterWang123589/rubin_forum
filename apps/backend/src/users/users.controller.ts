import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Req,
  UseGuards,
} from "@nestjs/common";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { UsersService } from "./users.service";
import { UpdateProfileDto } from "./dto/update-profile.dto";
import { Request } from "express";
import { BusinessException, ErrorCodes } from "../common/exceptions";

type AuthRequest = Request & { user: { userId: number } };

@Controller("users")
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @UseGuards(JwtAuthGuard)
  @Get("me")
  async me(@Req() req: AuthRequest) {
    const user = await this.usersService.findById(req.user.userId);
    return this.mapUser(user);
  }

  @UseGuards(JwtAuthGuard)
  @Patch("me")
  async updateProfile(@Req() req: AuthRequest, @Body() dto: UpdateProfileDto) {
    const updated = await this.usersService.updateProfile(req.user.userId, dto);
    return this.mapUser(updated);
  }

  /**
   * 获取指定用户的公开资料（不需要登录）
   * GET /users/:id
   */
  @Get(":id")
  async getProfile(@Param("id") id: string) {
    const user = await this.usersService.findById(Number(id));
    if (!user) {
      throw BusinessException.notFound(ErrorCodes.USER_NOT_FOUND);
    }
    return this.mapUser(user);
  }

  @UseGuards(JwtAuthGuard)
  @Get(":id/is-following")
  async checkIsFollowing(
    @Req() req: AuthRequest,
    @Param("id") targetId: string
  ) {
    const targetUserId = Number(targetId);
    const [isFollowing, targetUser] = await Promise.all([
      this.usersService.isFollowing(req.user.userId, targetUserId),
      this.usersService.findById(targetUserId),
    ]);

    return {
      isFollowing,
      followerCount: targetUser?.followerCount || 0,
      followingCount: targetUser?.followingCount || 0,
    };
  }

  @UseGuards(JwtAuthGuard)
  @Post(":id/follow")
  async follow(@Req() req: AuthRequest, @Param("id") targetId: string) {
    return this.usersService.followUser(req.user.userId, Number(targetId));
  }

  @UseGuards(JwtAuthGuard)
  @Delete(":id/follow")
  async unfollow(@Req() req: AuthRequest, @Param("id") targetId: string) {
    return this.usersService.unfollowUser(req.user.userId, Number(targetId));
  }

  private mapUser(user: any) {
    if (!user) return null;
    const { passwordHash, ...rest } = user;
    return rest;
  }
}
