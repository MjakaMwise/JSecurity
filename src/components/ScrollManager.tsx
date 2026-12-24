import { useEffect, useLayoutEffect, useRef } from "react";
import { useLocation, useNavigationType } from "react-router-dom";

const STORAGE_KEY = "scrollPositions";

const readPositions = (): Record<string, number> => {
  try {
    return JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? "{}");
  } catch {
    return {};
  }
};

/** True when the browser itself brought the visitor back to a page: a reload, or back from another website. */
const isReturnVisit = () => {
  const [visit] = performance.getEntriesByType?.("navigation") ?? [];
  return visit !== undefined && (visit as PerformanceNavigationTiming).type !== "navigate";
};

const scrollBehavior = (smooth: boolean): ScrollBehavior =>
  smooth && !window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "smooth" : "auto";

const goToSection = (id: string, smooth: boolean): boolean => {
  const section = document.getElementById(id);
  if (!section) return false;
  section.scrollIntoView({ behavior: scrollBehavior(smooth) });
  // The Tab key continues from here, as it does after a normal link to a section.
  if (!section.hasAttribute("tabindex")) section.tabIndex = -1;
  section.focus({ preventScroll: true });
  return true;
};

/**
 * Puts the visitor at the right place whenever the address changes:
 * a new page opens at the top, a link with #section opens at that section,
 * and "back" returns to the place where the visitor was.
 */
const ScrollManager = () => {
  const location = useLocation();
  const navigationType = useNavigationType();
  const positions = useRef(readPositions());
  const entry = `${location.pathname} ${location.key}`;
  const shown = useRef<{ entry: string; pathname: string; search: string } | null>(null);

  useEffect(() => {
    window.history.scrollRestoration = "manual";
    const remember = () => {
      if (shown.current) positions.current[shown.current.entry] = window.scrollY;
    };
    const save = () => {
      try {
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify(positions.current));
      } catch {
        // Without storage a reload starts at the top. Everything else still works.
      }
    };
    window.addEventListener("scroll", remember, { passive: true });
    window.addEventListener("pagehide", save);
    return () => {
      window.removeEventListener("scroll", remember);
      window.removeEventListener("pagehide", save);
    };
  }, []);

  useLayoutEffect(() => {
    const before = shown.current;
    shown.current = { entry, pathname: location.pathname, search: location.search };

    const isReturn = before ? navigationType === "POP" : isReturnVisit();
    const position = positions.current[entry];
    if (isReturn && position !== undefined) {
      window.scrollTo({ top: position, behavior: "auto" });
      return;
    }

    const samePage = before?.pathname === location.pathname;
    const id = location.hash.slice(1);
    if (id && goToSection(id, samePage)) return;
    if (samePage && before.search !== location.search) {
      positions.current[entry] = window.scrollY; // a filter changed, the page stays where it is
      return;
    }
    window.scrollTo({ top: 0, behavior: scrollBehavior(samePage) });
  }, [entry, location, navigationType]);

  return null;
};

export default ScrollManager;
