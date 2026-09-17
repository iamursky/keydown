import type { ISharedSession, IShareSessionResponse } from "@keydown/schemas";
import type { Auth } from "firebase-admin/auth";

import { Controller, Get, HttpCode, Inject, Param, Post } from "@nestjs/common";

import { ApiError } from "../common/api-error.js";
import { CurrentUser, type IAuthContext } from "../common/current-user.decorator.js";
import { Public } from "../common/public.decorator.js";
import { FIREBASE_AUTH } from "../firebase/firebase.tokens.js";
import { generateShortId } from "./generate-short-id.js";
import { SharedSessionsRepository } from "./shared-sessions.repository.js";

@Controller()
export class SharedSessionsController {
  constructor(
    private readonly sharedSessions: SharedSessionsRepository,
    @Inject(FIREBASE_AUTH) private readonly auth: Auth,
  ) {}

  @Get("shared/:shortId")
  @Public()
  async getShared(@Param("shortId") shortId: string): Promise<ISharedSession> {
    const shared = await this.sharedSessions.get(shortId);

    if (!shared) throw new ApiError("not_found", "Shared session not found");

    return shared;
  }

  @Post("sessions/:id/share")
  @HttpCode(200)
  async share(
    @CurrentUser() ctx: IAuthContext,
    @Param("id") sessionId: string,
  ): Promise<IShareSessionResponse> {
    const session = await this.sharedSessions.getOwnerSession(ctx.uid, sessionId);

    if (!session) throw new ApiError("not_found", "Session not found");

    /* Sharing is idempotent — an already shared session keeps its short id. */
    if (session.sharedShortId) return { shortId: session.sharedShortId };

    const ownerRecord = await this.auth.getUser(ctx.uid);

    const shortId = generateShortId();
    const shared: ISharedSession = {
      uid: ctx.uid,
      ownerDisplayName: ownerRecord.displayName ?? null,
      ownerPhotoURL: ownerRecord.photoURL ?? null,
      session: { ...session, sharedShortId: shortId },
    };

    await this.sharedSessions.create(shortId, shared);
    await this.sharedSessions.setSharedShortId(ctx.uid, sessionId, shortId);

    return { shortId };
  }
}
