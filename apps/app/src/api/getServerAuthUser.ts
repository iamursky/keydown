import "server-only";

import type { IAuthMeResponse, IAuthUser } from "@keydown/schemas";

import { serverApiFetch } from "./serverApiFetch";

/**
 * Resolves the authenticated user for RSC pages/layouts via a real
 * `GET /auth/me` call (revocation-aware). Returns null ONLY when the API
 * says "signed out" — transport/API failures THROW, so callers can
 * distinguish "no user" from "API unreachable" and avoid dehydrating an
 * authoritative-looking `{user: null}` over a signed-in client.
 */
export async function getServerAuthUser(): Promise<IAuthUser | null> {
  const response = await serverApiFetch<IAuthMeResponse>("/auth/me");

  return response.user;
}
