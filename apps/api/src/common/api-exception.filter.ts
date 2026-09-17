import type { Response } from "express";

import { ArgumentsHost, Catch, ExceptionFilter, HttpException, Logger } from "@nestjs/common";

import { ApiError } from "./api-error.js";

@Catch()
export class ApiExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger("ApiException");

  catch(exception: unknown, host: ArgumentsHost): void {
    const response = host.switchToHttp().getResponse<Response>();

    if (exception instanceof ApiError) {
      response
        .status(exception.status)
        .json({ error: { code: exception.code, message: exception.message } });
      return;
    }

    if (exception instanceof HttpException) {
      const status = exception.getStatus();
      const body = exception.getResponse();
      const message =
        typeof body === "string"
          ? body
          : ((body as { message?: string }).message ?? exception.message);
      response.status(status).json({ error: { code: codeForStatus(status), message } });
      return;
    }

    this.logger.error("Unhandled error", exception instanceof Error ? exception.stack : exception);
    response
      .status(500)
      .json({ error: { code: "internal_error", message: "Internal server error" } });
  }
}

function codeForStatus(status: number): string {
  if (status === 400) return "invalid_request";
  if (status === 401) return "unauthorized";
  if (status === 403) return "forbidden";
  if (status === 404) return "not_found";
  if (status === 409) return "conflict";
  if (status === 429) return "rate_limited";
  if (status === 503) return "service_unavailable";
  return "internal_error";
}
