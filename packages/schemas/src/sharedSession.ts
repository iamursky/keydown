import type { TSessionStats } from "./stats.js";

export interface ISharedSession {
  uid: string;
  ownerDisplayName: string | null;
  ownerPhotoURL: string | null;
  session: TSessionStats;
}

export interface IShareSessionResponse {
  shortId: string;
}
