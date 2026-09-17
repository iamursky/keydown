import type { IAuthProviderInfo, IAuthUser, TAuthProviderId } from "@keydown/schemas";
import type { Auth, UserRecord } from "firebase-admin/auth";
import type { Response } from "express";

import { Inject, Injectable } from "@nestjs/common";

import { ApiError } from "../common/api-error.js";
import { clearSessionCookie, SESSION_DURATION_MS, setSessionCookie } from "../common/cookies.js";
import { FIREBASE_AUTH } from "../firebase/firebase.tokens.js";
import { UsersRepository } from "../users/users.repository.js";
import { escapeHtml, ResendService } from "../support/resend.service.js";
import { IdentityToolkitService } from "./identity-toolkit.service.js";

const KNOWN_PROVIDER_IDS: TAuthProviderId[] = ["password", "google.com", "github.com"];

@Injectable()
export class AuthService {
  constructor(
    @Inject(FIREBASE_AUTH) private readonly auth: Auth,
    private readonly identityToolkit: IdentityToolkitService,
    private readonly users: UsersRepository,
    private readonly resend: ResendService,
  ) {}

  async register(email: string, password: string, res: Response): Promise<IAuthUser> {
    const tokens = await this.identityToolkit.signUp(email, password);

    await this.users.ensureUserDoc(tokens.localId, email);
    await this.issueSessionCookie(tokens.idToken, res);

    return this.getAuthUser(tokens.localId);
  }

  async login(email: string, password: string, res: Response): Promise<IAuthUser> {
    const tokens = await this.identityToolkit.signInWithPassword(email, password);

    await this.users.ensureUserDoc(tokens.localId, tokens.email ?? email);
    await this.issueSessionCookie(tokens.idToken, res);

    return this.getAuthUser(tokens.localId);
  }

  async logout(uid: string, res: Response): Promise<void> {
    clearSessionCookie(res);

    try {
      await this.auth.revokeRefreshTokens(uid);
    } catch {
      // Sign-out must always succeed locally; revocation is best-effort.
    }
  }

  async getAuthUser(uid: string): Promise<IAuthUser> {
    const record = await this.auth.getUser(uid);

    return shapeAuthUser(record);
  }

  /**
   * Verifies the current password by round-tripping through Identity
   * Toolkit — the reauthentication step the client SDK used to do.
   */
  async reauthenticateWithPassword(email: string, currentPassword: string): Promise<void> {
    await this.identityToolkit.signInWithPassword(email, currentPassword);
  }

  async changePassword(
    uid: string,
    currentPassword: string | undefined,
    newPassword: string,
    res: Response,
  ): Promise<IAuthUser> {
    const record = await this.auth.getUser(uid);
    const hasPasswordProvider = record.providerData.some((p) => p.providerId === "password");

    if (hasPasswordProvider) {
      if (!record.email) {
        throw new ApiError("internal_error", "Account has a password provider but no email");
      }

      if (!currentPassword) {
        throw new ApiError("invalid_request", "Current password is required");
      }

      await this.reauthenticateWithPassword(record.email, currentPassword);
    }

    /* For social-only accounts this both sets the password and links the
     * "password" provider — the admin equivalent of linkWithCredential. */
    await this.auth.updateUser(uid, { password: newPassword });

    await this.reissueSessionCookie(uid, res);

    return this.getAuthUser(uid);
  }

  async changeEmail(
    uid: string,
    email: string,
    currentPassword: string | undefined,
    res: Response,
  ): Promise<IAuthUser> {
    const record = await this.auth.getUser(uid);
    const hasPasswordProvider = record.providerData.some((p) => p.providerId === "password");

    /* The old client-SDK updateEmail required a recent login; keep an
     * equivalent bar — password accounts must present their password. */
    if (hasPasswordProvider) {
      if (!record.email) {
        throw new ApiError("internal_error", "Account has a password provider but no email");
      }

      if (!currentPassword) {
        throw new ApiError("invalid_request", "Current password is required");
      }

      await this.reauthenticateWithPassword(record.email, currentPassword);
    }

    try {
      await this.auth.updateUser(uid, { email, emailVerified: false });
    } catch (error) {
      throw mapAdminAuthError(error);
    }

    await this.reissueSessionCookie(uid, res);

    await this.sendVerificationEmail(email);

    return this.getAuthUser(uid);
  }

  /**
   * Password/email updates are "major account changes": Firebase bumps
   * tokensValidAfterTime and every existing session cookie fails the
   * checkRevoked verify from that moment. Mint a fresh cookie via a
   * custom-token exchange so the current session survives.
   */
  private async reissueSessionCookie(uid: string, res: Response): Promise<void> {
    const customToken = await this.auth.createCustomToken(uid);
    const tokens = await this.identityToolkit.signInWithCustomToken(customToken);

    await this.issueSessionCookie(tokens.idToken, res);
  }

  async sendVerificationForUser(uid: string): Promise<void> {
    const record = await this.auth.getUser(uid);

    if (!record.email) {
      throw new ApiError("invalid_request", "Account has no email address");
    }

    if (record.emailVerified) return;

    await this.sendVerificationEmail(record.email);
  }

  async updateAuthProfile(
    uid: string,
    data: { displayName?: string | null; photoURL?: string | null },
  ): Promise<IAuthUser> {
    await this.auth.updateUser(uid, {
      /* firebase-admin deletes the attribute when passed null. */
      ...(data.displayName !== undefined ? { displayName: data.displayName } : {}),
      ...(data.photoURL !== undefined ? { photoURL: data.photoURL } : {}),
    });

    return this.getAuthUser(uid);
  }

  async unlinkProvider(uid: string, providerId: TAuthProviderId): Promise<IAuthUser> {
    const record = await this.auth.getUser(uid);
    const linked = record.providerData.filter((p) =>
      KNOWN_PROVIDER_IDS.includes(p.providerId as TAuthProviderId),
    );

    if (!linked.some((p) => p.providerId === providerId)) {
      throw new ApiError("invalid_request", "Provider is not linked to this account");
    }

    if (linked.length <= 1) {
      throw new ApiError("invalid_request", "Cannot unlink the only sign-in method");
    }

    await this.auth.updateUser(uid, { providersToUnlink: [providerId] });

    return this.getAuthUser(uid);
  }

  async issueSessionCookie(idToken: string, res: Response): Promise<void> {
    const sessionCookie = await this.auth.createSessionCookie(idToken, {
      expiresIn: SESSION_DURATION_MS,
    });

    setSessionCookie(res, sessionCookie);
  }

  private async sendVerificationEmail(email: string): Promise<void> {
    const appOrigin = process.env.APP_ORIGIN ?? "http://localhost:3000";

    const link = await this.auth.generateEmailVerificationLink(email, {
      url: `${appOrigin}/profile/settings`,
    });

    const text = [
      "Verify your KeyDown email address by opening the link below:",
      "",
      link,
      "",
      "If you didn't request this, you can safely ignore this email.",
    ].join("\n");

    const html = `<p>Verify your KeyDown email address by clicking the link below:</p><p><a href="${escapeHtml(link)}">Verify email</a></p><p>If you didn't request this, you can safely ignore this email.</p>`;

    await this.resend.send({
      to: email,
      subject: "Verify your KeyDown email",
      text,
      html,
    });
  }
}

export function shapeAuthUser(record: UserRecord): IAuthUser {
  const providerData: IAuthProviderInfo[] = record.providerData
    .filter((p) => KNOWN_PROVIDER_IDS.includes(p.providerId as TAuthProviderId))
    .map((p) => ({ providerId: p.providerId as TAuthProviderId }));

  return {
    uid: record.uid,
    email: record.email ?? null,
    emailVerified: record.emailVerified,
    displayName: record.displayName ?? null,
    photoURL: record.photoURL ?? null,
    providerData,
  };
}

function mapAdminAuthError(error: unknown): ApiError {
  const code =
    error && typeof error === "object" && "code" in error
      ? String((error as { code?: string }).code)
      : "";

  if (code === "auth/email-already-exists") {
    return new ApiError("conflict", "An account with this email already exists");
  }

  if (code === "auth/invalid-email") {
    return new ApiError("invalid_request", "Invalid email address");
  }

  return new ApiError("internal_error", "Failed to update account");
}
