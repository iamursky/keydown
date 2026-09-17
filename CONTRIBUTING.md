# Contributing to KeyDown

Thanks for your interest in improving KeyDown! This document explains how to propose changes.

## Before you start

- For bugs, open an issue with steps to reproduce.
- For new features or larger changes, open an issue first so we can agree on the approach before you spend time on it.
- Security issues must not be reported in public issues — see [SECURITY.md](SECURITY.md).

## Development setup

Follow [Running locally](README.md#running-locally) in the README. In short: Node 24+, pnpm 11, your own Firebase project, then `pnpm install` and `pnpm dev`.

## Making a change

1. Fork the repository and create a branch from `main`.
2. Make your change. Follow the conventions in [AGENTS.md](AGENTS.md), [apps/app/AGENTS.md](apps/app/AGENTS.md), and [apps/api/AGENTS.md](apps/api/AGENTS.md) — they apply to humans and AI agents alike.
3. If you change the REST API, update the contract in `packages/schemas` first, then both apps.
4. Add or update tests for API behavior (`*.spec.ts` next to the source).
5. Make sure everything passes locally:
   ```bash
   pnpm lint
   pnpm typecheck
   pnpm test
   pnpm build
   ```
6. Open a pull request against `main` and fill in the template.

## Commit messages

Commits follow [Conventional Commits](https://www.conventionalcommits.org/) (`feat:`, `fix:`, `docs:`, `chore:`, …). A commitlint hook checks this on commit — please don't bypass it with `--no-verify`. Pre-commit runs Prettier on staged files.

All code, comments, docs, and commit messages are in English.

## Licensing of contributions

KeyDown is licensed under the [GNU AGPL v3.0](LICENSE). By submitting a contribution, you agree that it is licensed under the same terms.

## Deployment

Merges to `main` are deployed to keydown.io automatically. The Terraform in `infra/` describes that production deployment; you don't need it to develop locally.
