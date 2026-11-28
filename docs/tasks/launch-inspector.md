# Launch Inspector: production readiness before the Vercel release

Date: 2026-11-28. Branch: `case-forge-contribution`. Course quest: Launch Inspector. Skill: production-readiness (Superhero Skills 1.17.0), report in [docs/production-readiness.html](../production-readiness.html).

## Intent

Check the prototype before it is shared and fix what would break after publication. Context agreed with the owner: Vercel Hobby, static `dist/`; audience is the course and a few testers; synthetic data only, kept in the visitor's localStorage; the owner handles incidents through the course channel.

## Findings of the first audit (12/19 preparation requirements)

- Observed data loss with two open tabs: each tab kept its own copy and saved the whole state, so an action in an older tab removed an application submitted in another tab.
- `./scripts/verify` failed locally because the checkout has CRLF working files (`core.autocrlf=true`, no `.gitattributes`) while the checks compare LF content.
- No pinned Vercel install/build configuration; no smoke, rollback, recovery or error-finding plan; incident owner not confirmed.

## Changes

1. `src/features/prototype/store.tsx`: adopt a valid state saved by another tab (storage event) before the next save; keep the tab's own selected person while it exists; ignore unreadable values. FEATURES.md SYS-09 updated. E2E test "a second open tab adopts saved changes" (fails without the fix, passes with it).
2. `.gitattributes`: `* text=auto eol=lf`, so working files match the repository on Windows.
3. `vercel.json`: `npm ci`, `npm run build`, `dist`.
4. `docs/release.md`: smoke check, rollback (Hobby: previous deployment only), recovery, where errors are found.

## Acceptance criteria

- The two-tab scenario keeps both tabs' changes; existing journeys still pass.
- `./scripts/verify` result reported as it actually ran.
- The refreshed readiness report shows no unresolved preparation blockers, or names the remaining owner and step.

Out of scope: deployment, telemetry, image optimisation (people.png 1.5 MB is a recommendation).

## Actual evidence

Recorded in the readiness report and in the final message of the session.
