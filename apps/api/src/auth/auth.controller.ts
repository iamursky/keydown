import type {
  IAuthMeResponse,
  IAuthUser,
  IOkResponse,
  TChangeEmailBody,
  TChangePasswordBody,
  TDeleteAccountBody,
  TLoginBody,
  TRegisterBody,
  TUnlinkProviderBody,
  TUpdateAuthProfileBody,
} from "@keydown/schemas";
import type { Auth } from "firebase-admin/auth";
import type { Request, Response } from "express";

import {
  ChangeEmailSchema,
  ChangePasswordSchema,
  DeleteAccountSchema,
  LoginSchema,
  RegisterSchema,
  UnlinkProviderSchema,
  UpdateAuthProfileSchema,
} from "@keydown/schemas";
import { Body, Controller, Get, HttpCode, Inject, Patch, Post, Req, Res } from "@nestjs/common";

import { clearSessionCookie, SESSION_COOKIE_NAME } from "../common/cookies.js";
import { CurrentUser, type IAuthContext } from "../common/current-user.decorator.js";
import { Public } from "../common/public.decorator.js";
import { RateLimit } from "../common/rate-limit.decorator.js";
import { Sensitive } from "../common/sensitive.decorator.js";
import { ZodValidationPipe } from "../common/zod-validation.pipe.js";
import { FIREBASE_AUTH } from "../firebase/firebase.tokens.js";
import { AccountDeletionService } from "./account-deletion.service.js";
import { AuthService, shapeAuthUser } from "./auth.service.js";

@Controller("auth")
export class AuthController {
  constructor(
    private readonly auth: AuthService,
    private readonly accountDeletion: AccountDeletionService,
    @Inject(FIREBASE_AUTH) private readonly firebaseAuth: Auth,
  ) {}

  @Post("register")
  @Public()
  @HttpCode(200)
  @RateLimit({
    bucket: "auth:register",
    limit: 10,
    dailyLimit: 50,
    scope: "ip",
  })
  async register(
    @Body(new ZodValidationPipe(RegisterSchema, "Invalid registration payload"))
    body: TRegisterBody,
    @Res({ passthrough: true }) res: Response,
  ): Promise<IAuthUser> {
    return this.auth.register(body.email, body.password, res);
  }

  @Post("login")
  @Public()
  @HttpCode(200)
  @RateLimit({ bucket: "auth:login", limit: 15, dailyLimit: 200, scope: "ip" })
  async login(
    @Body(new ZodValidationPipe(LoginSchema, "Invalid login payload"))
    body: TLoginBody,
    @Res({ passthrough: true }) res: Response,
  ): Promise<IAuthUser> {
    return this.auth.login(body.email, body.password, res);
  }

  @Get("me")
  @Public()
  async me(@Req() req: Request): Promise<IAuthMeResponse> {
    const cookies = (req as Request & { cookies?: Record<string, string> }).cookies;
    const sessionCookie = cookies?.[SESSION_COOKIE_NAME];

    if (!sessionCookie) return { user: null };

    try {
      const decoded = await this.firebaseAuth.verifySessionCookie(sessionCookie, true);
      const record = await this.firebaseAuth.getUser(decoded.uid);

      return { user: shapeAuthUser(record) };
    } catch {
      /* Invalid/expired/revoked cookie is a normal signed-out state, not
       * an error — the client AuthProvider polls this on every load. */
      return { user: null };
    }
  }

  @Post("logout")
  @Public()
  @HttpCode(200)
  async logout(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ): Promise<IOkResponse> {
    const cookies = (req as Request & { cookies?: Record<string, string> }).cookies;
    const sessionCookie = cookies?.[SESSION_COOKIE_NAME];

    if (sessionCookie) {
      try {
        const decoded = await this.firebaseAuth.verifySessionCookie(sessionCookie, false);
        await this.auth.logout(decoded.uid, res);

        return { ok: true };
      } catch {
        // Fall through to a plain cookie clear below.
      }
    }

    clearSessionCookie(res);

    return { ok: true };
  }

  @Post("password")
  @Sensitive()
  @HttpCode(200)
  @RateLimit({ bucket: "auth:password", limit: 5, dailyLimit: 20 })
  async changePassword(
    @CurrentUser() ctx: IAuthContext,
    @Body(new ZodValidationPipe(ChangePasswordSchema, "Invalid password payload"))
    body: TChangePasswordBody,
    @Res({ passthrough: true }) res: Response,
  ): Promise<IAuthUser> {
    return this.auth.changePassword(ctx.uid, body.currentPassword, body.newPassword, res);
  }

  @Post("email")
  @Sensitive()
  @HttpCode(200)
  @RateLimit({ bucket: "auth:email", limit: 5, dailyLimit: 10 })
  async changeEmail(
    @CurrentUser() ctx: IAuthContext,
    @Body(new ZodValidationPipe(ChangeEmailSchema, "Invalid email payload"))
    body: TChangeEmailBody,
    @Res({ passthrough: true }) res: Response,
  ): Promise<IAuthUser> {
    return this.auth.changeEmail(ctx.uid, body.email, body.currentPassword, res);
  }

  @Post("send-verification")
  @HttpCode(200)
  @RateLimit({ bucket: "auth:send-verification", limit: 3, dailyLimit: 10 })
  async sendVerification(@CurrentUser() ctx: IAuthContext): Promise<IOkResponse> {
    await this.auth.sendVerificationForUser(ctx.uid);

    return { ok: true };
  }

  @Patch("profile")
  @HttpCode(200)
  async updateProfile(
    @CurrentUser() ctx: IAuthContext,
    @Body(new ZodValidationPipe(UpdateAuthProfileSchema, "Invalid profile payload"))
    body: TUpdateAuthProfileBody,
  ): Promise<IAuthUser> {
    return this.auth.updateAuthProfile(ctx.uid, body);
  }

  @Post("unlink")
  @Sensitive()
  @HttpCode(200)
  async unlink(
    @CurrentUser() ctx: IAuthContext,
    @Body(new ZodValidationPipe(UnlinkProviderSchema, "Invalid unlink payload"))
    body: TUnlinkProviderBody,
  ): Promise<IAuthUser> {
    return this.auth.unlinkProvider(ctx.uid, body.providerId);
  }

  @Post("delete-account")
  @Sensitive()
  @HttpCode(200)
  @RateLimit({ bucket: "auth:delete-account", limit: 3 })
  async deleteAccount(
    @CurrentUser() ctx: IAuthContext,
    @Body(new ZodValidationPipe(DeleteAccountSchema, "Invalid payload"))
    body: TDeleteAccountBody,
    @Res({ passthrough: true }) res: Response,
  ): Promise<IOkResponse> {
    await this.accountDeletion.deleteAccount(ctx.uid, body.currentPassword);

    clearSessionCookie(res);

    return { ok: true };
  }
}
