import "reflect-metadata";

import type { NestExpressApplication } from "@nestjs/platform-express";

import cookieParser from "cookie-parser";
import helmet from "helmet";
import { Logger } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";

import { AppModule } from "./app.module.js";
import { ApiExceptionFilter } from "./common/api-exception.filter.js";

async function bootstrap() {
  /* Default parsers are disabled and re-registered below so the JSON limit
   * can be raised for POST /data/import (full exports easily exceed
   * express's 100kb default). */
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    bufferLogs: true,
    bodyParser: false,
  });

  app.useBodyParser("json", { limit: "10mb" });
  app.useBodyParser("urlencoded", { extended: true });

  app.use(helmet());
  app.use(cookieParser());

  /* No global prefix: the API is served from the root of its own origin
   * (e.g. https://api.keydown.io/auth/me). The browser reaches it via the
   * Next.js rewrite (/api/* on the app origin), which STRIPS the /api
   * marker before proxying — so requests stay same-origin (no CORS) and
   * the API path carries no redundant /api segment. Server-to-server
   * callers (OAuth callbacks) hit the origin directly. */
  app.useGlobalFilters(new ApiExceptionFilter());

  /* Cloud Run sits behind a load balancer that terminates TLS and sets
   * X-Forwarded-For. Trusting the immediate proxy lets us extract a real
   * client IP for rate-limiting. */
  app.set("trust proxy", 1);

  const port = Number(process.env.PORT ?? 8080);
  await app.listen(port, "0.0.0.0");
  new Logger("Bootstrap").log(`API listening on :${port}`);
}

void bootstrap();
