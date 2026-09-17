import { z } from "zod";

export type TAuthProviderId = "password" | "google.com" | "github.com";

export interface IAuthProviderInfo {
  providerId: TAuthProviderId;
}

/**
 * The authenticated user as exposed by `GET /auth/me`. Shape mirrors the
 * subset of the old Firebase `User` object the app actually consumed, so
 * call sites like `user.providerData.some((p) => p.providerId === …)`
 * keep working unchanged.
 */
export interface IAuthUser {
  uid: string;
  email: string | null;
  emailVerified: boolean;
  displayName: string | null;
  photoURL: string | null;
  providerData: IAuthProviderInfo[];
}

export interface IAuthMeResponse {
  user: IAuthUser | null;
}

export const RegisterSchema = z.object({
  email: z.email(),
  password: z.string().min(6),
});

export type TRegisterBody = z.infer<typeof RegisterSchema>;

export const LoginSchema = z.object({
  email: z.email(),
  password: z.string().min(1),
});

export type TLoginBody = z.infer<typeof LoginSchema>;

export const ChangePasswordSchema = z.object({
  currentPassword: z.string().min(1).optional(),
  newPassword: z.string().min(6),
});

export type TChangePasswordBody = z.infer<typeof ChangePasswordSchema>;

export const ChangeEmailSchema = z.object({
  email: z.email(),
  currentPassword: z.string().min(1).optional(),
});

export type TChangeEmailBody = z.infer<typeof ChangeEmailSchema>;

export const UpdateAuthProfileSchema = z
  .object({
    displayName: z.string().nullable(),
    photoURL: z.url().nullable(),
  })
  .partial();

export type TUpdateAuthProfileBody = z.infer<typeof UpdateAuthProfileSchema>;

export const UnlinkProviderSchema = z.object({
  providerId: z.enum(["google.com", "github.com", "password"]),
});

export type TUnlinkProviderBody = z.infer<typeof UnlinkProviderSchema>;

export const DeleteAccountSchema = z.object({
  currentPassword: z.string().min(1).optional(),
});

export type TDeleteAccountBody = z.infer<typeof DeleteAccountSchema>;

export type TOAuthProvider = "google" | "github";

export type TOAuthIntent = "login" | "link";
