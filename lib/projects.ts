import type { PortfolioTrack } from "@/data/project-tracks";
import { splitPath } from "@/lib/language";
import type { Project } from "@/types";

/** Exactly what a card or dossier shows. Anything blank is undefined. */
export interface ProjectView extends Project {
  /** Its place in the full portfolio, so it's the same on both pages. */
  number: string;
  tags: string[];
  stack: string[];
  /** The project's own page elsewhere, usually GitHub. */
  source?: string;
}

const text = (value?: string) => value?.trim() || undefined;
const list = (value?: string[]) => (value ?? []).map((item) => item.trim()).filter(Boolean);

/** Numbers every project, then tidies it: "" and [] both count as missing. */
export function viewProjects(items: readonly Project[]): ProjectView[] {
  return items.map((project, i) => ({
    ...project,
    number: String(i + 1).padStart(3, "0"),
    image: text(project.image),
    demoHref: link(project.demoHref),
    source: link(project.href),
    tags: list(project.tags),
    years: text(project.years),
    org: text(project.org),
    role: text(project.role),
    status: text(project.status),
    stack: list(project.stack),
    problem: text(project.problem),
    approach: text(project.approach),
    result: text(project.result),
    gallery: project.gallery?.filter((image) => text(image.src)),
  }));
}

/** An address of "#" means the project has nowhere to link to. */
function link(href?: string) {
  const address = text(href);
  return address === "#" ? undefined : address;
}

export const isGitHub = (href: string) => href.startsWith("https://github.com/");

/** In English. Give it to inLang for the other language. */
export const dossierPath = (track: PortfolioTrack, id: string) => `/projects/${track}/${encodeURIComponent(id)}`;

/** Which side of the site a path belongs to, and whether it's a dossier. In either language. */
export function trackFromPath(pathname: string): { track?: PortfolioTrack; dossier: boolean } {
  const match = splitPath(pathname).path.match(/^\/projects\/(mechanical|software)(\/[^/]+)?/);
  return { track: match?.[1] as PortfolioTrack | undefined, dossier: Boolean(match?.[2]) };
}

/** Images uploaded in the admin live on another domain, which Next's resizer refuses. */
export const isLocalImage = (src: string) => src.startsWith("/");

/** One resized copy, never larger than the original. */
export const resizedImage = (src: string, width: 828 | 1920) =>
  isLocalImage(src) ? `/_next/image?url=${encodeURIComponent(src)}&w=${width}&q=75` : src;
