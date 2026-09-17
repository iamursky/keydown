import type { TOAuthIntent, TOAuthProvider } from "@keydown/schemas";
import type { Request, Response } from "express";

import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { Injectable } from "@nestjs/common";

import { ApiError } from "../common/api-error.js";

export const OAUTH_STATE_COOKIE = "__oauth_state";

const STATE_TTL_MS = 10 * 60 * 1000; // 10 minutes

export interface IOAuthState {
  nonce: string;
  provider: TOAuthProvider;
  intent: TOAuthIntent;
  /* Populated for intent=link — the account the provider gets linked to. */
  uid?: string;
  /* Relative path inside the app to land on after success. */
  next: string;
  exp: number;
}

/**
 * Stateless CSRF protection for the OAuth redirect flow: the full state
 * payload travels in an HMAC-signed httpOnly cookie, and its nonce doubles
 * as the `state` query parameter sent to the provider. The callback
 * verifies both the signature and the nonce match.
 */
@Injectable()
export class OAuthStateService {
  create(res: Response, params: Omit<IOAuthState, "nonce" | "exp">): { nonce: string } {
    const state: IOAuthState = {
      ...params,
      nonce: randomBytes(16).toString("hex"),
      exp: Date.now() + STATE_TTL_MS,
    };

    const payload = Buffer.from(JSON.stringify(state)).toString("base64url");
    const signature = this.sign(payload);

    res.cookie(OAUTH_STATE_COOKIE, `${payload}.${signature}`, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/api/auth",
      maxAge: STATE_TTL_MS,
    });

    return { nonce: state.nonce };
  }

  consume(req: Request, res: Response, stateParam: string): IOAuthState {
    const cookies = (req as Request & { cookies?: Record<string, string> }).cookies;
    const raw = cookies?.[OAUTH_STATE_COOKIE];

    res.clearCookie(OAUTH_STATE_COOKIE, { path: "/api/auth" });

    if (!raw) {
      throw new ApiError("invalid_request", "Missing OAuth state cookie");
    }

    const [payload, signature] = raw.split(".");

    if (!payload || !signature || !this.verify(payload, signature)) {
      throw new ApiError("invalid_request", "Invalid OAuth state");
    }

    const state = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as IOAuthState;

    if (state.exp < Date.now()) {
      throw new ApiError("invalid_request", "OAuth state expired");
    }

    if (!stateParam || state.nonce !== stateParam) {
      throw new ApiError("invalid_request", "OAuth state mismatch");
    }

    return state;
  }

  private sign(payload: string): string {
    return createHmac("sha256", this.secret()).update(payload).digest("base64url");
  }

  private verify(payload: string, signature: string): boolean {
    const expected = Buffer.from(this.sign(payload));
    const actual = Buffer.from(signature);

    return expected.length === actual.length && timingSafeEqual(expected, actual);
  }

  private secret(): string {
    const secret = process.env.OAUTH_STATE_SECRET;

    if (!secret || secret.length < 32) {
      throw new ApiError(
        "internal_error",
        "OAUTH_STATE_SECRET is not set or too short (min 32 chars)",
      );
    }

    return secret;
  }
}
