import type { ZodType } from "zod";

import { ArgumentMetadata, Injectable, PipeTransform } from "@nestjs/common";

import { ApiError } from "./api-error.js";

@Injectable()
export class ZodValidationPipe<T> implements PipeTransform<unknown, T> {
  constructor(
    private readonly schema: ZodType<T>,
    private readonly message = "Invalid payload",
  ) {}

  transform(value: unknown, metadata: ArgumentMetadata): T {
    /* Defense in depth: Nest also runs pipes against CUSTOM param
     * decorators (@CurrentUser). Validating the auth context against a
     * body schema would either reject every request or silently replace
     * the context with a stripped object. Only body/query/param values
     * are ever schema-validated here. */
    if (metadata.type !== "body" && metadata.type !== "query" && metadata.type !== "param") {
      return value as T;
    }

    const result = this.schema.safeParse(value);
    if (!result.success) {
      throw new ApiError("invalid_request", this.message);
    }
    return result.data;
  }
}
