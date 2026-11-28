# Contribution sentence for the employer ("Sam / Zespół")

Date: 2026-11-15. Branch: `case-forge-contribution`. Course quest: Case Forge.

## Intent

A recruiter comparing applications with similar Match Scores cannot tell who did the work and who supported a team. Show, next to the unchanged Match Score, a short sentence about the candidate's role in the project described in the application, with the quote that supports it.

Source of the decision: participant discovery (CSV analysis and eight interviews) and the Supersprint decision. In the historical data, applications describing own contribution ended with "continue" after the first conversation in 41.0% of cases and supporting roles in 19.9%; Match Score did not separate them.

## Scope

- Employer list `/#/app/kandydaci`: the sentence in each row, without the quote (the list stays light).
- Employer detail `/#/app/kandydaci/:id`: the sentence above the submitted answer, with the quote marked inside the answer.
- A loadable prepared scenario with several applications to one job and close scores.
- The candidate never sees the sentence.

Out of scope: any model call, automatic classification of free text, ranking or sorting by the sentence, changes to Match Score, the 60-second recording layer.

## Simulation boundary

The sentence is a prepared value stored with prepared applications. No model produces it. An application submitted live in the prototype has no prepared sentence, and the UI says so instead of guessing. The UI labels the sentence as a prepared example.

## Acceptance criteria

1. An application with a prepared sentence shows "Sam" and "Zespół" with the supporting quote from the answer.
2. An application whose prepared analysis found no concrete role says so; an application with no prepared analysis says that; neither invents a split.
3. Match Score values and color bands are unchanged.
4. The employer can still record a stage decision and it survives reload.
5. Existing journeys (publish a job, apply, employer decision, import, export, reset) still pass.
6. A quote that is not part of the stored answer is rejected by state validation.
7. Version-1 saves without the new field still load.

## Verification plan

Unit tests for the model and scenario; the project gate `./scripts/verify`; manual desktop and mobile pass of the employer list and detail. Report what actually ran.

## Actual evidence (2026-11-15, Windows 11, Node 26.13.1)

Ran and passed: `npm run lint`, `npm run typecheck`, `npm test` (6 files, 32 tests, including the new scenario.test.ts), `npm run build`.

Ran and failed, also on the untouched baseline with these changes stashed: `npm run format:check` (149 files on the baseline, 140 with the changes), `npm run design-system:check` (“Agent-kit reference changed: .nvmrc”) and `npm run verify:packet`. This checkout has `core.autocrlf=true`, so files are checked out with CRLF line endings; that is the likely cause and it was not changed here. Because of these, `./scripts/verify` as a whole does not pass on this machine.

Not run: `npm run test:e2e`. Playwright Chromium is not provisioned and the project forbids installing it automatically.

Manual browser pass with the system Chrome driven through Playwright against `npm run dev`, at 1440x900 and 390x844: load the scenario from settings, enter as Karolina Wiśniewska, list shows four applications, open Jakub Wrona, the quote is marked in the answer, record “W przeglądzie” then “Zaproszenie na rozmowę”, reload, the stage is still “Zaproszenie na rozmowę”; the application without a role sentence shows its explicit statement; Marek Nowak as a candidate sees no sentence on his own application; no horizontal overflow at 390px. A console warning from Base UI about the existing “Importuj dane” label button appears on the settings page; it predates this change.

Not verified: keyboard-only pass, screen reader, human design acceptance against the Poster People reference, a test with a real recruiter.

## Review pass (2026-11-28)

Separate diff review before commit. Fixed: the new FEATURES.md rows reused existing IDs OPS-10/OPS-11 and are now OPS-12/OPS-13; RECORDS.md described boxed "Sam"/"Zespół" rows that do not match the implemented plain "Wkład własny"/"Wkład zespołu" rows; Prettier issues in three files (checked with `--end-of-line auto` because of CRLF checkout). Left as is: the unused `showQuote` prop and its `.contribution-quote` styles (documented as unused). Re-ran and passed: lint, typecheck, `npm test` (32 tests), build. Still not run: e2e (no Playwright Chromium), full `./scripts/verify` (fails on CRLF-related checks, also on baseline).
