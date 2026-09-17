import "server-only";

import { cookies } from "next/headers";

import { SESSION_COOKIE_NAME } from "@/constants/auth";

import { parseApiResponse } from "./apiError";

/**
 * Server-side API client for RSC prefetches. Talks to the API service
 * directly at the root of its own origin (API_INTERNAL_URL, e.g.
 * https://api.keydown.io) — `path` already starts with the route (no /api
 * prefix) — and forwards only the `__session` cookie, never the full
 * inbound header set.
 */
export async function serverApiFetch<T>(path: string): Promise<T> {
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get(SESSION_COOKIE_NAME)?.value;

  const base = process.env.API_INTERNAL_URL ?? "http://localhost:8080";

  const response = await fetch(`${base}${path}`, {
    cache: "no-store",
    headers: sessionCookie
      ? { cookie: `${SESSION_COOKIE_NAME}=${sessionCookie}` }
      : undefined,
  });

  return parseApiResponse<T>(response);
}
