# Plan: Auth forms on /login and /signup

Spec: `_specs/auth-forms.md` · Branch: `claude/feature/auth-forms` (already created)

## Context
`/login` and `/signup` are heading-only stubs. We need working forms (email, password with show/hide toggle, submit) that only `console.log` on submit, with an easy way to switch between them. No backend/auth yet.

Decisions already made in the spec's Open Questions:
- Signup adds a **confirm-password** field (no display name).
- Console log **masks** the password.
- **Custom inline** validation messages (not native browser validation).
- **No** minimum password length.
- Login and signup are **two separate components**.

Spec inconsistencies to resolve here: it says "/login route is added" but `app/(public)/login/page.tsx` already exists as a stub; and a requirement says log "email and password" while the answer says masked. Plan follows the answers (masked).

## Findings from exploration
- `app/layout.tsx` exists (CLAUDE.md is stale on this and on /login).
- Stubs: `app/(public)/login/page.tsx` (h1, function wrongly named `SignupPage`), `app/(public)/signup/page.tsx` (h2 `form-title`).
- Component convention: `components/<Name>/{Name.tsx, Name.module.css, index.ts}`; CSS modules start with `@reference "../../app/globals.css";` and use `@apply`. No component is a client component yet.
- `globals.css` has `.form-title`, `.btn`, `.center-content`, `.page-content`, theme colours (`primary`, `error`, `light`, `lighter`, `body`, `heading`). No input/label/error styles exist.
- `.page-content` has `min-w-2xl` (32rem), which overflows on mobile, so the auth pages should not use it.
- Tests: Vitest + RTL + `@testing-library/user-event` (already installed), under `tests/components/`. `next/link` renders fine in tests unmocked (see Navbar test). `lucide-react` is available for icons.

## Implementation (TDD: write each test file first, then the component)

### 1. `components/PasswordInput/` (shared, avoids duplicating the toggle across 3 fields)
- Client component. Props: `id`, `label`, `name`, `value`, `onChange`, `autoComplete`, `error?`.
- Renders label + input (`type` password/text by state, default hidden) + `type="button"` toggle with lucide `Eye`/`EyeOff`, `aria-label` "Show password"/"Hide password", `aria-pressed`.
- Toggling only flips `type`, so value and focus are preserved.
- Shows `error` as `role="alert"` text with `aria-invalid` and `aria-describedby` on the input.

### 2. `components/LoginForm/`
- Client component; controlled email + password state.
- On submit: `preventDefault`, validate (email required + simple format check, password required). If errors, set inline messages and do not log. Otherwise `console.log("Login submitted", { email, password: "*".repeat(password.length) })`.
- `<form noValidate>`, email `type="email"` `autoComplete="email"`, password uses `PasswordInput` with `autoComplete="current-password"`.
- Submit button "Log In" (`.btn`); below it a `next/link` "Don't have an account? Sign up" to `/signup`.

### 3. `components/SignupForm/`
- Same shape as LoginForm plus a confirm-password `PasswordInput` (`autoComplete="new-password"`), with a "Passwords do not match" error when it differs and a required error when empty. No length rule.
- Button "Sign Up"; link "Already have an account? Log in" to `/login`.
- Log: `console.log("Signup submitted", { email, password: masked })` (confirm password is not logged).

### 4. Pages
- `app/(public)/login/page.tsx`: rename function to `LoginPage`, keep h1 `form-title`, render `<LoginForm />`.
- `app/(public)/signup/page.tsx`: change h2 to h1, render `<SignupForm />`.
- Wrap in `center-content` plus a new `.auth-card` class instead of `page-content`.

### 5. Styles
- Add shared form classes to `app/globals.css` using `@apply` (per CLAUDE.md, no multi-utility classes in JSX): `.auth-card` (`w-full max-w-md mx-auto px-4`), `.form`, `.form-field`, `.form-label`, `.form-input`, `.form-error`, `.form-link`.
- `PasswordInput.module.css` holds only the toggle positioning inside the input wrapper.
- Long values: `min-w-0` / `w-full` on inputs so layout does not break.

## Tests (`tests/components/`, light coverage per spec)
- `PasswordInput.test.tsx`: hidden by default; toggle shows/hides and updates the accessible label; value preserved after toggling.
- `LoginForm.test.tsx`: renders email, password, "Log In" button; valid submit calls `console.log` once (spy) with masked password and not the raw one; empty/invalid email submit does not log and shows errors; link to `/signup` has correct `href`.
- `SignupForm.test.tsx`: renders email, password, confirm password, "Sign Up" button; valid submit logs masked; mismatched confirm does not log and shows error; link to `/login` has correct `href`.

## Out of scope
Real auth, redirects from `/`, navbar changes, updating the stale CLAUDE.md notes (can be a separate follow-up).

## Verification
1. `npx vitest run` — all new and existing tests pass.
2. `npm run lint` and `npm run build` — no errors (client components compile).
3. `npm run dev`, then manually at `/login` and `/signup`:
   - Toggle icon shows/hides each password field.
   - Empty and invalid submits show inline errors and log nothing; valid submit logs a masked password in the browser console with no reload.
   - The switch links go to the other page.
   - Check mobile width (~375px) for no horizontal scroll, and keyboard-only operation (Tab order, Enter submits).
