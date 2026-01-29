import {
  Injectable,
  BadRequestException,
  InternalServerErrorException,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { createWriteStream, existsSync, mkdirSync } from "fs";
import { join, extname } from "path";
import { randomUUID } from "crypto";
// ali-oss v6 ��֧�� ESM Ĭ�ϵ��룬������ require ��̬����
const OSS = require("ali-oss");

@Injectable()
export class UploadService {
  constructor(private readonly config: ConfigService) {}

  private isOSSConfigured() {
    return (
      !!this.config.get("OSS_BUCKET") &&
      !!this.config.get("OSS_ACCESS_KEY") &&
      !!this.config.get("OSS_SECRET") &&
      !!this.config.get("OSS_ENDPOINT")
    );
  }

  async upload(file: Express.Multer.File) {
    if (!file) throw new BadRequestException("�ļ�����Ϊ��");

    const processed = await this.processImageIfNeeded(file);

    if (this.isOSSConfigured()) {
      return this.uploadToOSS(processed);
    }

    const uploadDir =
      this.config.get<string>("UPLOAD_DIR") || join(process.cwd(), "uploads");
    if (!existsSync(uploadDir)) {
      mkdirSync(uploadDir, { recursive: true });
    }
    const ext = processed.originalname.split(".").pop() || "";
    const filename = `${randomUUID()}.${ext}`;
    const filepath = join(uploadDir, filename);
    const ws = createWriteStream(filepath);
    ws.write(processed.buffer);
    ws.end();
    const baseUrl =
      this.config.get<string>("FILE_BASE_URL") ||
      "http://localhost:3000/static";
    const url = `${baseUrl}/${filename}`;
    return {
      url,
      name: processed.originalname,
      size: processed.size,
      type: processed.mimetype,
    };
  }

  private async uploadToOSS(file: Express.Multer.File) {
    const client = new OSS({
      endpoint: this.config.get<string>("OSS_ENDPOINT"),
      region: this.config.get<string>("OSS_REGION") || undefined,
      accessKeyId: this.config.get<string>("OSS_ACCESS_KEY"),
      accessKeySecret: this.config.get<string>("OSS_SECRET"),
      bucket: this.config.get<string>("OSS_BUCKET"),
    });

    const ext = file.originalname.split(".").pop() || "";
    const objectName = `uploads/${randomUUID()}.${ext}`;
    try {
      // �����Զ�������������ʹ�� bucket + endpoint
      const customBase = this.config.get<string>("OSS_BASE_URL");
      const endpoint =
        this.config.get<string>("OSS_ENDPOINT")?.replace(/^https?:\/\//, "") ||
        "";
      const bucket = this.config.get<string>("OSS_BUCKET");
      const fallbackBase =
        bucket && endpoint ? `https://${bucket}.${endpoint}` : undefined;

      await client.put(objectName, file.buffer);

      const urlBase = customBase || fallbackBase;
      const url = urlBase
        ? `${urlBase}/${objectName}`
        : `https://${objectName}`;
      return {
        url,
        name: file.originalname,
        size: file.size,
        type: file.mimetype,
      };
    } catch (err) {
      throw new InternalServerErrorException("�ϴ� OSS ʧ��");
    }
  }

  /**
   * �����ͼƬ���Զ�ѹ����תΪ webp
   */
  private async processImageIfNeeded(
    file: Express.Multer.File
  ): Promise<Express.Multer.File> {
    const isImage = file.mimetype?.startsWith("image/");
    const isSvg = file.mimetype === "image/svg+xml";
    if (!isImage || isSvg) return file;

    let sharpLib: any;
    try {
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      sharpLib = require("sharp");
    } catch {
      return file;
    }

    const webpBuffer = await sharpLib(file.buffer)
      .rotate()
      .resize({
        width: 1280,
        height: 1280,
        fit: "inside",
        withoutEnlargement: true,
      })
      .webp({ quality: 78 })
      .toBuffer();

    const newName = this.replaceExt(file.originalname, ".webp");
    return {
      ...file,
      buffer: webpBuffer,
      size: webpBuffer.length,
      mimetype: "image/webp",
      originalname: newName,
    };
  }

  private replaceExt(filename: string, newExtWithDot: string) {
    const current = extname(filename);
    if (!current) return filename + newExtWithDot;
    return (
      filename.slice(0, -current.length) + newExtWithDot.replace(/^\./, ".")
    );
  }
}
