import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ApiError, type TApiErrorCode } from "../common/api-error.js";
import { IdentityToolkitService } from "./identity-toolkit.service.js";

const API_KEY = "test-web-api-key";

let fetchMock: ReturnType<typeof vi.fn>;

beforeEach(() => {
  vi.stubEnv("FIREBASE_WEB_API_KEY", API_KEY);
  fetchMock = vi.fn();
  vi.stubGlobal("fetch", fetchMock);
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

function okResponse(body: unknown): unknown {
  return { ok: true, status: 200, json: async () => body };
}

function errorResponse(code: string): unknown {
  return {
    ok: false,
    status: 400,
    json: async () => ({ error: { message: code } }),
  };
}

async function expectApiError(
  promise: Promise<unknown>,
  code: TApiErrorCode,
  message: RegExp,
): Promise<void> {
  try {
    await promise;
    expect.fail("expected an ApiError to be thrown");
  } catch (err) {
    expect(err).toBeInstanceOf(ApiError);
    expect((err as ApiError).code).toBe(code);
    expect((err as ApiError).message).toMatch(message);
  }
}

async function expectMappedError(
  identityCode: string,
  expected: TApiErrorCode,
  message: RegExp,
): Promise<void> {
  fetchMock.mockResolvedValue(errorResponse(identityCode));
  const service = new IdentityToolkitService();
  await expectApiError(service.signInWithPassword("user@example.com", "pw"), expected, message);
}

describe("IdentityToolkitService — success paths", () => {
  it("signInWithPassword returns the parsed token response", async () => {
    const tokens = {
      idToken: "id-token",
      localId: "uid-1",
      email: "user@example.com",
    };
    fetchMock.mockResolvedValue(okResponse(tokens));
    const service = new IdentityToolkitService();

    const result = await service.signInWithPassword("user@example.com", "pw");

    expect(result).toEqual(tokens);
    const call = fetchMock.mock.calls[0] as [string, { method: string; body: string }];
    expect(call[0]).toBe(
      `https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${API_KEY}`,
    );
    expect(call[1].method).toBe("POST");
    expect(JSON.parse(call[1].body)).toEqual({
      email: "user@example.com",
      password: "pw",
      returnSecureToken: true,
    });
  });

  it("signUp posts to accounts:signUp", async () => {
    const tokens = { idToken: "t", localId: "uid-2" };
    fetchMock.mockResolvedValue(okResponse(tokens));
    const service = new IdentityToolkitService();

    const result = await service.signUp("new@example.com", "pw123456");

    expect(result).toEqual(tokens);
    const call = fetchMock.mock.calls[0] as [string, { body: string }];
    expect(call[0]).toBe(
      `https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${API_KEY}`,
    );
  });

  it("signInWithIdp posts the idp payload with returnIdpCredential", async () => {
    fetchMock.mockResolvedValue(okResponse({ idToken: "t", localId: "uid-3" }));
    const service = new IdentityToolkitService();

    await service.signInWithIdp({
      postBody: "id_token=abc&providerId=google.com",
      requestUri: "https://keydown.io/api/auth/oauth/google/callback",
    });

    const call = fetchMock.mock.calls[0] as [string, { body: string }];
    expect(call[0]).toBe(
      `https://identitytoolkit.googleapis.com/v1/accounts:signInWithIdp?key=${API_KEY}`,
    );
    expect(JSON.parse(call[1].body)).toEqual({
      postBody: "id_token=abc&providerId=google.com",
      requestUri: "https://keydown.io/api/auth/oauth/google/callback",
      returnSecureToken: true,
      returnIdpCredential: true,
    });
  });
});

describe("IdentityToolkitService — configuration", () => {
  it("throws internal_error and never fetches when FIREBASE_WEB_API_KEY is missing", async () => {
    vi.stubEnv("FIREBASE_WEB_API_KEY", undefined);
    const service = new IdentityToolkitService();

    await expectApiError(
      service.signInWithPassword("user@example.com", "pw"),
      "internal_error",
      /FIREBASE_WEB_API_KEY is not set/,
    );
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe("IdentityToolkitService — error mapping", () => {
  it("maps INVALID_LOGIN_CREDENTIALS to unauthorized", async () => {
    await expectMappedError(
      "INVALID_LOGIN_CREDENTIALS",
      "unauthorized",
      /^Invalid email or password$/,
    );
  });

  it("collapses EMAIL_NOT_FOUND and INVALID_PASSWORD into the same unauthorized message", async () => {
    await expectMappedError("EMAIL_NOT_FOUND", "unauthorized", /^Invalid email or password$/);
    await expectMappedError("INVALID_PASSWORD", "unauthorized", /^Invalid email or password$/);
  });

  it("maps EMAIL_EXISTS to conflict", async () => {
    await expectMappedError("EMAIL_EXISTS", "conflict", /already exists/);
  });

  it("maps WEAK_PASSWORD (with API suffix) to invalid_request", async () => {
    await expectMappedError(
      "WEAK_PASSWORD : Password should be at least 6 characters",
      "invalid_request",
      /at least 6 characters/,
    );
  });

  it("maps TOO_MANY_ATTEMPTS_TRY_LATER to rate_limited", async () => {
    await expectMappedError("TOO_MANY_ATTEMPTS_TRY_LATER", "rate_limited", /Too many attempts/);
  });

  it("maps USER_DISABLED to forbidden", async () => {
    await expectMappedError("USER_DISABLED", "forbidden", /disabled/);
  });

  it("maps FEDERATED_USER_ID_ALREADY_LINKED to conflict", async () => {
    await expectMappedError("FEDERATED_USER_ID_ALREADY_LINKED", "conflict", /already linked/);
  });

  it("maps unknown codes to internal_error", async () => {
    await expectMappedError("SOMETHING_UNEXPECTED", "internal_error", /Authentication service/);
  });

  it("maps a non-JSON error body to internal_error", async () => {
    fetchMock.mockResolvedValue({
      ok: false,
      status: 502,
      json: async () => {
        throw new Error("not json");
      },
    });
    const service = new IdentityToolkitService();

    await expectApiError(
      service.signInWithPassword("user@example.com", "pw"),
      "internal_error",
      /Authentication service/,
    );
  });
});
