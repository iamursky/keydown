import type { Request, Response } from "express";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ApiError } from "../common/api-error.js";
import { type IOAuthState, OAUTH_STATE_COOKIE, OAuthStateService } from "./oauth-state.service.js";

const SECRET = "unit-test-secret-0123456789abcdef-0123456789abcdef";

interface IFakeResponse {
  cookie: ReturnType<typeof vi.fn>;
  clearCookie: ReturnType<typeof vi.fn>;
}

interface ICreatedState {
  nonce: string;
  cookieValue: string;
  cookieOptions: Record<string, unknown>;
}

function makeRes(): { res: Response; fake: IFakeResponse } {
  const fake: IFakeResponse = { cookie: vi.fn(), clearCookie: vi.fn() };
  return { res: fake as unknown as Response, fake };
}

function makeReq(cookies?: Record<string, string>): Request {
  return { cookies } as unknown as Request;
}

function createState(
  service: OAuthStateService,
  overrides: Partial<Omit<IOAuthState, "nonce" | "exp">> = {},
): ICreatedState {
  const { res, fake } = makeRes();
  const { nonce } = service.create(res, {
    provider: "google",
    intent: "login",
    next: "/app",
    ...overrides,
  });

  const call = fake.cookie.mock.calls[0] as [string, string, Record<string, unknown>] | undefined;
  if (!call) throw new Error("res.cookie was not called");
  expect(call[0]).toBe(OAUTH_STATE_COOKIE);

  return { nonce, cookieValue: call[1], cookieOptions: call[2] };
}

function expectInvalidRequest(fn: () => void, message: RegExp): void {
  try {
    fn();
    expect.fail("expected an ApiError to be thrown");
  } catch (err) {
    expect(err).toBeInstanceOf(ApiError);
    expect((err as ApiError).code).toBe("invalid_request");
    expect((err as ApiError).message).toMatch(message);
  }
}

describe("OAuthStateService", () => {
  beforeEach(() => {
    vi.stubEnv("OAUTH_STATE_SECRET", SECRET);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.useRealTimers();
  });

  it("create -> consume roundtrip returns the full payload", () => {
    const service = new OAuthStateService();
    const { nonce, cookieValue } = createState(service, {
      provider: "github",
      intent: "link",
      uid: "user-42",
      next: "/settings",
    });

    const { res } = makeRes();
    const state = service.consume(makeReq({ [OAUTH_STATE_COOKIE]: cookieValue }), res, nonce);

    expect(state).toMatchObject({
      provider: "github",
      intent: "link",
      uid: "user-42",
      next: "/settings",
      nonce,
    });
    expect(typeof state.exp).toBe("number");
  });

  it("create sets an httpOnly, lax, /api/auth-scoped cookie with a 10 minute maxAge", () => {
    const service = new OAuthStateService();
    const { cookieOptions } = createState(service);

    expect(cookieOptions).toEqual({
      httpOnly: true,
      secure: false,
      sameSite: "lax",
      path: "/api/auth",
      maxAge: 10 * 60 * 1000,
    });
  });

  it("consume clears the state cookie even on success", () => {
    const service = new OAuthStateService();
    const { nonce, cookieValue } = createState(service);

    const { res, fake } = makeRes();
    service.consume(makeReq({ [OAUTH_STATE_COOKIE]: cookieValue }), res, nonce);

    expect(fake.clearCookie).toHaveBeenCalledWith(OAUTH_STATE_COOKIE, {
      path: "/api/auth",
    });
  });

  it("rejects when the state cookie is missing (and still clears it)", () => {
    const service = new OAuthStateService();
    const { res, fake } = makeRes();

    expectInvalidRequest(
      () => service.consume(makeReq({}), res, "some-nonce"),
      /Missing OAuth state cookie/,
    );
    expect(fake.clearCookie).toHaveBeenCalledWith(OAUTH_STATE_COOKIE, {
      path: "/api/auth",
    });
  });

  it("rejects when cookie-parser left no cookies object at all", () => {
    const service = new OAuthStateService();
    const { res } = makeRes();

    expectInvalidRequest(
      () => service.consume(makeReq(undefined), res, "some-nonce"),
      /Missing OAuth state cookie/,
    );
  });

  it("rejects a tampered payload even when the signature is untouched", () => {
    const service = new OAuthStateService();
    const { nonce, cookieValue } = createState(service);
    const [payload, signature] = cookieValue.split(".");
    if (!payload || !signature) throw new Error("malformed cookie fixture");

    const decoded = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as IOAuthState;
    const forged = Buffer.from(
      JSON.stringify({ ...decoded, intent: "link", uid: "attacker" }),
    ).toString("base64url");

    const { res } = makeRes();
    expectInvalidRequest(
      () =>
        service.consume(makeReq({ [OAUTH_STATE_COOKIE]: `${forged}.${signature}` }), res, nonce),
      /Invalid OAuth state/,
    );
  });

  it("rejects a cookie with a corrupted signature", () => {
    const service = new OAuthStateService();
    const { nonce, cookieValue } = createState(service);
    const [payload, signature] = cookieValue.split(".");
    if (!payload || !signature) throw new Error("malformed cookie fixture");

    const { res } = makeRes();
    expectInvalidRequest(
      () =>
        service.consume(
          makeReq({
            [OAUTH_STATE_COOKIE]: `${payload}.${"A".repeat(signature.length)}`,
          }),
          res,
          nonce,
        ),
      /Invalid OAuth state/,
    );
  });

  it("rejects a structurally malformed cookie", () => {
    const service = new OAuthStateService();
    const { res } = makeRes();

    expectInvalidRequest(
      () => service.consume(makeReq({ [OAUTH_STATE_COOKIE]: "garbage" }), res, "nonce"),
      /Invalid OAuth state/,
    );
  });

  it("rejects when the state query param does not match the cookie nonce", () => {
    const service = new OAuthStateService();
    const { cookieValue } = createState(service);

    const { res } = makeRes();
    expectInvalidRequest(
      () => service.consume(makeReq({ [OAUTH_STATE_COOKIE]: cookieValue }), res, "wrong-nonce"),
      /OAuth state mismatch/,
    );
  });

  it("rejects an empty state query param", () => {
    const service = new OAuthStateService();
    const { cookieValue } = createState(service);

    const { res } = makeRes();
    expectInvalidRequest(
      () => service.consume(makeReq({ [OAUTH_STATE_COOKIE]: cookieValue }), res, ""),
      /OAuth state mismatch/,
    );
  });

  it("rejects an expired state", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-07-03T10:00:00.000Z"));

    const service = new OAuthStateService();
    const { nonce, cookieValue } = createState(service);

    vi.setSystemTime(new Date("2026-07-03T10:10:00.001Z"));

    const { res } = makeRes();
    expectInvalidRequest(
      () => service.consume(makeReq({ [OAUTH_STATE_COOKIE]: cookieValue }), res, nonce),
      /OAuth state expired/,
    );
  });

  it("still accepts a state right before the 10 minute TTL elapses", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-07-03T10:00:00.000Z"));

    const service = new OAuthStateService();
    const { nonce, cookieValue } = createState(service);

    vi.setSystemTime(new Date("2026-07-03T10:09:59.999Z"));

    const { res } = makeRes();
    const state = service.consume(makeReq({ [OAUTH_STATE_COOKIE]: cookieValue }), res, nonce);
    expect(state.nonce).toBe(nonce);
  });

  it("throws internal_error when OAUTH_STATE_SECRET is missing or too short", () => {
    vi.stubEnv("OAUTH_STATE_SECRET", "short");

    const service = new OAuthStateService();
    const { res } = makeRes();

    try {
      service.create(res, {
        provider: "google",
        intent: "login",
        next: "/app",
      });
      expect.fail("expected an ApiError to be thrown");
    } catch (err) {
      expect(err).toBeInstanceOf(ApiError);
      expect((err as ApiError).code).toBe("internal_error");
    }
  });
});
