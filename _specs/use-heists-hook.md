# Spec for useHeists Hook

branch: claude/feature/use-heists-hook

figma_component (if used): n/a

## Summary
Create a reusable `useHeists` hook that reads heists from the Firestore `heists` collection in real time and returns them as an array of heist objects. The hook takes a single argument that selects which set of heists to return: `'active'`, `'assigned'` or `'expired'`. The hook uses that argument to build the appropriate Firestore query.

Once the hook exists, use it on the `/heists` page to display the three result sets (active, assigned, expired) under their existing headings, showing only each heist's title for now.

This spec covers the hook, its three query modes, and a minimal title-only list on the `/heists` page. It does not cover heist cards, links to the detail page, styling beyond the basics, updating a heist's final status, or Firestore security rules.

## Functional Requiments
- Add a `useHeists` hook (client-side) that accepts one argument: `'active' | 'assigned' | 'expired'`.
- The hook subscribes to Firestore in real time, so results update automatically when the underlying data changes, and unsubscribes when the component unmounts or the argument changes.
- The hook returns an array of heist objects, using the existing heist document types and converter so results are fully typed (including timestamps).
- Query behavior per argument:
  - `'active'`: heists assigned TO the current user whose deadline has not yet passed.
  - `'assigned'`: heists assigned BY the current user (created by them) whose deadline has not yet passed.
  - `'expired'`: heists whose deadline has passed AND whose `finalStatus` is not null, regardless of which user they belong to.
- The current user comes from the existing auth state (`useUser`). The `'active'` and `'assigned'` queries depend on the user; if there is no logged-in user, the hook returns an empty array and does not query.
- The hook returns an empty array while data is loading and when there are no matches.
- Update `app/(dashboard)/heists/page.tsx` to call the hook three times (one per argument) and render each result set inside its existing section, beneath its existing heading:
  - "Your Active Heists" shows titles of `'active'` results.
  - "Heists You've Assigned" shows titles of `'assigned'` results.
  - "All Expired Heists" shows titles of `'expired'` results.
- Only the title of each heist is shown; no other fields or styling work is required.
- The page becomes a client component as needed to use the hook, and remains protected by the existing dashboard layout.
- Follow project conventions: minimal dependencies, existing Firestore types/converter, and any custom styling via `@apply` classes rather than multiple inline Tailwind classes.

## Figma Design Reference (only if referenced)
- File: n/a
- Component name: n/a
- Key visual constraints: n/a

## Possible Edge Cases
- No logged-in user yet (auth still loading or logged out): `'active'` and `'assigned'` return an empty array without querying.
- A heist's deadline passes while the page is open: real-time listeners will not re-evaluate "now" on their own, so it may stay in the active/assigned list until the next data change or reload (see open questions).
- Expired heists whose `finalStatus` is null (deadline passed but not yet resolved) are intentionally excluded from the expired list and also no longer appear as active or assigned.
- Heists assigned to and created by the same user (if ever possible) could appear in both active and assigned lists.
- The argument changes between renders: the previous subscription is cleaned up and a new one started, with no stale results shown.
- Component unmounts mid-load: no state updates after unmount and no console errors.
- Firestore query errors (e.g. missing composite index, permission denied, offline): the hook should not crash the page; results stay empty and the error is logged (see open questions).
- Multiple hook instances on one page each hold their own independent subscription.
- Large numbers of expired heists across all users could make the expired query heavy (see open questions).
- Heists with identical titles: each is still rendered as its own entry (keyed by heist id).

## Acceptance Criteria
- `useHeists('active')` returns only heists assigned to the current user with a deadline in the future.
- `useHeists('assigned')` returns only heists created by the current user with a deadline in the future.
- `useHeists('expired')` returns heists of any user with a past deadline and a non-null `finalStatus`.
- Results update in real time when heists are added, changed or removed in Firestore, without a page reload.
- The listener is cleaned up on unmount and when the argument changes.
- With no logged-in user, `'active'` and `'assigned'` return an empty array and no query is made.
- The `/heists` page shows the titles of the three result sets under their respective headings.
- The page shows no console errors, and existing tests continue to pass.

## Open Questions
- Should the hook also expose loading and error state, or strictly return only the array of heists as requested? Assumed array only for now.
- Should active/assigned results be sorted (e.g. soonest deadline first) and expired results sorted (e.g. most recently expired first)? Assumed deadline ascending for active/assigned and deadline descending for expired.
- Should the expired list be limited or paginated given it spans all users? Assumed no limit for now.
- How should the "deadline has not passed" cutoff be handled as time passes while the page stays open? Assumed evaluated when the query is created, with no timer-based refresh.
- Firestore may require composite indexes for these queries; should index definitions be added to the repo? Assumed they are created via the console link Firestore provides on first run.

## Testing Guidelines
Create a test file(s) in the ./tests folder for the new feature, and create meaningful tests for the following cases, without going too heavy (mock Firebase/Firestore and the auth hook):
- `useHeists('active')` builds a query for heists assigned to the current user with a future deadline and returns the mapped heists.
- `useHeists('assigned')` builds a query for heists created by the current user with a future deadline.
- `useHeists('expired')` builds a query for past-deadline heists with a non-null final status, not filtered by user.
- Returns an empty array and does not query when there is no logged-in user (for active and assigned).
- Updates the returned array when the snapshot listener emits new data.
- Unsubscribes from the listener on unmount.
- The `/heists` page renders the titles from each of the three result sets under the correct headings.
