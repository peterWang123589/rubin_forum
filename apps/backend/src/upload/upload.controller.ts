import { Controller, Post, UploadedFile, UseGuards, UseInterceptors } from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import * as multer from "multer";
import { UploadService } from "./upload.service";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";

@Controller("upload")
export class UploadController {
  constructor(private readonly service: UploadService) {}

  @UseGuards(JwtAuthGuard)
  @UseInterceptors(FileInterceptor("file", { storage: multer.memoryStorage() }))
  @Post()
  async upload(@UploadedFile() file: Express.Multer.File) {
    return this.service.upload(file);
  }
}
