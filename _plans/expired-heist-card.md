# Plan: Expired Heist Card

## Context
The "All Expired Heists" section on `app/(dashboard)/heists/page.tsx` is a bare `<ul>` of titles with no loading/empty state. Spec `_specs/expired-heist-card.md` (branch `claude/feature/expired-heist-card`) calls for a Figma-based wide card (node 34:13), matching skeleton, empty state and heading icon. Decisions made with the user:
- **Status-aware**: `finalStatus: "failure"` → red `CircleX` + "FAILED"; `"success"` → green `CircleCheck` + "SUCCESS" (`--color-success`). (The expired query returns both.)
- **Title is a link** to `/heists/${id}` (like `HeistCard`); the spec's "display-only" line gets updated.
- Heading icon: `History` (lucide).
- Date = `deadline`, local time, via existing `formatDeadline`.
- Narrow layout (my call): below `sm`, row 1 wraps so date + badge drop under the title; title truncates on one line.

## Files
**New**
- `components/ExpiredHeistCard/{ExpiredHeistCard.tsx, ExpiredHeistCard.module.css, index.ts}`
- `components/ExpiredHeistCardSkeleton/{...same 3 files}` (root `aria-busy="true" aria-label="Loading"`)
- `tests/components/ExpiredHeistCard.test.tsx`, `tests/components/ExpiredHeistCardSkeleton.test.tsx`

**Modified**
- `app/(dashboard)/heists/page.tsx`: replace `<ul>` with a loading/empty/list renderer (new `ExpiredHeistList`, or generalise `HeistGrid`), add `History` heading with `heist-section-title`.
- `app/globals.css` (~lines 106–118): add `.heist-list` (`flex flex-col gap-4`) next to `.heist-grid`.
- `tests/app/HeistsPage.test.tsx`: rewrite the test "keeps expired heists as a plain title list without cards" (it will break); add expired empty-state and skeleton cases scoped via `within(container.querySelector('.expired-heists'))`.
- `_specs/expired-heist-card.md`: reconcile display-only vs. link; record resolved questions.

## Reuse
- Pattern/structure: `components/HeistCard/HeistCard.tsx` + `.module.css` (`@reference "../../app/globals.css"`, `@apply`, `article` root, `next/link` title, `aria-hidden` Lucide icons at size 12).
- `formatDeadline` from `@/lib/heistTime` (returns `""` on invalid, so the card shows the fallback "Unknown date").
- Skeleton: mirror `components/HeistCardSkeleton` (`animate-pulse`, `bg-[#1e2939]`).
- Types: `Heist` from `@/types/firestore` (`title`, `assignedToCodename`, `createdByCodename`, `deadline`, `finalStatus`).
- Colors: `--color-primary` (handles), `--color-error`, `--color-success`, `--color-body`, `--color-lighter`; border `#1e2939` as in HeistCard. Per CLAUDE.md, combine Tailwind in `@apply` classes, not in JSX.

## Implementation steps (TDD, per `/component`)
1. Write card tests, then the component: article; row 1 = status icon (16px) + title link (`truncate`, `min-w-0`) + right group (Calendar 12px + date, status badge pill with uppercase text); row 2 = `To: @x`, `By: @y` with `User` icons. Fallbacks: missing codename → "Unknown", invalid date → "Unknown date". Status conveyed by badge text, icons `aria-hidden`.
2. Skeleton + test.
3. Page: loading → 3 skeleton rows; empty → `<p className="heist-empty">No expired heists.</p>`; else `.heist-list` of cards. Keep the `.expired-heists` wrapper class.
4. Update page tests and spec.
5. Confirm Figma values (radius ~8px, 17px padding, 771×86) in Dev Mode; adjust CSS.

## Verification
- `npx vitest run` (new component tests + updated `HeistsPage.test.tsx`), `npm run lint`, `npm run build`.
- `npm run dev`: view `/heists` at desktop and ~375px widths; check loading, empty, long-title truncation, success vs failure cards, link navigation to `/heists/[id]`.
- Run the `/code-review` command (a11y + code-quality reviewers) before committing.
