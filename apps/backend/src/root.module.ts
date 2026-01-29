import { Module } from "@nestjs/common";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { TypeOrmModule } from "@nestjs/typeorm";
import { AppController } from "./app.controller";
import { AppService } from "./app.service";
import { UsersModule } from "./users/users.module";
import { AuthModule } from "./auth/auth.module";
import { CategoriesModule } from "./categories/categories.module";
import { TagsModule } from "./tags/tags.module";
import { PostsModule } from "./posts/posts.module";
import { UploadModule } from "./upload/upload.module";
import { CommentsModule } from "./comments/comments.module";
import { ChatModule } from "./chat/chat.module";
import { NotificationsModule } from "./notifications/notifications.module";
import { HistoryModule } from "./history/history.module";
import { AppLoggerModule } from "./common/logger/logger.module";
import { HealthModule } from "./health/health.module";

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      // 根据环境加载对应的配置文件
      // 生产环境: .env.production > .env
      // 开发环境: .env.local > .env
      envFilePath:
        process.env.NODE_ENV === "production"
          ? [".env.production", ".env"]
          : [".env.local", ".env"],
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: "mysql",
        host: config.get<string>("DB_HOST", "127.0.0.1"),
        port: parseInt(config.get<string>("DB_PORT", "3307"), 10),
        username: config.get<string>("DB_USER", "root"),
        password: config.get<string>("DB_PASS", "rubin"),
        database: config.get<string>("DB_NAME", "rubin_forum"),
        autoLoadEntities: true,
        synchronize: config.get<string>("DB_SYNC", "false") === "true",
        logging: config.get<string>("DB_LOGGING", "false") === "true",
      }),
    }),
    UsersModule,
    AuthModule,
    CategoriesModule,
    TagsModule,
    PostsModule,
    UploadModule,
    CommentsModule,
    ChatModule,
    NotificationsModule,
    HistoryModule,
    AppLoggerModule,
    HealthModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class RootModule {}
