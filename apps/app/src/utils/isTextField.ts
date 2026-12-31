import { TRAIN_INPUT_ID } from "@/constants/train";

/** Tells whether the user types into a form, not into the practice text. */
export function isTextField(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement) || target.id === TRAIN_INPUT_ID) return false;

  return target.matches("input, textarea, select") || target.isContentEditable;
}
