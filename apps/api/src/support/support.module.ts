import { Global, Module } from "@nestjs/common";

import { ErrorLoggerService } from "./error-logger.service.js";
import { ResendService } from "./resend.service.js";

@Global()
@Module({
  providers: [ResendService, ErrorLoggerService],
  exports: [ResendService, ErrorLoggerService],
})
export class SupportModule {}
