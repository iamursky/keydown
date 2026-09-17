import type { Request } from "express";

/**
 * Resolves the real client IP for rate limiting. `req.ip` is computed by
 * express under `trust proxy 1` (main.ts): it takes the RIGHTMOST
 * X-Forwarded-For entry appended by the trusted load balancer. Never read
 * the raw header directly — its leftmost entries are client-controlled,
 * which would let attackers rotate rate-limit buckets per request.
 */
export function clientIp(req: Request): string {
  return req.ip ?? req.socket.remoteAddress ?? "unknown";
}
