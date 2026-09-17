import { SetMetadata } from "@nestjs/common";

export const IS_SENSITIVE_META = "keydown:is-sensitive";

/**
 * Marks a route as security-sensitive (password/e-mail change, account
 * deletion). The global SessionCookieGuard re-verifies the session cookie
 * with `checkRevoked: true` for these routes — one extra round trip to
 * Google, but revoked sessions are rejected immediately instead of after
 * cookie expiry.
 */
export const Sensitive = () => SetMetadata(IS_SENSITIVE_META, true);
