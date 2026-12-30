import { afterEach, describe, expect, it, vi } from "vitest";
import { fireEvent, screen } from "@testing-library/react";
import { usePathname, useRouter } from "next/navigation";
import CommandPalette from "@/components/CommandPalette";
import { LanguageProvider } from "@/components/LanguageProvider";
import LanguageSwitch from "@/components/LanguageSwitch";
import Navbar from "@/components/Navbar";
import Research from "@/components/Research";
import Services from "@/components/Services";
import FeaturedWriting from "@/components/blog/FeaturedWriting";
import { splitPath } from "@/lib/language";
import { renderWithProviders } from "../test-utils";

vi.mock("@/lib/sound"); // jsdom has no audio
vi.mock("next/navigation", () => ({ usePathname: vi.fn(() => "/"), useRouter: vi.fn(() => ({ push: vi.fn() })) }));

function show(pathname: string, ui: React.ReactElement) {
  vi.mocked(usePathname).mockReturnValue(pathname);
  window.history.replaceState(null, "", pathname + (pathname.includes("software") ? "?project=quill" : ""));
  return renderWithProviders(<LanguageProvider lang={splitPath(pathname).lang}>{ui}</LanguageProvider>);
}
afterEach(() => vi.mocked(usePathname).mockReturnValue("/"));

describe("LanguageSwitch", () => {
  it.each([
    ["/", "Passer en français", "/fr"],
    ["/fr", "Switch to English", "/"],
    ["/projects/mechanical/blimp", "Passer en français", "/fr/projects/mechanical/blimp"],
    ["/fr/blog/a-post", "Switch to English", "/blog/a-post"],
  ])("links %s to the same page in the other language", (path, name, href) => {
    show(path, <LanguageSwitch />);
    const link = screen.getByRole("link", { name });
    expect(link).toHaveAttribute("href", href);
    expect(link).toHaveAttribute("hreflang", splitPath(href).lang);
  });

  it("keeps the section on screen and the chosen project", () => {
    show("/projects/software", <LanguageSwitch section="portfolio" />);
    const link = screen.getByRole<HTMLAnchorElement>("link");
    fireEvent.pointerDown(link);
    expect(link.getAttribute("href")).toBe("/fr/projects/software?project=quill#portfolio");
  });

  it("is in the site header", () => {
    show("/", <Navbar />);
    expect(screen.getByRole("link", { name: "Passer en français" })).toBeInTheDocument();
  });
});

describe("on a French page", () => {
  it("the command menu goes to French pages", () => {
    const push = vi.fn();
    vi.mocked(useRouter).mockReturnValue({ push } as never);
    show("/fr/projects/software/quill", <CommandPalette />);
    for (const label of ["Aller à l’accueil", "Aller au contact", "Lancer une équipe de robots", "Explorer le mont Everest", "Aller aux articles"]) {
      fireEvent.click(screen.getByRole("button", { name: "Ouvrir le menu de commandes" }));
      fireEvent.click(screen.getByText(label));
    }
    expect(push.mock.calls.map(([href]) => href)).toEqual([
      "/fr",
      "/fr/projects/software#contact",
      "/fr/projects/mechanical/multi-robot-exploration#robots",
      "/fr/projects/software/mount-everest#visualization",
      "/fr/blog",
    ]);
  });

  it("links from the admin stay in French too", () => {
    const item = { iconKey: "code", title: "T", description: "D", ctaLabel: "Lire", ctaHref: "/blog" };
    show("/fr/projects/software", <Services content={{ items: [item] }} />);
    expect(screen.getByRole("link", { name: "Lire" })).toHaveAttribute("href", "/fr/blog");
  });

  it("says which papers and articles are in English", () => {
    show("/fr/projects/software", <Research track="software" />);
    for (const link of screen.getAllByRole("link")) expect(link).toHaveTextContent("Lire le document (en anglais)");
    show("/fr/blog", <FeaturedWriting />);
    const articles = screen.getAllByRole("link").filter((link) => link.getAttribute("href")?.includes("whitman.edu"));
    expect(articles).toHaveLength(14);
    for (const link of articles) expect(link).toHaveTextContent("(en anglais)");
  });
});

it("English pages don't say that links are in English", () => {
  show("/projects/software", <Research track="software" />);
  expect(screen.queryByText(/in English|en anglais/)).toBeNull();
});
