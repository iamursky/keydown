import { Controller, Get } from "@nestjs/common";

import { Public } from "../common/public.decorator.js";

// "/health", not "/healthz": Google's Cloud Run frontend swallows /healthz
// before it reaches the container (returns a Google 404).
@Controller("health")
export class HealthController {
  @Get()
  @Public()
  check() {
    return { ok: true };
  }
}
