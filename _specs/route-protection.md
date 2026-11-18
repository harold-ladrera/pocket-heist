# Spec for Route Protection

branch: claude/feature/route-protection

figma_component (if used): n/a

## Summary
Restrict access to pages based on authentication status. Pages in the `(public)` route group (`/`, `/login`, `/signup`, `/preview`) should only be viewable by unauthenticated users, and pages in the `(dashboard)` route group (`/heists`, `/heists/create`, `/heists/[id]`) should only be viewable by authenticated users. The existing `useUser` hook is used in each group's layout to decide whether to redirect. While Firebase is still working out the auth status, each group layout shows a very simple loader instead of the page content, so protected content never flashes and the user is not shown the wrong page before a redirect happens.

This spec covers only the route protection in the two group layouts and the loader. It does not cover server-side/middleware protection, new auth flows, or changes to login/signup/logout behaviour beyond what the redirects naturally cause.

## Functional Requiments
- The `(public)` group layout reads auth state from `useUser`.
  - While auth status is loading: show the loader, not the page content.
  - If a user is logged in: redirect to `/heists` and do not show the page content.
  - If no user is logged in: render the page content as normal.
- The `(dashboard)` group layout reads auth state from `useUser`.
  - While auth status is loading: show the loader, not the page content (the Navbar should not be shown either, to avoid a flash of authenticated UI).
  - If no user is logged in: redirect to `/login` and do not show the page content.
  - If a user is logged in: render the Navbar and page content as normal.
- The loader is a very simple, minimal indicator, shown in both group layouts, centred on the page and using existing global styles/utility classes where possible.
- The loader stays visible until the auth status is known AND any required redirect has kicked in, so there is no flash of the wrong content in between.
- Redirects should replace the current history entry so the back button does not return the user to a page they are not allowed to see.
- Since `/` lives in the `(public)` group, a logged-in user visiting `/` is sent to `/heists`. Sending a logged-out user from `/` to `/login` (the splash behaviour described in CLAUDE.md) is out of scope unless the open question below is resolved otherwise.
- Because the Login form currently only shows a "Login successful" message with no redirect, a successful login or signup should now result in the user being redirected to `/heists` via the public layout's protection, and a logout should result in a redirect to `/login` via the dashboard layout's protection.

## Figma Design Reference (only if referenced)
- File: n/a
- Component name: n/a
- Key visual constraints: n/a

## Possible Edge Cases
- Auth status is slow to resolve: the loader stays visible indefinitely rather than showing protected or public content.
- User logs in or signs up while on a public page: the layout reacts to the new user and redirects to `/heists`.
- User logs out while on a dashboard page: the layout reacts to the lost user and redirects to `/login`.
- Auth state changes in another tab or the session expires: the redirect happens in the current tab as well.
- Direct navigation to a deep dashboard URL (e.g. `/heists/abc`) while logged out: redirect to `/login`; the original URL is not remembered (see open questions).
- Navigating between pages within the same group should not re-show the loader, since the layout stays mounted and auth state is already known.
- The signup flow creates the account and then sets the display name / writes the user document; an immediate redirect on auth state change could interrupt that work if it has not finished.
- Brief mismatch between server-rendered output and client auth state (hydration): the loader should be the initial render so server and client agree.
- Redirect loops: the redirect targets (`/heists` and `/login`) must belong to the opposite group so a redirect never triggers another redirect.

## Acceptance Criteria
- Visiting `/login`, `/signup`, `/preview` or `/` while logged out shows the page (after the brief loader).
- Visiting `/login`, `/signup`, `/preview` or `/` while logged in redirects to `/heists`.
- Visiting `/heists`, `/heists/create` or `/heists/[id]` while logged out redirects to `/login`.
- Visiting `/heists`, `/heists/create` or `/heists/[id]` while logged in shows the page with the Navbar.
- While auth status is loading, both layouts show only the loader, with no page content or Navbar visible.
- Protected content is never visible to a user who is about to be redirected.
- Logging in from the login form leads to `/heists`, and logging out from the Navbar leads to `/login`, without any extra code in the forms or Navbar.
- No redirect loops, console errors or hydration warnings.
- Existing tests continue to pass, and new tests cover the layouts' behaviour.

## Open Questions
- Should the original URL be remembered and used to return the user after login (e.g. a `redirect` query param)? Assumed no for now.
- Is a client-side-only approach acceptable for now, with no Next.js middleware or server-side check? Assumed yes, since the user asked to use the `useUser` hook.
- Should we preserve the intended destination URL and redirect back after authentication? No.
- What should the loading indicator look like (spinner, skeleton, simple text)? Spinner, using the clock icon from the title.
- Should there be a timeout for the loading state if Firebase takes too long? No. 

## Testing Guidelines
Create a test file(s) in the ./tests folder for the new feature, and create meaningful tests for the following cases, without going too heavy:
- Public layout shows the loader and hides children while auth is loading.
- Public layout redirects to `/heists` and hides children when a user is logged in.
- Public layout renders children when no user is logged in.
- Dashboard layout shows the loader and hides the Navbar and children while auth is loading.
- Dashboard layout redirects to `/login` and hides children when no user is logged in.
- Dashboard layout renders the Navbar and children when a user is logged in.
- Redirects use history replacement rather than a push (if practical to assert).
