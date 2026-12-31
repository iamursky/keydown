import type { TSessionStats } from "@/types/stats";

import { toStandardWpm } from "@keydown/schemas";

/** Returns the speed of a session, old or new, in words of five characters. */
export function getSessionWpm(session: TSessionStats): number {
  const date =
    session.localDate ?? new Date(session.timestamp).toISOString().slice(0, 10);

  return toStandardWpm(session.wpm, { ...session, date });
}
