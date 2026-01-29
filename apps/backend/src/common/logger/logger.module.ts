import { Module } from "@nestjs/common";
import { LoggerModule as PinoLoggerModule } from "nestjs-pino";
import { ConfigService } from "@nestjs/config";

@Module({
  imports: [
    PinoLoggerModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        pinoHttp: {
          level: config.get("LOG_LEVEL", "info"),
          // 开发环境使用 pino-pretty 美化输出，生产环境输出 JSON
          transport:
            process.env.NODE_ENV !== "production"
              ? {
                  target: "pino-pretty",
                  options: {
                    colorize: true,
                    singleLine: true,
                    translateTime: "SYS:yyyy-mm-dd HH:MM:ss",
                  },
                }
              : undefined,
          // 自动记录 HTTP 请求
          autoLogging: true,
          // 自定义日志格式
          customProps: () => ({
            context: "HTTP",
          }),
        },
      }),
    }),
  ],
})
export class AppLoggerModule {}
