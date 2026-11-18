# Spec for Login Form

branch: claude/feature/login-form

figma_component (if used): N/A

## Summary
Connect the existing login form (`app/(public)/login/`, rendered by `LoginForm`) to Firebase Authentication using the `auth` export from `lib/firebase.ts`. When a user submits valid credentials, they are signed in with Firebase email/password auth and shown a success message on the form. No redirect happens for now. Only the Firebase web SDK is used.

## Functional Requiments
- Submitting the login form (after existing client-side validation passes) signs the user in via Firebase email/password authentication.
- The entered email is trimmed before being sent; the password is sent exactly as entered.
- On success, replace the form (or display above it) with a clear success message confirming the user is logged in. Optionally greet the user by their codename (`displayName`) if available.
- On success, the user ends up in a signed-in state that the existing auth state provider / `useUser` hook picks up.
- No redirect occurs after login.
- Show a loading/disabled state on the submit button while the request is in flight.
- Display friendly, non-revealing error messages for Firebase failures (wrong email or password, too many attempts, disabled account, network error) in the form. Wrong-email and wrong-password cases must show the same generic message so account existence is not leaked.
- Clear any previous submit error or success message when the user submits again.
- Replace the placeholder `console.log` submit handler; the raw password must never be logged.

## Figma Design Reference (only if referenced)
- File: N/A
- Component name: N/A
- Key visual constraints: Reuse existing form styling, error display (`form-error`, `role="alert"`) and button patterns. The success message should be visually distinct from errors and announced to assistive tech.

## Possible Edge Cases
- Incorrect password or unregistered email (same generic error for both).
- Malformed email rejected by Firebase despite passing client-side validation.
- Too many failed attempts causing temporary Firebase blocking.
- Disabled user account.
- Network failure during sign-in.
- Double submission by clicking the button repeatedly.
- User is already logged in when visiting `/login` (form behaviour here is out of scope; no redirect for now).
- Component unmounts while the request is pending.

## Acceptance Criteria
- Submitting correct credentials signs the user in with Firebase and shows a success message.
- Submitting incorrect credentials shows a readable generic error and no success message; the form remains usable.
- The submit button is disabled while submitting and re-enabled after a failure.
- Existing client-side validation behaviour (required fields, email format) is unchanged and prevents any Firebase call when failing.
- No redirect occurs on success.
- The password is never logged or displayed.

## Open Questions
- Should the success message replace the form entirely or appear alongside it? Suggest replacing the form to avoid re-submission.
- Should the form show a "Log out" or other next-step action with the success message? Out of scope for now.
- What should the exact wording of the success message be? Login successful
- Should the success message auto-dismiss after a certain time, or require user action? No
- Should we prevent logged-in users from accessing the login page? Not yet.

## Testing Guidelines
Create a test file(s) in the ./tests folder for the new feature, and create meaningful tests for the following cases, without going too heavy:
- Login form calls Firebase sign-in with the trimmed email and entered password (Firebase module mocked).
- On success, a success message is shown and no redirect/navigation is triggered.
- Firebase error (e.g. invalid credentials) shows a generic error message, no success message, and re-enables the submit button.
- Submit button is disabled while the request is pending.
- Client-side validation failures (empty fields, bad email) do not call Firebase.
