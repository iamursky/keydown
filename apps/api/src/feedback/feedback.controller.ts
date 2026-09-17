import type { IOkResponse, TClientErrorBody, TFeedbackBody } from "@keydown/schemas";
import type { Auth } from "firebase-admin/auth";
import type { Request } from "express";

import { ClientErrorSchema, FeedbackSchema } from "@keydown/schemas";
import { Body, Controller, HttpCode, Inject, Post, Req, UsePipes } from "@nestjs/common";

import { SESSION_COOKIE_NAME } from "../common/cookies.js";
import { Public } from "../common/public.decorator.js";
import { RateLimit } from "../common/rate-limit.decorator.js";
import { ZodValidationPipe } from "../common/zod-validation.pipe.js";
import { FIREBASE_AUTH } from "../firebase/firebase.tokens.js";
import { ErrorLoggerService } from "../support/error-logger.service.js";
import { escapeHtml, ResendService } from "../support/resend.service.js";

const FEEDBACK_RECIPIENT = "support@keydown.io";

interface ISessionIdentity {
  uid: string | null;
  email: string | null;
}

@Controller()
export class FeedbackController {
  constructor(
    @Inject(FIREBASE_AUTH) private readonly firebaseAuth: Auth,
    private readonly resend: ResendService,
    private readonly errorLogger: ErrorLoggerService,
  ) {}

  @Post("feedback")
  @Public()
  @HttpCode(200)
  @RateLimit({ bucket: "feedback", limit: 5, dailyLimit: 20, scope: "ip" })
  @UsePipes(new ZodValidationPipe(FeedbackSchema, "Invalid feedback payload"))
  async sendFeedback(@Body() body: TFeedbackBody, @Req() req: Request): Promise<IOkResponse> {
    const session = await this.resolveSessionIdentity(req);

    const formName = body.name?.trim() || "";
    const formEmail = body.email?.trim() || "";
    const replyTo = formEmail || session.email || undefined;

    const metaLines = [
      formName ? `Name: ${formName}` : "—",
      formEmail ? `Email: ${formEmail}` : "—",
      session.uid ? `UID: ${session.uid}` : "—",
      body.url ? `URL: ${body.url}` : "—",
      body.userAgent ? `User-Agent: ${body.userAgent}` : "—",
    ]
      .filter(Boolean)
      .join("\n");

    const text = `${body.message}\n\n---\n${metaLines}`;
    const html = `<p>${escapeHtml(body.message).replace(/\n/g, "<br>")}</p><hr><pre>${escapeHtml(metaLines)}</pre>`;

    await this.resend.send({
      to: FEEDBACK_RECIPIENT,
      subject: "User feedback",
      text,
      html,
      replyTo,
    });

    return { ok: true };
  }

  @Post("client-errors")
  @Public()
  @HttpCode(200)
  @RateLimit({
    bucket: "client-errors",
    limit: 10,
    dailyLimit: 100,
    scope: "ip",
  })
  @UsePipes(new ZodValidationPipe(ClientErrorSchema, "Invalid error payload"))
  async reportClientError(@Body() body: TClientErrorBody): Promise<IOkResponse> {
    await this.errorLogger.log({
      error: body.error,
      context: { source: "client", ...(body.context ?? {}) },
    });

    return { ok: true };
  }

  /**
   * Feedback is a public route, so the session guard never runs here. Still,
   * signed-in users should have their uid/email attached — resolve them from
   * the session cookie the same way `GET /auth/me` does, treating any
   * invalid/expired cookie as anonymous.
   */
  private async resolveSessionIdentity(req: Request): Promise<ISessionIdentity> {
    const cookies = (req as Request & { cookies?: Record<string, string> }).cookies;
    const sessionCookie = cookies?.[SESSION_COOKIE_NAME];

    if (!sessionCookie) return { uid: null, email: null };

    try {
      const decoded = await this.firebaseAuth.verifySessionCookie(sessionCookie, false);

      return { uid: decoded.uid, email: decoded.email ?? null };
    } catch {
      /* Anonymous feedback is a normal state, not an error. */
      return { uid: null, email: null };
    }
  }
}
