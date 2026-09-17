import type { TUpdateProfile, TUserProfile } from "@keydown/schemas";
import type { Firestore } from "firebase-admin/firestore";

import { Inject, Injectable } from "@nestjs/common";

import { FIREBASE_FIRESTORE } from "../firebase/firebase.tokens.js";

/* Profile defaults — mirror apps/app/src/constants/profile.ts. The doc is
 * created fully populated so the client never needs fallback values. */
const DEFAULT_WPM_GOAL = 60;
const DEFAULT_ACCURACY_GOAL = 95;
const DEFAULT_WORD_FREQUENCY = 1;
const DEFAULT_WORDS_PER_SESSION = 20;
const DEFAULT_HIGHLIGHT_ERRORS = true;

@Injectable()
export class UsersRepository {
  constructor(@Inject(FIREBASE_FIRESTORE) private readonly firestore: Firestore) {}

  async get(uid: string): Promise<TUserProfile | null> {
    const snap = await this.firestore.collection("users").doc(uid).get();

    return (snap.data() ?? null) as TUserProfile | null;
  }

  async updateProfile(uid: string, data: TUpdateProfile): Promise<void> {
    await this.firestore.collection("users").doc(uid).set(data, { merge: true });
  }

  /**
   * Creates the user document with profile defaults on first sign-in /
   * registration. Replaces the external Cloud Function the old client
   * waited for via `waitForUserCreation`.
   */
  async ensureUserDoc(uid: string, email: string | null): Promise<void> {
    const ref = this.firestore.collection("users").doc(uid);
    const snap = await ref.get();

    if (snap.exists) return;

    const profile: TUserProfile = {
      uid,
      email: email ?? "",
      wpmGoal: DEFAULT_WPM_GOAL,
      accuracyGoal: DEFAULT_ACCURACY_GOAL,
      wordFrequency: DEFAULT_WORD_FREQUENCY,
      wordsPerSession: DEFAULT_WORDS_PER_SESSION,
      preferHighlightErrors: DEFAULT_HIGHLIGHT_ERRORS,
      totalSessions: 0,
      totalWords: 0,
      avgWpm: 0,
      avgAccuracy: 0,
    };

    await ref.set(profile);
  }
}
