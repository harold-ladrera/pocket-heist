# Plan: Create Heist Form

Spec: `_specs/create-heist-form.md` · Branch: `claude/feature/create-heist-form`

## Context
`/heists/create` is a stub showing only a title. This adds the form: title, description and assignee (codename dropdown fed from the `users` collection). On submit it writes a heist to `heists` (CreateHeistInput shape) and redirects to `/heists`. Decisions from the spec's open questions: creator is always the logged-in user, no confirmation dialog, deadline fixed at 48h, no toast, and if there are no other users, show a message instead of the form. Decision made in planning: Firestore rules are left alone (see Out of scope).

## Findings from exploration
- Form conventions: `components/LoginForm` and `SignupForm` are `"use client"`, controlled `useState`, `noValidate`, per-field `errors` object plus `formError`, submit-only validation, `submitting` flag with `if (submitting) return`, `role="alert"` `.form-error` paragraphs, and `aria-invalid` / `aria-describedby`. They use only global classes (`form`, `form-field`, `form-label`, `form-input`, `form-error`, `btn`) with no CSS module. `GENERIC_ERROR = "Something went wrong. Please try again."`.
- `app/globals.css` has no textarea or select styles. `.form-input` can be reused, but a textarea needs a min-height/resize rule. `.btn` has no disabled style.
- `lib/firebase.ts` exports `db`. `useUser()` returns `{ user: { uid, email, displayName }, loading }`. The codename is `user.displayName`, since signup sets it via `updateProfile`.
- `users/{uid}` docs are `{ id, codename }`. There is no user type or converter, and `COLLECTIONS` has only `HEISTS`.
- Reusable: `CreateHeistInput`, `getHeistDeadline()`, `heistConverter` and `COLLECTIONS` from `@/types/firestore`.
- Tests: Vitest + RTL + userEvent, with `vi.hoisted` mocks for `firebase/firestore`, `@/lib/firebase`, `next/navigation` and `@/hooks/useUser`. See `tests/components/SignupForm.test.tsx`.

## Implementation (TDD: tests first, then code)
Before writing any Firestore code, check the Firestore docs via the Context7 MCP (per CLAUDE.md) for `addDoc`, `collection`, `getDocs` and `serverTimestamp`.

1. `types/firestore/user.ts` (new): `AppUserDoc { id: string; codename: string }` plus a simple `userConverter`. Re-export it from `types/firestore/index.ts` and add `USERS: "users"` to `COLLECTIONS`.
2. `tests/components/CreateHeistForm.test.tsx` (new): write the tests first (see Tests).
3. `components/CreateHeistForm/CreateHeistForm.tsx` and `index.ts` (new), following the component conventions:
   - On mount, `getDocs(collection(db, COLLECTIONS.USERS))`. Filter out the current uid and sort by codename. Guard against unmount (cancelled flag) to avoid state updates after unmount.
   - States: loading users, fetch error, no other users (render a message instead of the form), and the form.
   - Fields: title (input), description (textarea), assignee (select, placeholder option, `value=uid`, label=codename). Trim values and show per-field "required" errors.
   - Block submit with a form error if `user.displayName` (the creator codename) is missing.
   - Submit: build `CreateHeistInput` with `createdBy: user.uid`, `createdByCodename: user.displayName`, `assignedTo` and `assignedToCodename` from the selected user, `createdAt: serverTimestamp()`, `deadline: getHeistDeadline()` and `finalStatus: null`. Then `addDoc(collection(db, COLLECTIONS.HEISTS).withConverter(heistConverter)...)` (or plain `collection` if the converter's types get in the way), followed by `router.push("/heists")`.
   - Pending state: `submitting` guard, a disabled button, and a "Creating…" label. On failure, show the generic form error, keep the input, and re-enable the button.
4. `app/(dashboard)/heists/create/page.tsx`: render `<CreateHeistForm />` under the existing title, inside `.page-content`.
5. `app/globals.css`: add a `.form-textarea` class (`@apply` of the `.form-input` look + `min-h-32 resize-y`) and a select style if needed. Add a `.btn:disabled` style (opacity + cursor) if missing. No inline Tailwind in components.

## Tests (`tests/components/CreateHeistForm.test.tsx`)
Mocks: `firebase/firestore` (`collection`, `getDocs`, `addDoc`, `serverTimestamp`), `@/lib/firebase`, `next/navigation` (`useRouter().push`) and `@/hooks/useUser`.
- Renders title, description, assignee and the submit button.
- The dropdown lists fetched codenames and excludes the current user.
- Empty submit shows errors and does not call `addDoc`.
- Valid submit calls `addDoc` with the expected data (creator/assignee fields, serverTimestamp sentinel, deadline ≈ now + 48h, `finalStatus: null`).
- Success redirects to `/heists`.
- A failed write shows an error, does not redirect, and re-enables the button.
- The button is disabled while submitting (deferred promise).
- No other users: shows a message and no form.

## Verification
- `npx vitest run` (the new tests pass, existing ones are unaffected), `npm run lint`, `npm run build`.
- Manual check with `npm run dev` using two accounts: log in as A, open `/heists/create`, and confirm B's codename is listed but A's is not. Submit an empty form and see the errors. Submit a valid form, check you land on `/heists`, and check in the Firebase console that the `heists` doc has all fields with a 48h deadline.

## Out of scope
- Firestore security rules. Currently `users` reads are owner-only, and there are no `heists` rules. This works only under the test-mode wildcard, which expires 2026-12-17. Follow-up: let signed-in users read `users`, and allow `heists` creates only when `createdBy == request.auth.uid`.
- The heists list and detail pages, editing and deleting, and toasts.
