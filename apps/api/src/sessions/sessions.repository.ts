import type { TDateRangeQuery, TSessionStats } from "@keydown/schemas";
import type { Firestore } from "firebase-admin/firestore";

import { Inject, Injectable } from "@nestjs/common";

import { FIREBASE_FIRESTORE } from "../firebase/firebase.tokens.js";
import { getSessionDate } from "./session-date.js";

const DAY_MS = 86_400_000;

@Injectable()
export class SessionsRepository {
  constructor(@Inject(FIREBASE_FIRESTORE) private readonly firestore: Firestore) {}

  async getById(uid: string, id: string): Promise<TSessionStats | null> {
    const snap = await this.firestore
      .collection("users")
      .doc(uid)
      .collection("sessions")
      .doc(id)
      .get();

    return (snap.data() ?? null) as TSessionStats | null;
  }

  async listAll(uid: string): Promise<TSessionStats[]> {
    const snapshot = await this.firestore
      .collection("users")
      .doc(uid)
      .collection("sessions")
      .orderBy("timestamp", "asc")
      .get();

    return snapshot.docs.map((doc) => doc.data() as TSessionStats);
  }

  async listByDateRange(uid: string, range: TDateRangeQuery): Promise<TSessionStats[]> {
    /* The range is in days of the user's time zone, which can start up to a
     * day away from the UTC ones: read one day more on both sides, then keep
     * the sessions of the asked days. */
    const start = new Date(range.startDate).getTime() - DAY_MS;
    const end = new Date(range.endDate).getTime() + 2 * DAY_MS;

    const snapshot = await this.firestore
      .collection("users")
      .doc(uid)
      .collection("sessions")
      .where("timestamp", ">=", start)
      .where("timestamp", "<", end)
      .orderBy("timestamp", "asc")
      .get();

    return snapshot.docs
      .map((doc) => doc.data() as TSessionStats)
      .filter((session) => {
        const date = getSessionDate(session);

        return date >= range.startDate && date <= range.endDate;
      });
  }
}
