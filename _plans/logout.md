# Plan: Logout button in Navbar

Spec: `_specs/logout.md` (branch `claude/feature/logout-01`).

## Context
Auth state already exists (`AuthProvider` in `app/layout.tsx`, `useUser()` returning `{ user, loading }`), and signup creates real Firebase accounts, but there is no way to sign out. Add a Logout button to the Navbar, visible only when logged in, that signs the user out. No redirect, no confirmation dialog, no loading/disabled state (per spec answers).

## Changes

1. **`components/Navbar/Navbar.tsx`**
   - Add `"use client"` (it now uses a hook and an event handler).
   - `const { user, loading } = useUser()` from `@/hooks/useUser`.
   - Render the button only when `!loading && user`, as a `<button type="button">` labelled "Logout" placed as a new `<li>` just before the "Create New Heist" `<li>` (spec: just left of the create button).
   - `onClick` calls `signOut(auth)` from `firebase/auth` with `auth` from `@/lib/firebase`. Wrap in try/catch and `console.error` on failure so a failed sign-out neither crashes nor hides the button (state only changes via `onAuthStateChanged`). `AuthProvider` then updates and the button disappears on its own.
   - Before coding: confirm `signOut` usage via the Context7 MCP (CLAUDE.md requirement).

2. **`components/Navbar/Navbar.module.css`**
   - The `<ul>` currently holds one item; add `flex items-center gap-4` to `.siteNav ul` so the two items sit side by side.
   - Add `.logoutBtn` via `@apply` (per CLAUDE.md, no inline Tailwind): compact, `h-10 px-4 rounded-[10px]`, dark navy fill, thin lighter border, white text, hover state. Exact colours/spacing: pull Figma node 57:18 tokens (`get_variable_defs`/`get_design_context`) at implement time since the spec only had a screenshot; prefer existing theme tokens in `app/globals.css` (`--color-lighter` #101828 / `--color-light` #0A101D for the navy fill, `--color-heading` for text; border via a lighter token if one fits).
   - Rapid clicks: no extra guard needed; `signOut` is idempotent and state flips via `onAuthStateChanged` (spec decision: no loading/disabled state).

3. **`tests/components/Navbar.test.tsx`** (extend; existing tests must keep passing)
   - Mock `@/hooks/useUser`, `firebase/auth` (`signOut`), and `@/lib/firebase`, following the hoisted-mock pattern in `tests/components/SignupForm.test.tsx`. Existing tests need a default mock return (logged-out) so they still render.
   - Cases: button shown when logged in; hidden when logged out; hidden while `loading`; click calls `signOut` once with `auth`; rejected `signOut` does not throw and button remains.

## Out of scope
Redirect after logout, confirmation, loading state, error UI (spec decisions / "no redirects yet").

## Verification
- `npx vitest run tests/components/Navbar.test.tsx`, then full `npx vitest run`.
- `npm run lint` and `npm run build` (type check, "use client" boundary).
- `npm run dev`: log in/sign up → Logout appears left of "Create New Heist"; click → button disappears, page stays put; logged-out view shows no button; compare against Figma node 57:18.
