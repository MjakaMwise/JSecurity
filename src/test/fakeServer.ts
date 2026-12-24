import { vi } from "vitest";
import type { UserRole } from "@/api/users";

export const SERVER = "https://server.example/api/v1";

type Answer = [status: number, body: unknown];
export type Route = (request: { body: Record<string, unknown>; query: URLSearchParams; token: string }) => Answer | Promise<Answer>;

export const list = <T>(items: T[], total = items.length): Answer => [200, { items, total, skip: 0, limit: 100 }];

export const person = (role: UserRole, more = {}) => ({
  id: 1, username: "asha", email: "asha@example.com", role, mfa_enabled: false, is_active: true,
  created_at: "2026-01-01T08:00:00Z", updated_at: "2026-01-01T08:00:00Z", ...more,
});

/**
 * Stands in for the server. Routes look like "GET /blog". A route may throw to act like a dead connection.
 * Lists that no route names are empty.
 */
export const startServer = (routes: Record<string, Route> = {}) => {
  vi.stubEnv("VITE_API_URL", SERVER);
  const asked: { route: string; body: Record<string, unknown>; query: URLSearchParams; token: string }[] = [];
  vi.stubGlobal(
    "fetch",
    vi.fn(async (address: string, init: RequestInit) => {
      const url = new URL(address);
      const route = `${init.method} ${url.pathname.replace("/api/v1", "")}`;
      const request = {
        route,
        query: url.searchParams,
        body: init.body ? JSON.parse(String(init.body)) : {},
        token: new Headers(init.headers).get("Authorization")?.replace("Bearer ", "") ?? "",
      };
      asked.push(request);
      const [status, body] = await (routes[route]?.(request) ?? (init.method === "GET" ? list([]) : [404, { detail: "Not found" }]));
      return new Response(status === 204 ? null : JSON.stringify(body), { status, headers: { "content-type": "application/json" } });
    }),
  );
  return { asked, count: (route: string) => asked.filter((one) => one.route === route).length };
};

/** As if this person had signed in earlier. */
export const signIn = (role: UserRole): Record<string, Route> => {
  localStorage.setItem("accessToken", "access-1");
  localStorage.setItem("refreshToken", "refresh-1");
  return { "GET /auth/me": () => [200, person(role)] };
};
