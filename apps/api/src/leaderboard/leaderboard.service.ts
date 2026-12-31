import type {
  ILeaderboardEntry,
  ILeaderboardMeResponse,
  ILeaderboardResponse,
  TUserProfile,
} from "@keydown/schemas";
import type { Auth } from "firebase-admin/auth";
import type { Firestore } from "firebase-admin/firestore";
import type { IScore, IWeek, TScoreDay } from "./leaderboard-score.js";

import { Inject, Injectable } from "@nestjs/common";

import { FIREBASE_AUTH, FIREBASE_FIRESTORE } from "../firebase/firebase.tokens.js";
import { getScore, getWeek, isRanked } from "./leaderboard-score.js";

const MAX_ENTRIES = 50;
const MAX_NAME_LENGTH = 40;
const CACHE_MS = 60_000;

/* One doc per user, `leaderboard/{uid}`, overwritten every week. Deleting it
 * removes everything the leaderboard knows about the user. */
interface IStoredEntry {
  weekStart: string;
  gain: number;
  wpm: number;
  sessions: number;
}

interface IRankedUser extends IStoredEntry {
  uid: string;
}

interface ICache {
  response: ILeaderboardResponse;
  expiresAt: number;
}

@Injectable()
export class LeaderboardService {
  private cache: ICache | null = null;

  constructor(
    @Inject(FIREBASE_FIRESTORE) private readonly firestore: Firestore,
    @Inject(FIREBASE_AUTH) private readonly auth: Auth,
  ) {}

  async getLeaderboard(): Promise<ILeaderboardResponse> {
    const now = Date.now();
    const week = getWeek(now);

    if (this.cache && this.cache.expiresAt > now) {
      if (this.cache.response.startDate === week.startDate) return this.cache.response;
    }

    const ranked = await this.getRankedUsers(week);
    const response: ILeaderboardResponse = {
      startDate: week.startDate,
      endDate: week.endDate,
      entries: await this.toEntries(ranked.slice(0, MAX_ENTRIES)),
    };

    this.cache = { response, expiresAt: now + CACHE_MS };

    return response;
  }

  async getMe(uid: string): Promise<ILeaderboardMeResponse> {
    const week = getWeek(Date.now());
    const [score, ranked] = await Promise.all([
      this.getUserScore(uid, week),
      this.getRankedUsers(week),
    ]);

    const index = ranked.findIndex((user) => user.uid === uid);

    return {
      rank: index === -1 ? null : index + 1,
      sessions: score.sessions,
      baselineSessions: score.baselineSessions,
      gain: score.gain,
      accuracy: score.accuracy,
    };
  }

  /**
   * Brings the user's entry up to date: writes it when the user has joined and
   * is ranked this week, deletes it otherwise.
   */
  async refresh(uid: string): Promise<void> {
    const week = getWeek(Date.now());
    const entryRef = this.firestore.collection("leaderboard").doc(uid);
    const profile = await this.firestore.collection("users").doc(uid).get();
    const { showOnLeaderboard } = (profile.data() ?? {}) as Partial<TUserProfile>;

    const score = showOnLeaderboard ? await this.getUserScore(uid, week) : null;

    if (score && isRanked(score)) {
      const entry: IStoredEntry = {
        weekStart: week.startDate,
        gain: score.gain,
        wpm: score.wpm,
        sessions: score.sessions,
      };

      await entryRef.set(entry);
    } else {
      await entryRef.delete();
    }

    this.cache = null;
  }

  private async getUserScore(uid: string, week: IWeek): Promise<IScore> {
    const snapshot = await this.firestore
      .collection("users")
      .doc(uid)
      .collection("statistics")
      .where("date", ">=", week.baselineStartDate)
      .where("date", "<=", week.endDate)
      .select("date", "sessionCount", "wpmSum", "accuracySum", "totalWords", "correctKeystrokes")
      .get();

    return getScore(
      snapshot.docs.map((doc) => doc.data() as TScoreDay),
      week,
    );
  }

  private async getRankedUsers(week: IWeek): Promise<IRankedUser[]> {
    const snapshot = await this.firestore
      .collection("leaderboard")
      .where("weekStart", "==", week.startDate)
      .get();

    return snapshot.docs
      .map((doc) => ({ uid: doc.id, ...(doc.data() as IStoredEntry) }))
      .sort((a, b) => b.gain - a.gain || b.sessions - a.sessions || (a.uid < b.uid ? -1 : 1));
  }

  /* Names come from the accounts at read time, so a renamed user never shows
   * under the old name. The e-mail is never used as a fallback. */
  private async toEntries(ranked: IRankedUser[]): Promise<ILeaderboardEntry[]> {
    if (ranked.length === 0) return [];

    const { users } = await this.auth.getUsers(ranked.map(({ uid }) => ({ uid })));
    const names = new Map(users.map((user) => [user.uid, user.displayName]));

    return ranked.map(({ uid, gain, wpm, sessions }, index) => ({
      rank: index + 1,
      displayName: names.get(uid)?.trim().slice(0, MAX_NAME_LENGTH) || null,
      gain,
      wpm,
      sessions,
    }));
  }
}
