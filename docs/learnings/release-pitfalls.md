# Release pitfalls: check these before every publication

Date: 2026-11-29. Source: Launch Inspector, Deploy Pilot and Event Scout (Vercel + PostHog). Each entry is a mistake that actually happened in this project, with the check that catches it. Run the checks in addition to [the release runbook](../release.md) and `./scripts/verify`.

## Before pushing to `main`

1. **Build-time variables leak into the public bundle.** Passing `import.meta.env` as a whole (for example as a function argument) makes Vite inline every `VITE_*` value. Vercel also exposes its system variables with the framework prefix (`VITE_VERCEL_GIT_COMMIT_AUTHOR_NAME`, `..._AUTHOR_LOGIN`, project and deployment IDs), so the first PostHog build published the commit author's name. Fixed in `f33b70f`.
   - Read variables by name only: `import.meta.env.VITE_POSTHOG_KEY`.
   - Check: build with a fake system variable and search the output.
     `VITE_VERCEL_GIT_COMMIT_AUTHOR_NAME=LeakTest npx vite build --outDir test-results/leak && grep -l LeakTest test-results/leak/assets/*.js` must print nothing.
2. **Never put a secret under a `VITE_` name.** Everything with that prefix is public in the browser. The PostHog `phc_` project token is public by design. On Vercel's "Remove the public framework prefix" warning, keep the name and set the variable type to Config; for any other value the warning means the design is wrong.
3. **Secret scan of `dist/`.** `grep -rEo 'sk-[A-Za-z0-9]{20,}|AKIA[A-Z0-9]{16}|AIza[0-9A-Za-z_-]{35}|ghp_[A-Za-z0-9]{36}' dist/` must be empty. Hits for `api_key` or `token|secret|password` inside the PostHog library chunk are field names and masking patterns, not values.
4. **Line endings.** On Windows with `core.autocrlf=true`, CRLF working files fail `format:check`. `.gitattributes` forces LF; if files still show as changed, delete them and check them out again.
5. **Generated files in format checks.** The readiness report and local security-scan folders are generated; keep them in `.prettierignore`, never reformat them by hand.
6. **Two open tabs overwrite each other.** A tab holding old state saved over newer localStorage data. The store adopts `storage` events (`src/features/prototype/store.tsx`), covered by the e2e test "a second open tab adopts saved changes". Any change to persistence must keep that test passing.
   6a. **Returning visitors hold older saved data.** A new optional field (`teamQuote`) existed only for new visitors, so the owner's own browser showed an underlined quote instead of the new colors. Fresh-browser checks cannot see this.
   - Check: whenever prepared data changes, open the page with a save from the previous version. Covered by the e2e test "a save from an earlier version shows the same own and team marks" and `refreshPreparedSentences`.
7. **Stable IDs in FEATURES.md.** New entries reused existing IDs (OPS-10/11). Check uniqueness: `grep -oE '^\| [A-Z]+-[0-9]+' FEATURES.md | sort | uniq -d` must be empty.

## Analytics (PostHog)

8. **Hash routing and page views.** PostHog's automatic page views compare only the URL path, which never changes with `HashRouter`. Keep `capture_pageview: false` and report routes from the router (`trackPageview`).
9. **Private areas.** New forms or records with typed or personal content need the `ph-no-capture` class. Check with the intercepted PostHog test (build with a test key, route `eu.i.posthog.com` to a local stub): no typed text, no cookies, no `ph_` storage keys.
10. **Tests see no events.** PostHog drops events from headless browsers and when `navigator.webdriver` is set. Tests must set a normal Chrome user agent and override `webdriver`; otherwise a "no events" result proves nothing.
11. **Do not pollute the real project.** Production smoke tests intercept `https://eu.i.posthog.com/**` and answer locally. Only the owner's manual click goes to the real project.

## After deployment

12. **Is production the version you checked?** Compare the asset names in the production `index.html` with a local build of the same commit and the same `VITE_POSTHOG_*` values. A different hash means different code or different variables. After changing a Vercel variable, a redeploy is required.
13. **Inspect what the bundle really contains.** `curl <production>/assets/index-*.js | grep -oE 'VITE_[A-Z_]+:"[^"]{0,80}"'` should list only `VITE_POSTHOG_KEY` and `VITE_POSTHOG_HOST`.
14. **Smoke assertions follow behavior, not old messages.** Resetting the scenario logs the persona out; assert localStorage state (`activePersonId` null, four prepared applications) rather than a message that is no longer shown.
15. **Known local limits, not regressions.** Two PDF e2e tests fail on system Chrome only because its PDF viewer requests `chrome://` and `chrome-extension://` resources; `design-system:check` needs Node 24. Report them as environment limits, never as a passed gate.

## Applies To

- [ ] This task only
- [x] This project
- [x] Future projects (items 1–3, 8, 10–13 apply to any Vite + Vercel + analytics app)

## Promotion Recommendation

Promote to project docs: linked from `docs/release.md` → Before publishing. Add each new release mistake here with its check.
