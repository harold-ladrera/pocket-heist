# Plan: Route protection (spec: `_specs/route-protection.md`)

## Context
`AuthProvider` + `useUser()` (returns `{ user, loading }`) already track Firebase auth, but nothing gates pages. This adds client-side route protection in the two route-group layouts: `(public)` only for logged-out users, `(dashboard)` only for logged-in users, with a minimal spinner while Firebase resolves auth. Login/logout redirects come for free from the layouts reacting to auth changes; no changes to forms or Navbar. Spec decisions: no return-URL, no timeout, no middleware, spinner uses the `Clock8` icon.

Docs check (Context7, Next 16.2): in client components use `useRouter` from `next/navigation`; `router.replace(href)` navigates without adding a history entry.

## Approach

1. **`components/Loader/`** (new, per project convention)
   - `Loader.tsx`: `Clock8` from `lucide-react`, spinning, centred full-viewport; `role="status"` + `aria-label="Loading"`.
   - `Loader.module.css`: wrapper (flex centre, `min-h-lvh`) and spinner class, combining Tailwind utilities via `@apply` (e.g. `animate-spin text-primary`), per the CLAUDE.md rule against multiple inline Tailwind classes.
   - `index.ts`: `export { default } from "./Loader"`.

2. **`app/(public)/layout.tsx`** → `"use client"`
   - `const { user, loading } = useUser()`, `const router = useRouter()`.
   - `useEffect`: if `!loading && user` → `router.replace("/heists")`.
   - Render `<Loader />` when `loading || user` (covers the gap until the redirect lands); otherwise `<main className="public">{children}</main>`.

3. **`app/(dashboard)/layout.tsx`** → `"use client"`
   - Same pattern: `useEffect`: if `!loading && !user` → `router.replace("/login")`.
   - Render `<Loader />` when `loading || !user`; otherwise `<Navbar />` + `<main>{children}</main>` (Navbar hidden while loading, as the spec requires).

4. **Notes**
   - Initial render is the loader on server and client (AuthProvider starts `loading: true`), so no hydration mismatch.
   - Redirect targets sit in the opposite group, so no loops. Layouts stay mounted across in-group navigation, so the loader doesn't reappear.
   - Neither group layout exports metadata (only the root does), so converting to client components is safe.
   - Known race (spec edge case): signup may redirect before `updateProfile`/user doc write finishes. Leave as is; mention in final summary.
   - Optionally update the `CLAUDE.md` line saying the `/` redirect isn't implemented (logged-in `/` → `/heists` now works; logged-out `/` → `/login` still isn't done).

## Tests (TDD, vitest + RTL, hoisted-mock pattern from `tests/components/Navbar.test.tsx`)
No need for mocks.
- `tests/components/Loader.test.tsx`: renders status role "Loading".
- `tests/app/PublicLayout.test.tsx`: loading → loader, no children, no redirect; user → loader, no children, `replace("/heists")` called once; no user → children, no redirect.
- `tests/app/DashboardLayout.test.tsx`: loading → loader, no Navbar/children, no redirect; no user → loader, `replace("/login")`; user → Navbar + children, no redirect.
- `replace` (not `push`) is asserted implicitly by the mock exposing only `replace`.

## Critical files
- New: `components/Loader/{Loader.tsx,Loader.module.css,index.ts}`, `tests/components/Loader.test.tsx`, `tests/app/{PublicLayout,DashboardLayout}.test.tsx`
- Modified: `app/(public)/layout.tsx`, `app/(dashboard)/layout.tsx`
- Reused: `hooks/useUser.ts`, `components/Navbar`, `Clock8` usage as in `components/Navbar/Navbar.tsx`

## Verification
1. `npx vitest run` (all pass) and `npm run lint`.
2. `npm run dev`:
   - Logged out: `/heists`, `/heists/create` → spinner then `/login`; `/login`, `/signup`, `/` render.
   - Log in → lands on `/heists`; reload `/login` while logged in → `/heists`.
   - Logout from Navbar → `/login`; back button doesn't return to the dashboard.
   - No console errors or hydration warnings.
