# Spec for Logout

branch: claude/feature/logout-01

figma_component (if used): Logout button (node 57:18)

## Summary
Add a Logout button to the Navbar that signs the current user out of the app when clicked. The button is only visible while a user is logged in, and is hidden otherwise. No redirect happens after logout in this iteration.

## Functional Requiments
- The Navbar displays a "Logout" button when a user is logged in.
- The Navbar does not display the Logout button when no user is logged in.
- Clicking the button signs the user out of the existing auth system.
- After sign-out, the global auth state updates so the button disappears automatically.
- No redirect or navigation occurs after logout.
- The button is keyboard accessible and has a clear accessible name.

## Figma Design Reference (only if referenced)
- File: https://www.figma.com/design/GYXmt8nuXzOgBj9niET3Kx/POCKET-HEIST?node-id=57-18&m=dev
- Component name: Logout button
- Key visual constraints:
  - Compact button with the text label "Logout", no icon.
  - Dark navy fill with a thin lighter border and slightly rounded corners.
  - Light/white label text, centred, regular weight and small-to-medium size.
  - Sits within the Navbar alongside existing navigation items.
  - Design reference was captured as a screenshot only; check Figma manually for exact spacing, colour tokens and font sizes.

## Possible Edge Cases
- Auth state is still loading on first render: the button should not flash visible before the user state is known.
- Sign-out request fails (e.g. network error): the user should remain logged in and the button should stay visible.
- Rapid repeated clicks should not trigger multiple sign-out requests.
- User signs out in another tab: the button should disappear here too.
- Page the user is on remains unchanged after logout, so protected content may still render until redirects are added later.

## Acceptance Criteria
- A logged-in user sees a Logout button in the Navbar.
- A logged-out user does not see a Logout button in the Navbar.
- Clicking Logout calls the sign-out function and the logged-in state is cleared.
- The button disappears once the user is signed out.
- No redirect occurs on logout.
- Button styling matches the Figma design.

## Open Questions
- Should there be a confirmation dialog before logging out? No.
- Should the button show a loading or disabled state while signing out? No.
- Should the button be placed on the right edge of the Navbar or next to the nav links? it should be just left of the create button.

## Testing Guidelines
Create a test file(s) in the ./tests folder for the new feature, and create meaningful tests for the following cases, without going too heavy:
- Navbar renders the Logout button when a user is logged in.
- Navbar does not render the Logout button when no user is logged in.
- Clicking the Logout button calls the sign-out function once.
- The button is hidden while auth state is loading.
- A failed sign-out does not crash the Navbar.
