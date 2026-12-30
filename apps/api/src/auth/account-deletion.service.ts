import type { Auth } from "firebase-admin/auth";
import type { Firestore } from "firebase-admin/firestore";
import type { Storage } from "firebase-admin/storage";

import { Inject, Injectable, Logger } from "@nestjs/common";

import { ApiError } from "../common/api-error.js";
import {
  FIREBASE_AUTH,
  FIREBASE_FIRESTORE,
  FIREBASE_STORAGE,
} from "../firebase/firebase.tokens.js";
import { IdentityToolkitService } from "./identity-toolkit.service.js";

/**
 * Full account teardown. Ordering is deliberate: external/detachable
 * resources go first and `auth.deleteUser` goes last, so a mid-flow
 * failure leaves a retryable, still-authenticatable account. (The old
 * client-side deleteUser leaked all Firestore data — fixed here.)
 */
@Injectable()
export class AccountDeletionService {
  private readonly logger = new Logger("AccountDeletion");

  constructor(
    @Inject(FIREBASE_AUTH) private readonly auth: Auth,
    @Inject(FIREBASE_FIRESTORE) private readonly firestore: Firestore,
    @Inject(FIREBASE_STORAGE) private readonly storage: Storage,
    private readonly identityToolkit: IdentityToolkitService,
  ) {}

  async deleteAccount(uid: string, currentPassword: string | undefined): Promise<void> {
    const record = await this.auth.getUser(uid);
    const hasPasswordProvider = record.providerData.some((p) => p.providerId === "password");

    if (hasPasswordProvider) {
      if (!record.email) {
        throw new ApiError("internal_error", "Account has a password provider but no email");
      }

      if (!currentPassword) {
        throw new ApiError("invalid_request", "Current password is required");
      }

      await this.identityToolkit.signInWithPassword(record.email, currentPassword);
    }

    await this.deleteLegacySubscriptionData(uid);
    await this.deleteSharedSessions(uid);
    await this.firestore.collection("leaderboard").doc(uid).delete();

    await this.firestore.recursiveDelete(this.firestore.collection("users").doc(uid));

    await this.deleteAvatar(uid);

    await this.auth.deleteUser(uid);
  }

  /* Older accounts may still own a `stripeCustomers/{uid}` subtree. */
  private async deleteLegacySubscriptionData(uid: string): Promise<void> {
    await this.firestore.recursiveDelete(this.firestore.collection("stripeCustomers").doc(uid));
  }

  private async deleteSharedSessions(uid: string): Promise<void> {
    const snapshot = await this.firestore
      .collection("sharedSessions")
      .where("uid", "==", uid)
      .get();

    if (snapshot.empty) return;

    const batch = this.firestore.batch();
    snapshot.docs.forEach((doc) => batch.delete(doc.ref));
    await batch.commit();
  }

  private async deleteAvatar(uid: string): Promise<void> {
    try {
      await this.storage.bucket().file(`avatars/${uid}`).delete({ ignoreNotFound: true });
    } catch (error) {
      this.logger.warn(`Failed to delete avatar for ${uid}: ${String(error)}`);
    }
  }
}
