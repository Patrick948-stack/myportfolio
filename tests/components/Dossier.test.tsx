import { beforeEach, describe, expect, it, vi } from "vitest";
import { screen, within } from "@testing-library/react";
import { LanguageProvider } from "@/components/LanguageProvider";
import type { Lang } from "@/lib/language";
import type { Project } from "@/types";
import { renderWithProviders } from "../test-utils";

const store = vi.hoisted(() => ({ items: [] as Project[] }));
vi.mock("@/lib/site-content", async () => {
  const { inLanguage } = await import("@/lib/translate");
  return { getLocalContent: async (_key: string, lang: Lang) => inLanguage({ items: store.items }, lang) };
});
vi.mock("next/navigation", () => ({
  notFound: () => {
    throw new Error("404");
  },
}));

const { default: DossierPage, dossierMetadata } = await import("@/views/DossierPage");

const at = (track: string, id: string) => ({ params: Promise.resolve({ track, id }) });
const show = async (track: string, id: string, lang: Lang = "en") =>
  renderWithProviders(<LanguageProvider lang={lang}>{await DossierPage({ lang, ...at(track, id) })}</LanguageProvider>);

beforeEach(() => {
  store.items = [
    { id: "mech", title: "Mech", description: "Mech text.", href: "#", track: "mechanical" },
    { id: "telescoping-pull-up-station", title: "Station", description: "Station text.", href: "#", track: "mechanical" },
    { id: "basic", title: "Basic", description: "Basic text.", href: "#" },
    {
      id: "full",
      title: "Full",
      description: "Full text.",
      href: "https://github.com/example/full",
      track: "both",
      image: "/images/full.webp",
      tags: ["Physics"],
      years: "2025–26",
      org: "Lab",
      role: "Developer",
      status: "In use",
      stack: ["Python", "PyQt6"],
      problem: "First.\n\nSecond.",
      approach: "",
      result: "Done.",
      gallery: [
        { src: "/images/more.webp", alt: "A plot", caption: "The plot" },
        { src: "", alt: "", caption: "" },
        { src: "/images/run.mp4", alt: "A run", caption: "" },
      ],
    },
  ];
});

describe("dossier", () => {
  it("shows every part that has content", async () => {
    const { container } = await show("software", "full");
    expect(screen.getByRole("heading", { level: 1, name: "Full" })).toBeInTheDocument();
    expect([...container.querySelectorAll("dt")].map((dt) => dt.textContent)).toEqual(["Years", "Role", "Status", "Disciplines", "Stack"]);
    // Approach is blank, so its heading is gone and the numbers close up.
    expect(screen.getAllByRole("heading", { level: 2 }).map((h) => h.textContent)).toEqual(["01Problem", "02Result", "More images"]);
    expect(screen.getByText("Second.").tagName).toBe("P");
    expect(screen.getAllByRole("figure")).toHaveLength(2);
    expect(screen.getByLabelText("A run")).toHaveAttribute("poster", "/images/run.webp");
    expect(screen.getByRole("link", { name: /Software projects/ })).toHaveAttribute("href", "/projects/software?project=full#portfolio");
  });

  it("stays tidy with only the original fields", async () => {
    const { container } = await show("software", "basic");
    expect(container.querySelector("dl, img, h2, figure")).toBeNull();
    expect(screen.getByText("Basic text.")).toBeInTheDocument();
    expect(screen.queryByText(/Years|Role|Status|Stack/)).toBeNull();
  });

  it("puts a project's demo on its own page", async () => {
    await show("mechanical", "telescoping-pull-up-station");
    expect(screen.getByRole("button", { name: /Open the 3D model/ })).toBeInTheDocument();
  });

  it("puts the Everest map on its own project page only", async () => {
    vi.stubGlobal("fetch", vi.fn(() => new Promise(() => {}))); // the map keeps loading
    store.items.push({ id: "mount-everest", title: "Everest", description: "Map.", href: "#" });
    const { unmount } = await show("software", "mount-everest");
    expect(screen.getByRole("heading", { name: "Turn Everest around" })).toBeInTheDocument();
    unmount();
    await show("software", "basic");
    expect(screen.queryByRole("heading", { name: "Turn Everest around" })).toBeNull();
    vi.unstubAllGlobals();
  });

  it("links to neighbors on the same side only", async () => {
    await show("software", "basic");
    const links = within(screen.getByRole("navigation", { name: "More projects" })).getAllByRole("link");
    expect(links.map((link) => link.getAttribute("href"))).toEqual(["/projects/software/full"]);
  });

  it("gives a 404 for an unknown project, the wrong side, or an unknown side", async () => {
    await expect(show("software", "nope")).rejects.toThrow("404");
    await expect(show("software", "mech")).rejects.toThrow("404");
    await expect(show("toString", "full")).rejects.toThrow("404");
  });

  it("is in French under /fr, links included, with English where French is missing", async () => {
    store.items[3] = {
      ...store.items[3],
      fr: { role: "Développement", status: " " },
      gallery: [{ src: "/images/more.webp", alt: "A plot", caption: "The plot", fr: { caption: "La courbe" } }],
    };
    const { container } = await show("software", "full", "fr");
    expect(screen.getByText("Développement")).toBeInTheDocument();
    expect(screen.getByText("In use")).toBeInTheDocument();
    expect(screen.getByText("La courbe")).toBeInTheDocument();
    expect(screen.getByText("Physique")).toBeInTheDocument();
    const inside = [...container.querySelectorAll("a")].map((a) => a.getAttribute("href")!).filter((href) => /^\/(?!images)/.test(href));
    expect(inside).toHaveLength(2);
    for (const href of inside) expect(href).toMatch(/^\/fr\/projects\//);
    expect((await dossierMetadata("fr", at("software", "full"))).alternates?.canonical).toBe("/fr/projects/mechanical/full");
  });

  it("points both copies of a shared project at the mechanical address", async () => {
    for (const track of ["mechanical", "software"]) {
      const meta = await dossierMetadata("en", at(track, "full"));
      expect(meta.alternates?.canonical).toBe("/projects/mechanical/full");
      expect(meta.openGraph?.images).toEqual([{ url: "/images/full.webp", alt: "Full" }]);
    }
    expect((await dossierMetadata("en", at("software", "basic"))).alternates?.canonical).toBe("/projects/software/basic");
  });
});
