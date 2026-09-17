# KeyDown — monorepo map

<!-- Canonical cross-agent project instructions. CLAUDE.md imports this file. -->

Adaptive typing trainer (keydown.io). pnpm + Turborepo workspace, Node >= 24, Conventional Commits (husky + commitlint — never `--no-verify`).

## Always work in an agent-managed worktree

**Why:** several agent sessions may edit this repo at the same time; each session working in its own worktree lets them run concurrently without clobbering each other's changes.

Before starting any work, use the current agent environment's **managed worktree** feature (for example, Claude Code's `EnterWorktree`) rather than the main checkout; never create one manually with `git worktree add`. If no managed-worktree feature is available, ask the user before working in the main checkout. When the work is complete and verified, commit, merge into `main` with a fast-forward, then remove the worktree using the same managed feature (for example, Claude Code's `ExitWorktree`). A push to `main` in this repo triggers CI / a production deploy, so only merge finished, verified work.

## Language: English only

All artifacts committed to this repository MUST be in English — source code, comments, documentation, READMEs, commit messages, PR titles and descriptions, issue text, and any other in-repo text. This does not apply to intentionally localized product content (user-facing copy in non-English locales).

## Layout

- [apps/app/](apps/app/) — Next.js 16 frontend (App Router). **Zero client Firebase** — all data/auth goes through the API via the same-origin `/api/*` rewrite (see `next.config.mjs`). Read [apps/app/AGENTS.md](apps/app/AGENTS.md) before working there.
- [apps/api/](apps/api/) — NestJS 11 (ESM) backend owning ALL Firebase access through firebase-admin (Auth, Firestore, Storage), plus Resend. Read [apps/api/AGENTS.md](apps/api/AGENTS.md).
- [packages/schemas/](packages/schemas/) — `@keydown/schemas`: Zod schemas + shared types + the REST API contract. Consumed by both app and api; built first (root `prepare`).
- [packages/](packages/) — shared `eslint-config`, `prettier-config`, `typescript-config`.
- Root `firebase.json` + `firestore.rules` + `storage.rules` — both rule sets are **deny-all** (the Admin SDK bypasses rules; no client SDK exists).

## Commands

- `pnpm install` then `pnpm dev` — turbo runs schemas watch + api (:8080) + app (:3000).
- `pnpm build` / `pnpm typecheck` / `pnpm lint` / `pnpm test` — turbo across the workspace.
- Per package: `pnpm --filter @keydown/<name> <script>`.
- API needs `apps/api/.env.local` (see `apps/api/.env.example`); the app needs `apps/app/.env.local` only for a non-default API URL.

## Architecture invariants

- The browser never talks to Firebase directly. Every operation is a REST call to `/api/*`, proxied by Next rewrites to the API service; auth is the httpOnly `__session` Firebase session cookie issued by the API.
- OAuth (Google/GitHub) is a server-side redirect flow: `/api/auth/oauth/:provider/start` → provider → `/api/auth/oauth/:provider/callback`. No popups.
- The API contract (request/response DTOs) lives in `@keydown/schemas` — change it there first, then both sides.
- The single public surface is `keydown.io`; there is no separate API domain.
- Deploy: frontend — Firebase App Hosting (backendId `web`, rootDir `/apps/app`); API — Cloud Run from `apps/api/Dockerfile` (build from repo root).
