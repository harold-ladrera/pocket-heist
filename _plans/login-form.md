# Plan: Login Form

Spec: `_specs/login-form.md` · Branch: `claude/feature/login-form` (already created)

## Context
`LoginForm` validates on the client and then only `console.log`s a masked password. Firebase is initialised (`lib/firebase.ts` exports `auth`) and `AuthProvider`/`useUser` already track auth state. This feature signs the user in with Firebase email/password and shows a "Login successful" message. No redirect. Web SDK only.

Decisions from the spec's Open Questions (user-answered):
- Success message wording: "Login successful".
- The message does not auto-dismiss.
- Logged-in users are not blocked from `/login` yet.
- No next-step action (e.g. log out) with the message.

Decisions made in this plan:
- The success message **replaces the form** (the spec suggests this). It avoids re-submission, and the "Sign up" link goes with it, which is fine because the user is signed in.
- No codename greeting; the user chose the plain wording.
- Wrong email and wrong password show the **same** generic message so account existence isn't leaked.

## Findings from exploration
- `components/LoginForm/LoginForm.tsx`: client component with `errors` state (`email`, `password`), `form-error` paragraphs with `role="alert"`, a plain `<button className="btn">`, and a synchronous handler. Its imports are `Link` and `PasswordInput`. `app/(public)/login/page.tsx` just renders it, so no change there.
- `components/SignupForm/SignupForm.tsx` is the pattern to mirror: `submitting` and `formError` state, an async handler with an early `if (submitting) return`, a `mapAuthError` function, a `GENERIC_ERROR` constant, and the button label switching to "Signing up…". Keep the same shape and copy for the shared cases.
- Firebase docs (Context7): `signInWithEmailAndPassword(auth, email, password)` returns `Promise<UserCredential>`. With Email Enumeration Protection on (the default for new projects), a wrong email or password fails with `auth/invalid-credential`. Older projects can still return `auth/wrong-password` or `auth/user-not-found`, so all three map to the same message.
- `app/globals.css` has `form-error` (`text-error`) and a `--color-success` token (`#05DF72`), but no success style. Add a `form-success` class with `@apply text-success` next to `form-error`, per `CLAUDE.md`'s `@apply` rule.
- Existing `tests/components/LoginForm.test.tsx` asserts on the `console.log` placeholder, so the submit tests must be rewritten.
- `SignupForm.test.tsx` shows the mocking pattern to reuse: `vi.hoisted` mocks, `vi.mock("firebase/auth")`, `vi.mock("@/lib/firebase")`, and a deferred promise for the pending state.

## Implementation (TDD: tests first, then code)

1. **`components/LoginForm/LoginForm.tsx`** (edit)
   - Add `submitting`, `formError` and `loggedIn` state. `handleSubmit` becomes async. Client validation is unchanged and still returns early.
   - On valid input: set `submitting`, clear `formError`, then `await signInWithEmailAndPassword(auth, email.trim(), password)`.
   - On success: `setLoggedIn(true)`. On failure: map the error with `mapAuthError` and show it in `formError`; reset `submitting`.
   - When `loggedIn` is true, render `<p role="status" className="form-success">Login successful</p>` instead of the form.
   - Button gets `disabled={submitting}` and shows "Logging in…" while pending.
   - Remove the `console.log` placeholder. The password is never logged.
   - Imports: `signInWithEmailAndPassword` from `firebase/auth`, `auth` from `@/lib/firebase`.

2. **`mapAuthError`** (small function inside `LoginForm.tsx`, like `SignupForm`)
   - `auth/invalid-credential`, `auth/wrong-password`, `auth/user-not-found` → "Incorrect email or password".
   - `auth/invalid-email` → "Enter a valid email address".
   - `auth/user-disabled` → "This account has been disabled".
   - `auth/too-many-requests` → "Too many attempts. Please try again later."
   - `auth/network-request-failed` → "Network error. Check your connection and try again."
   - Anything else → "Something went wrong. Please try again."
   - All are form-level (a `<p role="alert" className="form-error">` above the button). None are field-level, so no field reveals which of email or password was wrong.

3. **`app/globals.css`** (edit): add `.form-success { @apply text-sm text-success; }` after `.form-error`.

4. No changes to `app/(public)/login/page.tsx`, `AuthProvider`, `useUser`, or `lib/firebase.ts`.

## Tests (`tests/components/LoginForm.test.tsx`, rewrite; light coverage per spec)
No need for mocks.
- Keep: renders fields and button, links to signup, empty-submit and invalid-email validation (now asserting Firebase is **not** called).
- Valid submit calls `signInWithEmailAndPassword(auth, "jane@example.com", "secret")`. Use padded input to confirm the email is trimmed.
- On success "Login successful" is shown, the form is gone, and no navigation is triggered (no `next/navigation` mock needed, since the component doesn't use the router).
- `auth/invalid-credential` shows "Incorrect email or password", shows no success message, and re-enables the button.
- Unknown error shows the generic message.
- Button is disabled while the request is pending, and a second click does not call Firebase again (deferred promise).

## Verification
1. `npx vitest run`: new and existing tests pass.
2. `npm run lint` and `npm run build`: no errors.
3. `npm run dev`, then at `/login`: wrong password shows "Incorrect email or password"; correct credentials of an existing user show "Login successful" with no redirect. Optionally confirm with `auth_get_users` that the account is the one signed in. Use a throwaway or existing test account.

## Out of scope
- Redirect after login, blocking logged-in users from `/login`, route protection, splash redirect.
- Logout (separate spec) and wiring Navbar/Avatar to `displayName`.
- Password reset, "remember me", social sign-in.
