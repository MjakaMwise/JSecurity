import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import RichText from "@/components/RichText";
import { blogPosts } from "@/lib/blogData";
import { changeSettings, confirmEverything } from "./changeSettings";
import { list, startServer } from "./fakeServer";
import { renderSite } from "./renderSite";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

const page = () => document.body.textContent ?? "";
const article = {
  slug: "gates-at-night", title: "Gates at night", excerpt: "Short summary", category: "Physical Security", author: "Sample Author",
  content: "## Light first\n\nUse **lamps**.<script>window.hacked = 1</script>\n\n- One\n- Two\n\nSee [the guide](https://example.com/guide) or [this](javascript:alert(1)).",
  tags: ["gates"], published_at: "2026-02-01T10:00:00Z", updated_at: "2026-02-03T10:00:00Z",
};
const service = { id: 1, name: "Event Guards", description: "Guards for one evening.", category: "Guarding", features: ["Two guards"] };
const review = { id: 1, name: "Sample Client", role: "Manager", quote: "A sample text.", rating: 4, service: "Guarding", date: "Jan 2026" };

describe("published content from the server", () => {
  it("replaces the built-in services and adds the team on the home page", async () => {
    startServer({
      "GET /public/services": () => list([service]),
      "GET /public/team": () => list([{ id: 1, name: "Sample Person", position: "Trainer", department: "Guarding", bio: "Trains guards." }]),
    });
    renderSite("/");
    expect(await screen.findByText("Event Guards")).toBeInTheDocument();
    expect(await screen.findByText("Sample Person")).toBeInTheDocument();
    expect(page()).toContain("Two guards");
    expect(page()).not.toContain("Agentic Security");
  });

  it("puts posts above the built-in articles", async () => {
    startServer({ "GET /public/blog": () => list([article]) });
    renderSite("/blog");
    const link = await screen.findByRole("link", { name: "Gates at night" });
    const titles = screen.getAllByRole("link").map((one) => one.textContent);
    expect(titles.indexOf("Gates at night")).toBeLessThan(titles.indexOf(blogPosts[1].title));
    for (const post of blogPosts) expect(page()).toContain(post.title);
    fireEvent.click(link);
    expect(await screen.findByRole("heading", { level: 1, name: "Gates at night" })).toBeInTheDocument();
    expect(page()).toContain("Feb 03, 2026");
    expect(page()).not.toContain("Sources");
  });

  it("loads more than one page", async () => {
    const many = Array.from({ length: 130 }, (_, i) => ({ ...article, slug: `post-a${i}`, title: `Long list ${i}` }));
    const server = startServer({
      "GET /public/blog": ({ query }) => list(many.slice(Number(query.get("skip")), Number(query.get("skip")) + 100), 130),
    });
    renderSite("/blog");
    expect(await screen.findByText("Long list 129", {}, { timeout: 8000 })).toBeInTheDocument();
    expect(server.count("GET /public/blog")).toBe(2);
  });

  it("shows verified reviews and then also the menu entry", async () => {
    confirmEverything(false);
    startServer({ "GET /public/reviews": () => list([review, { ...review, id: 2 }]) });
    renderSite("/reviews");
    expect(await screen.findAllByText("Sample Client")).toHaveLength(2);
    expect(screen.getAllByRole("link", { name: "Reviews" }).length).toBeGreaterThan(0);
  });

  it("keeps the built-in pages when the server fails, and lets people try an article again", async () => {
    let works = false;
    startServer({
      "GET /public/blog": () => {
        if (!works) throw new TypeError("Failed to fetch");
        return list([article]);
      },
      "GET /public/services": () => [500, { detail: "Broken" }],
    });
    const { unmount } = renderSite("/");
    await waitFor(() => expect(page()).toContain("Agentic Security"));
    unmount();
    renderSite("/blog/gates-at-night");
    const again = await screen.findByRole("button", { name: "Try Again" });
    works = true;
    fireEvent.click(again);
    expect(await screen.findByRole("heading", { level: 1, name: "Gates at night" })).toBeInTheDocument();
  });

  it("is not asked for without a server", () => {
    vi.stubGlobal("fetch", vi.fn());
    renderSite("/");
    expect(fetch).not.toHaveBeenCalled();
  });
});

describe("text from the admin area", () => {
  it("becomes headings, lists and safe links, but never HTML", () => {
    render(<RichText text={article.content} />);
    expect(screen.getByRole("heading", { name: "Light first" })).toBeInTheDocument();
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    expect(screen.getByRole("link", { name: "the guide" })).toHaveAttribute("href", "https://example.com/guide");
    expect(screen.getAllByRole("link")).toHaveLength(1);
    expect(document.querySelector("script")).toBeNull();
    expect(page()).toContain("<script>");
  });
});

describe("contact form with a server", () => {
  const fill = () => {
    for (const [label, value] of [[/name/i, "Asha Test"], [/email/i, "asha@example.com"], [/describe/i, "Two gates"]] as const) {
      fireEvent.change(screen.getByLabelText(label), { target: { value } });
    }
    fireEvent.click(screen.getByRole("button", { name: /request free assessment/i }));
  };

  it("stores the message there", async () => {
    changeSettings({ phone: "", whatsapp: "", email: "" });
    const server = startServer({ "POST /public/messages": () => [201, { success: true }] });
    renderSite("/");
    fill();
    expect(await screen.findByText(/your message was sent/i)).toBeInTheDocument();
    expect(server.asked.find((one) => one.route === "POST /public/messages")?.body).toMatchObject({ name: "Asha Test", message: "Two gates" });
  });

  it("says so, keeps the text and promises no other way when there are too many messages", async () => {
    changeSettings({ phone: "", whatsapp: "", email: "" });
    startServer({ "POST /public/messages": () => [429, { detail: "Too many messages." }] });
    renderSite("/");
    fill();
    expect(await screen.findByText(/too many messages/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/describe/i)).toHaveValue("Two gates");
    expect(page()).not.toMatch(/use one of these/i);
  });

  it("prefers a form service when one is set, and the privacy page tells which", () => {
    startServer();
    const { unmount } = renderSite("/privacy");
    expect(page()).toContain("our own server");
    unmount();
    vi.stubEnv("VITE_FORM_ENDPOINT", "https://forms.example/f/1");
    renderSite("/privacy");
    expect(page()).toContain("A form service receives this data");
  });
});
