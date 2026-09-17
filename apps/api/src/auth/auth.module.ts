import { Module } from "@nestjs/common";

import { UsersModule } from "../users/users.module.js";
import { AccountDeletionService } from "./account-deletion.service.js";
import { AuthController } from "./auth.controller.js";
import { AuthService } from "./auth.service.js";
import { IdentityToolkitService } from "./identity-toolkit.service.js";
import { OAuthController } from "./oauth.controller.js";
import { OAuthService } from "./oauth.service.js";
import { OAuthStateService } from "./oauth-state.service.js";

@Module({
  imports: [UsersModule],
  controllers: [AuthController, OAuthController],
  providers: [
    AuthService,
    IdentityToolkitService,
    OAuthService,
    OAuthStateService,
    AccountDeletionService,
  ],
  exports: [AuthService, IdentityToolkitService],
})
export class AuthModule {}
