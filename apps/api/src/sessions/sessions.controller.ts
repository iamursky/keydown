import type { TDateRangeQuery, TSessionStats } from "@keydown/schemas";

import { DateRangeQuerySchema, SessionStatsSchema } from "@keydown/schemas";
import { Body, Controller, Get, HttpCode, Logger, Param, Post, Query } from "@nestjs/common";

import { ApiError } from "../common/api-error.js";
import { CurrentUser, type IAuthContext } from "../common/current-user.decorator.js";
import { ZodValidationPipe } from "../common/zod-validation.pipe.js";
import { LeaderboardService } from "../leaderboard/leaderboard.service.js";
import { SessionsRepository } from "./sessions.repository.js";
import { StatsUpdateService } from "./stats-update.service.js";

export interface ISessionCreatedResponse {
  id: string;
}

/* Validation pipes are param-scoped on these routes: a method-scoped
 * @UsePipes would also run the schema against the @CurrentUser() value
 * (custom param decorators are pipeable in Nest) and reject every request. */
@Controller("sessions")
export class SessionsController {
  private readonly logger = new Logger("Sessions");

  constructor(
    private readonly sessions: SessionsRepository,
    private readonly statsUpdate: StatsUpdateService,
    private readonly leaderboard: LeaderboardService,
  ) {}

  @Post()
  @HttpCode(200)
  async create(
    @CurrentUser() ctx: IAuthContext,
    @Body(new ZodValidationPipe(SessionStatsSchema, "Invalid session payload"))
    body: TSessionStats,
  ): Promise<ISessionCreatedResponse> {
    await this.statsUpdate.recordSession(ctx.uid, body);

    /* The session is saved by now: a retry would count it twice, so the
     * leaderboard must not fail the request. The next session catches up. */
    try {
      await this.leaderboard.refresh(ctx.uid);
    } catch (error) {
      this.logger.warn(`Failed to refresh the leaderboard for ${ctx.uid}: ${String(error)}`);
    }

    return { id: body.id };
  }

  @Get()
  async listByDateRange(
    @CurrentUser() ctx: IAuthContext,
    @Query(new ZodValidationPipe(DateRangeQuerySchema, "Invalid date range query"))
    query: TDateRangeQuery,
  ): Promise<TSessionStats[]> {
    return this.sessions.listByDateRange(ctx.uid, query);
  }

  /* Declared before the ":id" route so the literal "all" segment wins —
   * Nest registers routes in declaration order inside a controller. */
  @Get("all")
  async listAll(@CurrentUser() ctx: IAuthContext): Promise<TSessionStats[]> {
    return this.sessions.listAll(ctx.uid);
  }

  @Get(":id")
  async getById(@CurrentUser() ctx: IAuthContext, @Param("id") id: string): Promise<TSessionStats> {
    const session = await this.sessions.getById(ctx.uid, id);

    if (!session) {
      throw new ApiError("not_found", "Session not found");
    }

    return session;
  }
}
