import { describe, expect, it } from "vitest";
import { site } from "@/content/site";
import { isEmailAddress, toInternationalDigits } from "@/lib/contact";

// These tests help whoever fills in src/content/site.ts: they fail when a value cannot work.
describe("settings in src/content/site.ts", () => {
  it.each(["phone", "whatsapp"] as const)("%s is empty or a real, complete number", (key) => {
    if (site[key] === "") return;
    expect(toInternationalDigits(site[key]), `"${site[key]}" is not a complete phone number`).not.toBe("");
    expect(site[key].replace(/\D/g, ""), `"${site[key]}" is a placeholder`).not.toMatch(/0{6}$/);
  });

  it("email is empty or an address", () => {
    if (site.email !== "") expect(isEmailAddress(site.email), `"${site.email}" is not an email address`).toBe(true);
  });

  it("url is empty or a full address without a slash at the end", () => {
    if (site.url !== "") expect(site.url).toMatch(/^https:\/\/[^/\s]+$/);
  });

  it("links are empty or full addresses", () => {
    for (const link of [site.newsletterUrl, ...Object.values(site.reviewLinks)]) {
      if (link !== "") expect(link).toMatch(/^https:\/\/\S+$/);
    }
  });
});
