import { render } from "@testing-library/react";
import { vi } from "vitest";
import App from "@/App";

/** Opens the whole website at an address, without the intro. */
export const renderSite = (address: string) => {
  sessionStorage.setItem("introSeen", "1");
  window.history.replaceState(null, "", address);
  vi.stubGlobal("scrollTo", vi.fn());
  Element.prototype.scrollIntoView = vi.fn();
  return render(<App />);
};
