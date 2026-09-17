import type { ISharedSession, TSessionStats } from "@keydown/schemas";
import type { Firestore } from "firebase-admin/firestore";

import { Inject, Injectable } from "@nestjs/common";

import { FIREBASE_FIRESTORE } from "../firebase/firebase.tokens.js";

@Injectable()
export class SharedSessionsRepository {
  constructor(@Inject(FIREBASE_FIRESTORE) private readonly firestore: Firestore) {}

  async get(shortId: string): Promise<ISharedSession | null> {
    const snap = await this.firestore.collection("sharedSessions").doc(shortId).get();

    return (snap.data() ?? null) as ISharedSession | null;
  }

  async create(shortId: string, data: ISharedSession): Promise<void> {
    await this.firestore.collection("sharedSessions").doc(shortId).set(data);
  }

  async getOwnerSession(uid: string, sessionId: string): Promise<TSessionStats | null> {
    const snap = await this.firestore
      .collection("users")
      .doc(uid)
      .collection("sessions")
      .doc(sessionId)
      .get();

    return (snap.data() ?? null) as TSessionStats | null;
  }

  async setSharedShortId(uid: string, sessionId: string, shortId: string): Promise<void> {
    await this.firestore
      .collection("users")
      .doc(uid)
      .collection("sessions")
      .doc(sessionId)
      .update({ sharedShortId: shortId });
  }
}
