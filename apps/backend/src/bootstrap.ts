import { NestFactory } from "@nestjs/core";
import { ValidationPipe, Logger } from "@nestjs/common";
import { Logger as PinoLogger } from "nestjs-pino";
import { RootModule } from "./root.module";
import { AllExceptionsFilter } from "./common/filters/all-exceptions.filter";

// 设置时区，默认使用上海时间，方便在中国地区查看日志/时间
process.env.TZ = process.env.TZ || "Asia/Shanghai";

async function bootstrap() {
  const isDev = process.env.NODE_ENV !== "production";

  // CORS 配置
  // 开发环境: 允许所有来源
  // 生产环境: 只允许 CORS_ORIGIN 指定的域名
  const corsOptions = isDev
    ? true
    : {
        origin: process.env.CORS_ORIGIN?.split(",") || [
          "https://rubin.green",
          "https://www.rubin.green",
        ],
        credentials: true,
      };

  const app = await NestFactory.create(RootModule, {
    cors: corsOptions,
    bufferLogs: true, // 缓冲日志，等 Pino 初始化完成后再输出
  });

  // 使用 Pino Logger
  app.useLogger(app.get(PinoLogger));

  // 注册全局异常过滤器
  app.useGlobalFilters(new AllExceptionsFilter());

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidUnknownValues: false,
    })
  );

  const port = process.env.APP_PORT || 3000;
  await app.listen(port as number);

  const logger = new Logger("Bootstrap");
  logger.log(
    `Backend running at http://localhost:${port} (${isDev ? "dev" : "prod"})`
  );
}

bootstrap();
