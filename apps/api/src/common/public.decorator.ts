import { SetMetadata } from "@nestjs/common";

export const IS_PUBLIC_META = "keydown:is-public";

/**
 * Marks a route as reachable without a session cookie. The global
 * SessionCookieGuard skips verification for routes carrying this flag.
 */
export const Public = () => SetMetadata(IS_PUBLIC_META, true);
