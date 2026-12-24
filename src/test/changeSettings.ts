import { afterEach } from "vitest";
import { site } from "@/content/site";

const original = structuredClone(site);

/** Changes the settings for one test. They are put back after it. */
export const changeSettings = (changes: Partial<typeof site>) => {
  Object.assign(site, changes);
};

afterEach(() => {
  Object.assign(site, structuredClone(original));
});
