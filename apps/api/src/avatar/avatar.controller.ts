import type { IAvatarUploadResponse } from "@keydown/schemas";

import { Controller, HttpCode, Post, UploadedFile, UseInterceptors } from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";

import { ApiError } from "../common/api-error.js";
import { CurrentUser, type IAuthContext } from "../common/current-user.decorator.js";
import { AvatarService } from "./avatar.service.js";

/* Mirrors MAX_AVATAR_SIZE the old client enforced in uploadAvatar.ts. */
const MAX_AVATAR_SIZE = 5 * 1024 * 1024;

@Controller("avatar")
export class AvatarController {
  constructor(private readonly avatar: AvatarService) {}

  @Post()
  @HttpCode(200)
  @UseInterceptors(FileInterceptor("file", { limits: { fileSize: MAX_AVATAR_SIZE } }))
  async upload(
    @CurrentUser() ctx: IAuthContext,
    @UploadedFile() file: Express.Multer.File,
  ): Promise<IAvatarUploadResponse> {
    if (!file) throw new ApiError("invalid_request", "Avatar file is required");

    if (!file.mimetype.startsWith("image/")) {
      throw new ApiError("invalid_request", "Avatar must be an image");
    }

    const photoURL = await this.avatar.upload(ctx.uid, {
      buffer: file.buffer,
      mimetype: file.mimetype,
    });

    return { photoURL };
  }
}
