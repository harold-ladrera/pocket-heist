# Spec for Create Heist Form

branch: claude/feature/create-heist-form

figma_component (if used): n/a

## Summary
Build the "Create a New Heist" form on the `/heists/create` page. A logged-in user fills in a title and description for the heist and picks another user (by codename) to assign it to. On submit, a new heist document is written to the Firestore `heists` collection and the user is redirected to `/heists`.

The list of assignable users is fetched from the Firestore `users` collection, which provides each user's id and codename. The form fields map to the existing `CreateHeistInput` type: the user supplies the title, description and assignee, while the creator details, `createdAt`, `deadline` and `finalStatus` are filled in programmatically (`createdAt` is a server timestamp, `deadline` is 48 hours after creation via the existing deadline helper, `finalStatus` starts as null).

This spec covers the form, fetching assignable users, writing the heist document and the redirect. It does not cover the heists list page, the heist detail page, editing or deleting heists, or Firestore security rules.

## Functional Requiments
- The `/heists/create` page keeps its "Create a New Heist" title and renders a form beneath it, using the existing global form classes (`form`, `form-field`, `form-input`, `btn`) and following the look of the Login/Signup forms.
- The form is a client component, built as a reusable component in `components/` following the project's component conventions, and used by the page.
- User-entered fields:
  - Title (text input, required).
  - Description (multi-line text, required).
  - Assignee (dropdown/select of other users, showing each user's codename, with the user id as the value; required).
- Programmatically set fields (not shown in the form):
  - `createdBy`: the current user's uid.
  - `createdByCodename`: the current user's codename.
  - `assignedTo` and `assignedToCodename`: taken from the chosen assignee.
  - `createdAt`: Firestore server timestamp.
  - `deadline`: 48 hours from creation, using the existing deadline helper.
  - `finalStatus`: null.
- On mount, the form fetches the users from the Firestore `users` collection to populate the assignee dropdown.
  - The current user is excluded from the options, so a heist can only be assigned to someone else.
  - While users are loading, the assignee field is disabled or shows a loading placeholder.
- Client-side validation runs on submit: all three fields are required, with inline error messages in the same style as the existing auth forms. Leading/trailing whitespace is trimmed before validating and saving.
- On valid submit, create the heist document in the `heists` collection using the `CreateHeistInput` shape, then redirect to `/heists` using history replacement/push consistent with the rest of the app.
- While submitting, the submit button is disabled and shows a pending label to prevent double submission.
- If fetching users or creating the heist fails, show a clear, non-technical error message on the form and keep the user's input so they can retry.
- The page remains protected by the existing dashboard layout (logged-out users are redirected to `/login`).

## Figma Design Reference (only if referenced)
- File: n/a
- Component name: n/a
- Key visual constraints: n/a

## Possible Edge Cases
- The users collection has no other users: the assignee dropdown has no options; show a helpful message and prevent submission.
- The users fetch is slow or fails: the form shows loading state or an error and does not allow submitting without an assignee.
- The current user's codename is not available (e.g. user document missing or not yet loaded): block submission and show an error rather than writing a heist with an empty codename.
- User double-clicks submit: only one heist document is created.
- Title or description contains only whitespace: treated as empty.
- Very long title or description: consider a sensible maximum length (see open questions).
- Write to Firestore fails (offline, permission denied): error is shown, no redirect, input is preserved.
- User session ends mid-submit: the write fails or the dashboard layout redirects to `/login`; no partial data is saved.
- The chosen assignee is deleted between page load and submit: the heist is still created with the captured codename (no validation against live data).
- Navigating away while the users fetch is in flight should not cause state updates on an unmounted component or console errors.

## Acceptance Criteria
- Visiting `/heists/create` while logged in shows the "Create a New Heist" title and a form with title, description and assignee fields and a submit button.
- The assignee dropdown lists the codenames of users from the `users` collection, excluding the current user.
- Submitting with any empty required field shows inline validation errors and does not write to Firestore.
- Submitting valid input creates exactly one document in the `heists` collection with all `CreateHeistInput` fields populated: title, description, creator uid/codename, assignee uid/codename, a server-timestamp `createdAt`, a `deadline` 48 hours ahead, and `finalStatus` null.
- After a successful write, the user lands on `/heists`.
- If the write fails, an error message is shown, the user stays on the form and their input is kept.
- The submit button is disabled while the request is in flight.
- Form styling matches the existing auth forms, with custom classes (via `@apply`) rather than inline Tailwind in the component.
- No console errors or hydration warnings, and existing tests continue to pass.

## Open Questions
- Should a user be able to assign a heist to themselves? Assumed no, since the assignee list excludes the current user.
- Should the redirect go to `/heists` with a success message/toast? Assumed no, just the redirect.
- Should the "Created By" field be auto-populated with the currently logged-in user, or should it remain a dropdown? We don't need a dropdown for this, or an input for this. It should be from the currently logged-in user.
- Should there be a confirmation dialog before submission? No
- Should the deadline be editable or always fixed at 48 hours? Alwasys fixed
- What should happen if the users collection is empty? Show a message instead of the form.

## Testing Guidelines
Create a test file(s) in the ./tests folder for the new feature, and create meaningful tests for the following cases, without going too heavy (mock Firebase/Firestore and the router):
- The form renders title, description and assignee fields and a submit button.
- The assignee dropdown shows codenames fetched from the users collection and excludes the current user.
- Submitting empty fields shows validation errors and does not call Firestore.
- Submitting valid input calls the create function with the expected `CreateHeistInput` data (including creator/assignee details, server timestamp, deadline 48 hours ahead and null `finalStatus`).
- A successful submit redirects to `/heists`.
- A failed write shows an error message, does not redirect, and re-enables the submit button.
- The submit button is disabled while submitting.
