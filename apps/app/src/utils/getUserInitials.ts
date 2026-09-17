import type { IAuthUser } from "@keydown/schemas";

export function getUserInitials(user: IAuthUser): string {
  if (user.displayName) {
    const parts = user.displayName.trim().split(/\s+/);
    return parts.length === 1
      ? parts[0].slice(0, 2).toUpperCase()
      : (parts[0][0] + parts[1][0]).toUpperCase();
  }

  if (user.email) {
    return user.email.slice(0, 2).toUpperCase();
  }

  return "??";
}
