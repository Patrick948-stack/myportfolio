import type { PortfolioTrack } from "@/data/project-tracks";
import { dictionaries, type Dictionary } from "@/dictionaries";
import { inLang, splitPath } from "@/lib/language";
import { trackFromPath } from "@/lib/projects";

export interface MenuItem {
  id: keyof Dictionary["menu"] | PortfolioTrack;
  label: string;
  href: string;
  /** The section it leads to, when it is on the track page. */
  section?: string;
}

/** In the order they come on the page. */
const sections = [
  { id: "start", section: "header" },
  { id: "about", section: "about" },
  { id: "experience", section: "experience" },
  { id: "projects", section: "portfolio" },
  { id: "research", section: "research" },
  { id: "contact", section: "contact" },
] as const;

/**
 * The menu for a page, in the page's language. `current` is the item to mark. It
 * is null on a track page, where it depends on how far you have scrolled.
 */
export function menuFor(pathname: string): { items: MenuItem[]; current: number | null } {
  const { lang, path } = splitPath(pathname);
  const t = dictionaries[lang];
  const { track, dossier } = trackFromPath(path);
  const writing: MenuItem = { id: "writing", label: t.menu.writing, href: inLang(lang, "/blog") };

  if (track) {
    const base = dossier ? inLang(lang, `/projects/${track}`) : "";
    return {
      items: [...sections.map(({ id, section }) => ({ id, section, label: t.menu[id], href: `${base}#${section}` })), writing],
      current: dossier ? sections.findIndex(({ id }) => id === "projects") : null,
    };
  }

  const items: MenuItem[] = [
    { id: "home", label: t.menu.home, href: inLang(lang, "/") },
    { id: "mechanical", label: t.tracks.mechanical.navLabel, href: inLang(lang, "/projects/mechanical") },
    { id: "software", label: t.tracks.software.navLabel, href: inLang(lang, "/projects/software") },
    writing,
  ];
  return { items, current: path === "/" ? 0 : path.startsWith("/blog") ? 3 : -1 };
}
