import type { Auth } from "firebase-admin/auth";

import { CanActivate, ExecutionContext, Inject, Injectable } from "@nestjs/common";
import { Reflector } from "@nestjs/core";

import { ApiError } from "../common/api-error.js";
import { SESSION_COOKIE_NAME } from "../common/cookies.js";
import { type TAuthedRequest } from "../common/current-user.decorator.js";
import { IS_PUBLIC_META } from "../common/public.decorator.js";
import { IS_SENSITIVE_META } from "../common/sensitive.decorator.js";
import { FIREBASE_AUTH } from "../firebase/firebase.tokens.js";

/**
 * Global guard: verifies the `__session` Firebase session cookie and
 * attaches `req.auth = { uid, email }`. Routes marked @Public() skip
 * verification entirely; routes marked @Sensitive() verify with
 * `checkRevoked: true` (extra round trip, immediate revocation).
 */
@Injectable()
export class SessionCookieGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    @Inject(FIREBASE_AUTH) private readonly auth: Auth,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean | undefined>(IS_PUBLIC_META, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) return true;

    const req = context.switchToHttp().getRequest<TAuthedRequest>();
    const cookies = (req as TAuthedRequest & { cookies?: Record<string, string> }).cookies;
    const sessionCookie = cookies?.[SESSION_COOKIE_NAME];

    if (!sessionCookie) {
      throw new ApiError("unauthorized", "Missing session cookie");
    }

    const checkRevoked =
      this.reflector.getAllAndOverride<boolean | undefined>(IS_SENSITIVE_META, [
        context.getHandler(),
        context.getClass(),
      ]) === true;

    try {
      const decoded = await this.auth.verifySessionCookie(sessionCookie, checkRevoked);
      req.auth = { uid: decoded.uid, email: decoded.email ?? null };
      return true;
    } catch {
      throw new ApiError("unauthorized", "Invalid or expired session");
    }
  }
}
