import { Injectable, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  private transporter: any | null = null;
  private from: string;

  constructor(private readonly config: ConfigService) {
    this.from = config.get<string>("MAIL_FROM", "noreply@example.com");
    const host = config.get<string>("SMTP_HOST");
    const user = config.get<string>("SMTP_USER");
    const pass = config.get<string>("SMTP_PASS");
    const port = parseInt(config.get<string>("SMTP_PORT", "587"), 10);

    try {
      // 动态导入，避免模块缺失时崩溃
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      const nodemailer = require("nodemailer");
      if (host && user && pass && nodemailer?.createTransport) {
        this.transporter = nodemailer.createTransport({
          host,
          port,
          secure: port === 465,
          auth: { user, pass },
        });
      } else {
        this.logger.warn("SMTP 未配置完整，邮件将记录到日志，不会真实发送。");
      }
    } catch (err) {
      this.logger.warn(`未安装 nodemailer 或加载失败，邮件将记录到日志: ${err}`);
      this.transporter = null;
    }
  }

  async sendResetMail(to: string, resetLink: string) {
    const subject = "密码重置 - Rubin Forum";
    const html = `<p>请点击以下链接重置密码（30 分钟内有效）：</p><p><a href="${resetLink}">${resetLink}</a></p>`;
    if (this.transporter) {
      await this.transporter.sendMail({ from: this.from, to, subject, html });
    } else {
      this.logger.warn(`Mock email to ${to}: ${resetLink}`);
    }
  }
}
