import type { TNgramEntry, TSessionStats, TStreak, TUserProfile } from "@keydown/schemas";
import type { CollectionReference, Firestore, Transaction } from "firebase-admin/firestore";

import { Inject, Injectable } from "@nestjs/common";
import { FieldValue } from "firebase-admin/firestore";

import { FIREBASE_FIRESTORE } from "../firebase/firebase.tokens.js";
import { getSessionDate } from "./session-date.js";
import { buildStreak, extendStreak } from "./streak.js";

type TNgramMap = Record<string, TNgramEntry>;

@Injectable()
export class StatsUpdateService {
  constructor(@Inject(FIREBASE_FIRESTORE) private readonly firestore: Firestore) {}

  /**
   * Ported 1:1 from apps/app/src/api/updateStats.ts. The session doc write
   * runs in parallel with a transaction that increments the daily aggregate,
   * merges the ngram maps (all-time + daily) via read-modify-write,
   * recomputes the user's rolling averages and moves the streak.
   */
  async recordSession(uid: string, session: TSessionStats): Promise<void> {
    const dateKey = getSessionDate(session);

    const userRef = this.firestore.collection("users").doc(uid);
    const sessionRef = userRef.collection("sessions").doc(session.id);
    const dailyRef = userRef.collection("statistics").doc(dateKey);
    const ngramRef = userRef.collection("statistics").doc("ngrams");

    const sessionWrite = sessionRef.set(session);

    const statsUpdate = this.firestore.runTransaction(async (tx) => {
      const [allTimeSnap, dailySnap, userSnap] = await Promise.all([
        tx.get(ngramRef),
        tx.get(dailyRef),
        tx.get(userRef),
      ]);

      const userData = (userSnap.data() ?? {}) as Partial<TUserProfile>;

      /* A transaction must finish all reads before the first write. */
      const streak = await getNextStreak(
        tx,
        userRef.collection("statistics"),
        userData.streak,
        dateKey,
      );

      const dailyUpdate: Record<string, unknown> = {
        id: dateKey,
        date: dateKey,
        sessionCount: FieldValue.increment(1),
        totalWords: FieldValue.increment(session.totalWords),
        totalKeystrokes: FieldValue.increment(session.totalKeystrokes),
        correctKeystrokes: FieldValue.increment(session.correctKeystrokes),
        wpmSum: FieldValue.increment(session.wpm),
        accuracySum: FieldValue.increment(session.accuracy),
        durationSum: FieldValue.increment(session.duration),
      };

      if (session.ngrams.length > 0) {
        const existingAllTime = (allTimeSnap.data()?.ngrams ?? {}) as TNgramMap;
        const existingDaily = (dailySnap.data()?.ngrams ?? {}) as TNgramMap;

        dailyUpdate.ngrams = countNgrams(existingDaily, session.ngrams);
        tx.set(ngramRef, { ngrams: countNgrams(existingAllTime, session.ngrams) }, { merge: true });
      }

      if (session.slowNgrams && session.slowNgrams.length > 0) {
        const existingSlow = (dailySnap.data()?.slowNgrams ?? {}) as TNgramMap;

        dailyUpdate.slowNgrams = countNgrams(existingSlow, session.slowNgrams);
      }

      tx.set(dailyRef, dailyUpdate, { merge: true });

      const oldSessions = userData.totalSessions ?? 0;
      const oldAvgWpm = userData.avgWpm ?? 0;
      const oldAvgAccuracy = userData.avgAccuracy ?? 0;
      const newSessions = oldSessions + 1;

      tx.set(
        userRef,
        {
          totalSessions: newSessions,
          totalWords: FieldValue.increment(session.totalWords),
          avgWpm: (oldAvgWpm * oldSessions + session.wpm) / newSessions,
          avgAccuracy: (oldAvgAccuracy * oldSessions + session.accuracy) / newSessions,
          streak,
        },
        { merge: true },
      );
    });

    await Promise.all([sessionWrite, statsUpdate]);
  }
}

interface INgram {
  ngram: string;
}

/* The counts live in a null-prototype map: ngram strings are user-supplied,
 * and keys like "constructor" or "__proto__" on a plain object would read
 * inherited members (count: NaN) or mutate the prototype. */
function countNgrams(existing: TNgramMap, ngrams: INgram[]): TNgramMap {
  const counts: TNgramMap = Object.assign(Object.create(null), existing);

  for (const { ngram } of ngrams) {
    counts[ngram] = { count: (counts[ngram]?.count ?? 0) + 1 };
  }

  return { ...counts };
}

async function getNextStreak(
  tx: Transaction,
  statistics: CollectionReference,
  streak: TStreak | undefined,
  date: string,
): Promise<TStreak> {
  const extended = streak && extendStreak(streak, date);

  if (extended) return extended;

  /* `date >= ""` skips the special "ngrams" doc, which has no date. */
  const days = await tx.get(statistics.where("date", ">=", "").select("date"));
  const dates = days.docs.map((doc) => doc.get("date") as string);

  return buildStreak([...dates, date]) ?? { current: 1, longest: 1, lastDate: date };
}
