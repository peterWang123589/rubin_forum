import { HttpException, HttpStatus } from "@nestjs/common";
import { ErrorCodeDef } from "./error-codes";

/**
 * 业务异常类
 * 用于抛出带有业务错误码的异常
 */
export class BusinessException extends HttpException {
  public readonly code: string;
  public readonly details?: any;

  constructor(
    code: string,
    message: string,
    status: HttpStatus = HttpStatus.BAD_REQUEST,
    details?: any
  ) {
    super({ code, message, details }, status);
    this.code = code;
    this.details = details;
  }

  /**
   * 从预定义的错误码创建异常
   * @example throw BusinessException.fromCode(ErrorCodes.USER_NOT_FOUND)
   */
  static fromCode(
    errorDef: ErrorCodeDef,
    status: HttpStatus = HttpStatus.BAD_REQUEST,
    details?: any
  ): BusinessException {
    return new BusinessException(
      errorDef.code,
      errorDef.message,
      status,
      details
    );
  }

  /**
   * 404 错误快捷方法
   */
  static notFound(errorDef: ErrorCodeDef, details?: any): BusinessException {
    return new BusinessException(
      errorDef.code,
      errorDef.message,
      HttpStatus.NOT_FOUND,
      details
    );
  }

  /**
   * 403 错误快捷方法
   */
  static forbidden(errorDef: ErrorCodeDef, details?: any): BusinessException {
    return new BusinessException(
      errorDef.code,
      errorDef.message,
      HttpStatus.FORBIDDEN,
      details
    );
  }

  /**
   * 401 错误快捷方法
   */
  static unauthorized(
    errorDef: ErrorCodeDef,
    details?: any
  ): BusinessException {
    return new BusinessException(
      errorDef.code,
      errorDef.message,
      HttpStatus.UNAUTHORIZED,
      details
    );
  }
}
