# Plan: Auth state management (`useUser`)

Spec: `_specs/auth-state-management.md` · Branch: `claude/feature/auth-state-management` (already created)

## Context
The app has Firebase initialised (`lib/firebase.ts` exports `auth`) but nothing tracks who is logged in. We need one realtime, app-wide source of truth exposed via a `useUser` hook, usable from any client page or component. No login/signup/logout flows and no splash redirect in this feature.

Decisions from the spec's Open Questions (user-answered):
- User shape is slim: `{ uid, email, displayName }`.
- Loading is exposed to consumers (the provider does not block rendering).

Decision made in this plan: `useUser()` returns `{ user, loading }` (`user: AppUser | null`). `loading` is `true` until Firebase's first callback, so "still checking" is distinguishable from "logged out".

## Findings from exploration
- `app/layout.tsx` is the root layout (server component, `<html><body>{children}</body></html>`); both route groups nest in it, so wrapping `{children}` here covers every page.
- `lib/firebase.ts` already exports `auth` (`getAuth`). Firebase docs (Context7): `onAuthStateChanged(auth, cb)` returns an `Unsubscribe`, and fires once asynchronously with the current user (or `null`) after init, then on every change.
- **No existing component or page reads a user.** `Navbar` is static, `Avatar` takes a `name` prop, the forms only `console.log`. So the spec's "update places that access the user" audit finds nothing to migrate; no existing component changes are needed. (Navbar/Avatar wiring belongs with the later login/logout work.)
- Conventions: `components/<Name>/{Name.tsx, index.ts}` re-exporting the default; `@/` alias; tests in `tests/` mirroring source; Vitest + RTL, jest-dom set up in `vitest.setup.ts`. Components using hooks need `"use client"`.

## Implementation (TDD: test first, then code)

1. **`components/AuthProvider/AuthProvider.tsx`** (client component) plus `index.ts` (`export { default } from "./AuthProvider"`).
   - Defines the `AppUser` type (`uid`, `email`, `displayName`, with `email`/`displayName` as `string | null`) and an `AuthContext` (default `undefined`, so the hook can detect a missing provider).
   - State: `user = null`, `loading = true`.
   - One `useEffect` (empty deps) calls `onAuthStateChanged(auth, cb)` from `firebase/auth` with `auth` from `@/lib/firebase`. The callback maps the Firebase `User` to `AppUser` (or `null`), sets `user`, and sets `loading = false`. The effect returns the unsubscribe function, so there is a single listener and it is cleaned up on unmount.
   - Renders `children` immediately (no loading gate), which also avoids hydration mismatches because the first render is always `{ user: null, loading: true }` on both server and client.

2. **`hooks/useUser.ts`**
   - `useContext(AuthContext)`; throws `"useUser must be used within an AuthProvider"` if the context is `undefined`; otherwise returns `{ user, loading }`.
   - Kept in a separate file from the provider so consumers import just the hook (`@/hooks/useUser`).

3. **`app/layout.tsx`**: wrap `{children}` in `<AuthProvider>` inside `<body>`. The layout stays a server component; the provider is the client boundary.

4. **No changes to existing components** (see findings). Optionally add a short note to `CLAUDE.md` Architecture about `AuthProvider`/`useUser` (small docs follow-up, not required).

## Tests (`tests/`, light coverage per spec)
Mock `firebase/auth`'s `onAuthStateChanged` (capture the callback, return a spy as unsubscribe) and mock `@/lib/firebase`.
- `tests/components/AuthProvider.test.tsx` (renders a small consumer using `useUser`):
  - `loading` is true and `user` is null before the listener fires.
  - Emitting `null` gives `user === null`, `loading === false`.
  - Emitting a Firebase-like user gives the slim `{ uid, email, displayName }` shape.
  - Emitting again (user to `null`) re-renders consumers.
  - `onAuthStateChanged` is called once across multiple consumers; unmount calls the unsubscribe.
- `tests/hooks/useUser.test.tsx`: calling `useUser` outside the provider throws the descriptive error.

## Verification
1. `npx vitest run`: new and existing tests pass.
2. `npm run lint` and `npm run build`: no errors (confirms the client/server boundary in `app/layout.tsx` is valid).
3. `npm run dev`: load `/`, `/login`, `/heists` with no console errors or hydration warnings. Optionally, temporarily render `useUser()` output on a page, confirm `loading` then `user: null`, and toggle a test user via the Firebase console/MCP (`auth_update_user`) to see the realtime update; remove the temporary code afterwards.

## Out of scope
- Login/signup/logout flows, splash-page redirect, route protection, wiring Navbar/Avatar to the user. 
- Do not use the hook anywhere in the application yet.
