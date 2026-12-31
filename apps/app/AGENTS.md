## Stack

<!-- Canonical cross-agent project instructions. CLAUDE.md imports this file. -->

- Next.js 16 App Router, React 19, TypeScript, Tailwind 4, DaisyUI 5
- Recharts for charts, `gentext` for text generation
- **No client Firebase.** All data/auth goes through the NestJS API (`apps/api`) via the same-origin `/api/*` rewrite (`next.config.mjs`): browser calls use `apiFetch` (`@/api/apiFetch`), RSC prefetches use `serverApiFetch` (`@/api/serverApiFetch`, forwards the `__session` cookie), auth state is `useAuth()` backed by `GET /auth/me`. The API contract lives in `@keydown/schemas`

## Project structure

Components and utilities are contained under `src/`, for example:

- `@/layouts/` — layout components
- `@/components/` — UI components
- `@/utils/` — utilities and helpers

## Conventions

- `src/app/layout.tsx` stays a Server Component; client logic goes in `src/app/providers.tsx`
- `page.tsx` files must always be Server Components — never add `"use client"` to a page. If a page needs client-side logic (hooks, context, state, effects), extract it into a sibling client component named `page.client.tsx` and have the page render it. The server page component is named `<Feature>Page` (e.g. `SharedSessionPage`) and the client component is named `CSR<Feature>Page` (e.g. `CSRSharedSessionPage`), exported as a named export from `page.client.tsx`
- Use named exports for all components; default exports only for pages and layouts
- Declare React components as `const Component: FC = () => {}` (or `FC<Props>` when the component has props); use `const X: FC = () => {}; export default X` for default exports. This applies only to React components (functions returning JSX), not to utility functions or hooks.
- Prefer regular `function` declarations over arrow functions for all non-component, non-hook functions (e.g. utility functions, event handlers, callbacks defined outside components)
- Use the `stateRef` pattern to read latest state inside stable `useCallback` handlers — avoids stale closures without adding state to dependency arrays
- Prefer `interface` over `type` for object shapes; use `type` only when the construct cannot be expressed as an interface (e.g. unions, intersections, mapped types, conditional types)
- Interface names must be prefixed with `I` (e.g. `interface IFooProps`, `interface IBarContext`)
- Type alias names must be prefixed with `T` (e.g. `type TFooId`, `type TBarOptions`)
- Never use inline object types (e.g. `{ foo: string; bar: number }`) — always extract a named `interface` or `type`
- Forms use `react-hook-form` with `zodResolver` for validation
- Don't prop-drill data from hooks — call hooks (e.g. `useAuth`, `useProfile`) directly in the component that needs the data
- Component files use PascalCase naming (e.g. `TabBar.tsx`, `WeeklyChart.tsx`, `AccountHeader.tsx`)
- Every new UI component must be created as a folder with the component name, containing three files:
  ```
  MyComponent/
    MyComponent.tsx       ← the component implementation
    MyComponentSkeleton.tsx ← the skeleton version of the component (must be a Server Component — no "use client")
    index.ts              ← re-exports the component from MyComponent.tsx
  ```
- Skeleton components must reuse the same shared components as their real counterpart — e.g. use `<Card>` and `<RangeSkeleton />` instead of inlining their markup manually
- Skeletons render real static content unchanged — icons, labels, table column headers, section titles, sort indicators — and only apply `skeleton` to dynamic data (e.g. row values, input elements). Never replace static structural chrome with placeholder divs. Accept the same props as the real component when needed so callers can pass real content through (e.g. `<input disabled type="range" className="range range-xs skeleton w-full" />` for a range input). This applies down to the character level: if part of a string is static and part is dynamic, split them — e.g. `goal <span className="skeleton inline-block h-3 w-6" />` rather than skeletonizing the whole line
- Never use the `React.` namespace — always import named exports directly (e.g. `import type { ReactNode } from "react"` + `import { useState } from "react"`, not `React.ReactNode` or `React.useState`)
- Type imports must use `import type { X }` (not `import { type X }`), grouped together before all value imports
- Imports must follow this order, with a blank line between each group:
  1. Type imports: `import type { X } from "..."`
  2. Package imports (bare specifiers: `"react"`, `"zod"`, `"@tabler/icons-react"`, etc.)
  3. Absolute imports (`@/module/...`) — separated from package imports by a blank line
  4. Local imports (`./...` or `../...`) — separated from absolute imports by a blank line
- Separate logically distinct statements with blank lines inside function bodies — after early returns, before and after loops, before conditionals, and between unrelated declarations. This improves scannability without adding comments.
- Use `return notify(...)` (not `notify(...); return;`) for early-return notification branches — keeps the intent on one line
- Always pass multi-argument objects to `notify()` as multi-line object literals (one key per line), never inline — e.g. `notify({ type: "error", data: "..." })` only when it fits on one short line, otherwise expand
- Use `useDebounce` from `@/hooks/useDebounce` when debouncing values (e.g. before saving to an external system) — never manually implement debounce with `setTimeout`/`clearTimeout` in effects
- When adding an import to replace hardcoded values, always include both the import and all value replacements in the same edit — never add an import without using it
- All named constants live in `src/constants/` — check there before hardcoding a value, and add new constants there when introducing a value used in more than one place
- Never use hardcoded color values (e.g. `oklch(20% 0 0)`) in inline styles or arbitrary Tailwind classes — always use DaisyUI semantic Tailwind classes (e.g. `bg-base-300`, `border-base-content/30`, `text-base-content/65`). This applies to arbitrary shadow values too — use `color-mix(in_oklab,var(--color-primary)_7%,transparent)` instead of hardcoded `oklch(...)` inside `shadow-[...]`
- Visual style: strict and flat. Graphite surfaces, one accent, no gradients, glows, shadows, 3D or decorative motion. Keys are drawn with the `keycap` classes from `globals.css`. What changes on every key press is never animated
- Color conventions: `bg-base-200` for the page, `bg-base-100` for panels (no border around them), `bg-base-300` for recessed areas, `text-base-content/65` for secondary text, `text-base-content` for primary text, `xxx-primary` for the accent, only on the main action, the active choice and the key to press
- Fonts: IBM Plex Sans for the interface, IBM Plex Mono for the text to type
- Never destructure react-query hooks at the call site — always assign the full result to a variable and access `.data` from it (e.g. `const goals = useGoals();` then `goals.data?.wpmGoal`, not `const { data: goals } = useGoals()`)
- File-level constants, helper functions, and sub-components must be declared **after** the exported component — never before it

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
