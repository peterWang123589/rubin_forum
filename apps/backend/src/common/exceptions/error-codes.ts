/**
 * 业务错误码定义
 * 每个错误码包含 code (用于程序判断) 和 message (用于用户显示)
 */
export const ErrorCodes = {
  // ============ 通用错误 ============
  INTERNAL_ERROR: {
    code: "INTERNAL_ERROR",
    message: "服务器内部错误，请稍后重试",
  },
  VALIDATION_ERROR: { code: "VALIDATION_ERROR", message: "参数验证失败" },
  NOT_FOUND: { code: "NOT_FOUND", message: "请求的资源不存在" },
  UNAUTHORIZED: { code: "UNAUTHORIZED", message: "请先登录" },
  FORBIDDEN: { code: "FORBIDDEN", message: "没有权限执行此操作" },
  BAD_REQUEST: { code: "BAD_REQUEST", message: "请求参数错误" },

  // ============ 用户相关 ============
  USER_NOT_FOUND: { code: "USER_NOT_FOUND", message: "用户不存在" },
  USER_ALREADY_EXISTS: {
    code: "USER_ALREADY_EXISTS",
    message: "用户名已被注册",
  },
  EMAIL_ALREADY_EXISTS: {
    code: "EMAIL_ALREADY_EXISTS",
    message: "邮箱已被注册",
  },
  INVALID_CREDENTIALS: {
    code: "INVALID_CREDENTIALS",
    message: "用户名或密码错误",
  },
  TOKEN_EXPIRED: { code: "TOKEN_EXPIRED", message: "登录已过期，请重新登录" },
  TOKEN_INVALID: { code: "TOKEN_INVALID", message: "登录凭证无效" },

  // ============ 帖子相关 ============
  POST_NOT_FOUND: { code: "POST_NOT_FOUND", message: "帖子不存在或已被删除" },
  POST_CREATE_FAILED: { code: "POST_CREATE_FAILED", message: "发布帖子失败" },
  POST_UPDATE_FORBIDDEN: {
    code: "POST_UPDATE_FORBIDDEN",
    message: "只能编辑自己的帖子",
  },
  POST_DELETE_FORBIDDEN: {
    code: "POST_DELETE_FORBIDDEN",
    message: "只能删除自己的帖子",
  },

  // ============ 评论相关 ============
  COMMENT_NOT_FOUND: { code: "COMMENT_NOT_FOUND", message: "评论不存在" },
  COMMENT_DELETE_FORBIDDEN: {
    code: "COMMENT_DELETE_FORBIDDEN",
    message: "只能删除自己的评论",
  },

  // ============ 聊天/私信相关 ============
  CHAT_LIMIT_EXCEEDED: {
    code: "CHAT_LIMIT_EXCEEDED",
    message: "关注对方后才能继续发送消息",
  },
  CHAT_SELF_MESSAGE: {
    code: "CHAT_SELF_MESSAGE",
    message: "不能给自己发送消息",
  },
  CONVERSATION_NOT_FOUND: {
    code: "CONVERSATION_NOT_FOUND",
    message: "会话不存在",
  },

  // ============ 关注相关 ============
  ALREADY_FOLLOWING: { code: "ALREADY_FOLLOWING", message: "已经关注了该用户" },
  NOT_FOLLOWING: { code: "NOT_FOLLOWING", message: "尚未关注该用户" },
  CANNOT_FOLLOW_SELF: { code: "CANNOT_FOLLOW_SELF", message: "不能关注自己" },

  // ============ 文件上传相关 ============
  FILE_TOO_LARGE: { code: "FILE_TOO_LARGE", message: "文件过大" },
  FILE_TYPE_NOT_ALLOWED: {
    code: "FILE_TYPE_NOT_ALLOWED",
    message: "不支持的文件类型",
  },
  UPLOAD_FAILED: { code: "UPLOAD_FAILED", message: "文件上传失败" },

  // ============ 分类/标签相关 ============
  CATEGORY_NOT_FOUND: { code: "CATEGORY_NOT_FOUND", message: "分类不存在" },
  TAG_NOT_FOUND: { code: "TAG_NOT_FOUND", message: "标签不存在" },
} as const;

// 错误码类型
export type ErrorCodeKey = keyof typeof ErrorCodes;
export type ErrorCodeDef = (typeof ErrorCodes)[ErrorCodeKey];
