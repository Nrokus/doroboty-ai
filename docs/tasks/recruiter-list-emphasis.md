# Recruiter list: emphasize the contribution pair

Date: 2026-12-07. Purpose: a recruiter should spot the contribution sentence and compare neighbours quickly.

## Scope

- ContributionSentence (list and detail): one contoured pair, pale pink own part, white team part.
- Application list cards: compact header with a stage pill; employer cards add a "Zobacz aplikację" action.
- Sidebar person block: plain top/bottom rules instead of a shadow that left a stray right edge.

Existing Poster People colors, radii and primitives only; no new tokens. All candidates get the same emphasis: no ranking, sorting or score change.

## Acceptance criteria

1. At 1280x900 the sentences of the first two candidates are fully visible from `/#/pokaz`, with cells side by side.
2. Cells stack without clipping or overflow at 390 and 320 px and in the narrower detail sheet.
3. No WCAG A/AA axe violations; existing journeys still pass.

## Evidence (2026-12-07, Windows 11, system Chrome)

Passed: format check, lint, typecheck, 38 unit tests, build and 37 browser tests, including the new comparison test. The two "same local PDF" tests fail only on system Chrome (known local limit). `design-system:check` was not run (needs Node 24). Screenshots reviewed at 1280x900 and 390 px.

## Follow-up (2026-12-08)

Stage pills no longer use pale pink, so on recruiter records it marks only the candidate's own part. Candidate names use the display face; sentences start with a capital (CSS only, data unchanged); the reviewer hint is shorter and the top bar lower on phones. Match Score is deliberately unchanged: the planned A/B test varies only the contribution sentence.
