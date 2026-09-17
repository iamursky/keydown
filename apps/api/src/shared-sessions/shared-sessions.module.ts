import { Module } from "@nestjs/common";

import { SharedSessionsController } from "./shared-sessions.controller.js";
import { SharedSessionsRepository } from "./shared-sessions.repository.js";

@Module({
  controllers: [SharedSessionsController],
  providers: [SharedSessionsRepository],
})
export class SharedSessionsModule {}
