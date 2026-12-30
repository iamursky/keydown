import type { ILeaderboardMeResponse, ILeaderboardResponse } from "@keydown/schemas";

import { Controller, Get } from "@nestjs/common";

import { CurrentUser, type IAuthContext } from "../common/current-user.decorator.js";
import { Public } from "../common/public.decorator.js";
import { LeaderboardService } from "./leaderboard.service.js";

@Controller("leaderboard")
export class LeaderboardController {
  constructor(private readonly leaderboard: LeaderboardService) {}

  @Public()
  @Get()
  async getLeaderboard(): Promise<ILeaderboardResponse> {
    return this.leaderboard.getLeaderboard();
  }

  @Get("me")
  async getMe(@CurrentUser() ctx: IAuthContext): Promise<ILeaderboardMeResponse> {
    return this.leaderboard.getMe(ctx.uid);
  }
}
