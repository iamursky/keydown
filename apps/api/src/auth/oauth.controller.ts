import type { TOAuthIntent, TOAuthProvider } from "@keydown/schemas";
import type { Auth } from "firebase-admin/auth";
import type { Request, Response } from "express";

import { Controller, Get, Inject, Logger, Param, Query, Req, Res } from "@nestjs/common";

import { ApiError } from "../common/api-error.js";
import { SESSION_COOKIE_NAME } from "../common/cookies.js";
import { Public } from "../common/public.decorator.js";
import { RateLimit } from "../common/rate-limit.decorator.js";
import { FIREBASE_AUTH } from "../firebase/firebase.tokens.js";
import { UsersRepository } from "../users/users.repository.js";
import { AuthService } from "./auth.service.js";
import { IdentityToolkitService } from "./identity-toolkit.service.js";
import { OAuthService } from "./oauth.service.js";
import { OAuthStateService } from "./oauth-state.service.js";

const PROVIDERS: TOAuthProvider[] = ["google", "github"];

/**
 * Server-side OAuth redirect flow. `start` 302s to the provider consent
 * screen; `callback` exchanges the code and either signs the user in
 * (Identity Toolkit signInWithIdp → session cookie) or links the provider
 * to the current account (admin updateUser({providerToLink})).
 *
 * Both routes are browser navigations, not fetch calls — errors surface
 * as redirects with an `error` query param, never as JSON.
 */
@Controller("auth/oauth")
export class OAuthController {
  private readonly logger = new Logger("OAuth");

  constructor(
    private readonly oauth: OAuthService,
    private readonly oauthState: OAuthStateService,
    private readonly auth: AuthService,
    private readonly identityToolkit: IdentityToolkitService,
    private readonly users: UsersRepository,
    @Inject(FIREBASE_AUTH) private readonly firebaseAuth: Auth,
  ) {}

  @Get(":provider/start")
  @Public()
  @RateLimit({ bucket: "oauth:start", limit: 20, scope: "ip" })
  async start(
    @Param("provider") providerParam: string,
    @Query("intent") intentParam: string | undefined,
    @Query("next") nextParam: string | undefined,
    @Req() req: Request,
    @Res() res: Response,
  ): Promise<void> {
    const provider = parseProvider(providerParam);
    const intent: TOAuthIntent = intentParam === "link" ? "link" : "login";
    const next = sanitizeNextPath(nextParam, intent === "link" ? "/profile/settings" : "/profile");

    let uid: string | undefined;

    if (intent === "link") {
      /* Linking requires a signed-in user — resolve them from the session
       * cookie before leaving for the provider. */
      const cookies = (req as Request & { cookies?: Record<string, string> }).cookies;
      const sessionCookie = cookies?.[SESSION_COOKIE_NAME];

      if (!sessionCookie) {
        res.redirect(`${this.appOrigin()}/profile/login`);
        return;
      }

      try {
        const decoded = await this.firebaseAuth.verifySessionCookie(sessionCookie, true);
        uid = decoded.uid;
      } catch {
        res.redirect(`${this.appOrigin()}/profile/login`);
        return;
      }
    }

    const { nonce } = this.oauthState.create(res, { provider, intent, uid, next });

    res.redirect(this.oauth.buildAuthorizationUrl(provider, nonce));
  }

  @Get(":provider/callback")
  @Public()
  @RateLimit({ bucket: "oauth:callback", limit: 20, scope: "ip" })
  async callback(
    @Param("provider") providerParam: string,
    @Query("code") code: string | undefined,
    @Query("state") stateParam: string | undefined,
    @Req() req: Request,
    @Res() res: Response,
  ): Promise<void> {
    const provider = parseProvider(providerParam);

    let intent: TOAuthIntent = "login";
    let next = "/profile";

    try {
      const state = this.oauthState.consume(req, res, stateParam ?? "");

      intent = state.intent;
      next = state.next;

      if (state.provider !== provider) {
        throw new ApiError("invalid_request", "OAuth state provider mismatch");
      }

      if (!code) {
        /* User denied the consent screen. */
        throw new ApiError("unauthorized", "Authorization was cancelled");
      }

      const tokens = await this.oauth.exchangeCode(provider, code);

      if (state.intent === "link") {
        if (!state.uid) {
          throw new ApiError("invalid_request", "Missing link target");
        }

        const userProvider = await this.oauth.fetchUserProvider(provider, tokens);

        await this.linkProvider(state.uid, userProvider);

        res.redirect(`${this.appOrigin()}${next}?linked=${provider}`);
        return;
      }

      const idpTokens = await this.identityToolkit.signInWithIdp({
        postBody: tokens.idpPostBody,
        requestUri: this.appOrigin(),
      });

      await this.users.ensureUserDoc(idpTokens.localId, idpTokens.email ?? null);
      await this.auth.issueSessionCookie(idpTokens.idToken, res);

      res.redirect(`${this.appOrigin()}${next}`);
    } catch (error) {
      this.logger.warn(`OAuth ${provider} ${intent} failed: ${String(error)}`);

      const target =
        intent === "link"
          ? `${this.appOrigin()}${next}?error=link_failed`
          : `${this.appOrigin()}/profile/login?error=oauth_failed`;

      res.redirect(target);
    }
  }

  private async linkProvider(
    uid: string,
    userProvider: Parameters<Auth["updateUser"]>[1]["providerToLink"],
  ): Promise<void> {
    if (!userProvider?.providerId || !userProvider.uid) {
      throw new ApiError("internal_error", "Provider profile is incomplete");
    }

    /* Reject linking a provider identity that already belongs to another
     * Firebase user — mirrors the client SDK's credential-already-in-use. */
    try {
      const existing = await this.firebaseAuth.getUserByProviderUid(
        userProvider.providerId,
        userProvider.uid,
      );

      if (existing.uid !== uid) {
        throw new ApiError("conflict", "This provider account is already linked to another user");
      }

      /* Already linked to this same user — nothing to do. */
      return;
    } catch (error) {
      if (error instanceof ApiError) throw error;
      /* user-not-found → free to link. */
    }

    await this.firebaseAuth.updateUser(uid, { providerToLink: userProvider });
  }

  private appOrigin(): string {
    return process.env.APP_ORIGIN ?? "http://localhost:3000";
  }
}

function parseProvider(value: string): TOAuthProvider {
  if (PROVIDERS.includes(value as TOAuthProvider)) {
    return value as TOAuthProvider;
  }

  throw new ApiError("not_found", "Unknown OAuth provider");
}

/**
 * `next` must stay inside the app — only allow absolute paths, never
 * protocol-relative or full URLs (open-redirect guard).
 */
function sanitizeNextPath(value: string | undefined, fallback: string): string {
  if (!value || !value.startsWith("/") || value.startsWith("//")) {
    return fallback;
  }

  return value;
}
