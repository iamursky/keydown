import type { Request } from "express";

import { CanActivate, ExecutionContext, Injectable } from "@nestjs/common";
import { Reflector } from "@nestjs/core";

import { ApiError } from "./api-error.js";
import { clientIp } from "./client-ip.js";
import { type IRateLimitOptions, RATE_LIMIT_META } from "./rate-limit.decorator.js";

interface IBucket {
  count: number;
  resetAt: number;
}

const BURST_WINDOW_MS = 60_000;
const DAILY_WINDOW_MS = 24 * 60 * 60 * 1000;

@Injectable()
export class RateLimitGuard implements CanActivate {
  private readonly buckets = new Map<string, IBucket>();

  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const options = this.reflector.getAllAndOverride<IRateLimitOptions | undefined>(
      RATE_LIMIT_META,
      [context.getHandler(), context.getClass()],
    );
    if (!options) return true;

    const req = context.switchToHttp().getRequest<Request & { auth?: { uid?: string } }>();
    const scope = options.scope ?? "uid";
    const identifier = scope === "uid" ? (req.auth?.uid ?? clientIp(req)) : clientIp(req);
    const now = Date.now();

    this.charge(`${options.bucket}:burst:${identifier}`, options.limit, BURST_WINDOW_MS, now);
    if (options.dailyLimit !== undefined) {
      this.charge(
        `${options.bucket}:daily:${identifier}`,
        options.dailyLimit,
        DAILY_WINDOW_MS,
        now,
      );
    }
    return true;
  }

  private charge(key: string, limit: number, windowMs: number, now: number): void {
    const bucket = this.buckets.get(key);
    if (!bucket || bucket.resetAt <= now) {
      this.buckets.set(key, { count: 1, resetAt: now + windowMs });
      return;
    }
    if (bucket.count >= limit) {
      throw new ApiError("rate_limited", "Too many requests");
    }
    bucket.count += 1;
  }
}
