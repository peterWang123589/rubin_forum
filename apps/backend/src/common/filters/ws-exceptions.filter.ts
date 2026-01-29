import { Catch, ArgumentsHost, Logger } from "@nestjs/common";
import { BaseWsExceptionFilter } from "@nestjs/websockets";
import { Socket } from "socket.io";
import { BusinessException } from "../exceptions/business.exception";

/**
 * WebSocket 异常过滤器
 * 捕获 WebSocket 处理过程中的异常，发送格式化的错误给客户端
 */
@Catch()
export class WsExceptionsFilter extends BaseWsExceptionFilter {
  private readonly logger = new Logger(WsExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const client: Socket = host.switchToWs().getClient();
    const isDev = process.env.NODE_ENV !== "production";

    let code = "WS_ERROR";
    let message = "WebSocket 错误";

    if (exception instanceof BusinessException) {
      code = exception.code;
      message = exception.message;
    } else if (exception instanceof Error) {
      message = exception.message;
      // 尝试从错误名称获取错误码
      if (exception.name === "ForbiddenError") {
        code = "FORBIDDEN";
      } else if (exception.name === "UnauthorizedError") {
        code = "UNAUTHORIZED";
      }
    }

    // 记录错误日志
    this.logger.warn(`[WS][${code}] ${message}`, {
      clientId: client.id,
      userId: client.data?.user?.userId,
    });

    if (isDev && exception instanceof Error) {
      this.logger.debug(exception.stack);
    }

    // 发送错误给客户端
    client.emit("exception", {
      status: "error",
      code,
      message,
    });
  }
}
