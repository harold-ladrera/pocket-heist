# Spec for auth-forms

branch: claude/feature/auth-forms

figma_component (if used): N/A

## Summary
Add authentication forms to the `/login` and `/signup` pages. Each form has an email field, a password field with a show/hide toggle icon, and a submit button labelled for its purpose (Log In / Sign Up). There is no backend or auth yet, so submitting a form only logs the entered details to the console. Users can easily move between the two forms via a link on each form pointing to the other page.

## Functional Requiments
- The `/login` page displays a login form; the `/signup` page displays a signup form.
- Both forms contain an email input, a password input and a submit button.
- The submit button reads "Log In" on the login form and "Sign Up" on the signup form.
- The password field has an icon button that toggles between hiding and revealing the password. The icon reflects the current state (e.g. eye vs. eye-off) and the button has an accessible label.
- The password is hidden by default.
- Each form has a clearly visible link to switch to the other form (e.g. "Don't have an account? Sign up" on login, "Already have an account? Log in" on signup).
- On submit, the form logs the entered email and password to the console and does not navigate or reload the page.
- Fields are labelled and use appropriate input types and autocomplete hints for email and password (current-password on login, new-password on signup).
- Basic required-field and email-format validation is handled before submission.
- The forms are visually consistent with the existing app styling and reuse shared layout classes where possible.
- The `/login` route is added, since it does not currently exist.
- Responsive design that works on mobile and desktop

## Figma Design Reference (only if referenced)
- File: N/A
- Component name: N/A
- Key visual constraints: N/A

## Possible Edge Cases
- Submitting with empty email and/or password.
- Invalid email format.
- Toggling password visibility while text is already entered; the value and cursor focus should be preserved.
- Switching between login and signup should not carry over entered values unexpectedly.
- Double-clicking the submit button logs twice.
- Very long email or password values breaking the layout.
- Keyboard-only users: the toggle and submit button must be reachable and operable via keyboard, and Enter in a field submits the form.
- Logging a plain-text password to the console is acceptable only as temporary placeholder behaviour.

## Acceptance Criteria
- Visiting `/login` shows a form with email, password, a visibility toggle and a "Log In" button.
- Visiting `/signup` shows a form with email, password, a visibility toggle and a "Sign Up" button.
- Clicking the toggle switches the password between hidden and visible, and the icon updates accordingly.
- Submitting a valid form logs the entered details to the console and does not reload or navigate.
- Submitting an invalid or empty form does not log and shows a validation message.
- The link on each form navigates to the other form's page.
- The forms are usable at mobile and desktop widths and with keyboard only.

## Open Questions
- Should the signup form include a confirm-password field or a display name, or only email and password? Include a confirm-password field.
- Should the password be logged in full during this placeholder phase, or masked? Masked.
- Should validation messages be native browser validation or custom inline messages? custom inline messages.
- Should there be a minimum password length rule on signup? No.
- Should the two forms be one shared component driven by a mode, or two separate components? two separate components.

## Testing Guidelines
Create a test file(s) in the ./tests folder for the new feature, and create meaningful tests for the following cases, without going too heavy:
- Login form renders email, password and a "Log In" button; signup form renders the same with a "Sign Up" button.
- The password input is hidden by default and the toggle switches it between hidden and visible.
- Submitting a valid form logs the entered email and password to the console.
- Submitting with empty or invalid values does not log to the console.
- Each form includes a link to the other form with the correct destination.
