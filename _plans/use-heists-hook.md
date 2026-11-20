# Plan: useHeists hook + titles on /heists page

Spec: `_specs/use-heists-hook.md` · Branch: `claude/feature/use-heists-hook` (already created)

## Context
The `/heists` page is an empty skeleton with three headings. We need a real-time Firestore hook, `useHeists(type)`, returning `Heist[]` for three result sets (active / assigned / expired), and the page should render just the titles under each heading.

## Existing pieces to reuse
- `types/firestore/heist.ts` — `Heist` type, `heistConverter` (converts Timestamps to Dates, adds `id`), `HeistFinalStatus`.
- `types/firestore/index.ts` — `COLLECTIONS.HEISTS`.
- `lib/firebase.ts` — `db`.
- `hooks/useUser.ts` — `{ user, loading }`; `user.uid` identifies the current user.
- Pattern reference: `components/CreateHeistForm/CreateHeistForm.tsx` (imports, `collection(db, COLLECTIONS...).withConverter(...)`, cancelled-flag cleanup) and `tests/components/CreateHeistForm.test.tsx` (`vi.hoisted` + `vi.mock("firebase/firestore")`, `vi.mock("@/hooks/useUser")`).

## Steps (TDD, tests first)

1. **Tests: `tests/hooks/useHeists.test.tsx`** (mock `firebase/firestore` with `collection`, `query`, `where`, `orderBy`, `onSnapshot`, `Timestamp`; mock `@/lib/firebase` and `@/hooks/useUser`). Cases:
   - `active`: `where("assignedTo","==",uid)` + `where("deadline",">",now)`.
   - `assigned`: `where("createdBy","==",uid)` + `where("deadline",">",now)`.
   - `expired`: `where("deadline","<=",now)` + non-null finalStatus, no user filter.
   - No user → `[]`, `onSnapshot` not called (active/assigned).
   - Snapshot emission updates returned array (docs mapped via `d.data()`).
   - Unsubscribe called on unmount and when the argument changes.

2. **Hook: `hooks/useHeists.ts`** (`"use client"`)
   - Signature `useHeists(type: "active" | "assigned" | "expired"): Heist[]`; export a `HeistsQueryType` type.
   - `useEffect` keyed on `[type, uid]`: build query on `collection(db, COLLECTIONS.HEISTS).withConverter(heistConverter)`, `onSnapshot` → `setHeists(snap.docs.map(d => d.data()))`; error callback logs via `console.error` and leaves state empty; return the unsubscribe.
   - Cutoff `now = new Date()` captured when the effect runs (no timer refresh — per spec assumption).
   - Query shapes:
     - active: `assignedTo == uid`, `deadline > now`, `orderBy("deadline","asc")`
     - assigned: `createdBy == uid`, `deadline > now`, `orderBy("deadline","asc")`
     - expired: `finalStatus in ["success","failure"]`, `deadline <= now`, `orderBy("deadline","desc")` — using `in` rather than `!= null` avoids relying on multi-field inequality; same semantics since `finalStatus` is only ever those values or null.
   - If `type` needs a user and `uid` is missing → reset to `[]` and skip subscribing. Reset state when the effect re-runs so stale results are not shown.
   - Verify exact syntax of `onSnapshot`/`query` against Firebase docs via Context7 at implementation time (CLAUDE.md rule); the web SDK check done during planning confirmed composite indexes are required for equality+range combos.

3. **Page tests: `tests/app/HeistsPage.test.tsx`** — mock `@/hooks/useHeists` to return different arrays per argument; assert each title appears under its heading's section (`.active-heists`, `.assigned-heists`, `.expired-heists`).

4. **Page: `app/(dashboard)/heists/page.tsx`** — add `"use client"`; call `useHeists("active")`, `("assigned")`, `("expired")`; under each existing `<h2>` render `<ul>` of `<li key={heist.id}>{heist.title}</li>`. Keep existing class names; no new styling.

5. **Firestore indexes** — first run will log a "requires an index" error with a console link. Create these composite indexes via that link (not in repo, per spec assumption): `heists(assignedTo ASC, deadline ASC)`, `heists(createdBy ASC, deadline ASC)`, `heists(finalStatus ASC, deadline DESC)`.

## Verification
- `npx vitest run` — new hook + page tests plus the existing suite pass.
- `npm run lint` clean.
- `npm run dev`, log in, open `/heists`: with seeded heists confirm titles appear in the right sections; add a heist via `/heists/create` and see it show up in "Heists You've Assigned" without reload (real-time); check the browser console for index-link errors and create the indexes if prompted.
