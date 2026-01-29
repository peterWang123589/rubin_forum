import {
  Injectable,
  ConflictException,
  NotFoundException,
  forwardRef,
  Inject,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import * as bcrypt from "bcrypt";
import { User } from "./user.entity";
import { Follow } from "./follow.entity";
import { CreateUserDto } from "./dto/create-user.dto";
import { NotificationsService } from "../notifications/notifications.service";
import { NotificationType } from "../notifications/entities/notification.entity";

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
    @InjectRepository(Follow)
    private followRepository: Repository<Follow>,
    @Inject(forwardRef(() => NotificationsService))
    private notificationsService: NotificationsService
  ) {}

  async followUser(followerId: number, followingId: number) {
    if (followerId === followingId) {
      throw new ConflictException("Cannot follow yourself");
    }

    // Check if user exists (optional if we trust ID, but good for safety)
    const target = await this.usersRepository.findOneBy({ id: followingId });
    if (!target) throw new NotFoundException("User not found");

    // Check existing
    const existing = await this.followRepository.findOne({
      where: { followerId, followingId },
    });
    if (existing) return existing; // Already followed

    // Create follow
    const follow = this.followRepository.create({ followerId, followingId });
    await this.followRepository.save(follow);

    // Update counts (Atomically ideally, but simple increment here)
    await this.usersRepository.increment(
      { id: followingId },
      "followerCount",
      1
    );

    await this.usersRepository.increment(
      { id: followerId },
      "followingCount",
      1
    );

    // Create/Update Notification:
    // Clear old unread/read follower notification to avoid duplicates and bump to top
    await this.notificationsService.removeNotification(
      followerId,
      followingId,
      NotificationType.NEW_FOLLOWER
    );

    // Create Notification
    await this.notificationsService.create({
      type: NotificationType.NEW_FOLLOWER,
      senderId: followerId,
      recipientId: followingId,
      relatedEntityId: followerId, // Link to the follower's profile
      content: "started following you",
    });

    return follow;
  }

  async unfollowUser(followerId: number, followingId: number) {
    const result = await this.followRepository.delete({
      followerId,
      followingId,
    });
    if (result.affected && result.affected > 0) {
      await this.usersRepository.decrement(
        { id: followingId },
        "followerCount",
        1
      );
      await this.usersRepository.decrement(
        { id: followerId },
        "followingCount",
        1
      );

      // Clean up notification on unfollow
      await this.notificationsService.removeNotification(
        followerId,
        followingId,
        NotificationType.NEW_FOLLOWER
      );
    }
    return { success: true };
  }

  async isFollowing(followerId: number, followingId: number): Promise<boolean> {
    const count = await this.followRepository.count({
      where: { followerId, followingId },
    });
    return count > 0;
  }

  async findById(id: number): Promise<User | null> {
    return this.usersRepository.findOne({ where: { id } });
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.usersRepository.findOne({ where: { email } });
  }

  async findByUsername(username: string): Promise<User | null> {
    return this.usersRepository.findOne({ where: { username } });
  }

  async createUser(
    email: string,
    username: string,
    password: string
  ): Promise<User> {
    const existingEmail = await this.findByEmail(email);
    if (existingEmail) {
      throw new ConflictException("Email already registered");
    }
    const existingName = await this.findByUsername(username);
    if (existingName) {
      throw new ConflictException("Username already taken");
    }
    const passwordHash = await bcrypt.hash(password, 10);
    const user = this.usersRepository.create({ email, username, passwordHash });
    return this.usersRepository.save(user);
  }

  async validateUser(account: string, password: string): Promise<User> {
    const user =
      (await this.findByEmail(account)) || (await this.findByUsername(account));
    if (!user) {
      throw new NotFoundException("User not found");
    }
    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) {
      throw new NotFoundException("Invalid credentials");
    }
    return user;
  }

  async updatePassword(userId: number, newPassword: string) {
    const user = await this.usersRepository.findOne({ where: { id: userId } });
    if (!user) throw new NotFoundException("User not found");
    user.passwordHash = await bcrypt.hash(newPassword, 10);
    await this.usersRepository.save(user);
  }

  async updateProfile(
    userId: number,
    payload: { username?: string; avatarUrl?: string }
  ): Promise<User> {
    const user = await this.usersRepository.findOne({ where: { id: userId } });
    if (!user) throw new NotFoundException("User not found");

    if (payload.username && payload.username !== user.username) {
      const existingName = await this.findByUsername(payload.username);
      if (existingName && existingName.id !== userId) {
        throw new ConflictException("Username already taken");
      }
      user.username = payload.username;
    }

    if (payload.avatarUrl !== undefined) {
      user.avatarUrl = payload.avatarUrl;
    }

    return this.usersRepository.save(user);
  }
}
