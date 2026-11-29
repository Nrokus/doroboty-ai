# Event Scout: PostHog page views and clicks on production

Date: 2026-11-28. Branch: `main` (after Deploy Pilot). Course quest: Event Scout. Production: https://doroboty-ai-ten.vercel.app/.

## Intent

See a production page view and a click in PostHog (EU project). The project had deliberately removed analytics (FEATURES SYS-03, "no external runtime requests"); the owner decided on 2026-11-28 to add it in a limited, production-only form.

## Decisions

- Production only: the library loads only when the build has `VITE_POSTHOG_KEY` and `VITE_POSTHOG_HOST` (set on Vercel). Local development, tests and the e2e "no external requests" checks are unchanged.
- Page views per hash route (route path without query) from the router; autocapture of clicks on links and buttons only.
- No cookies or browser storage (memory persistence), no session recording, surveys, flags, remote config or remote scripts (`module.no-external`).
- Private areas are marked `ph-no-capture`: application records and forms, profile view/form, person cards, employer job and company forms, application lists. Typed values are never sent.
- Privacy page states what is sent when analytics is enabled.
- Read only `VITE_POSTHOG_KEY` and `VITE_POSTHOG_HOST` by name. The first production build passed `import.meta.env` as a whole, so Vite inlined all Vercel system variables (Git author name/login, deployment and project IDs) into the public bundle; fixed 2026-11-29.

## Acceptance criteria

1. Without the variables, the build sends nothing and existing browser journeys pass.
2. With the variables, a visit produces `$pageview` per route and a link/button click produces `$autocapture` with its text.
3. Text typed into the application form and clicks inside `ph-no-capture` areas are not sent; no cookies or PostHog storage keys.
4. On production, the owner sees a fresh Pageview and Autocapture in PostHog → Activity → Live.

## Evidence

Local verification with a test key and intercepted PostHog requests (no data sent to a real project), plus the production check, are reported in the session and in the readiness report.
