# One-link entry to the contribution prototype

Date: 2026-12-07. Purpose: course assessment; reviewers open many submissions and must not need setup steps.

## Intent

The contribution sentences were visible only after loading a scenario in settings. Make them available from the first visit and from a single link.

## Acceptance criteria

1. A browser without a save starts with the prepared scenario; reset returns to it.
2. `/#/pokaz` opens the BrightLabs candidate list as Karolina Wiśniewska, with a short explanation; the homepage links to it.
3. An older save keeps its own changes; only missing prepared records are added. An unreadable save stays untouched.
4. Prepared sentences remain labelled as prepared, not model output. Candidates still do not see them.
5. Works at 375 px and desktop, with no WCAG A/AA axe violations.

Design: existing Button, Notice and Link primitives in the Poster People host theme; no new styles.

## Evidence (2026-12-07, Windows 11, system Chrome)

Passed: format check, lint, typecheck, 38 unit tests, packet verification, build and 36 browser tests, including three new ones. Two browser tests ("same local PDF") fail only because the system Chrome PDF viewer requests its own resources (known local limit). `design-system:check` was not run (needs Node 24). Desktop and 390 px screenshots reviewed.
