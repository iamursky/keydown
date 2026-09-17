import type { IAuthUser } from "@keydown/schemas";

export function getUserName(user: IAuthUser): string {
  if (user.displayName) return user.displayName;
  if (user.email) return user.email.split("@")[0];
  return "User";
}
