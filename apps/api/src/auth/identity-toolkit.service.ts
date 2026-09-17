import { Injectable } from "@nestjs/common";

import { ApiError } from "../common/api-error.js";

const BASE_URL = "https://identitytoolkit.googleapis.com/v1";

interface ITokenResponse {
  idToken: string;
  localId: string;
  email?: string;
}

interface IIdentityToolkitErrorBody {
  error?: {
    message?: string;
  };
}

export interface ISignInWithIdpParams {
  /* e.g. "id_token=…&providerId=google.com" or "access_token=…&providerId=github.com" */
  postBody: string;
  requestUri: string;
}

/**
 * Thin REST client for the parts of Firebase Auth the Admin SDK cannot
 * do: password verification and federated (IdP) sign-in. Uses the Web API
 * key — the same key the old client SDK used.
 */
@Injectable()
export class IdentityToolkitService {
  async signUp(email: string, password: string): Promise<ITokenResponse> {
    return this.post("accounts:signUp", {
      email,
      password,
      returnSecureToken: true,
    });
  }

  async signInWithPassword(email: string, password: string): Promise<ITokenResponse> {
    return this.post("accounts:signInWithPassword", {
      email,
      password,
      returnSecureToken: true,
    });
  }

  async signInWithIdp(params: ISignInWithIdpParams): Promise<ITokenResponse> {
    return this.post("accounts:signInWithIdp", {
      postBody: params.postBody,
      requestUri: params.requestUri,
      returnSecureToken: true,
      returnIdpCredential: true,
    });
  }

  /**
   * Exchanges an Admin-minted custom token for a fresh idToken — used to
   * re-issue the session cookie after credential changes (password/email
   * updates revoke all existing sessions via tokensValidAfterTime).
   */
  async signInWithCustomToken(token: string): Promise<ITokenResponse> {
    return this.post("accounts:signInWithCustomToken", {
      token,
      returnSecureToken: true,
    });
  }

  private async post<T>(endpoint: string, body: Record<string, unknown>): Promise<T> {
    const apiKey = process.env.FIREBASE_WEB_API_KEY;

    if (!apiKey) {
      throw new ApiError("internal_error", "FIREBASE_WEB_API_KEY is not set");
    }

    const response = await fetch(`${BASE_URL}/${endpoint}?key=${apiKey}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      let code = "";

      try {
        const parsed = (await response.json()) as IIdentityToolkitErrorBody;
        code = parsed.error?.message ?? "";
      } catch {
        // non-JSON error body
      }

      throw mapIdentityToolkitError(code);
    }

    return (await response.json()) as T;
  }
}

/**
 * Maps Identity Toolkit error codes to ApiErrors with user-presentable
 * messages. With e-mail enumeration protection enabled the API returns
 * INVALID_LOGIN_CREDENTIALS instead of EMAIL_NOT_FOUND / INVALID_PASSWORD —
 * all three collapse into the same message.
 */
function mapIdentityToolkitError(code: string): ApiError {
  if (
    code.startsWith("INVALID_LOGIN_CREDENTIALS") ||
    code.startsWith("EMAIL_NOT_FOUND") ||
    code.startsWith("INVALID_PASSWORD")
  ) {
    return new ApiError("unauthorized", "Invalid email or password");
  }

  if (code.startsWith("EMAIL_EXISTS")) {
    return new ApiError("conflict", "An account with this email already exists");
  }

  if (code.startsWith("WEAK_PASSWORD")) {
    return new ApiError("invalid_request", "Password should be at least 6 characters");
  }

  if (code.startsWith("USER_DISABLED")) {
    return new ApiError("forbidden", "This account has been disabled");
  }

  if (code.startsWith("TOO_MANY_ATTEMPTS_TRY_LATER")) {
    return new ApiError("rate_limited", "Too many attempts, try again later");
  }

  if (code.startsWith("FEDERATED_USER_ID_ALREADY_LINKED")) {
    return new ApiError("conflict", "This provider account is already linked to another user");
  }

  return new ApiError("internal_error", "Authentication service error");
}
