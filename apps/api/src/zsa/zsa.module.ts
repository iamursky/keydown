import { Module } from "@nestjs/common";

import { ZsaController } from "./zsa.controller.js";
import { ZsaService } from "./zsa.service.js";

@Module({
  controllers: [ZsaController],
  providers: [ZsaService],
})
export class ZsaModule {}
