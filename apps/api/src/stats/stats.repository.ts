import type { TDailyStats, TDateRangeQuery } from "@keydown/schemas";
import type { Firestore } from "firebase-admin/firestore";

import { Inject, Injectable } from "@nestjs/common";

import { FIREBASE_FIRESTORE } from "../firebase/firebase.tokens.js";

@Injectable()
export class StatsRepository {
  constructor(@Inject(FIREBASE_FIRESTORE) private readonly firestore: Firestore) {}

  async listDailyByDateRange(uid: string, range: TDateRangeQuery): Promise<TDailyStats[]> {
    const snapshot = await this.firestore
      .collection("users")
      .doc(uid)
      .collection("statistics")
      .where("date", ">=", range.startDate)
      .where("date", "<=", range.endDate)
      .orderBy("date", "asc")
      .get();

    return snapshot.docs.map((doc) => doc.data() as TDailyStats);
  }

  async listAllDaily(uid: string): Promise<TDailyStats[]> {
    /* The `date >= ""` filter deliberately excludes the special
     * "statistics/ngrams" doc — it has no `date` field, so Firestore
     * drops it from the result set. */
    const snapshot = await this.firestore
      .collection("users")
      .doc(uid)
      .collection("statistics")
      .where("date", ">=", "")
      .orderBy("date", "asc")
      .get();

    return snapshot.docs.map((doc) => doc.data() as TDailyStats);
  }
}
