import type { Response } from "express";

export const SESSION_COOKIE_NAME = "__session";

export const SESSION_DURATION_MS = 14 * 24 * 60 * 60 * 1000; // 14 days

export function setSessionCookie(res: Response, value: string): void {
  res.cookie(SESSION_COOKIE_NAME, value, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_DURATION_MS,
  });
}

export function clearSessionCookie(res: Response): void {
  res.cookie(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
}
