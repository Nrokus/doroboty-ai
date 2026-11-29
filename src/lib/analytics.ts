/**
 * Optional PostHog analytics for the published demo (Event Scout quest).
 *
 * It starts only when both VITE_POSTHOG_KEY and VITE_POSTHOG_HOST are set at build time (Vercel
 * production). Local development, tests and builds without them send nothing and do not load
 * the library. The project key is a public client key, not a secret.
 *
 * Privacy boundary: page views and clicks on links/buttons only; no cookies or browser storage
 * (memory persistence), no session recording, no surveys, no remote scripts. Containers marked
 * with the `ph-no-capture` class (application records, answers, profile, notes, job briefs,
 * settings) are never captured, and typed values are never sent.
 */
export const NO_CAPTURE = "ph-no-capture";

export function analyticsConfig(env: Record<string, string | boolean | undefined>) {
  const key = typeof env.VITE_POSTHOG_KEY === "string" ? env.VITE_POSTHOG_KEY.trim() : "";
  const host = typeof env.VITE_POSTHOG_HOST === "string" ? env.VITE_POSTHOG_HOST.trim() : "";
  if (!key || !/^https:\/\/[a-z0-9.-]+$/i.test(host)) return null;
  return { key, host };
}

/**
 * Only these two variables are read. Referencing `import.meta.env` as a whole would make Vite
 * inline every VITE_* value, including hosting system variables such as Git author details.
 */
const buildEnv = {
  VITE_POSTHOG_KEY: import.meta.env.VITE_POSTHOG_KEY as string | undefined,
  VITE_POSTHOG_HOST: import.meta.env.VITE_POSTHOG_HOST as string | undefined,
};

/** Whether this build reports page views and clicks (used by the privacy page). */
export const analyticsEnabled = analyticsConfig(buildEnv) !== null;

type Client = (typeof import("posthog-js/dist/module.no-external"))["posthog"];
let client: Promise<Client> | null = null;

/** URL recorded for a hash route: the route path only, without its query (search text). */
export function pageviewUrl(origin: string, routePath: string) {
  return `${origin}/#${routePath}`;
}

/**
 * Records a page view for a hash route. PostHog's own history tracking compares only the URL
 * path, which never changes with hash routing, so the router reports each route change here.
 * A no-op when analytics is off.
 */
export function trackPageview(routePath: string) {
  void client?.then((posthog) =>
    posthog.capture("$pageview", { $current_url: pageviewUrl(location.origin, routePath) }),
  );
}

export function startAnalytics(env: Record<string, string | boolean | undefined> = buildEnv) {
  const config = analyticsConfig(env);
  if (!config || client) return;
  client = import("posthog-js/dist/module.no-external").then(({ posthog }) => {
    posthog.init(config.key, {
      api_host: config.host,
      persistence: "memory",
      person_profiles: "identified_only",
      capture_pageview: false,
      capture_pageleave: false,
      autocapture: { dom_event_allowlist: ["click"], element_allowlist: ["a", "button"] },
      rageclick: false,
      capture_dead_clicks: false,
      capture_exceptions: false,
      capture_performance: false,
      disable_session_recording: true,
      disable_surveys: true,
      disable_web_experiments: true,
      disable_external_dependency_loading: true,
      advanced_disable_flags: true,
      mask_all_element_attributes: true,
    });
    return posthog;
  });
}
