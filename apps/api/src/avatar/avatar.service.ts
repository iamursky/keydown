import type { Auth } from "firebase-admin/auth";
import type { Storage } from "firebase-admin/storage";

import { randomUUID } from "node:crypto";
import { Inject, Injectable } from "@nestjs/common";

import { FIREBASE_AUTH, FIREBASE_STORAGE } from "../firebase/firebase.tokens.js";

export interface IAvatarFile {
  buffer: Buffer;
  mimetype: string;
}

@Injectable()
export class AvatarService {
  constructor(
    @Inject(FIREBASE_STORAGE) private readonly storage: Storage,
    @Inject(FIREBASE_AUTH) private readonly auth: Auth,
  ) {}

  async upload(uid: string, file: IAvatarFile): Promise<string> {
    const bucket = this.storage.bucket();
    const path = `avatars/${uid}`;
    const token = randomUUID();

    await bucket.file(path).save(file.buffer, {
      contentType: file.mimetype,
      metadata: { metadata: { firebaseStorageDownloadTokens: token } },
    });

    /* Token URLs match what the old client's getDownloadURL() returned
     * (same firebasestorage.googleapis.com host) and stay readable under
     * deny-all storage rules. */
    const photoURL = `https://firebasestorage.googleapis.com/v0/b/${bucket.name}/o/${encodeURIComponent(path)}?alt=media&token=${token}`;

    await this.auth.updateUser(uid, { photoURL });

    return photoURL;
  }
}
