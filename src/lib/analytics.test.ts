import { describe, expect, it } from "vitest";
import { analyticsConfig, pageviewUrl } from "./analytics";

describe("analytics configuration", () => {
  it("stays off without a key and host, as in local development and tests", () => {
    expect(analyticsConfig({})).toBeNull();
    expect(analyticsConfig({ VITE_POSTHOG_KEY: "phc_x" })).toBeNull();
    expect(analyticsConfig({ VITE_POSTHOG_HOST: "https://eu.i.posthog.com" })).toBeNull();
  });

  it("requires an https host without a path", () => {
    expect(
      analyticsConfig({ VITE_POSTHOG_KEY: "phc_x", VITE_POSTHOG_HOST: "http://eu.i.posthog.com" }),
    ).toBeNull();
    expect(
      analyticsConfig({ VITE_POSTHOG_KEY: "phc_x", VITE_POSTHOG_HOST: "https://x.test/path" }),
    ).toBeNull();
  });

  it("starts with a trimmed key and host", () => {
    expect(
      analyticsConfig({
        VITE_POSTHOG_KEY: " phc_x ",
        VITE_POSTHOG_HOST: " https://eu.i.posthog.com ",
      }),
    ).toEqual({ key: "phc_x", host: "https://eu.i.posthog.com" });
  });

  it("records the hash route without its query", () => {
    expect(pageviewUrl("https://demo.test", "/oferty")).toBe("https://demo.test/#/oferty");
  });
});
