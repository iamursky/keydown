import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { APP_GUARD } from "@nestjs/core";

import { AuthModule } from "./auth/auth.module.js";
import { SessionCookieGuard } from "./auth/session-cookie.guard.js";
import { AvatarModule } from "./avatar/avatar.module.js";
import { RateLimitGuard } from "./common/rate-limit.guard.js";
import { DataModule } from "./data/data.module.js";
import { FeedbackModule } from "./feedback/feedback.module.js";
import { FirebaseModule } from "./firebase/firebase.module.js";
import { HealthController } from "./health/health.controller.js";
import { LeaderboardModule } from "./leaderboard/leaderboard.module.js";
import { SessionsModule } from "./sessions/sessions.module.js";
import { SharedSessionsModule } from "./shared-sessions/shared-sessions.module.js";
import { StatsModule } from "./stats/stats.module.js";
import { SupportModule } from "./support/support.module.js";
import { UsersModule } from "./users/users.module.js";
import { ZsaModule } from "./zsa/zsa.module.js";

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      cache: true,
      /* Mirror Next.js convention: `.env.local` overrides committed `.env`.
       * Loaded relative to process cwd (Nest CLI uses the package dir). */
      envFilePath: [".env.local", ".env"],
    }),
    FirebaseModule,
    SupportModule,
    UsersModule,
    AuthModule,
    SessionsModule,
    StatsModule,
    LeaderboardModule,
    SharedSessionsModule,
    DataModule,
    AvatarModule,
    FeedbackModule,
    ZsaModule,
  ],
  controllers: [HealthController],
  providers: [
    /* Order matters: the session guard populates req.auth, which the rate
     * limiter then uses for uid-scoped buckets. */
    { provide: APP_GUARD, useClass: SessionCookieGuard },
    { provide: APP_GUARD, useClass: RateLimitGuard },
  ],
})
export class AppModule {}
