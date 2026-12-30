import { Module } from "@nestjs/common";

import { LeaderboardModule } from "../leaderboard/leaderboard.module.js";
import { SessionsController } from "./sessions.controller.js";
import { SessionsRepository } from "./sessions.repository.js";
import { StatsUpdateService } from "./stats-update.service.js";

@Module({
  imports: [LeaderboardModule],
  controllers: [SessionsController],
  providers: [SessionsRepository, StatsUpdateService],
  exports: [SessionsRepository],
})
export class SessionsModule {}
