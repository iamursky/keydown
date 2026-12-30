import type { TUpdateProfile, TUserProfile } from "@keydown/schemas";

import { UpdateProfileSchema } from "@keydown/schemas";
import { Body, Controller, Get, HttpCode, Patch } from "@nestjs/common";

import { ApiError } from "../common/api-error.js";
import { CurrentUser, type IAuthContext } from "../common/current-user.decorator.js";
import { ZodValidationPipe } from "../common/zod-validation.pipe.js";
import { LeaderboardService } from "../leaderboard/leaderboard.service.js";
import { UsersRepository } from "./users.repository.js";

@Controller("profile")
export class UsersController {
  constructor(
    private readonly users: UsersRepository,
    private readonly leaderboard: LeaderboardService,
  ) {}

  @Get()
  async getProfile(@CurrentUser() ctx: IAuthContext): Promise<TUserProfile> {
    const profile = await this.users.get(ctx.uid);

    /* The doc is created fully populated by ensureUserDoc on registration /
     * first sign-in, so a missing profile is an anomaly. Returning null
     * would make Nest send an empty body (which the client cannot
     * JSON-parse) — surface it as a 404 instead. */
    if (!profile) throw new ApiError("not_found", "Profile not found");

    return profile;
  }

  @Patch()
  @HttpCode(200)
  async updateProfile(
    @CurrentUser() ctx: IAuthContext,
    @Body(new ZodValidationPipe(UpdateProfileSchema, "Invalid profile payload"))
    body: TUpdateProfile,
  ): Promise<TUserProfile> {
    await this.users.updateProfile(ctx.uid, body);

    if (body.showOnLeaderboard !== undefined) await this.leaderboard.refresh(ctx.uid);

    const profile = await this.users.get(ctx.uid);

    if (!profile) throw new ApiError("not_found", "Profile not found");

    return profile;
  }
}
