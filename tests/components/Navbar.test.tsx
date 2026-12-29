import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, screen, within } from "@testing-library/react";
import { usePathname, useRouter } from "next/navigation";
import CommandPalette from "@/components/CommandPalette";
import Navbar from "@/components/Navbar";
import { renderWithProviders } from "../test-utils";

vi.mock("@/lib/sound"); // jsdom has no audio
vi.mock("next/navigation", () => ({ usePathname: vi.fn(() => "/"), useRouter: vi.fn(() => ({ push: vi.fn() })) }));

/** The side menu, then the phone menu. CSS shows only one at a time. */
const menus = () => screen.getAllByRole("navigation", { name: "Main", hidden: true });
const links = (menu: HTMLElement) =>
  within(menu)
    .getAllByRole("link", { hidden: true })
    .map((link) => `${link.textContent} ${link.getAttribute("href")}`);
const current = (menu: HTMLElement) =>
  within(menu)
    .getAllByRole("link", { hidden: true })
    .filter((link) => link.hasAttribute("aria-current"))
    .map((link) => link.textContent);

function show(pathname: string) {
  vi.mocked(usePathname).mockReturnValue(pathname);
  return renderWithProviders(<Navbar />);
}

const site = ["00Home /", "01Mechanical & Physics /projects/mechanical", "02Software /projects/software", "03Writing /blog"];
const track = (base = "") => [
  `00Start ${base}#header`,
  `01About ${base}#about`,
  `02Experience ${base}#experience`,
  `03Projects ${base}#portfolio`,
  `04Research ${base}#research`,
  `05Contact ${base}#contact`,
  "06Writing /blog",
];

beforeEach(() => window.localStorage.clear());
afterEach(() => {
  vi.mocked(usePathname).mockReturnValue("/");
  vi.restoreAllMocks();
});

describe("Navbar", () => {
  it.each([
    ["/", site, "00Home"],
    ["/blog", site, "03Writing"],
    ["/blog/a-post", site, "03Writing"],
    ["/projects/software", track(), "00Start"],
    ["/projects/software/quill", track("/projects/software"), "03Projects"],
  ])("lists the right links on %s, in both menus", (pathname, expected, marked) => {
    show(pathname);
    expect(menus()).toHaveLength(2);
    for (const menu of menus()) {
      expect(links(menu)).toEqual(expected);
      expect(current(menu)).toEqual([marked]);
    }
  });

  it("marks nothing on a page that isn't in the menu", () => {
    show("/nowhere");
    expect(current(menus()[0])).toEqual([]);
  });

  describe("on a track page", () => {
    // Where the top of each section is on the page. The screen is 1000 tall.
    const tops: Record<string, number> = { header: 0, about: 800, experience: 1600, portfolio: 2400, services: 3400, research: 4400, contact: 5800 };
    let scrollY = 0;

    function scrollTo(y: number) {
      scrollY = y;
      act(() => {
        fireEvent.scroll(window);
        vi.runAllTimers();
      });
      return current(menus()[0])[0];
    }

    beforeEach(() => {
      vi.useFakeTimers({ toFake: ["requestAnimationFrame", "cancelAnimationFrame", "setTimeout"] });
      vi.stubGlobal("innerHeight", 1000);
      vi.spyOn(window, "scrollY", "get").mockImplementation(() => scrollY);
      vi.spyOn(document.documentElement, "scrollHeight", "get").mockReturnValue(6200);
      for (const [id, top] of Object.entries(tops)) {
        const section = document.createElement("section");
        section.id = id;
        section.getBoundingClientRect = () => ({ top: top - scrollY }) as DOMRect;
        document.body.append(section);
      }
    });
    afterEach(() => {
      vi.useRealTimers();
      vi.unstubAllGlobals();
      for (const id of Object.keys(tops)) document.getElementById(id)?.remove();
    });

    it("follows the scroll, both ways", () => {
      show("/projects/software");
      expect(scrollTo(0)).toBe("00Start");
      expect(scrollTo(340)).toBe("00Start");
      expect(scrollTo(360)).toBe("01About");
      expect(scrollTo(2400)).toBe("03Projects");
      // Services isn't in the menu, so Projects stays marked.
      expect(scrollTo(3500)).toBe("03Projects");
      expect(scrollTo(4000)).toBe("04Research");
      expect(scrollTo(3500)).toBe("03Projects");
      // The bottom is always Contact, though its top never reaches the line.
      expect(scrollTo(5200)).toBe("05Contact");
    });
  });

  it("opens and closes the phone menu", () => {
    show("/projects/software");
    const button = screen.getByRole("button", { name: "Open menu" });
    const dialog = document.querySelector("dialog")!;
    expect(dialog.open).toBe(false);

    fireEvent.click(button);
    expect(dialog.open).toBe(true);
    expect(button).toHaveAttribute("aria-expanded", "true");
    fireEvent.click(screen.getByRole("button", { name: "Close menu" }));
    expect(dialog.open).toBe(false);
    expect(button).toHaveAttribute("aria-expanded", "false");

    fireEvent.click(button);
    fireEvent.click(within(dialog).getByRole("link", { name: "Experience" }));
    expect(dialog.open).toBe(false);
  });

  it("switches sound on, remembers it, and starts off", () => {
    const { unmount } = show("/");
    const sound = () => screen.getByRole("switch", { name: "Sound effects" });
    expect(sound()).toHaveAttribute("aria-checked", "false");
    fireEvent.click(sound());
    expect(sound()).toHaveAttribute("aria-checked", "true");
    unmount();
    show("/");
    expect(sound()).toHaveAttribute("aria-checked", "true");
  });
});

it("the command menu stays on the dossier's side", () => {
  const push = vi.fn();
  vi.mocked(usePathname).mockReturnValue("/projects/software/quill");
  vi.mocked(useRouter).mockReturnValue({ push } as never);
  renderWithProviders(<CommandPalette />);
  fireEvent.click(screen.getByRole("button", { name: /open command menu/i }));
  fireEvent.click(screen.getByText("Go to Contact"));
  expect(push).toHaveBeenCalledWith("/projects/software#contact");
});
