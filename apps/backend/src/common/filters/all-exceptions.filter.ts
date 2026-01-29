import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from "@nestjs/common";
import { Request, Response } from "express";
import { BusinessException } from "../exceptions/business.exception";

/**
 * 统一错误响应格式
 */
interface ErrorResponse {
  success: false;
  error: {
    code: string;
    message: string;
    details?: any;
    timestamp: string;
    path: string;
    stack?: string; // 仅开发环境
  };
}

/**
 * 全局 HTTP 异常过滤器
 * 捕获所有异常并格式化为统一的错误响应
 */
@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();
    const isDev = process.env.NODE_ENV !== "production";

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let code = "INTERNAL_ERROR";
    let message = "服务器内部错误，请稍后重试";
    let details: any = undefined;

    // 处理不同类型的异常
    if (exception instanceof BusinessException) {
      // 自定义业务异常
      status = exception.getStatus();
      code = exception.code;
      message = exception.message;
      details = exception.details;
    } else if (exception instanceof HttpException) {
      // NestJS 内置 HTTP 异常
      status = exception.getStatus();
      const exceptionResponse = exception.getResponse();

      if (typeof exceptionResponse === "string") {
        message = exceptionResponse;
        code = this.getCodeFromStatus(status);
      } else if (typeof exceptionResponse === "object") {
        const res = exceptionResponse as Record<string, any>;

        // 处理 ValidationPipe 的验证错误
        if (Array.isArray(res.message)) {
          code = "VALIDATION_ERROR";
          message = "参数验证失败";
          details = res.message;
        } else {
          code = res.error || this.getCodeFromStatus(status);
          message = res.message || exception.message;
        }
      }
    } else if (exception instanceof Error) {
      // 普通 JavaScript 错误
      message = isDev ? exception.message : "服务器内部错误，请稍后重试";
    }

    // 记录错误日志
    const errorLog = {
      code,
      message,
      path: request.url,
      method: request.method,
      body: request.body,
      query: request.query,
      userId: (request as any).user?.id,
    };

    if (status >= 500) {
      this.logger.error(
        `[${code}] ${message}`,
        exception instanceof Error
          ? exception.stack
          : JSON.stringify(exception),
        errorLog
      );
    } else {
      this.logger.warn(`[${code}] ${message}`, errorLog);
    }

    // 返回统一格式的错误响应
    const errorResponse: ErrorResponse = {
      success: false,
      error: {
        code,
        message,
        details,
        timestamp: new Date().toISOString(),
        path: request.url,
        // 仅开发环境返回堆栈信息
        ...(isDev && exception instanceof Error
          ? { stack: exception.stack }
          : {}),
      },
    };

    response.status(status).json(errorResponse);
  }

  /**
   * 根据 HTTP 状态码获取默认错误码
   */
  private getCodeFromStatus(status: number): string {
    switch (status) {
      case 400:
        return "BAD_REQUEST";
      case 401:
        return "UNAUTHORIZED";
      case 403:
        return "FORBIDDEN";
      case 404:
        return "NOT_FOUND";
      case 409:
        return "CONFLICT";
      case 422:
        return "VALIDATION_ERROR";
      case 429:
        return "TOO_MANY_REQUESTS";
      default:
        return status >= 500 ? "INTERNAL_ERROR" : "HTTP_ERROR";
    }
  }
}
