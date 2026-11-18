# Spec for Signup Firebase Auth

branch: claude/feature/signup-firebase-auth

figma_component (if used): N/A

## Summary
Connect the existing signup form (`app/(public)/signup/`) to Firebase Authentication using the `auth` and `db` exports from `lib/firebase.ts`. On successful account creation, the user is given a randomly generated codename as their Firebase `displayName`, and a matching document is created in a `users` Firestore collection. Only the Firebase web SDK is used.

## Functional Requiments
- Submitting the signup form (after existing client-side validation passes) creates a new user with email/password via Firebase Auth.
- After account creation, generate a codename by picking one random word from each of 3 distinct word sets and joining them in PascalCase (e.g. "SwiftVelvetFalcon").
- The word sets contain unique words (no duplicates within or across sets) and are kept in a dedicated, easily editable place.
- Set the generated codename as the user's Firebase Auth `displayName`.
- Create a document in the `users` collection, keyed by the user's uid, containing the `codename` (same value as displayName) and the user `id` (uid).
- The user document must NOT contain the user's email (or any other personal data).
- Show a loading/disabled state on the submit button while the request is in flight.
- Display friendly error messages for Firebase failures (e.g. email already in use, weak password, invalid email, network error) in the form.
- On success, the user ends up in a signed-in state (the existing auth state provider/`useUser` hook picks it up) and is sent to the heists area.
- Replace the placeholder `console.log` submit handler; no other backend SDKs (Admin SDK, etc.) are used.

## Figma Design Reference (only if referenced)
- File: N/A
- Component name: N/A
- Key visual constraints: Reuse existing form styling and error display patterns.

## Possible Edge Cases
- Email already registered.
- Weak or invalid password / malformed email rejected by Firebase.
- Network failure during signup.
- Account created but profile update or Firestore write fails (partial failure) — user should not be left in a confusing state; surface an error and avoid duplicate-account retry problems.
- Double submission by clicking the button repeatedly.
- Codename collisions (two users randomly getting the same codename) — acceptable given the large combination space; uniqueness is not enforced.
- Firestore security rules not permitting the write for the newly authenticated user.

## Acceptance Criteria
- Valid signup creates a Firebase Auth user and the user is signed in.
- The created user has a PascalCase `displayName` made of exactly three words, one from each word set.
- A `users/{uid}` document exists with `codename` and `id` fields, and no email field.
- Errors from Firebase are shown to the user in readable form and the form remains usable.
- The submit button is disabled while submitting.
- Existing client-side validation behavior is unchanged.
- On success the user is redirected away from the signup page.

## Open Questions
- Should the word sets for codename generation be stored in a separate utility file or inline? New file.
- What should happen if Firestore document creation fails after Auth account is created? (Retry, log error, show warning?) log the error.
- Should we validate that the generated codename is unique in Firestore before assigning it? No.
- What specific Firebase Auth error messages should we display to users vs generic error messages? Password strength error, email errors, you decide.

## Testing Guidelines
Create a test file(s) in the ./tests folder for the new feature, and create meaningful tests for the following cases, without going too heavy:
- Codename generator returns a PascalCase string composed of one word from each of the 3 sets, and word sets contain no duplicates.
- Signup form calls Firebase user creation with the entered email/password (Firebase module mocked).
- On success, displayName is updated and a `users` document is written containing codename and id but no email.
- Firebase error (e.g. email already in use) shows an error message and re-enables the submit button.
- Submit button is disabled while the request is pending.
