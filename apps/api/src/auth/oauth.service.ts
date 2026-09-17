import type { TOAuthProvider } from "@keydown/schemas";
import type { UserProvider } from "firebase-admin/auth";

import { Injectable } from "@nestjs/common";

import { ApiError } from "../common/api-error.js";

interface IGoogleTokenResponse {
  id_token?: string;
  access_token?: string;
}

interface IGithubTokenResponse {
  access_token?: string;
  error?: string;
}

interface IGithubUser {
  id: number;
  login: string;
  name: string | null;
  avatar_url: string | null;
  email: string | null;
}

interface IGithubEmail {
  email: string;
  primary: boolean;
  verified: boolean;
}

export interface IOAuthTokens {
  /* Google: OIDC id_token; GitHub: access_token. Exactly what
   * accounts:signInWithIdp expects in postBody for each provider. */
  idpPostBody: string;
  /* Raw tokens for provider profile fetches in link mode. */
  idToken?: string;
  accessToken?: string;
}

/**
 * Server-side OAuth 2.0 authorization-code flow for Google and GitHub —
 * replaces the client SDK's signInWithPopup. The exchanged credential is
 * either fed to Identity Toolkit signInWithIdp (login) or shaped into a
 * firebase-admin UserProvider for updateUser({providerToLink}) (link).
 */
@Injectable()
export class OAuthService {
  buildAuthorizationUrl(provider: TOAuthProvider, nonce: string): string {
    const redirectUri = this.redirectUri(provider);

    if (provider === "google") {
      const params = new URLSearchParams({
        client_id: this.clientId("google"),
        redirect_uri: redirectUri,
        response_type: "code",
        scope: "openid email profile",
        state: nonce,
        prompt: "select_account",
      });

      return `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
    }

    const params = new URLSearchParams({
      client_id: this.clientId("github"),
      redirect_uri: redirectUri,
      scope: "read:user user:email",
      state: nonce,
    });

    return `https://github.com/login/oauth/authorize?${params.toString()}`;
  }

  async exchangeCode(provider: TOAuthProvider, code: string): Promise<IOAuthTokens> {
    if (provider === "google") {
      return this.exchangeGoogleCode(code);
    }

    return this.exchangeGithubCode(code);
  }

  /**
   * Shapes the provider profile into a firebase-admin UserProvider for
   * updateUser({providerToLink}) — the server-side linkWithPopup.
   */
  async fetchUserProvider(provider: TOAuthProvider, tokens: IOAuthTokens): Promise<UserProvider> {
    if (provider === "google") {
      if (!tokens.idToken) {
        throw new ApiError("internal_error", "Google token exchange returned no id_token");
      }

      /* The id_token came straight from Google's token endpoint over TLS —
       * decoding without signature verification is safe here. */
      const claims = decodeJwtPayload(tokens.idToken);

      return {
        providerId: "google.com",
        uid: String(claims.sub),
        email: typeof claims.email === "string" ? claims.email : undefined,
        displayName: typeof claims.name === "string" ? claims.name : undefined,
        photoURL: typeof claims.picture === "string" ? claims.picture : undefined,
      };
    }

    if (!tokens.accessToken) {
      throw new ApiError("internal_error", "GitHub token exchange returned no access_token");
    }

    const user = await this.fetchGithubJson<IGithubUser>(
      "https://api.github.com/user",
      tokens.accessToken,
    );
    const email = user.email ?? (await this.fetchPrimaryGithubEmail(tokens.accessToken));

    return {
      providerId: "github.com",
      uid: String(user.id),
      email: email ?? undefined,
      displayName: user.name ?? user.login,
      photoURL: user.avatar_url ?? undefined,
    };
  }

  redirectUri(provider: TOAuthProvider): string {
    const appOrigin = process.env.APP_ORIGIN ?? "http://localhost:3000";

    return `${appOrigin}/api/auth/oauth/${provider}/callback`;
  }

  private async exchangeGoogleCode(code: string): Promise<IOAuthTokens> {
    const response = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: this.clientId("google"),
        client_secret: this.clientSecret("google"),
        redirect_uri: this.redirectUri("google"),
        grant_type: "authorization_code",
      }).toString(),
    });

    if (!response.ok) {
      throw new ApiError("unauthorized", "Google authorization failed");
    }

    const tokens = (await response.json()) as IGoogleTokenResponse;

    if (!tokens.id_token) {
      throw new ApiError("unauthorized", "Google authorization failed");
    }

    return {
      idpPostBody: `id_token=${encodeURIComponent(tokens.id_token)}&providerId=google.com`,
      idToken: tokens.id_token,
      accessToken: tokens.access_token,
    };
  }

  private async exchangeGithubCode(code: string): Promise<IOAuthTokens> {
    const response = await fetch("https://github.com/login/oauth/access_token", {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        Accept: "application/json",
      },
      body: new URLSearchParams({
        code,
        client_id: this.clientId("github"),
        client_secret: this.clientSecret("github"),
        redirect_uri: this.redirectUri("github"),
      }).toString(),
    });

    if (!response.ok) {
      throw new ApiError("unauthorized", "GitHub authorization failed");
    }

    const tokens = (await response.json()) as IGithubTokenResponse;

    if (!tokens.access_token) {
      throw new ApiError("unauthorized", "GitHub authorization failed");
    }

    return {
      idpPostBody: `access_token=${encodeURIComponent(tokens.access_token)}&providerId=github.com`,
      accessToken: tokens.access_token,
    };
  }

  private async fetchPrimaryGithubEmail(accessToken: string): Promise<string | null> {
    try {
      const emails = await this.fetchGithubJson<IGithubEmail[]>(
        "https://api.github.com/user/emails",
        accessToken,
      );

      const primary = emails.find((e) => e.primary && e.verified) ?? emails.find((e) => e.verified);

      return primary?.email ?? null;
    } catch {
      return null;
    }
  }

  private async fetchGithubJson<T>(url: string, accessToken: string): Promise<T> {
    const response = await fetch(url, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        Accept: "application/vnd.github+json",
        "User-Agent": "keydown-api",
      },
    });

    if (!response.ok) {
      throw new ApiError("unauthorized", "Failed to fetch GitHub profile");
    }

    return (await response.json()) as T;
  }

  private clientId(provider: TOAuthProvider): string {
    const value =
      provider === "google"
        ? process.env.GOOGLE_OAUTH_CLIENT_ID
        : process.env.GITHUB_OAUTH_CLIENT_ID;

    if (!value) {
      throw new ApiError("internal_error", `${provider} OAuth client id is not configured`);
    }

    return value;
  }

  private clientSecret(provider: TOAuthProvider): string {
    const value =
      provider === "google"
        ? process.env.GOOGLE_OAUTH_CLIENT_SECRET
        : process.env.GITHUB_OAUTH_CLIENT_SECRET;

    if (!value) {
      throw new ApiError("internal_error", `${provider} OAuth client secret is not configured`);
    }

    return value;
  }
}

function decodeJwtPayload(jwt: string): Record<string, unknown> {
  const payload = jwt.split(".")[1];

  if (!payload) {
    throw new ApiError("internal_error", "Malformed JWT");
  }

  return JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as Record<string, unknown>;
}
