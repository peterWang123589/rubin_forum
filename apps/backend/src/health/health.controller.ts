import { Controller, Get } from "@nestjs/common";
import {
  HealthCheck,
  HealthCheckService,
  TypeOrmHealthIndicator,
  MemoryHealthIndicator,
} from "@nestjs/terminus";

@Controller("health")
export class HealthController {
  constructor(
    private health: HealthCheckService,
    private db: TypeOrmHealthIndicator,
    private memory: MemoryHealthIndicator
  ) {}

  /**
   * 健康检查端点
   * GET /health
   *
   * 返回示例:
   * {
   *   "status": "ok",
   *   "info": {
   *     "database": { "status": "up" },
   *     "memory_rss": { "status": "up" }
   *   }
   * }
   */
  @Get()
  @HealthCheck()
  check() {
    return this.health.check([
      // 数据库连接检查
      () => this.db.pingCheck("database"),
      // 内存使用检查 (RSS < 500MB)
      () => this.memory.checkRSS("memory_rss", 500 * 1024 * 1024),
    ]);
  }

  /**
   * 简单的存活检查端点（用于 Kubernetes liveness probe）
   * GET /health/live
   */
  @Get("live")
  live() {
    return { status: "ok" };
  }

  /**
   * 就绪检查端点（用于 Kubernetes readiness probe）
   * GET /health/ready
   */
  @Get("ready")
  @HealthCheck()
  ready() {
    return this.health.check([
      // 只检查数据库，确保服务可以处理请求
      () => this.db.pingCheck("database"),
    ]);
  }
}
