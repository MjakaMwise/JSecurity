import "@testing-library/jest-dom";
import { beforeEach, vi } from "vitest";
import { forgetPublicContent } from "@/lib/publicContent";

// The settings of this computer (.env.local) must not change the result of a test.
beforeEach(() => {
  for (const name of ["VITE_API_URL", "VITE_FORM_ENDPOINT", "VITE_USE_MOCK"]) vi.stubEnv(name, "");
  forgetPublicContent();
  localStorage.clear();
});

Object.defineProperty(window, "matchMedia", {
  writable: true,
  value: (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => {},
  }),
});

// jsdom has no layout, so it does not come with this one.
window.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
};
