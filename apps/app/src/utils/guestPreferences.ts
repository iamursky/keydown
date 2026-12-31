import type { TUpdateProfile } from "@/types/profile";

import { UpdateProfileSchema } from "@keydown/schemas";

import { GUEST_PREFERENCES_KEY } from "@/constants/storage";

const listeners = new Set<() => void>();

/** Returns the stored string: React compares snapshots by identity. */
export function getGuestPreferencesSnapshot(): string {
  try {
    return localStorage.getItem(GUEST_PREFERENCES_KEY) ?? "";
  } catch {
    return "";
  }
}

export function subscribeToGuestPreferences(listener: () => void): () => void {
  listeners.add(listener);
  window.addEventListener("storage", listener);

  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

export function parseGuestPreferences(snapshot: string): TUpdateProfile {
  if (!snapshot) return {};

  try {
    return UpdateProfileSchema.safeParse(JSON.parse(snapshot)).data ?? {};
  } catch {
    return {};
  }
}

export function updateGuestPreferences(changes: TUpdateProfile): void {
  const current = parseGuestPreferences(getGuestPreferencesSnapshot());

  try {
    localStorage.setItem(
      GUEST_PREFERENCES_KEY,
      JSON.stringify({ ...current, ...changes }),
    );
  } catch {
    return;
  }

  for (const listener of listeners) listener();
}
