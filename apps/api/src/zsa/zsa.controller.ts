import type { TZsaGeometry, TZsaLayout } from "@keydown/schemas";

import { OryxIdSchema, ZsaGeometrySchema } from "@keydown/schemas";
import { Controller, Get, Param } from "@nestjs/common";

import { Public } from "../common/public.decorator.js";
import { RateLimit } from "../common/rate-limit.decorator.js";
import { ZodValidationPipe } from "../common/zod-validation.pipe.js";
import { ZsaService } from "./zsa.service.js";

const geometryPipe = new ZodValidationPipe(ZsaGeometrySchema, "Invalid keyboard");
const idPipe = new ZodValidationPipe(OryxIdSchema, "Invalid layout id");

@Controller("zsa")
export class ZsaController {
  constructor(private readonly zsa: ZsaService) {}

  /** The browser can't ask Oryx itself: it allows no cross-origin requests. */
  @Get("layouts/:geometry/:layoutId/:revisionId")
  @Public()
  @RateLimit({ bucket: "zsa-layout", limit: 20, dailyLimit: 300, scope: "ip" })
  getLayout(
    @Param("geometry", geometryPipe) geometry: TZsaGeometry,
    @Param("layoutId", idPipe) layoutId: string,
    @Param("revisionId", idPipe) revisionId: string,
  ): Promise<TZsaLayout> {
    return this.zsa.getLayout(geometry, layoutId, revisionId);
  }
}
