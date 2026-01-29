import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { CommentsService } from "./comments.service";
import { CommentsController } from "./comments.controller";
import { UsersModule } from "../users/users.module";
import { Post } from "../posts/post.entity";
import { NotificationsModule } from "../notifications/notifications.module";
import { User } from "../users/user.entity";
import { Comment } from "./comment.entity";

@Module({
  imports: [
    TypeOrmModule.forFeature([Comment, Post]),
    UsersModule, // For author info if needed
    NotificationsModule,
  ],
  controllers: [CommentsController],
  providers: [CommentsService],
})
export class CommentsModule {}
