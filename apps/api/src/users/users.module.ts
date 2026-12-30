import { Module } from "@nestjs/common";

import { LeaderboardModule } from "../leaderboard/leaderboard.module.js";
import { UsersController } from "./users.controller.js";
import { UsersRepository } from "./users.repository.js";

@Module({
  imports: [LeaderboardModule],
  controllers: [UsersController],
  providers: [UsersRepository],
  exports: [UsersRepository],
})
export class UsersModule {}
