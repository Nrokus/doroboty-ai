# Ink and yellow host palette

Date: 2026-12-08. Decision: the project owner asked to replace pink and approved ink actions with a yellow accent.

## Scope

- Primary actions: ink with white labels. Brand mark, person avatar and small accents: yellow.
- The candidate's own part (cell and quote mark) is yellow everywhere; the team's part stays neutral.
- Salary facts and hover feedback: warm neutral, so yellow keeps its meaning next to content.
- Favicon follows the palette. Match Score bands and the immutable kit are unchanged; the people illustration keeps its pink sweater.

This deliberately departs from the kit's pink action role in the host layer only.

## Acceptance criteria

No pink in host styles; labels pass WCAG AA contrast in resting and hover states; existing journeys pass.

## Evidence (2026-12-08, Windows 11, system Chrome)

Passed: format check, lint, typecheck, 40 unit tests, build and 46 browser tests, including a new resting/hover check. The two "same local PDF" tests fail only on system Chrome (known local limit); `design-system:check` was not run (needs Node 24). An axe WCAG A/AA pass over twelve routes found one issue, which predates this change: ink on red in the reset button.
