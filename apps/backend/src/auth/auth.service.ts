import {
  Injectable,
  UnauthorizedException,
  ConflictException,
} from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { ConfigService } from "@nestjs/config";
import { UsersService } from "../users/users.service";
import { RegisterDto } from "./dto/register.dto";
import { LoginDto } from "./dto/login.dto";
import { MailService } from "./mail.service";
import { randomUUID } from "crypto";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { PasswordResetToken } from "./password-reset.entity";

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    private readonly config: ConfigService,
    private readonly mail: MailService,
    @InjectRepository(PasswordResetToken)
    private readonly resetRepo: Repository<PasswordResetToken>
  ) {}

  async register(dto: RegisterDto) {
    try {
      const user = await this.usersService.createUser(
        dto.email,
        dto.username,
        dto.password
      );
      return this.buildTokens(user);
    } catch (e: any) {
      if (e instanceof ConflictException) throw e;
      throw e;
    }
  }

  async login(dto: LoginDto) {
    const user = await this.usersService.validateUser(
      dto.account,
      dto.password
    );
    return this.buildTokens(user);
  }

  async refresh(refreshToken: string) {
    try {
      const payload = await this.jwtService.verifyAsync(refreshToken, {
        secret: this.config.get<string>("JWT_REFRESH_SECRET"),
      });
      const user = await this.usersService.findById(payload.sub);
      if (!user) {
        throw new UnauthorizedException("User not found");
      }
      return this.buildTokens(user);
    } catch (e: any) {
      // If it's a known NestJS HTTP exception (e.g. User not found), rethrow it
      if (e instanceof UnauthorizedException) throw e;

      // If it's a JWT error, throw Unauthorized
      if (e.name === "JsonWebTokenError" || e.name === "TokenExpiredError") {
        throw new UnauthorizedException("Invalid refresh token");
      }

      // For other errors (database connection, etc.), rethrow or throw 500
      // Rethrowing will result in 500 Internal Server Error, which will NOT trigger frontend logout.
      throw e;
    }
  }

  async requestReset(email: string) {
    const user = await this.usersService.findByEmail(email);
    if (!user) {
      // 避免暴露用户信息，直接返回成功
      return { ok: true };
    }
    const token = randomUUID();
    const expires = new Date(Date.now() + 30 * 60 * 1000);
    const record = this.resetRepo.create({ token, user, expiresAt: expires });
    await this.resetRepo.save(record);
    const frontend = this.config.get<string>(
      "FRONTEND_URL",
      "http://localhost:5173"
    );
    const link = `${frontend}/reset?token=${token}`;
    await this.mail.sendResetMail(user.email, link);
    return { ok: true };
  }

  async resetPassword(token: string, newPassword: string) {
    const record = await this.resetRepo.findOne({ where: { token } });
    if (!record || record.used || record.expiresAt.getTime() < Date.now()) {
      throw new UnauthorizedException("无效或已过期的重置链接");
    }
    await this.usersService.updatePassword(record.user.id, newPassword);
    record.used = true;
    await this.resetRepo.save(record);
    return { ok: true };
  }

  private buildTokens(user: {
    id: number;
    email: string;
    username: string;
    avatarUrl?: string | null;
    followerCount?: number;
    followingCount?: number;
  }) {
    const accessPayload = {
      sub: user.id,
      email: user.email,
      username: user.username,
      avatarUrl: user.avatarUrl,
    };
    const refreshPayload = accessPayload;
    const accessToken = this.jwtService.sign(accessPayload, {
      secret: this.config.get<string>("JWT_ACCESS_SECRET"),
      expiresIn: this.config.get<string>("JWT_ACCESS_EXPIRES", "15m"),
    });
    const refreshToken = this.jwtService.sign(refreshPayload, {
      secret: this.config.get<string>("JWT_REFRESH_SECRET"),
      expiresIn: this.config.get<string>("JWT_REFRESH_EXPIRES", "7d"),
    });
    return {
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        avatarUrl: user.avatarUrl ?? null,
        followerCount: user.followerCount ?? 0,
        followingCount: user.followingCount ?? 0,
      },
      accessToken,
      refreshToken,
    };
  }
}
