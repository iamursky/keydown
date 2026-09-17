import type { TNgramEntry, TSessionStats, TUserProfile } from "@keydown/schemas";
import type { Firestore } from "firebase-admin/firestore";

import { Inject, Injectable } from "@nestjs/common";
import { FieldValue } from "firebase-admin/firestore";

import { FIREBASE_FIRESTORE } from "../firebase/firebase.tokens.js";

type TNgramMap = Record<string, TNgramEntry>;

@Injectable()
export class StatsUpdateService {
  constructor(@Inject(FIREBASE_FIRESTORE) private readonly firestore: Firestore) {}

  /**
   * Ported 1:1 from apps/app/src/api/updateStats.ts. The session doc write
   * runs in parallel with a transaction that increments the daily aggregate,
   * merges the ngram maps (all-time + daily) via read-modify-write and
   * recomputes the user's rolling averages.
   */
  async recordSession(uid: string, session: TSessionStats): Promise<void> {
    const dateKey = toDateKey(session.timestamp);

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

        /* Null-prototype maps: ngram strings are user-supplied, and keys
         * like "constructor" or "__proto__" on a plain object would read
         * inherited members (count: NaN) or mutate the prototype. */
        const updatedAllTime: TNgramMap = Object.assign(Object.create(null), existingAllTime);
        const updatedDaily: TNgramMap = Object.assign(Object.create(null), existingDaily);

        for (const entry of session.ngrams) {
          const allTime = updatedAllTime[entry.ngram] ?? { count: 0 };
          updatedAllTime[entry.ngram] = { count: allTime.count + 1 };

          const daily = updatedDaily[entry.ngram] ?? { count: 0 };
          updatedDaily[entry.ngram] = { count: daily.count + 1 };
        }

        dailyUpdate.ngrams = { ...updatedDaily };
        tx.set(ngramRef, { ngrams: { ...updatedAllTime } }, { merge: true });
      }

      tx.set(dailyRef, dailyUpdate, { merge: true });

      const userData = (userSnap.data() ?? {}) as Partial<TUserProfile>;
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
        },
        { merge: true },
      );
    });

    await Promise.all([sessionWrite, statsUpdate]);
  }
}

function toDateKey(timestamp: number): string {
  return new Date(timestamp).toISOString().slice(0, 10);
}
