import type { TDateRangeQuery, TSessionStats } from "@keydown/schemas";
import type { Firestore } from "firebase-admin/firestore";

import { Inject, Injectable } from "@nestjs/common";

import { FIREBASE_FIRESTORE } from "../firebase/firebase.tokens.js";

/* One calendar day in milliseconds — the range end is exclusive, so the
 * whole endDate day is included (mirrors apps/app getSessionsByDateRange). */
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
    const start = new Date(range.startDate).getTime();
    const end = new Date(range.endDate).getTime() + DAY_MS;

    const snapshot = await this.firestore
      .collection("users")
      .doc(uid)
      .collection("sessions")
      .where("timestamp", ">=", start)
      .where("timestamp", "<", end)
      .orderBy("timestamp", "asc")
      .get();

    return snapshot.docs.map((doc) => doc.data() as TSessionStats);
  }
}
