import { z } from "zod";

import { CUSTOM_TEXT_KEY } from "@/constants/storage";

const CustomTextSchema = z.object({
  text: z.string(),
  /** The part to go on with. */
  position: z.number().int().min(0),
});

export type TCustomText = z.infer<typeof CustomTextSchema>;

export const EMPTY_CUSTOM_TEXT: TCustomText = { text: "", position: 0 };

const listeners = new Set<() => void>();

/** Returns the stored string: React compares snapshots by identity. */
export function getCustomTextSnapshot(): string {
  try {
    return localStorage.getItem(CUSTOM_TEXT_KEY) ?? "";
  } catch {
    return "";
  }
}

export function subscribeToCustomText(listener: () => void): () => void {
  listeners.add(listener);
  window.addEventListener("storage", listener);

  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

export function parseCustomText(snapshot: string): TCustomText {
  if (!snapshot) return EMPTY_CUSTOM_TEXT;

  try {
    return CustomTextSchema.safeParse(JSON.parse(snapshot)).data ?? EMPTY_CUSTOM_TEXT;
  } catch {
    return EMPTY_CUSTOM_TEXT;
  }
}

export function saveCustomText(customText: TCustomText): void {
  try {
    localStorage.setItem(CUSTOM_TEXT_KEY, JSON.stringify(customText));
  } catch {
    return;
  }

  for (const listener of listeners) listener();
}
