import type { ProjectTrack } from "@/types";

/** The two sides of the site. Their names and descriptions are in dictionaries/. */
export const projectTracks = {
  mechanical: { resume: "/my-cv.pdf" },
  software: { resume: "/software-engineering-resume.pdf" },
} as const;

export type PortfolioTrack = keyof typeof projectTracks;

/** Items with no track of their own fall back to `fallback`. */
export function forTrack<T extends { track?: ProjectTrack }>(
  items: readonly T[],
  track: PortfolioTrack,
  fallback: ProjectTrack = "both"
): T[] {
  return items.filter((item) => {
    const shownOn = item.track ?? fallback;
    return shownOn === "both" || shownOn === track;
  });
}
