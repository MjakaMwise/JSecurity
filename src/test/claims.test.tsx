import { fireEvent, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { claims } from "@/content/claims";
import { ratingSummary, reviews } from "@/content/reviews";
import { changeSettings, confirmEverything } from "./changeSettings";
import { renderSite } from "./renderSite";

const page = () => document.body.textContent ?? "";
const noLinks = { reviewLinks: { Google: "", Facebook: "", Clutch: "", Trustpilot: "" } };

/** Every text in the claims file, however deep. */
const textsOf = (value: unknown): string[] =>
  typeof value === "string" ? [value] : value && typeof value === "object" ? Object.values(value).flatMap(textsOf) : [];

beforeEach(() => changeSettings({ phone: "0700 000 000", ...noLinks }));
afterEach(() => vi.unstubAllGlobals());

describe("claims", () => {
  it("leaves out every claim that is not confirmed", () => {
    confirmEverything(false);
    renderSite("/");
    for (const text of textsOf(claims)) expect(page()).not.toContain(text);
    expect(page()).not.toMatch(/24\/7|15[- ]min|ISO 27001|PSRA|2 hours/i);
  });

  it("shows every claim once it is confirmed", () => {
    confirmEverything(true);
    renderSite("/");
    for (const text of textsOf(claims)) expect(page()).toContain(text);
  });
});

describe("reviews", () => {
  it("shows no review, rating or menu entry while nothing is confirmed", () => {
    confirmEverything(false);
    renderSite("/reviews");
    for (const review of reviews) expect(page()).not.toContain(review.name);
    expect(page()).not.toContain(String(ratingSummary.average));
    expect(page()).toMatch(/no client reviews here yet/i);
    expect(screen.queryByRole("link", { name: "Reviews" })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /review on/i })).not.toBeInTheDocument();
  });

  it("filters confirmed reviews by service", () => {
    confirmEverything(true);
    renderSite("/reviews");
    expect(screen.getAllByRole("link", { name: "Reviews" }).length).toBeGreaterThan(0);
    fireEvent.click(screen.getByRole("button", { name: "Cybersecurity" }));
    expect(page()).toContain("Angela Osei");
    expect(page()).not.toContain("Rebecca Chebet");
  });

  it("offers only platforms with a real link", () => {
    confirmEverything(false);
    changeSettings({ reviewLinks: { ...noLinks.reviewLinks, Google: "https://example.com/review" } });
    renderSite("/reviews");
    const buttons = within(document.body).getAllByRole("link", { name: /review on/i });
    expect(buttons.map((b) => b.getAttribute("href"))).toEqual(["https://example.com/review"]);
  });
});
