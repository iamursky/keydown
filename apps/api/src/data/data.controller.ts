import type {
  IExportDataResponse,
  IOkResponse,
  TDailyStats,
  TImportDataBody,
  TSessionStats,
} from "@keydown/schemas";
import type { DocumentReference, Firestore } from "firebase-admin/firestore";

import { ImportDataSchema } from "@keydown/schemas";
import { Body, Controller, Get, HttpCode, Inject, Post } from "@nestjs/common";

import { CurrentUser, type IAuthContext } from "../common/current-user.decorator.js";
import { ZodValidationPipe } from "../common/zod-validation.pipe.js";
import { FIREBASE_FIRESTORE } from "../firebase/firebase.tokens.js";
import { buildStreak } from "../sessions/streak.js";

/* Firestore caps a WriteBatch at 500 operations. */
const MAX_BATCH_WRITES = 500;

@Controller("data")
export class DataController {
  constructor(@Inject(FIREBASE_FIRESTORE) private readonly firestore: Firestore) {}

  @Get("export")
  async exportData(@CurrentUser() ctx: IAuthContext): Promise<IExportDataResponse> {
    const [sessions, dailyStats] = await Promise.all([
      this.getAllSessions(ctx.uid),
      this.getAllDailyStats(ctx.uid),
    ]);

    return { sessions, dailyStats };
  }

  /* Note: import payloads can be large (full sessions + dailyStats history);
   * the body-parser json limit is configured in main.ts, not here. */
  @Post("import")
  @HttpCode(200)
  async importData(
    @CurrentUser() ctx: IAuthContext,
    @Body(new ZodValidationPipe(ImportDataSchema, "Invalid import payload"))
    body: TImportDataBody,
  ): Promise<IOkResponse> {
    const userRef = this.firestore.collection("users").doc(ctx.uid);
    const writes: IImportWrite[] = [];

    for (const session of body.sessions) {
      writes.push({
        ref: userRef.collection("sessions").doc(session.id),
        data: session,
      });
    }

    for (const stat of body.dailyStats) {
      writes.push({
        ref: userRef.collection("statistics").doc(stat.id),
        data: stat,
      });
    }

    for (let i = 0; i < writes.length; i += MAX_BATCH_WRITES) {
      const batch = this.firestore.batch();

      for (const write of writes.slice(i, i + MAX_BATCH_WRITES)) {
        batch.set(write.ref, write.data);
      }

      await batch.commit();
    }

    await this.rebuildStreak(ctx.uid);

    return { ok: true };
  }

  /* Imported days can fill the gaps between the known ones. */
  private async rebuildStreak(uid: string): Promise<void> {
    const days = await this.getAllDailyStats(uid);
    const streak = buildStreak(days.map((day) => day.date));

    if (!streak) return;

    await this.firestore.collection("users").doc(uid).set({ streak }, { merge: true });
  }

  private async getAllSessions(uid: string): Promise<TSessionStats[]> {
    const snapshot = await this.firestore
      .collection("users")
      .doc(uid)
      .collection("sessions")
      .orderBy("timestamp", "asc")
      .get();

    return snapshot.docs.map((doc) => doc.data() as TSessionStats);
  }

  /**
   * The `date >= ""` filter excludes the special `statistics/ngrams` doc,
   * which has no `date` field — mirrors apps/app/src/api/getAllDailyStats.ts.
   */
  private async getAllDailyStats(uid: string): Promise<TDailyStats[]> {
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

interface IImportWrite {
  ref: DocumentReference;
  data: TSessionStats | TDailyStats;
}
