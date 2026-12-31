import type { TCustomText } from "@/utils/customText";

import { useMemo, useSyncExternalStore } from "react";

import {
  getCustomTextSnapshot,
  parseCustomText,
  subscribeToCustomText,
} from "@/utils/customText";

/** The text of the user. It never leaves the browser. */
export function useCustomText(): TCustomText {
  const snapshot = useSyncExternalStore(
    subscribeToCustomText,
    getCustomTextSnapshot,
    () => "",
  );

  return useMemo(() => parseCustomText(snapshot), [snapshot]);
}
