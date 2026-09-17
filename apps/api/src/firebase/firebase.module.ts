import { type App, applicationDefault, cert, getApps, initializeApp } from "firebase-admin/app";
import { type Auth, getAuth } from "firebase-admin/auth";
import { type Firestore, getFirestore } from "firebase-admin/firestore";
import { getStorage, type Storage } from "firebase-admin/storage";
import { Global, Logger, Module } from "@nestjs/common";

import { FIREBASE_AUTH, FIREBASE_FIRESTORE, FIREBASE_STORAGE } from "./firebase.tokens.js";

interface IServiceAccount {
  project_id: string;
  client_email: string;
  private_key: string;
}

function loadApp(): App {
  const existing = getApps()[0];
  if (existing) return existing;

  const raw = process.env.SERVICE_ACCOUNT_JSON;

  /* No key present (Cloud Run): authenticate via ADC as the attached
   * runtime service account — no long-lived key anywhere. Cloud Run does
   * NOT inject GOOGLE_CLOUD_PROJECT (Terraform sets it explicitly);
   * projectId: undefined lets firebase-admin self-discover via the
   * metadata server as a second net. Local dev keeps SERVICE_ACCOUNT_JSON. */
  if (!raw) {
    const projectId = process.env.GOOGLE_CLOUD_PROJECT;

    /* Fail loudly at boot: applicationDefault() never throws here, and a
     * missing project id only surfaces later as confusing per-subsystem
     * errors. On Cloud Run (K_SERVICE set) the metadata server can still
     * self-discover the project, so only guard the local case. */
    if (!projectId && !process.env.K_SERVICE) {
      throw new Error(
        "Firebase Admin is not configured: set SERVICE_ACCOUNT_JSON (local dev) or GOOGLE_CLOUD_PROJECT (ADC).",
      );
    }

    return initializeApp({
      credential: applicationDefault(),
      projectId,
      storageBucket:
        process.env.STORAGE_BUCKET ?? (projectId ? `${projectId}.firebasestorage.app` : undefined),
    });
  }

  /* Support both raw JSON and Base64-encoded JSON. */
  const decoded = raw.trim().startsWith("{") ? raw : Buffer.from(raw, "base64").toString("utf8");
  const credentials = JSON.parse(decoded) as IServiceAccount;

  return initializeApp({
    credential: cert({
      projectId: credentials.project_id,
      clientEmail: credentials.client_email,
      privateKey: credentials.private_key.replace(/\\n/g, "\n"),
    }),
    storageBucket: process.env.STORAGE_BUCKET ?? `${credentials.project_id}.firebasestorage.app`,
  });
}

@Global()
@Module({
  providers: [
    {
      provide: FIREBASE_AUTH,
      useFactory: (): Auth => {
        const auth = getAuth(loadApp());
        new Logger("Firebase").log("firebase-admin initialized");
        return auth;
      },
    },
    {
      provide: FIREBASE_FIRESTORE,
      useFactory: (): Firestore => getFirestore(loadApp()),
    },
    {
      provide: FIREBASE_STORAGE,
      useFactory: (): Storage => getStorage(loadApp()),
    },
  ],
  exports: [FIREBASE_AUTH, FIREBASE_FIRESTORE, FIREBASE_STORAGE],
})
export class FirebaseModule {}
