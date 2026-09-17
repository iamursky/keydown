# syntax=docker/dockerfile:1.6

# ---------- 1. deps: install workspace dependencies ----------
FROM node:24-bookworm-slim AS deps
WORKDIR /repo

RUN corepack enable && corepack prepare pnpm@11.9.0 --activate

# Copy only the files pnpm needs to resolve the dependency graph.
COPY pnpm-workspace.yaml pnpm-lock.yaml package.json turbo.json .npmrc* ./
COPY apps/api/package.json apps/api/package.json
COPY apps/app/package.json apps/app/package.json
COPY packages packages

ENV CI=true HUSKY=0

# Filter to @keydown/api + its workspace transitive deps.
RUN pnpm install --frozen-lockfile --filter @keydown/api...

# ---------- 2. builder: compile TypeScript to dist/ ----------
FROM node:24-bookworm-slim AS builder
WORKDIR /repo

RUN corepack enable && corepack prepare pnpm@11.9.0 --activate

ENV CI=true HUSKY=0 NODE_ENV=production

COPY --from=deps /repo /repo
COPY apps/api apps/api

RUN pnpm --filter @keydown/schemas build && \
    pnpm --filter @keydown/api build && \
    ls -la apps/api/dist

# Prune to production-only dependencies before copying into the runtime
# stage. `--legacy` mode walks the full workspace graph eagerly, which
# OOMs on the default ~2 GB Node heap; lift to 4 GB.
RUN NODE_OPTIONS="--max-old-space-size=4096" pnpm --filter @keydown/api deploy --prod --legacy /out

# ---------- 3. runtime: minimal image with compiled JS ----------
FROM node:24-bookworm-slim AS runtime
WORKDIR /app

ENV NODE_ENV=production \
    PORT=8080

# `pnpm deploy --prod` produces a standalone tree at /out containing the
# api package's package.json + node_modules (prod-only). It does NOT copy
# dist/ — copy compiled JS explicitly on top.
COPY --from=builder /out /app
COPY --from=builder /repo/apps/api/dist /app/dist

USER node

EXPOSE 8080
CMD ["node", "dist/main.js"]
