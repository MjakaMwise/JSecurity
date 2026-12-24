import { existsSync, readFileSync } from "node:fs";
import { fireEvent, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { shouldShowIntro } from "@/lib/intro";
import { blogPosts, getBlogCategories } from "@/lib/blogData";
import { matchesRating } from "@/lib/ratingFilter";
import { changeSettings, confirmEverything } from "./changeSettings";
import { renderSite } from "./renderSite";

const page = () => document.body.textContent ?? "";
const links = () => [...document.querySelectorAll("a")].map((a) => a.getAttribute("href") ?? "");
const canonical = () => document.querySelector('link[rel="canonical"]')?.getAttribute("href");
const robots = () => document.querySelector('meta[name="robots"]')?.getAttribute("content");

beforeEach(() => vi.stubEnv("VITE_FORM_ENDPOINT", ""));
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

const pages = ["/", "/blog", "/reviews", "/privacy", "/terms", "/nothing-here", ...blogPosts.map((p) => `/blog/${p.id}`)];

describe("links and buttons", () => {
  it.each(pages)("%s has only links that lead somewhere", (address) => {
    changeSettings({ phone: "0700 000 000", email: "office@example.com" });
    confirmEverything(true);
    renderSite(address);
    for (const href of links()) expect(href).toMatch(/^(https:\/\/.|mailto:.|tel:.|\/)/);
    for (const href of links().filter((h) => h.startsWith("/"))) {
      const [path] = href.split("#");
      expect(pages.filter((p) => p !== "/nothing-here"), href).toContain(path || "/");
    }
  });

  it("has every section the menu points to", () => {
    renderSite("/");
    const sections = links().filter((h) => h.startsWith("/#")).map((h) => h.slice(2));
    expect(sections.length).toBeGreaterThan(0);
    for (const id of sections) expect(document.getElementById(id), id).not.toBeNull();
  });

  it("offers the newsletter only when it exists", () => {
    changeSettings({ newsletterUrl: "" });
    const { unmount } = renderSite("/blog");
    expect(page()).not.toMatch(/subscribe/i);
    unmount();
    changeSettings({ newsletterUrl: "https://example.com/news" });
    renderSite("/blog");
    expect(screen.getByRole("link", { name: /subscribe/i })).toHaveAttribute("href", "https://example.com/news");
  });
});

describe("blog", () => {
  it("keeps the filter when the visitor comes back from an article", async () => {
    renderSite("/blog");
    fireEvent.click(screen.getByRole("button", { name: "Forensics" }));
    const article = blogPosts.find((p) => p.category === "Forensics");
    fireEvent.click(screen.getByRole("link", { name: article.title }));
    expect(await screen.findByRole("heading", { level: 1, name: article.title })).toBeInTheDocument();
    window.history.back();
    await waitFor(() => expect(screen.getByRole("button", { name: "Forensics" })).toHaveAttribute("aria-pressed", "true"));
    expect(page()).not.toContain(blogPosts.find((p) => p.category === "Consulting").title);
  });

  it("shows all articles when the address names an unknown category", () => {
    renderSite("/blog?category=Nothing");
    for (const post of blogPosts) expect(page()).toContain(post.title);
    for (const category of getBlogCategories()) expect(screen.getByRole("button", { name: category })).toBeInTheDocument();
  });

  it.each(blogPosts)("article $id names its sources, and an author only when confirmed", (post) => {
    confirmEverything(false);
    renderSite(`/blog/${post.id}`);
    expect(post.sources.length).toBeGreaterThan(0);
    for (const source of post.sources) expect(links()).toContain(source.url);
    expect(page()).not.toContain(post.author);
  });

  it("says so when an article does not exist", () => {
    renderSite("/blog/999");
    expect(page()).toMatch(/not found/i);
    expect(robots()).toBe("noindex");
  });
});

describe("page details for search engines and shared links", () => {
  it("gives each page its own title and one main address", () => {
    changeSettings({ url: "https://main.example" });
    const titles = pages.map((address) => {
      const { unmount } = renderSite(address);
      if (["/blog", "/privacy", "/blog/3"].includes(address)) expect(canonical()).toBe(`https://main.example${address}`);
      unmount();
      return document.title;
    });
    expect(new Set(titles).size).toBe(pages.length);
  });

  it("writes no main address when none is set, or for a missing page", () => {
    changeSettings({ url: "" });
    renderSite("/blog").unmount();
    expect(canonical()).toBeUndefined();
    changeSettings({ url: "https://main.example" });
    renderSite("/nothing-here");
    expect(canonical()).toBeUndefined();
    expect(robots()).toBe("noindex");
  });

  it("has the pictures that index.html names", () => {
    const html = readFileSync("index.html", "utf8");
    const files = [...html.matchAll(/(?:%SITE_URL%|href=")(\/[\w-]+\.(?:png|svg))/g)].map((m) => m[1]);
    expect(files).toContain("/og-image.png");
    for (const file of files) expect(existsSync(`public${file}`), file).toBe(true);
  });
});

describe("intro", () => {
  it("plays once per visit", () => {
    sessionStorage.clear();
    expect(shouldShowIntro()).toBe(true);
    sessionStorage.setItem("introSeen", "1");
    expect(shouldShowIntro()).toBe(false);
  });
});

describe("admin area", () => {
  it("opens the login from its address", async () => {
    renderSite("/login");
    await waitFor(() => expect(document.querySelector('input[type="password"]')).not.toBeNull(), { timeout: 15000 });
    expect(robots()).toBe("noindex");
  }, 20000);

  it('filters "4 & up" as four stars or more', () => {
    expect([1, 2, 3, 4, 5].filter((rating) => matchesRating(rating, "4"))).toEqual([4, 5]);
    expect([1, 5].filter((rating) => matchesRating(rating, "all"))).toEqual([1, 5]);
  });
});
