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
  - `app/(public)/` — `/` (splash), `/login`, `/signup`, `/preview`. Layout wraps children in `<main className="public">`.
  - `app/(dashboard)/` — `/heists`, `/heists/create`, `/heists/[id]`. Layout renders `<Navbar />` above `<main>`.
- **Route protection** is client-side in the group layouts using `useUser`: `(public)` redirects logged-in users to `/heists`, `(dashboard)` redirects logged-out users to `/login` (via `router.replace`), and both show `<Loader />` until auth status is known.
- `/` is meant to be a splash that redirects to `/login` when logged out. That redirect is not implemented yet; the page is static (logged-in users are already sent to `/heists` by the `(public)` layout).
- `app/layout.tsx` is the root layout (metadata + `globals.css`); the route-group layouts nest inside it.
- `LoginForm` and `SignupForm` (client components, using `PasswordInput`) validate on the client only and submit to a placeholder `console.log`; real auth is still pending.
- **Components** live in `components/<Name>/` as `<Name>.tsx` + `<Name>.module.css` + an `index.ts` that re-exports the default (`export { default } from "./Navbar"`). Import via the `@/` alias (`@/components/Navbar`), which maps to the repo root.
- **Global styles / shared utility classes** (e.g. `page-content`, `center-content`, `logo`, plus form classes like `form`, `form-field`, `form-input`, `btn`) are in `app/globals.css`.

## Workflow

- Feature work is spec-driven: `/spec <idea>` (`.claude/commands/spec.md`) writes a spec to `_specs/` (template: `_specs/template.md`) and creates a branch; implementation plans live in `_plans/`. `/component` builds UI components TDD-style and `/commit-message` drafts commit messages.

## Testing

Vitest with jsdom, `globals: true`, and `vite-tsconfig-paths` so tests resolve `@/` imports. Setup file is `vitest.setup.ts` (jest-dom matchers). Tests live under `tests/`, mirroring the source layout (e.g. `tests/components/Navbar.test.tsx`), and use React Testing Library.

## Additional Coding Preferences

- Do NOT apply tailwind classes directly in component templates unless essential or just 1 at most. If an element needs more than a single tailwind class, combine them into a custom class using the `@apply` directive.
- Use minimal project dependencies where possible.
- Use the `git switch -c` command to switch to new branches, not `git checkout`.

## Checking Documentation

- **important:** When implementing any lib/framework-specific features, ALWAYS check the approriate lib/framework documentation using the Context7 MCP server before writing any code.