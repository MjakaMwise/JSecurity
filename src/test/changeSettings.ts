import { afterEach } from "vitest";
import { claims } from "@/content/claims";
import { platforms, ratingSummary, reviews } from "@/content/reviews";
import { site } from "@/content/site";

const switches = [...Object.values(claims), ...reviews, ...platforms, ratingSummary];
const originalSite = structuredClone(site);
const originalSwitches = switches.map((s) => s.confirmed);

/** Changes the settings for one test. They are put back after it. */
export const changeSettings = (changes: Partial<typeof site>) => {
  Object.assign(site, changes);
};

/** Switches every claim, review and rating on or off for one test. */
export const confirmEverything = (confirmed: boolean) => {
  switches.forEach((s) => { s.confirmed = confirmed; });
};

afterEach(() => {
  Object.assign(site, structuredClone(originalSite));
  switches.forEach((s, i) => { s.confirmed = originalSwitches[i]; });
});
