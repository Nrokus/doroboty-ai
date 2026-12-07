# Release runbook (Vercel, course demo)

Scope: the static prototype built from `dist/` and published on Vercel (Hobby plan) for AIPH3 course participants, the instructor and a few testers. All data is synthetic and stays in each visitor's browser (localStorage). There is no server, database or account; the only external runtime service is optional PostHog analytics in production. Readiness report: [production-readiness.html](production-readiness.html).

Owner and incident contact: the project owner, reachable through the course channel. Share the demo link together with that channel so testers know where to report problems.

## Before publishing

1. Commit the version to publish; the working tree must be clean.
2. Run `./scripts/verify` and record the result. Browser journeys need Playwright Chromium; if it is not provisioned, report that instead of claiming the gate passed.
3. Go through [release pitfalls](learnings/release-pitfalls.md): checks for mistakes that already happened here (leaked build variables, secrets, line endings, analytics privacy, deployed version).
4. Vercel builds from Git with `vercel.json`: `npm ci`, `npm run build`, output `dist/`. Node.js comes from `package.json` `engines` (24–26; `.nvmrc` pins 24 locally).

## Smoke check right after publishing

Open the production URL in a fresh private window, then on a phone-width window (about 390 px):

1. Home page loads with the illustration; no error screen. `/#/pokaz` opens the candidate list with the contribution sentences.
2. `/#/oferty` lists jobs; open `AI Product Manager`.
3. Choose `Anna Kowalska` on `/#/auth/sign-in`, apply to that job and confirm "Aplikacja została wysłana".
4. Open the CV from the profile; the PDF opens or downloads.
5. Choose `Karolina Wiśniewska`, open `Kandydaci`, open Anna's application and record "W przeglądzie"; reload and confirm the stage is kept.
6. Settings: export data, then reset the scenario.
7. The address uses `https://`. A deep link such as `/#/app/kandydaci` opened in a new tab works.

Record the date, URL, deployment ID and the result in the readiness report.

## Finding errors

- Build and deployment failures: Vercel dashboard → project → Deployments → the deployment → Build Logs.
- Runtime problems come from tester reports through the course channel; ask for the URL, steps, browser and a screenshot, never personal data. PostHog (below) shows page views and clicks only; it does not collect errors or recordings.
- A tester's broken local data is recoverable on the settings page: download the previous save, import a valid export or reset the scenario.

## Analytics (PostHog)

Production only. Vercel → project → Settings → Environment Variables, environment Production:

- `VITE_POSTHOG_KEY`: the PostHog project API key (`phc_…`, a public client key).
- `VITE_POSTHOG_HOST`: `https://eu.i.posthog.com`.

Vite reads them at build time, so redeploy after any change. Without them the build sends nothing. Check in PostHog → Activity → Live: `$pageview` per visited route and `$autocapture` for link/button clicks. Privacy limits are described in FEATURES.md SYS-03 and on `/#/polityka-prywatnosci`. To turn analytics off, delete the variables and redeploy.

## Rolling back

Vercel docs: [Instant Rollback](https://vercel.com/docs/instant-rollback). On the Hobby plan Instant Rollback returns only to the immediately previous production deployment.

1. Vercel dashboard → project → the production deployment → Instant Rollback (or `vercel rollback`).
2. Rollback switches the domain to an earlier deployment without rebuilding. Vercel then stops assigning new production deployments to the domain automatically; after the fix, promote the new deployment (dashboard Promote, or `vercel promote`).
3. For an older version, or after the first deployment: revert the commit in Git, push, and let Vercel build it; or disable the deployment if nothing earlier works.

Data needs no rollback: nothing is stored on the server. Saves in testers' browsers are versioned and validated; a save from a newer version that an older version cannot read is left untouched, not overwritten.

## Recovery steps

1. Confirm the report (URL, steps, browser).
2. If the latest deployment broke the main journey, roll back (above) and tell the course channel.
3. Reproduce locally with `npm ci` and `npm run dev`, fix, run `./scripts/verify`, commit and deploy again.
4. Repeat the smoke check and update the readiness report.
