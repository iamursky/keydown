import { Module } from "@nestjs/common";

import { SessionsController } from "./sessions.controller.js";
import { SessionsRepository } from "./sessions.repository.js";
import { StatsUpdateService } from "./stats-update.service.js";

@Module({
  controllers: [SessionsController],
  providers: [SessionsRepository, StatsUpdateService],
  exports: [SessionsRepository],
})
export class SessionsModule {}
