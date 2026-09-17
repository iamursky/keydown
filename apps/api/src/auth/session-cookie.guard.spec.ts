import type { ExecutionContext } from "@nestjs/common";
import type { Reflector } from "@nestjs/core";
import type { Auth } from "firebase-admin/auth";

import { describe, expect, it, vi } from "vitest";

import { ApiError } from "../common/api-error.js";
import { SESSION_COOKIE_NAME } from "../common/cookies.js";
import { type TAuthedRequest } from "../common/current-user.decorator.js";
import { IS_PUBLIC_META } from "../common/public.decorator.js";
import { IS_SENSITIVE_META } from "../common/sensitive.decorator.js";
import { SessionCookieGuard } from "./session-cookie.guard.js";

interface IGuardFlags {
  isPublic?: boolean;
  isSensitive?: boolean;
}

function buildGuard(flags: IGuardFlags = {}): {
  guard: SessionCookieGuard;
  verifySessionCookie: ReturnType<typeof vi.fn>;
} {
  const reflector = {
    getAllAndOverride: vi.fn((key: string) => {
      if (key === IS_PUBLIC_META) return flags.isPublic;
      if (key === IS_SENSITIVE_META) return flags.isSensitive;
      return undefined;
    }),
  };
  const verifySessionCookie = vi.fn();
  const guard = new SessionCookieGuard(
    reflector as unknown as Reflector,
    { verifySessionCookie } as unknown as Auth,
  );
  return { guard, verifySessionCookie };
}

function makeContext(cookies?: Record<string, string>): {
  ctx: ExecutionContext;
  req: TAuthedRequest;
} {
  const req = { cookies } as unknown as TAuthedRequest;
  const ctx = {
    getHandler: () => function handler() {},
    getClass: () => class TestController {},
    switchToHttp: () => ({ getRequest: <T>() => req as T }),
  } as unknown as ExecutionContext;
  return { ctx, req };
}

async function expectUnauthorized(promise: Promise<unknown>, message: RegExp): Promise<void> {
  try {
    await promise;
    expect.fail("expected an ApiError to be thrown");
  } catch (err) {
    expect(err).toBeInstanceOf(ApiError);
    expect((err as ApiError).code).toBe("unauthorized");
    expect((err as ApiError).message).toMatch(message);
  }
}

describe("SessionCookieGuard", () => {
  it("skips verification entirely on @Public routes", async () => {
    const { guard, verifySessionCookie } = buildGuard({ isPublic: true });
    const { ctx } = makeContext(undefined);

    await expect(guard.canActivate(ctx)).resolves.toBe(true);
    expect(verifySessionCookie).not.toHaveBeenCalled();
  });

  it("throws unauthorized when the session cookie is missing", async () => {
    const { guard, verifySessionCookie } = buildGuard();
    const { ctx } = makeContext({});

    await expectUnauthorized(guard.canActivate(ctx), /Missing session cookie/);
    expect(verifySessionCookie).not.toHaveBeenCalled();
  });

  it("throws unauthorized when cookie-parser produced no cookies object", async () => {
    const { guard } = buildGuard();
    const { ctx } = makeContext(undefined);

    await expectUnauthorized(guard.canActivate(ctx), /Missing session cookie/);
  });

  it("populates req.auth with uid and email on a valid cookie", async () => {
    const { guard, verifySessionCookie } = buildGuard();
    verifySessionCookie.mockResolvedValue({
      uid: "user-1",
      email: "user@example.com",
    });
    const { ctx, req } = makeContext({ [SESSION_COOKIE_NAME]: "cookie-value" });

    await expect(guard.canActivate(ctx)).resolves.toBe(true);
    expect(verifySessionCookie).toHaveBeenCalledWith("cookie-value", false);
    expect(req.auth).toEqual({ uid: "user-1", email: "user@example.com" });
  });

  it("normalizes a missing email claim to null", async () => {
    const { guard, verifySessionCookie } = buildGuard();
    verifySessionCookie.mockResolvedValue({ uid: "user-1" });
    const { ctx, req } = makeContext({ [SESSION_COOKIE_NAME]: "cookie-value" });

    await guard.canActivate(ctx);

    expect(req.auth).toEqual({ uid: "user-1", email: null });
  });

  it("verifies with checkRevoked=true on @Sensitive routes", async () => {
    const { guard, verifySessionCookie } = buildGuard({ isSensitive: true });
    verifySessionCookie.mockResolvedValue({
      uid: "user-1",
      email: "user@example.com",
    });
    const { ctx } = makeContext({ [SESSION_COOKIE_NAME]: "cookie-value" });

    await expect(guard.canActivate(ctx)).resolves.toBe(true);
    expect(verifySessionCookie).toHaveBeenCalledWith("cookie-value", true);
  });

  it("masks verification failures as unauthorized", async () => {
    const { guard, verifySessionCookie } = buildGuard();
    verifySessionCookie.mockRejectedValue(new Error("auth/session-cookie-revoked"));
    const { ctx, req } = makeContext({ [SESSION_COOKIE_NAME]: "cookie-value" });

    await expectUnauthorized(guard.canActivate(ctx), /Invalid or expired session/);
    expect(req.auth).toBeUndefined();
  });
});
