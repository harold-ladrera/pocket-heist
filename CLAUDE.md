# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

- `npm run dev` — start the Next.js dev server (http://localhost:3000)
- `npm run build` / `npm start` — production build / serve
- `npm run lint` — ESLint (flat config in `eslint.config.mjs`)
- `npm test` — Vitest in watch mode; use `npx vitest run` for a single pass
- Single test: `npx vitest run tests/components/Navbar.test.tsx` (add `-t "<name>"` to filter by test name)

## Architecture

Pocket Heist is a Next.js 16 (App Router) + React 19 + TypeScript app styled with Tailwind v4 plus CSS Modules, with icons from `lucide-react`. It is currently a UI skeleton: there is no backend, database, or auth yet.

- **Route groups split public vs. authenticated areas**, each with its own layout:
  - `app/(public)/` — `/` (splash), `/signup`, `/preview`. Layout wraps children in `<main className="public">`.
  - `app/(dashboard)/` — `/heists`, `/heists/create`, `/heists/[id]`. Layout renders `<Navbar />` above `<main>`.
- `/` is meant to be a splash that redirects to `/heists` when logged in and `/login` when not. That redirect and a `/login` route are not implemented.
- There is no `app/layout.tsx` root layout at present; Next requires one (with `<html>`/`<body>`) for `next dev`/`build` to work, so add it before relying on the app running.
- **Components** live in `components/<Name>/` as `<Name>.tsx` + `<Name>.module.css` + an `index.ts` that re-exports the default (`export { default } from "./Navbar"`). Import via the `@/` alias (`@/components/Navbar`), which maps to the repo root.
- **Global styles / shared utility classes** (e.g. `page-content`, `center-content`, `logo`) are in `app/globals.css`.

## Testing

Vitest with jsdom, `globals: true`, and `vite-tsconfig-paths` so tests resolve `@/` imports. Setup file is `vitest.setup.ts` (jest-dom matchers). Tests live under `tests/`, mirroring the source layout (e.g. `tests/components/Navbar.test.tsx`), and use React Testing Library.

## Additional Coding Preferences

- Do NOT apply tailwind classes directly in component templates unless essential or just 1 at most. If an element needs more than a single tailwind class, combine them into a custom class using the `@apply` directive.
- Use minimal project dependencies where possible.
- Use the `git switch -c` command to switch to new branches, not `git checkout`.