# Spec for Expired Heist Card

branch: claude/feature/expired-heist-card

figma_component (if used): Expired Heist Card (node 34:13)

## Summary
Add an `ExpiredHeistCard` component and use it on the Heists page (`app/(dashboard)/heists/page.tsx`) to replace the plain bulleted list under "All Expired Heists". Each expired heist is shown as a wide, compact card that makes clear whether the heist failed or succeeded, who it was assigned to, who assigned it, and when it expired. While expired heists load, matching skeleton rows are shown, and an empty message is shown when there are none, consistent with the other two sections.

## Functional Requiments
- Create a new `ExpiredHeistCard` component that takes a single `Heist` and renders it as a full-width horizontal card.
- The card shows, in the top row: a red "failed" status icon, the heist title, the expiry date, and a "FAILED" badge. The title sits on the left; the date and badge sit on the right.
- The card shows, in the bottom row: "To: @<assignee handle>" and "By: @<creator handle>", each preceded by a small user icon.
- The expiry date is formatted like "Nov 28, 03:30 PM" and is preceded by a small calendar icon.
- The heist title links to the heist details page (`/heists/[id]`), like `HeistCard`. There are no other buttons or click behaviour.
- The card is status-aware: a failed heist shows a red circle-X and a "FAILED" badge; a successful heist shows a green check and a "SUCCESS" badge.
- Replace the `<ul>` of titles in the "All Expired Heists" section with a vertical list of `ExpiredHeistCard`s.
- Show a loading state (skeleton rows shaped like the card) while expired heists are loading, and an empty-state message (e.g. "No expired heists.") when there are none, mirroring the existing `HeistGrid` behaviour for the other sections.
- Keep the section heading, and style it consistently with the other sections (icon plus title) if appropriate.
- Follow the project component convention: its own folder with component, CSS module and index re-export. Provide a matching skeleton component.

## Figma Design Reference (only if referenced)
- File: https://www.figma.com/design/GYXmt8nuXzOgBj9niET3Kx/POCKET-HEIST?node-id=34-13&m=dev
- Component name: Expired Heist Card
- Key visual constraints:
  - Wide desktop card of about 771 × 86 px with about 17 px inner padding. Two stacked rows with an 8 px gap: row 1 is 24 px tall, row 2 is 20 px tall.
  - Row 1: 16 px status icon, 12 px gap, then the title. Date and "FAILED" badge are right-aligned, 16 px apart.
  - Row 2: "To:" and "By:" items 16 px apart; each has a 12 px icon followed by text with a 6 px gap.
  - Typography (estimated, not exact tokens): title about 16 px white; date and meta about 14 px muted gray; badge about 12 px uppercase with letter spacing.
  - Colors (estimated): dark navy card background with a subtle 1 px border; handles in the primary purple (#C27AFF); error red (#FF6467) for the status icon and the "FAILED" badge text, border and faint tint. Map these to existing project CSS variables.
  - Rounded corners (about 8 px); small outlined pill badge (about 62 × 22 px). No shadows.
  - Icons are Lucide-style outline icons: circle-X (red), calendar, user.
  - Exact values should be confirmed in Figma Dev Mode, as the design lookup returned no bound variables.

## Possible Edge Cases
- Very long titles: must not break the layout (truncate with ellipsis on a single line).
- Narrow/mobile widths: the design only shows desktop, so the date and badge group needs a sensible wrap or stack and the card must not overflow horizontally.
- Missing or unresolved assignee/creator handle: show a graceful fallback rather than "@undefined".
- Invalid or missing expiry date: avoid rendering "Invalid Date".
- Large numbers of expired heists: the list should remain readable and scrollable as part of the page.
- Loading finishes with zero results: the empty message must appear rather than a blank section.

## Acceptance Criteria
- The "All Expired Heists" section renders one card per expired heist instead of a plain list.
- Each card displays the title, formatted expiry date, "FAILED" badge, "To:" handle and "By:" handle, matching the Figma layout and colors.
- Skeleton cards appear while loading, and an empty message appears when there are no expired heists.
- Long titles truncate and the layout holds at narrow widths.
- Decorative icons are hidden from assistive technology, and the failed status is conveyed by text (the "FAILED" badge), not by color alone.
- Colors and text contrast meet accessibility guidelines.
- The component follows the project's folder, CSS Modules and `@/` import conventions.

## Open Questions
- Which date field represents the expiry shown on the card, and should the time use the viewer's local timezone? The deadline field.
- Should the section heading get an icon like the other two sections? Yes
- What should the narrow-screen layout look like, since Figma only shows desktop? You decide.
- Should the card ever become interactive (e.g. link to the heist detail page)? Yes: the title links to the details page.
- The expired query also returns successful heists. How should they look? Status-aware: green check and "SUCCESS" badge.
- Heading icon: `History`.

## Testing Guidelines
Create a test file(s) in the ./tests folder for the new feature, and create meaningful tests for the following cases, without going too heavy:
- `ExpiredHeistCard` renders the title, formatted date, "FAILED" badge, and the "To:" and "By:" handles from a heist.
- Long title and missing handle/invalid date cases render without crashing and show sensible fallbacks.
- The Heists page shows skeletons while loading, cards when data exists, and the empty message when there are no expired heists.
