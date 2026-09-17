# @keydown/api

<!-- Canonical cross-agent project instructions. CLAUDE.md imports this file. -->

NestJS 11 backend (ESM / NodeNext — **all local imports need the `.js` extension**). Owns every Firebase (Auth/Firestore/Storage via firebase-admin) and Resend interaction for KeyDown.

## Structure

- `src/firebase/` — @Global module exposing `FIREBASE_AUTH` / `FIREBASE_FIRESTORE` / `FIREBASE_STORAGE` symbol tokens. Credentials from `SERVICE_ACCOUNT_JSON` (raw or base64).
- `src/common/` — `ApiError` (+ exception filter emitting `{error:{code,message}}`), `ZodValidationPipe`, `@Public()` / `@Sensitive()` / `@CurrentUser()` decorators, rate limiting, session-cookie helpers.
- `src/auth/` — session cookie guard (global), Identity Toolkit REST proxy (password sign-in/up, signInWithIdp), server-side OAuth code flow (Google/GitHub), account deletion.
- Domain modules: `users` (profile), `sessions` (incl. the stats transaction), `stats`, `shared-sessions`, `data` (export/import), `avatar`, `feedback`, `support` (Resend + error logger).

## Conventions

- Validation: **param-scoped** Zod pipes — `@Body(new ZodValidationPipe(Schema, "msg"))`. Never method-scoped `@UsePipes` on routes that also use `@CurrentUser()`: custom param decorators are pipeable in Nest 11 and the schema would reject the auth context.
- Errors: `throw new ApiError(code, message)`; never raw HttpException.
- Schemas/DTOs come from `@keydown/schemas` — extend the contract there.
- Auth: the global `SessionCookieGuard` populates `req.auth = {uid, email}`; `@Public()` skips it; `@Sensitive()` re-verifies with `checkRevoked: true` (password/email/delete routes).
- Interfaces `I`-prefixed, type aliases `T`-prefixed, import groups (type → package → local) separated by blank lines.

## Run / test

- `pnpm --filter @keydown/api start:dev` (needs `.env.local`, see `.env.example`).
- `pnpm --filter @keydown/api test` — vitest, specs next to sources as `*.spec.ts`.
- Deploy: Cloud Run — `docker buildx build --platform linux/amd64 -f apps/api/Dockerfile .` from the repo root.
