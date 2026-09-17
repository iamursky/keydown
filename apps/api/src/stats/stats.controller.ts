import type { TDailyStats, TDateRangeQuery } from "@keydown/schemas";

import { DateRangeQuerySchema } from "@keydown/schemas";
import { Controller, Get, Query } from "@nestjs/common";

import { CurrentUser, type IAuthContext } from "../common/current-user.decorator.js";
import { ZodValidationPipe } from "../common/zod-validation.pipe.js";
import { StatsRepository } from "./stats.repository.js";

/* Validation pipe is param-scoped: a method-scoped @UsePipes would also run
 * the schema against the @CurrentUser() value (custom param decorators are
 * pipeable in Nest) and reject every request. */
@Controller("stats")
export class StatsController {
  constructor(private readonly stats: StatsRepository) {}

  @Get("daily")
  async listDaily(
    @CurrentUser() ctx: IAuthContext,
    @Query(new ZodValidationPipe(DateRangeQuerySchema, "Invalid date range query"))
    query: TDateRangeQuery,
  ): Promise<TDailyStats[]> {
    return this.stats.listDailyByDateRange(ctx.uid, query);
  }

  @Get("daily/all")
  async listDailyAll(@CurrentUser() ctx: IAuthContext): Promise<TDailyStats[]> {
    return this.stats.listAllDaily(ctx.uid);
  }
}
