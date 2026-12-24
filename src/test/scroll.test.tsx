import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Link, MemoryRouter, Route, Routes, useNavigate } from "react-router-dom";
import ScrollManager from "@/components/ScrollManager";

const Links = () => {
  const navigate = useNavigate();
  return (
    <>
      <Link to="/">home</Link>
      <Link to="/#services">services</Link>
      <Link to="/blog">blog</Link>
      <Link to="/blog?category=CCTV">filter</Link>
      <button onClick={() => navigate(-1)}>back</button>
    </>
  );
};

const open = (address: string) =>
  render(
    <MemoryRouter initialEntries={[address]}>
      <ScrollManager />
      <Links />
      <Routes>
        <Route path="/" element={<section id="services">Services</section>} />
        <Route path="/blog" element={<p>Blog</p>} />
      </Routes>
    </MemoryRouter>,
  );

const click = (name: string) => fireEvent.click(screen.getByText(name));
const scrollDownTo = (y: number) => {
  vi.stubGlobal("scrollY", y);
  fireEvent.scroll(window);
};

let scrollTo: ReturnType<typeof vi.fn>;
let scrollIntoView: ReturnType<typeof vi.fn>;

beforeEach(() => {
  scrollTo = vi.fn();
  scrollIntoView = vi.fn();
  vi.stubGlobal("scrollTo", scrollTo);
  Element.prototype.scrollIntoView = scrollIntoView;
});

afterEach(() => vi.unstubAllGlobals());

describe("where a page opens", () => {
  it("opens a new page at the top", () => {
    open("/");
    scrollDownTo(900);
    scrollTo.mockClear();
    click("blog");
    expect(scrollTo).toHaveBeenLastCalledWith({ top: 0, behavior: "auto" });
  });

  it("opens a link to a section of another page at that section", () => {
    open("/blog");
    scrollTo.mockClear();
    click("services");
    expect(scrollIntoView.mock.contexts).toEqual([document.getElementById("services")]);
    expect(document.getElementById("services")).toHaveFocus();
    expect(scrollTo).not.toHaveBeenCalled();
  });

  it("goes to the same section again when its link is used again", () => {
    open("/");
    click("services");
    click("services");
    expect(scrollIntoView).toHaveBeenCalledTimes(2);
  });

  it("opens at the section when the address names one", () => {
    open("/#services");
    expect(scrollIntoView).toHaveBeenCalledTimes(1);
  });

  describe("while the page is still growing", () => {
    let grow: () => void;
    beforeEach(() => {
      vi.stubGlobal("ResizeObserver", class {
        connected = true;
        constructor(changed: () => void) { grow = () => { if (this.connected) changed(); }; }
        observe() {}
        disconnect() { this.connected = false; }
      });
      open("/blog");
      click("services");
      scrollIntoView.mockClear();
    });

    it("keeps the section in place", () => {
      grow();
      expect(scrollIntoView.mock.contexts).toEqual([document.getElementById("services")]);
    });

    it("lets the visitor scroll away", () => {
      fireEvent.wheel(window);
      grow();
      expect(scrollIntoView).not.toHaveBeenCalled();
    });

    it("lets go when another page opens", () => {
      click("blog");
      grow();
      expect(scrollIntoView).not.toHaveBeenCalled();
    });
  });

  it("opens at the top when the section does not exist", () => {
    open("/#%nothing");
    expect(scrollTo).toHaveBeenLastCalledWith({ top: 0, behavior: "auto" });
  });

  it("returns to the same place with the back button", () => {
    open("/blog");
    scrollDownTo(1200);
    click("home");
    scrollDownTo(0);
    click("back");
    expect(scrollTo).toHaveBeenLastCalledWith({ top: 1200, behavior: "auto" });
  });

  it("stays where it is when only a filter changes", () => {
    open("/blog");
    scrollTo.mockClear();
    click("filter");
    expect(scrollTo).not.toHaveBeenCalled();
  });

  it("returns to the filtered list where the visitor left it", () => {
    open("/blog");
    scrollDownTo(700);
    click("filter");
    click("home");
    click("back");
    expect(scrollTo).toHaveBeenLastCalledWith({ top: 700, behavior: "auto" });
  });
});
