import { beforeEach, describe, expect, it, vi } from "vitest";
import { act, createEvent, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Portfolio from "@/components/Portfolio";
import { forTrack } from "@/data/project-tracks";
import { viewProjects } from "@/lib/projects";
import type { Project } from "@/types";

const project = (id: string, extra: Partial<Project> = {}): Project => ({
  id,
  title: `Project ${id}`,
  description: `About ${id}.`,
  href: "#",
  ...extra,
});

const items = [
  project("a", { tags: ["Physics"], track: "mechanical", org: "Personal project", years: "2025–26" }),
  project("b", { tags: ["Web"], href: "https://github.com/example/b", demoHref: "https://b.example" }),
  project("c", { tags: ["Physics", "Web"], track: "both" }),
  project("d", { tags: ["Web"] }),
];

const setup = (track: "mechanical" | "software" = "software", initialId?: string) =>
  render(<Portfolio projects={forTrack(viewProjects(items), track, "software")} track={track} initialId={initialId} />);

const caption = () => within(document.querySelector<HTMLElement>("[data-caption]")!);
const cards = () => within(screen.getByRole("list", { name: "Projects" })).getAllByRole("link");
const card = (id: string) => cards().find((link) => within(link).queryByText(`Project ${id}`))!;
const count = () => screen.getByText(/^of \d+$|of \d+/, { selector: "p" }).textContent;
const previous = () => screen.getByRole("button", { name: "Previous project" });
const next = () => screen.getByRole("button", { name: "Next project" });
/** Clicks, and says whether the browser would have followed the link. */
function follows(element: HTMLElement, init = {}) {
  const event = createEvent.click(element, { button: 0, ...init });
  let blocked = false;
  const listen = (e: Event) => {
    blocked = e.defaultPrevented;
    e.preventDefault(); // jsdom can't navigate
  };
  window.addEventListener("click", listen, { once: true });
  fireEvent(element, event);
  return !blocked;
}

beforeEach(() => {
  window.history.replaceState(null, "", "/projects/software");
});

describe("Portfolio carousel", () => {
  it("describes the selected card, and changes with it", () => {
    setup();
    expect(caption().getByText("About b.")).toBeInTheDocument();
    expect(caption().getByRole("link", { name: "See dossier: Project b" })).toHaveAttribute("href", "/projects/software/b");
    expect(caption().getByRole("link", { name: "Open demo for Project b" })).toHaveAttribute("href", "https://b.example");
    expect(caption().getByRole("link", { name: "View project: Project b" })).toHaveAttribute("href", "https://github.com/example/b");

    fireEvent.click(card("c"));
    expect(card("c")).toHaveAttribute("aria-current", "true");
    expect(caption().getByText("About c.")).toBeInTheDocument();
    // "#" means there is nowhere to link to.
    expect(caption().getAllByRole("link")).toHaveLength(1);
    expect(caption().getByRole("link")).toHaveAttribute("href", "/projects/software/c");
  });

  it("selects on the first click and opens on the second", () => {
    setup();
    expect(follows(card("c"))).toBe(false);
    expect(card("c")).toHaveAttribute("href", "/projects/software/c");
    expect(card("c")).toHaveAttribute("aria-current", "true");
  });

  it("leaves new-tab clicks alone", () => {
    setup();
    expect(follows(card("d"), { metaKey: true })).toBe(true);
    expect(card("b")).toHaveAttribute("aria-current", "true");
  });

  it("counts, and stops at both ends", () => {
    setup();
    expect(count()).toBe("1 of 3");
    expect(previous()).toBeDisabled();
    fireEvent.click(next());
    expect(count()).toBe("2 of 3");
    expect(previous()).toBeEnabled();
    fireEvent.click(next());
    expect(next()).toBeDisabled();
  });

  it("filters, starting at the first match and counting only matches", () => {
    setup();
    fireEvent.click(next());
    fireEvent.click(screen.getByRole("button", { name: /^Physics/ }));
    expect(cards()).toHaveLength(1);
    expect(count()).toBe("1 of 1");
    expect(caption().getByText("About c.")).toBeInTheDocument();
    expect(previous()).toBeDisabled();
    expect(next()).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: /^All/ }));
    expect(count()).toBe("1 of 3");
  });

  it("keeps a project's number on both pages and under a filter", () => {
    const { unmount } = setup("software");
    expect(within(card("c")).getByText("003")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /^Physics/ }));
    expect(within(card("c")).getByText("003")).toBeInTheDocument();
    unmount();
    setup("mechanical");
    expect(within(card("a")).getByText("001")).toBeInTheDocument();
    expect(within(card("c")).getByText("003")).toBeInTheDocument();
  });

  it("starts on the card from the server, or the first if it isn't here", () => {
    const { unmount } = setup("software", "d");
    expect(count()).toBe("3 of 3");
    unmount();
    setup("software", "a");
    expect(count()).toBe("1 of 3");
  });

  it("remembers the selected card in the address, keeping the rest of it", () => {
    vi.useFakeTimers();
    window.history.replaceState(null, "", "/projects/software?x=1#portfolio");
    setup();
    act(() => void vi.runAllTimers());
    expect(window.location.search).toBe("?x=1");
    fireEvent.click(card("d"));
    act(() => void vi.runAllTimers());
    expect(window.location.search + window.location.hash).toBe("?x=1&project=d#portfolio");
    vi.useRealTimers();
  });

  it("selects with keyboard focus and with the arrow keys", async () => {
    // jsdom doesn't track :focus-visible, so say yes for it here.
    const matches = Element.prototype.matches;
    vi.spyOn(Element.prototype, "matches").mockImplementation(function (this: Element, query) {
      return query === ":focus-visible" || matches.call(this, query);
    });
    const user = userEvent.setup();
    setup();
    screen.getByRole("button", { name: /^Physics/ }).focus();
    await user.tab(); // the last filter button is behind us, so this is the first card
    if (document.activeElement !== card("b")) await user.tab();
    expect(document.activeElement).toBe(card("b"));
    await user.tab();
    expect(card("c")).toHaveAttribute("aria-current", "true");
    await user.keyboard("{ArrowLeft}{ArrowRight}");
    expect(document.activeElement).toBe(card("c")); // one card at a time
    await user.keyboard("{ArrowRight}");
    expect(document.activeElement).toBe(card("d"));
    expect(caption().getByText("About d.")).toBeInTheDocument();
    vi.restoreAllMocks();
  });

  it("can be paused and started again", () => {
    setup();
    fireEvent.click(caption().getByRole("button", { name: "Pause" }));
    fireEvent.click(caption().getByRole("button", { name: "Play" }));
    expect(caption().getByRole("button", { name: "Pause" })).toBeInTheDocument();
  });

  it("goes around when there are enough cards", () => {
    const many = Array.from({ length: 7 }, (_, i) => project(`p${i}`));
    render(<Portfolio projects={viewProjects(many)} track="software" />);
    fireEvent.click(previous());
    expect(card("p6")).toHaveAttribute("aria-current", "true");
    fireEvent.click(next());
    expect(card("p0")).toHaveAttribute("aria-current", "true");
  });

  it("shows no empty labels for a project with only the basics", () => {
    render(<Portfolio projects={viewProjects([project("x", { years: "", org: "  ", tags: [], stack: [], image: "" })])} track="software" />);
    expect(card("x").textContent).toBe("001Project x");
    expect(caption().getAllByText(/./).map((el) => el.textContent?.trim())).toEqual(["Project x", "About x.", "See dossier"]);
  });

  it("says so when there are no projects", () => {
    render(<Portfolio projects={[]} track="software" />);
    expect(screen.getByText(/no projects/i)).toBeInTheDocument();
  });
});
