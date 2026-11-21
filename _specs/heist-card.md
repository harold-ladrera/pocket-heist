# Spec for Heist Card

branch: claude/feature/heist-card

figma_component (if used): Heist Card (node 6068:55)

## Summary
Create a reusable `HeistCard` component that presents a single heist, and a matching `HeistCardSkeleton` placeholder. Show the cards on the `/heists` page in a 3-column grid for the "Your Active Heists" and "Heists You've Assigned" sections only. The expired heists section is not part of this feature and keeps its current title-only list. Each card's title links to the heist details page (`/heists/:id`). The details page itself gets no new content in this feature. While heists are loading, skeleton cards are shown in the same grid layout.

## Functional Requiments
- Add a `HeistCard` component that takes a heist (using the existing `Heist` type) and displays:
  - The heist title, as a link to `/heists/:id`.
  - A clock icon pinned to the top-right of the title row (decorative).
  - Recipient: a person icon, the label "To:", and the assignee's codename prefixed with `@`.
  - Author: a person icon, the label "By:", and the creator's codename prefixed with `@`.
  - Deadline: a calendar icon, the deadline formatted like "Dec 5, 05:00 PM", a "•" separator, and a time-left string.
- The time-left string is a countdown such as "4h 42m", "1d 0h" or "2d 0h", and shows "Overdue" once the deadline has passed.
- Add a `HeistCardSkeleton` component that mimics the card's shape and size (title row plus three meta rows) with placeholder blocks, and is marked as busy/loading for assistive technology.
- On the `/heists` page:
  - "Your Active Heists" renders a `HeistCard` for each active heist.
  - "Heists You've Assigned" renders a `HeistCard` for each assigned heist.
  - Both sections use a 3-column grid with a 16px gap.
  - While a section's heists are still loading, show skeleton cards in the same grid instead.
  - The "All Expired Heists" section is left unchanged and no cards are shown for expired heists.
- To tell "loading" apart from "no heists", the `useHeists` hook returns `{ heists, loading }` instead of a bare array; the page and existing tests are updated to match.
- Each of the Active and Assigned sections shows a short empty-state message when it has no heists (e.g. "No active heists right now." and "You haven't assigned any heists.").
- The grid is responsive: 3 columns on large screens, 2 on tablet, 1 on mobile.
- Section headings use the Figma design (24px icon, then 16px white text; clock for Active, target for Assigned), with 24px between the heading and its grid.
- The details route `/heists/[id]` must be reachable from the card link, but no new content is added to that page.
- Follow project conventions: component folder in `components/<Name>/` with `.tsx`, `.module.css` and `index.ts`; styling via CSS Modules and `@apply` rather than multiple inline Tailwind classes; icons from `lucide-react`; no new dependencies.

## Figma Design Reference (only if referenced)
- File: https://www.figma.com/design/GYXmt8nuXzOgBj9niET3Kx/POCKET-HEIST?node-id=6068-55&m=dev
- Component name: Heist Card
- Key visual constraints:
  - Card is about 378px wide by 178px tall in the design, a vertical flex column with 12px gap and about 21px padding.
  - Background `#101828` (`--dark-bg`), 1px border `#1e2939`, 10px radius, no shadow.
  - Font is Inter, regular. Title is 16px/24px white. Meta rows are 14px/20px with 8px gap between rows. Labels and dates are gray `#99a1af`.
  - Recipient handle uses `--primary` (`#C27AFF`), author handle uses `--secondary` (`#FB64B6`), and the time-left text and clock icon use `--primary`.
  - Icons are lucide: 12px (user, calendar) in meta rows, 16px (clock) in the title row.
  - The design shows 2 columns, but this feature uses 3 columns per the request. The title wraps to 1 or 2 lines, so card height varies in the design. No hover state and no skeleton variant are designed.

## Possible Edge Cases
- Very long titles: wrap to multiple lines (or truncate) without breaking the card layout.
- Titles of different lengths produce cards of different heights in the same row.
- Deadline passing while the page is open: the time-left text could become stale (see open questions).
- Fewer than 3 heists in a section: cards keep their column width and do not stretch to fill the row.
- Zero heists in a section after loading: no cards and no skeletons are shown, only a short empty-state message for that section.
- Loading finishes very quickly, causing a flash of skeletons.
- No logged-in user: `useHeists` returns nothing, so the page should not show skeletons forever.
- Firestore query error: loading ends and the section shows no cards.
- Missing or malformed data (for example a missing codename or deadline): the card should not crash.
- Narrow screens: a fixed 3-column grid may be too cramped on tablets and phones (see open questions).
- Heists where the user is both creator and assignee appear in both sections.

## Acceptance Criteria
- `HeistCard` shows the title, "To:" recipient, "By:" author, formatted deadline and time-left for a given heist.
- The title is a link to `/heists/<id>`, and navigating to it loads the existing details page.
- The time-left reads "Overdue" when the deadline is in the past and a countdown otherwise.
- `HeistCardSkeleton` renders with the same layout footprint as a card and is exposed as busy/loading.
- On `/heists`, active and assigned heists appear as cards in a 3-column grid with a 16px gap.
- Skeleton cards appear in the same grid while data is loading, then are replaced by the real cards.
- Expired heists are not shown as cards.
- Visual styling matches the Figma design (colors, typography, spacing, radius, border).
- No new dependencies are added, no console errors appear, and existing tests continue to pass.

## Open Questions
- Should the grid be responsive (e.g., 2 columns on tablet, 1 on mobile)? Yes.
- How many skeleton cards should be shown per section while loading? Assumed 3 (one row).
- Should the whole card be clickable, or only the title? Assumed only the title, as requested.
- Should there be an empty state message when no heists exist? Yes.
- What determines if a heist is "assigned" vs "active"? assigned if created by user, active if created for current user.

## Testing Guidelines
Create a test file(s) in the ./tests folder for the new feature, and create meaningful tests for the following cases, without going too heavy:
- `HeistCard` renders the title, the "To:" and "By:" codenames with `@` prefix, and the formatted deadline.
- `HeistCard` title links to `/heists/<id>`.
- `HeistCard` shows a countdown for a future deadline and "Overdue" for a past deadline.
- `HeistCardSkeleton` renders and is marked busy/loading.
- The `/heists` page shows skeleton cards while loading and heist cards once loaded (mock `useHeists`).
- The `/heists` page renders cards for active and assigned heists but not for expired heists.
