import { SetMetadata } from "@nestjs/common";

export const RATE_LIMIT_META = "keydown:rate-limit";

export interface IRateLimitOptions {
  /* Bucket key prefix — combined with uid or ip into the per-window key. */
  bucket: string;
  /* Max requests in a rolling 60s window. */
  limit: number;
  /* Optional second window: max requests in a rolling 24h window. Layered
   * on top of `limit` — both are evaluated, whichever bucket is full
   * rejects first. */
  dailyLimit?: number;
  /* Whether to key by authenticated uid (default) or by client ip. Auth
   * routes that run before the session guard must use "ip". */
  scope?: "uid" | "ip";
}

export const RateLimit = (options: IRateLimitOptions) => SetMetadata(RATE_LIMIT_META, options);
