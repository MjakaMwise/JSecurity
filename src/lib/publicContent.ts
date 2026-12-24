import { useEffect, useState } from "react";
import { askServer, hasServer } from "@/lib/server";

/** What the server shows to everybody. Drafts, unchecked reviews and staff contacts never arrive here. */
export interface PublicContent {
  blog: {
    slug: string;
    title: string;
    content: string;
    excerpt: string;
    category: string;
    author: string;
    tags: string[];
    published_at: string;
    updated_at: string;
  };
  reviews: { id: number; name: string; role: string; quote: string; rating: number; service: string; date: string };
  team: { id: number; name: string; position: string; department: string; bio: string };
  services: { id: number; name: string; description: string; category: string; features: string[] };
}

type Kind = keyof PublicContent;
type Status = "off" | "loading" | "ready" | "failed";

const PAGE = 100;
const FRESH_FOR = 60_000;

const loaded = new Map<Kind, { items: unknown[]; at: number }>();
const running = new Map<Kind, Promise<unknown[]>>();

/** After a change in the admin area the website asks the server again. */
export const forgetPublicContent = () => {
  loaded.clear();
  running.clear();
};

const loadAll = async <K extends Kind>(kind: K): Promise<PublicContent[K][]> => {
  const items: PublicContent[K][] = [];
  for (;;) {
    const page = await askServer<{ items: PublicContent[K][]; total: number }>(
      `/public/${kind}?skip=${items.length}&limit=${PAGE}`,
    );
    items.push(...page.items);
    if (page.items.length === 0 || items.length >= page.total) return items;
  }
};

const load = <K extends Kind>(kind: K): Promise<PublicContent[K][]> => {
  let request = running.get(kind);
  if (!request) {
    request = loadAll(kind)
      .then((items) => {
        if (running.get(kind) === request) loaded.set(kind, { items, at: Date.now() });
        return items;
      })
      .finally(() => {
        if (running.get(kind) === request) running.delete(kind);
      });
    running.set(kind, request);
  }
  return request as Promise<PublicContent[K][]>;
};

/**
 * Published content from the server, or nothing at all without one.
 * While it loads, and when it fails, the pages show what is built into the website.
 */
export const usePublicContent = <K extends Kind>(kind: K) => {
  const [state, setState] = useState<{ items: PublicContent[K][]; status: Status }>(() => {
    const known = loaded.get(kind);
    if (known) return { items: known.items as PublicContent[K][], status: "ready" };
    return { items: [], status: hasServer() ? "loading" : "off" };
  });
  const [round, setRound] = useState(0);

  useEffect(() => {
    const known = loaded.get(kind);
    if (!hasServer() || (known && Date.now() - known.at < FRESH_FOR)) return;
    let gone = false;
    load(kind).then(
      (items) => !gone && setState({ items, status: "ready" }),
      () => !gone && setState((before) => (before.status === "ready" ? before : { items: [], status: "failed" })),
    );
    return () => {
      gone = true;
    };
  }, [kind, round]);

  const retry = () => {
    setState((before) => ({ ...before, status: "loading" }));
    setRound((n) => n + 1);
  };
  return { ...state, retry };
};
