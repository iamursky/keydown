import type { Request } from "express";

import { createParamDecorator, ExecutionContext } from "@nestjs/common";

import { ApiError } from "./api-error.js";

export interface IAuthContext {
  uid: string;
  email: string | null;
}

export type TAuthedRequest = Request & { auth?: IAuthContext };

export const CurrentUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): IAuthContext => {
    const req = ctx.switchToHttp().getRequest<TAuthedRequest>();

    if (!req.auth) {
      throw new ApiError("internal_error", "CurrentUser used on a route without a session guard");
    }

    return req.auth;
  },
);
