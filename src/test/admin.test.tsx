import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { apiClient } from "@/api/client";
import { list, person, signIn, startServer } from "./fakeServer";
import type { Route } from "./fakeServer";
import { renderSite } from "./renderSite";

// The admin area is loaded on demand. Loading it once here keeps the waiting times below honest.
beforeAll(async () => {
  await import("@/AdminApp");
}, 60_000);

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

vi.setConfig({ testTimeout: 30_000 });
const patient = { timeout: 8000 };

const page = () => document.body.textContent ?? "";
const button = (name: string | RegExp) => screen.findByRole("button", { name }, patient);
const type = (label: string | RegExp, value: string) => fireEvent.change(screen.getByLabelText(label), { target: { value } });
const heading = (name: string) => screen.findByRole("heading", { level: 2, name }, patient);

const post = (id: number, more = {}) => ({
  id, title: `Post number ${id}`, slug: `post-${id}`, content: "x".repeat(60), excerpt: "A short summary", category: "Forensics",
  author: "JSecurity", tags: [], published: false, published_at: null, created_by_id: 1,
  created_at: "2026-01-01T08:00:00Z", updated_at: "2026-01-02T08:00:00Z", ...more,
});

/** A list with working pages. */
const pages = (rows: unknown[]): Route => ({ query }) => {
  const skip = Number(query.get("skip"));
  return list(rows.slice(skip, skip + Number(query.get("limit"))), rows.length);
};

const signInWith = async (username = "asha", password = "a long password") => {
  await button("Sign In");
  type("Username", username);
  type("Password", password);
  fireEvent.click(await button("Sign In"));
};

describe("without a server", () => {
  it.each(["/login", "/admin", "/admin/users", "/mfa-verify"])("%s does not exist", (address) => {
    renderSite(address);
    expect(page()).toMatch(/not found/i);
    expect(document.querySelector("input")).toBeNull();
  });

  it("the logo is only a link to the home page", async () => {
    renderSite("/blog");
    const logo = screen.getAllByRole("link", { name: /^J ?SECURITY$/ })[0];
    for (let i = 0; i < 3; i++) fireEvent.click(logo);
    await new Promise((resolve) => setTimeout(resolve, 600));
    expect(window.location.pathname).toBe("/");
  });
});

describe("signing in", () => {
  it("shows no user names, passwords or demo buttons", async () => {
    startServer();
    renderSite("/login");
    await button("Sign In");
    expect(page()).not.toMatch(/demo|admin123|editor/i);
    expect(screen.getByLabelText("Username")).toHaveValue("");
    expect(document.querySelector('meta[name="robots"]')).toHaveAttribute("content", "noindex");
  });

  it("asks the server, takes the role from it and keeps only the two tokens", async () => {
    const server = startServer({
      "POST /auth/login": () => [200, { mfa_required: false, access_token: "a", refresh_token: "r" }],
      "GET /auth/me": () => [200, person("admin")],
    });
    renderSite("/admin/team");
    await signInWith();
    await heading("Team Management");
    expect(server.asked.find((one) => one.route === "POST /auth/login")?.body).toEqual({ username: "asha", password: "a long password" });
    expect({ ...localStorage }).toEqual({ accessToken: "a", refreshToken: "r" });
    expect(screen.getByRole("link", { name: "Messages" })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Users" })).toBeNull();
  });

  it("says why it did not work and keeps nothing", async () => {
    startServer({ "POST /auth/login": () => [401, { detail: "The username or the password is wrong." }] });
    renderSite("/login");
    await signInWith();
    expect(await screen.findByText("The username or the password is wrong.", {}, patient)).toBeInTheDocument();
    expect(localStorage).toHaveLength(0);
    expect(screen.getByLabelText("Password")).toHaveValue("");
    expect(screen.getByLabelText("Username")).toHaveValue("asha");
  });

  it("explains a server that does not answer", async () => {
    startServer({ "POST /auth/login": () => { throw new TypeError("Failed to fetch"); } });
    renderSite("/login");
    await signInWith();
    expect(await screen.findByText(/server does not answer/, {}, patient)).toBeInTheDocument();
  });

  it("asks for the code when two-step login is on", async () => {
    const server = startServer({
      "POST /auth/login": () => [200, { mfa_required: true, mfa_token: "half-way" }],
      "POST /auth/mfa/login": ({ body }) =>
        body.code === "123456" ? [200, { access_token: "a", refresh_token: "r" }] : [401, { detail: "This code is wrong." }],
      "GET /auth/me": () => [200, person("editor", { mfa_enabled: true })],
    });
    renderSite("/login");
    await signInWith();
    await screen.findByText("Enter Your Code", {}, patient);
    expect(localStorage).toHaveLength(0);
    type("6-digit code", "000 000");
    fireEvent.click(await button("Sign In"));
    await screen.findByText("This code is wrong.", {}, patient);
    type("6-digit code", "123456");
    fireEvent.click(await button("Sign In"));
    await heading("Blog Management");
    expect(server.asked.find((one) => one.route === "POST /auth/mfa/login")?.body).toEqual({ mfa_token: "half-way", code: "000000" });
  });

  it("does not open the second step by its address alone", async () => {
    startServer();
    renderSite("/mfa-verify");
    await button("Sign In");
    expect(window.location.pathname).toBe("/login");
  });
});

describe("a session", () => {
  it("is renewed once when several questions are refused at the same time", async () => {
    signIn("admin");
    const server = startServer({
      "GET /blog": ({ token }) => (token === "access-2" ? list([]) : [401, { detail: "Expired" }]),
      "POST /auth/refresh": () => [200, { access_token: "access-2", refresh_token: "refresh-2" }],
    });
    await Promise.all([apiClient.get("/blog"), apiClient.get("/blog"), apiClient.get("/blog")]);
    expect(server.count("POST /auth/refresh")).toBe(1);
    expect(localStorage.getItem("refreshToken")).toBe("refresh-2");
  });

  it("stays when the server does not answer while it is renewed", async () => {
    signIn("admin");
    startServer({
      "GET /blog": () => [401, { detail: "Expired" }],
      "POST /auth/refresh": () => { throw new TypeError("Failed to fetch"); },
    });
    await expect(apiClient.get("/blog")).rejects.toMatchObject({ status: 0 });
    expect(localStorage.getItem("refreshToken")).toBe("refresh-1");
  });

  it("ends with an explanation when the server withdraws it", async () => {
    signIn("admin");
    startServer({
      "GET /auth/me": () => [401, { detail: "Expired" }],
      "POST /auth/refresh": () => [401, { detail: "Withdrawn" }],
    });
    renderSite("/admin/blog");
    expect(await screen.findByText(/session has ended/, {}, patient)).toBeInTheDocument();
    expect(localStorage).toHaveLength(0);
  });

  it("offers another try when the server cannot be reached", async () => {
    let works = false;
    startServer({
      ...signIn("editor"),
      "GET /auth/me": () => {
        if (!works) throw new TypeError("Failed to fetch");
        return [200, person("editor")];
      },
    });
    renderSite("/admin/blog");
    const again = await button("Try Again");
    expect(localStorage.getItem("accessToken")).toBe("access-1");
    works = true;
    fireEvent.click(again);
    await heading("Blog Management");
  });

  it("is withdrawn on the server when somebody signs out", async () => {
    const server = startServer({ ...signIn("editor"), "POST /auth/logout": () => [204, null] });
    renderSite("/admin/blog");
    await heading("Blog Management");
    fireEvent.keyDown(await button("Your account"), { key: "Enter" });
    const items = (await screen.findAllByRole("menuitem", {}, patient)).map((item) => item.textContent);
    expect(items).toEqual(["My Account", "View Website", "Log Out"]);
    fireEvent.click(screen.getByRole("menuitem", { name: "Log Out" }));
    await button("Sign In");
    expect(localStorage).toHaveLength(0);
    expect(server.asked.find((one) => one.route === "POST /auth/logout")?.body).toEqual({ refresh_token: "refresh-1" });
  });
});

describe("lists", () => {
  it("shows all entries with pages and steps back when the last page becomes empty", async () => {
    let rows = Array.from({ length: 21 }, (_, i) => post(i + 1));
    startServer({
      ...signIn("admin"),
      "GET /blog": (request) => pages(rows)(request),
      "DELETE /blog/21": () => {
        rows = rows.filter((row) => row.id !== 21);
        return [204, null];
      },
    });
    renderSite("/admin/blog");
    expect(await screen.findByText("1 to 10 of 21 posts", {}, patient)).toBeInTheDocument();
    fireEvent.click(await button("Next"));
    await screen.findByText("11 to 20 of 21 posts", {}, patient);
    fireEvent.click(await button("Next"));
    await screen.findByText("21 to 21 of 21 posts", {}, patient);
    expect(await button("Next")).toBeDisabled();

    fireEvent.click(screen.getAllByRole("button", { name: "Delete Post number 21" })[0]);
    fireEvent.click(within(await screen.findByRole("alertdialog", {}, patient)).getByRole("button", { name: "Delete" }));
    await screen.findByText("11 to 20 of 20 posts", {}, patient);
  });

  it("lets the server search, from the first page on", async () => {
    const rows = Array.from({ length: 21 }, (_, i) => post(i + 1));
    const server = startServer({ ...signIn("admin"), "GET /blog": pages(rows) });
    renderSite("/admin/blog");
    fireEvent.click(await button("Next"));
    await screen.findByText("11 to 20 of 21 posts", {}, patient);
    type("Search title or author", "cameras");
    await waitFor(() => expect(server.asked.at(-1)?.query.get("search")).toBe("cameras"), patient);
    expect(server.asked.at(-1)?.query.get("skip")).toBe("0");
  });

  it("explains a failure and tries again", async () => {
    let works = false;
    startServer({
      ...signIn("admin"),
      "GET /messages": () => (works ? list([]) : [503, { detail: "The database is not available." }]),
    });
    renderSite("/admin/messages");
    expect(await screen.findByText("The database is not available.", {}, patient)).toBeInTheDocument();
    works = true;
    fireEvent.click(await button("Try Again"));
    expect(await screen.findByText("No messages found", {}, patient)).toBeInTheDocument();
  });
});

describe("forms", () => {
  const fillPost = () => {
    type("Title", "Cameras for small shops");
    fireEvent.blur(screen.getByLabelText("Title"));
    type("Summary", "What a small shop needs.");
    type("Article", "A long enough article about cameras in small shops in Nairobi.");
  };

  it("keep the text and show the message of the server at its field", async () => {
    startServer({
      ...signIn("admin"),
      "GET /blog": () => list([post(1)]),
      "PUT /blog/1": () => [409, { detail: "This address is already used.", fields: { slug: "This address is already used." } }],
    });
    renderSite("/admin/blog");
    fireEvent.click((await screen.findAllByRole("button", { name: "Edit Post number 1" }, patient))[0]);
    type("Title", "A better title");
    fireEvent.click(await button("Save Post"));
    const dialog = screen.getByRole("dialog");
    expect(await within(dialog).findByText("This address is already used.", {}, patient)).toBeInTheDocument();
    expect(screen.getByLabelText("Title")).toHaveValue("A better title");
    expect(screen.getByLabelText("Address (slug)")).toHaveAttribute("aria-invalid", "true");
  });

  it("tell the server which version was changed", async () => {
    const server = startServer({ ...signIn("admin"), "GET /blog": () => list([post(1)]), "PUT /blog/1": () => [200, post(1)] });
    renderSite("/admin/blog");
    fireEvent.click((await screen.findAllByRole("button", { name: "Edit Post number 1" }, patient))[0]);
    fireEvent.click(await button("Save Post"));
    await waitFor(() => expect(server.count("PUT /blog/1")).toBe(1), patient);
    expect(server.asked.find((one) => one.route === "PUT /blog/1")?.body.seen_updated_at).toBe("2026-01-02T08:00:00Z");
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull(), patient);
  });

  it("suggest an address from the title, and leave publishing to admins", async () => {
    startServer({ ...signIn("editor") });
    renderSite("/admin/blog");
    fireEvent.click(await button("New post"));
    await screen.findByLabelText("Title", {}, patient);
    fillPost();
    expect(screen.getByLabelText("Address (slug)")).toHaveValue("cameras-for-small-shops");
    expect(screen.queryByRole("switch")).toBeNull();
    fireEvent.click(await button("Cancel"));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull(), patient);
  });

  it("scroll inside when the screen is low", async () => {
    startServer({ ...signIn("admin") });
    renderSite("/admin/blog");
    fireEvent.click(await button("New post"));
    expect((await screen.findByRole("dialog", {}, patient)).className).toMatch(/overflow-y-auto/);
  });
});

describe("roles", () => {
  it("an editor changes only own entries that are not published", async () => {
    startServer({
      ...signIn("editor"),
      "GET /blog": () => list([post(1), post(2, { created_by_id: 9 }), post(3, { published: true })]),
    });
    renderSite("/admin/blog");
    await screen.findAllByText("Post number 3", {}, patient);
    expect(screen.getAllByRole("button", { name: "Edit Post number 1" }).length).toBeGreaterThan(0);
    expect(screen.queryAllByRole("button", { name: /Post number [23]/ })).toHaveLength(0);
  });

  it("an editor does not reach the user list by its address", async () => {
    const server = startServer({ ...signIn("editor") });
    renderSite("/admin/users");
    await heading("Blog Management");
    expect(server.count("GET /users")).toBe(0);
  });

  it("a super admin can activate a deactivated person again", async () => {
    let active = false;
    startServer({
      ...signIn("super_admin"),
      "GET /users": () => list([person("super_admin"), person("editor", { id: 2, username: "brian", is_active: active })]),
      "PUT /users/2/activate": () => {
        active = true;
        return [200, person("editor", { id: 2, username: "brian" })];
      },
    });
    renderSite("/admin/users");
    fireEvent.click((await screen.findAllByRole("button", { name: "Activate brian" }, patient))[0]);
    fireEvent.click(within(await screen.findByRole("alertdialog", {}, patient)).getByRole("button", { name: "Activate" }));
    expect((await screen.findAllByRole("button", { name: "Deactivate brian" }, patient)).length).toBeGreaterThan(0);
    expect(screen.queryByRole("button", { name: "Deactivate asha" })).toBeNull();
  });
});

describe("my account", () => {
  it("switches two-step login on with the picture and a code", async () => {
    startServer({
      ...signIn("editor"),
      "POST /auth/mfa/setup": () => [200, { secret: "SAMPLEKEY", qr_code: "data:image/svg+xml;base64,PHN2Zy8+" }],
      "POST /auth/mfa/enable": () => [200, person("editor", { mfa_enabled: true })],
    });
    renderSite("/mfa-setup");
    await heading("My Account");
    type("Your password", "a long password");
    fireEvent.click(await button("Set Up"));
    expect(await screen.findByAltText(/QR code/, {}, patient)).toHaveAttribute("src", expect.stringContaining("data:image/svg+xml"));
    type("6-digit code", "123456");
    fireEvent.click(await button("Switch On"));
    expect(await button("Switch Off")).toBeInTheDocument();
  });

  it("does not send a new password with a typing mistake", async () => {
    const server = startServer({ ...signIn("editor") });
    renderSite("/admin/account");
    await heading("My Account");
    type("Current password", "a long password");
    type("New password", "another password");
    type("New password again", "another passwort");
    fireEvent.click(await button("Change Password"));
    expect(await screen.findByText("The two new passwords are different", {}, patient)).toBeInTheDocument();
    expect(server.count("POST /auth/password")).toBe(0);
  });
});

describe("demo with sample data", () => {
  it("opens by role without a password and talks to no server", async () => {
    vi.stubEnv("VITE_USE_MOCK", "true");
    vi.stubGlobal("fetch", vi.fn());
    renderSite("/login");
    fireEvent.click(await button("Look around as Admin"));
    await heading("Blog Management");
    expect(await screen.findByText("1 to 10 of 12 posts", {}, patient)).toBeInTheDocument();
    expect(page()).toContain("Demo with sample data");
    expect(fetch).not.toHaveBeenCalled();
  });
});
