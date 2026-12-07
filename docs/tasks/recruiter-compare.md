# Recruiter comparison and decision redesign

Date: 2026-12-08. Branch: `recruiter-compare`.

## Scope

1. Pick two or three candidates and compare them side by side.
2. Employer detail: materials left, a decision panel that stays in view right.
3. Own and team parts point at their own quote in the answer (hover, or a button for keyboard and touch).
4. Initials instead of photos: appearance must not enter the comparison, and Polish labor law does not let an employer require a photo.
5. Lighter contribution cells without contours.
6. Homepage example: choose by score, then see contributions. No right answer, nothing saved.
7. Short movement on appearance, off under reduced motion; visible confirmation of a saved stage.

Out of scope: ranking, "better/worse" colors, Match Score changes, photos, any model call.

## Data

`contribution.teamQuote` is optional and must be part of `quote`. Version-1 saves still load. Opening `/#/pokaz` refreshes prepared sentences only on unedited prepared applications.

## Acceptance criteria

Existing journeys pass; comparison respects role and company; no WCAG A/AA axe violations on list comparison, detail and homepage; no overflow at 320 px; the decision is visible at 1280x900 without scrolling.

## Evidence (2026-12-08, Windows 11, system Chrome)

Passed: format check, lint, typecheck, 40 unit tests, build and 45 browser tests, including eight new ones. The two "same local PDF" tests fail only on system Chrome (known local limit). `design-system:check` was not run (needs Node 24). Screenshots reviewed at 1280 and 390 px.
