# Plan: Heist Card + Skeleton on /heists

Spec: `_specs/heist-card.md` · Branch: `claude/feature/heist-card` (already created)

## Context
`/heists` currently shows each heist as a bare `<li>` title. This feature adds a designed `HeistCard` (Figma node 6068:55) and a `HeistCardSkeleton`, shows them in a responsive grid (3 / 2 / 1 columns) for the Active and Assigned sections, links titles to `/heists/:id`, and adds an empty state. Expired stays a title-only list. The `/heists/[id]` page is untouched.

Decisions made with the user:
- `useHeists` returns `{ heists, loading }` (not a bare array).
- Empty state is short text per section.
- Grid is responsive; 3 skeletons per section while loading.
- Only the title is a link (not the whole card).

## Steps (TDD per `/component` workflow: tests first, then code)

Before writing code, check docs via Context7 (CLAUDE.md rule) for `next/link` and `lucide-react` icon names (`Clock`, `Target`, `User`, `Calendar`).

### 1. Time helpers — `lib/heistTime.ts` (new)
- `formatDeadline(date)` -> "Dec 5, 05:00 PM" (`toLocaleString("en-US", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })`, no new deps).
- `getTimeLeft(deadline, now = new Date())` -> "Overdue" when `<= 0`; `"<d>d <h>h"` when >= 1 day; else `"<h>h <m>m"`.
- `now` is a parameter so tests are deterministic. Tests: `tests/lib/heistTime.test.ts`.

### 2. `useHeists` loading state — `hooks/useHeists.ts`
- Return `{ heists, loading }`. `loading = key !== null && result.key !== key`; when `key === null` (no user) `loading` is false and `heists` is `[]`. The query-error path already sets `heists: []` for the key, so loading ends.
- Update `tests/hooks/useHeists.test.tsx` to the new return shape and add: loading true before first snapshot, false after; false with no user.

### 3. `HeistCardSkeleton` — `components/HeistCardSkeleton/` (new)
- `HeistCardSkeleton.tsx`, `.module.css`, `index.ts` (re-export default, per convention).
- Same footprint as the card: title-row line + 3 meta lines, `animate-pulse` blocks. Reuse the look of `components/Skeleton/Skeleton.module.css` (`bg-lighter`, `rounded-md`, `animate-pulse`). Root has `aria-busy="true"` and `aria-label="Loading"`.
- Test: `tests/components/HeistCardSkeleton.test.tsx`.

### 4. `HeistCard` — `components/HeistCard/` (new)
- Props: `heist: Heist` (from `@/types/firestore`).
- Layout: title row (`next/link` to `/heists/${heist.id}` + decorative `Clock` 16px, `aria-hidden`), then 3 meta rows: `User` "To:" `@assignedToCodename` (primary), `User` "By:" `@createdByCodename` (secondary), `Calendar` date • time-left (time-left in primary).
- Styles in `HeistCard.module.css` using `@apply` and theme tokens (`bg-lighter`, `border-[#1e2939]`, `rounded-[10px]`, `text-body`, `text-primary`, `text-secondary`); start file with `@reference "../../app/globals.css";` like `Skeleton.module.css`. Padding ~21px, 12px gap, 8px meta gap, 14px/20px meta text, 16px/24px title.
- Long titles wrap; guard against missing codename/deadline so the card never throws.
- Test: `tests/components/HeistCard.test.tsx` (title + `@` handles + formatted deadline, link href, future countdown vs "Overdue" using fake timers or a fixed deadline relative to now).

### 5. Page — `app/(dashboard)/heists/page.tsx`
- Destructure `{ heists, loading }` from each `useHeists` call (expired uses only `heists`).
- Active / Assigned sections: heading row (24px `Clock` / `Target` icon + 16px white text), then:
  - `loading` -> 3 x `<HeistCardSkeleton />` in the grid
  - else empty -> muted text ("No active heists right now." / "You haven't assigned any heists.")
  - else -> `<HeistCard>` per heist in the grid
- Keep the `active-heists`, `assigned-heists`, `expired-heists` wrapper classes (existing tests rely on them). Expired section keeps its title `<ul>`.
- Add shared classes to `app/globals.css` (per project convention, via `@apply`): `.heist-grid` (`grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3`), `.heist-section-title` (icon + heading row, `mb-6`), `.heist-empty`, plus vertical spacing between sections (~48px).
- Note: `.page-content` has `min-w-2xl`, so true single-column mobile layout is limited by that min-width; leave as is unless it looks wrong in the browser.
- Update `tests/app/HeistsPage.test.tsx`: mock returns `{ heists, loading }`, use full `Heist` objects, assert cards for active/assigned, titles link to `/heists/<id>`, skeletons when `loading`, empty-state text, expired shows no cards.

### 6. Spec housekeeping — `_specs/heist-card.md`
- The edge case "Zero heists ... no empty state" contradicts the user's edit (empty state wanted); change it to describe the empty-state message. Add the `{ heists, loading }` hook decision to Open Questions/Requirements.

## Verification
- `npx vitest run` passes (new + updated tests).
- `npm run lint` and `npm run build` (type check) are clean.
- `npm run dev`, log in, open `/heists`: skeletons flash then cards appear; create a heist at `/heists/create` and confirm it shows as a card; title click goes to `/heists/<id>` and shows the unchanged "Heist Details" page; empty sections show their message; resize to check 3 -> 2 -> 1 columns; compare card against the Figma frame (colors, radius, spacing). Confirm no console errors.
