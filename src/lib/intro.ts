const STORAGE_KEY = "introSeen";

/** The intro plays once per visit, and not for people who asked their device for less motion. */
export const shouldShowIntro = (): boolean => {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  try {
    return sessionStorage.getItem(STORAGE_KEY) === null;
  } catch {
    return false;
  }
};

export const rememberIntro = () => {
  try {
    sessionStorage.setItem(STORAGE_KEY, "1");
  } catch {
    // Without storage the intro is not shown at all.
  }
};
