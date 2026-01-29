import {
  IsArray,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  MinLength,
  ValidateNested,
} from "class-validator";
import { Type } from "class-transformer";

class AttachmentDto {
  @IsString()
  name: string;
  @IsString()
  url: string;
  @IsOptional()
  @IsString()
  type?: string;
  @IsOptional()
  @IsInt()
  size?: number;
}

export class CreatePostDto {
  @IsString()
  @MinLength(1)
  title: string;

  @IsString()
  @MinLength(1)
  content: string;

  @IsOptional()
  @IsString()
  rawContent?: string;

  @IsIn(["rich", "markdown"])
  format: "rich" | "markdown" = "rich";

  @IsOptional()
  @IsString()
  coverUrl?: string;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => AttachmentDto)
  attachments?: AttachmentDto[];

  @IsOptional()
  @IsInt()
  categoryId?: number;

  @IsOptional()
  @IsArray()
  @IsInt({ each: true })
  tags?: number[];
}
