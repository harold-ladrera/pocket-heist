# Spec for Auth State Management

branch: claude/feature/auth-state-management

figma_component (if used): n/a

## Summary
Provide a single, app-wide source of truth for the current authentication state. A `useUser` hook gives any page or component access to the current user: `null` when logged out, or the user object when logged in. The state is kept up to date in realtime by a global listener on Firebase Auth, so any change in auth status (from any source, including another tab or session expiry) is reflected immediately across the UI.

This spec covers only the global listener, the `useUser` hook, and updating existing places that read user information. It does NOT cover signup, login, or logout flows, nor the splash-page redirect.

## Functional Requiments
- A global auth provider wraps the app so that auth state is available to every route group (public and dashboard).
- The provider subscribes to Firebase Auth's state changes once on mount and unsubscribes on unmount.
- A `useUser` hook returns the current user: `null` if logged out, the user object if logged in.
- The hook must be usable in any client page or component without prop drilling.
- The hook must expose (or otherwise make distinguishable) an initial "loading / not yet known" state so consumers don't confuse "still checking" with "logged out".
- The user state updates in realtime when auth status changes, causing consuming components to re-render.
- Using the hook outside the provider should fail loudly with a clear error.
- Audit existing components and pages for any place that currently reads or assumes a user (e.g. Navbar, splash page, dashboard pages) and switch them to `useUser`. If none currently read a user, document that and leave placeholders unchanged.
- No login, signup, or logout behaviour is added or changed in this feature; existing form submit placeholders remain as they are.

## Figma Design Reference (only if referenced)
- File: n/a
- Component name: n/a
- Key visual constraints: n/a

## Possible Edge Cases
- Initial page load: auth state is unknown until Firebase resolves the persisted session; consumers must not flash a logged-out UI for a logged-in user.
- User signs out or is signed in from another tab; the state updates without a refresh.
- Session token expires or the account is disabled/deleted while the app is open.
- Server-side rendering / hydration: the provider and hook must be client-side only and avoid hydration mismatches.
- Hook used outside the provider.
- Multiple components using the hook simultaneously must share one listener, not create several.
- Listener cleanup on unmount (e.g. during hot reload in dev) must not leak subscriptions.

## Acceptance Criteria
- `useUser` can be imported and called from any client component or page and returns `null` when logged out and the user object when logged in.
- A loading/unknown state is distinguishable from the logged-out state.
- Changing auth state (simulated in tests) updates all consumers without a page reload.
- Only one auth listener is registered for the whole app, and it is removed on unmount.
- Calling the hook outside the provider throws a descriptive error.
- Any existing component/page that accessed user info now uses `useUser`.
- Existing tests continue to pass, and lint and build succeed.

## Open Questions
- Should `useUser` return just the user (or `null`), with a separate hook/flag for loading, or return an object like `{ user, loading }`? The idea says `null`/user object, so a second signal for loading is needed in some form.
- Should the user object be the raw Firebase user, or a slimmed-down app-specific shape (uid, email, display name)? uid, email, display name
- While auth is loading, should the provider render nothing / a loading screen, or render children and let each consumer handle it? expose loading state

## Testing Guidelines
Create a test file(s) in the ./tests folder for the new feature, and create meaningful tests for the following cases, without going too heavy:
- `useUser` returns `null` when the (mocked) auth listener reports no user.
- `useUser` returns the user object when the listener reports a signed-in user.
- Consumers re-render when the mocked listener emits a new auth state.
- The loading/unknown state is exposed before the listener first fires.
- The listener is subscribed once and unsubscribed on provider unmount.
- Using the hook outside the provider throws a clear error.
