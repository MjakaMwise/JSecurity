import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { site } from "@/content/site";

interface PageMeta {
  title: string;
  description?: string;
  /** For pages that search engines should leave out. */
  noindex?: boolean;
}

const setTag = (tag: "meta" | "link", name: string, value: string, attributes: Record<string, string>) => {
  const selector = tag + Object.entries(attributes).map(([key, v]) => `[${key}="${v}"]`).join("");
  let element = document.head.querySelector(selector);
  if (!value) {
    element?.remove();
    return;
  }
  if (!element) {
    element = document.createElement(tag);
    Object.entries(attributes).forEach(([key, v]) => element.setAttribute(key, v));
    document.head.appendChild(element);
  }
  element.setAttribute(name, value);
};

/** Title, description and main address of a page, for the browser tab, search engines and shared links. */
export const usePageMeta = ({ title, description = "", noindex = false }: PageMeta) => {
  const { pathname } = useLocation();

  useEffect(() => {
    const address = site.url && !noindex ? site.url + (pathname.replace(/\/+$/, "") || "/") : "";
    document.title = title;
    setTag("meta", "content", description, { name: "description" });
    setTag("meta", "content", noindex ? "noindex" : "", { name: "robots" });
    setTag("meta", "content", title, { property: "og:title" });
    setTag("meta", "content", description, { property: "og:description" });
    setTag("meta", "content", address, { property: "og:url" });
    setTag("link", "href", address, { rel: "canonical" });
  }, [title, description, noindex, pathname]);
};
