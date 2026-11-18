# Plan: Signup Firebase Auth

Spec: `_specs/signup-firebase-auth.md` · Branch: `claude/feature/signup-firebase-auth` (already created)

## Context
`SignupForm` validates on the client and then only `console.log`s. Firebase is initialised (`lib/firebase.ts` exports `auth` and `db`) and `AuthProvider`/`useUser` already track auth state. This feature makes the form create a real account, give the user a random PascalCase codename, and store that codename in a `users` Firestore document. Web SDK only.

Decisions from the spec's Open Questions (user-answered):
- Word sets go in a new utility file.
- If the Firestore write fails after the Auth account exists: log the error (no retry).
- No codename uniqueness check.
- Error copy for password and email problems is my call (see step 3).

Decisions made in this plan:
- Partial failure (profile update or Firestore write fails after the account exists): `console.error` it and continue to the redirect. The user is already created and signed in, so showing a failure would invite a retry that hits `email-already-in-use`.
- Redirect target: `/heists` via `useRouter().push` from `next/navigation`.
- The `users` doc is keyed by uid and holds exactly `{ id, codename }`. No email, no timestamps.

## Findings from exploration
- `components/SignupForm/SignupForm.tsx` is a client component with local `errors` state (`email`, `password`, `confirmPassword`), `form-error` paragraphs with `role="alert"`, and a plain `<button className="btn">`. The submit handler is synchronous, and `app/(public)/signup/page.tsx` just renders it.
- Firebase docs (Context7): `createUserWithEmailAndPassword(auth, email, password)` returns a `UserCredential` and also signs the user in. `updateProfile(user, { displayName })` returns `Promise<void>`. Rules docs show the `users/{userId}` pattern.
- **Known quirk:** `onAuthStateChanged` fires when the account is created, before `updateProfile` runs, and `updateProfile` does not re-fire it. So `useUser().displayName` can stay `null` until the next page load or token refresh. Nothing reads `displayName` yet (Navbar/Avatar are not wired), so this feature is unaffected. Flag it for the Navbar/Avatar work (e.g. switch to `onIdTokenChanged`, or have the provider re-read `auth.currentUser`).
- `firestore.rules` is still test mode (open read/write) and **expires 2026-12-17**, about a month away. While it is open, any `users` rule is moot.
- Existing `tests/components/SignupForm.test.tsx` asserts on the `console.log` placeholder, so it must be rewritten.
- Conventions: `lib/` for non-component modules, `@/` alias, tests mirror the source tree, Vitest + RTL + user-event. Hooks/state need `"use client"`. Per `CLAUDE.md`, at most one Tailwind class inline (none are needed here).

## Implementation (TDD: tests first, then code)

1. **`lib/codename.ts`** (new)
   - Three exported `readonly` word arrays (e.g. `ADJECTIVES`, `COLOURS_OR_MATERIALS`, `ANIMALS`, heist/spy flavoured, ~20 words each). Words are single capitalised words, unique within and across the sets.
   - `generateCodename(): string` picks one word at random from each set and concatenates them (the words are already capitalised, so the result is PascalCase, e.g. `SwiftVelvetFalcon`).
   - Optional `rng` parameter defaulting to `Math.random`, so tests can be deterministic.

2. **`components/SignupForm/SignupForm.tsx`** (edit)
   - Add `submitting` and `formError` state. `handleSubmit` becomes async. Client validation is unchanged and still returns early.
   - On valid input: set `submitting`, clear `formError`, then:
     1. `createUserWithEmailAndPassword(auth, email.trim(), password)`.
     2. In a nested `try/catch` (partial-failure path): `generateCodename()`, `updateProfile(user, { displayName: codename })`, `setDoc(doc(db, "users", user.uid), { id: user.uid, codename })`. On error, `console.error` it and continue.
     3. `router.push("/heists")`.
   - Outer `catch` (account creation failed): map `FirebaseError.code` to copy and show it; `finally` resets `submitting` (not needed on success, since the page navigates away, but harmless).
   - Submit button gets `disabled={submitting}` and shows "Signing up…" while pending. This also blocks double submission.
   - Remove the `console.log` placeholder entirely.
   - Imports: `createUserWithEmailAndPassword`, `updateProfile` from `firebase/auth`; `doc`, `setDoc` from `firebase/firestore`; `auth`, `db` from `@/lib/firebase`; `useRouter` from `next/navigation`.

3. **Error mapping** (small pure function in `SignupForm.tsx`, or `lib/authErrors.ts` if it grows)
   - `auth/email-already-in-use` → field error on email: "An account with this email already exists".
   - `auth/invalid-email` → email field: "Enter a valid email address".
   - `auth/weak-password` / `auth/password-does-not-meet-requirements` → password field: "Password is too weak. Use at least 6 characters." (Firebase's default minimum is 6.)
   - `auth/network-request-failed` → form-level: "Network error. Check your connection and try again."
   - `auth/too-many-requests` → form-level: "Too many attempts. Please try again later."
   - Anything else → form-level generic: "Something went wrong. Please try again."
   - Field-level errors reuse the existing `errors` state, so they render in the existing places. Form-level errors render in a `<p role="alert" className="form-error">` above the button.

4. **`firestore.rules`** (edit, **not deployed**)
   - Add a `users/{userId}` match: `read` for the owner, `create` only when `request.auth.uid == userId`, `request.resource.data.id == userId`, and keys are exactly `id` and `codename`; no update/delete from clients.
   - Leave the test-mode wildcard in place for now, since other collections don't exist yet. State clearly that the wildcard still overrides the new rule until it is removed or expires. Deploying rules is the user's call (`firebase_deploy` / `firebase deploy`), so I will ask before doing it.

5. No changes needed to `app/(public)/signup/page.tsx`, `AuthProvider`, or `useUser`.

## Tests (`tests/`, light coverage per spec)
- `tests/lib/codename.test.ts`:
  - All words across the three sets are unique and match `/^[A-Z][a-z]+$/`.
  - `generateCodename` with a stubbed `rng` returns the expected `first[i] + second[j] + third[k]`.
  - A real call matches `/^[A-Z][a-z]+[A-Z][a-z]+[A-Z][a-z]+$/` and its parts come from the sets.
- `tests/components/SignupForm.test.tsx` (rewrite): mock `firebase/auth` (`createUserWithEmailAndPassword`, `updateProfile`), `firebase/firestore` (`doc`, `setDoc`), `@/lib/firebase` (`auth`, `db`), `next/navigation` (`useRouter` → `push` spy), and `@/lib/codename` (fixed value).
  - Keep: renders fields and button, links to login, empty-submit and mismatched-password validation (now asserting Firebase is **not** called).
  - Valid submit calls `createUserWithEmailAndPassword(auth, "jane@example.com", "secret")`.
  - On success `updateProfile` gets `{ displayName: <codename> }`; `setDoc` is called with the `users/{uid}` ref and data equal to `{ id, codename }` (assert no `email` key); `push("/heists")` is called.
  - `auth/email-already-in-use` shows the email error and re-enables the button; `push` is not called.
  - Button is disabled (and a second click does not call Firebase again) while the create call is pending (use a deferred promise).
  - If `setDoc` rejects: `console.error` is called and the user is still redirected.

## Verification
1. `npx vitest run`: new and existing tests pass.
2. `npm run lint` and `npm run build`: no errors.
3. `npm run dev`, then sign up at `/signup` with a throwaway email: lands on `/heists`; check in the Firebase console/MCP (`auth_get_users`, `firestore_get_document users/<uid>`) that `displayName` is a three-word PascalCase codename and the document contains only `id` and `codename`. Repeat with the same email to see the "already exists" error. Delete the throwaway user/doc afterwards.

## Out of scope
- Login flow, logout, route protection, splash redirect.
- Wiring Navbar/Avatar to `displayName` (and fixing the stale-`displayName` quirk in `AuthProvider`).
- Deploying Firestore rules or removing the test-mode wildcard.
- Codename uniqueness checks.
