import type { ProjectTrack } from "@/types";

export const projectTracks = {
  mechanical: {
    title: "Mechanical Engineering & Physics",
    navLabel: "Mechanical & Physics",
    description: "Mechanisms, robots, and lab work, from the first sketch to the simulation that tries to break it.",
    resume: "/my-cv.pdf",
  },
  software: {
    title: "Software Engineering",
    navLabel: "Software",
    description: "Web apps for students, tools for a physics lab, and simulators for robot teams.",
    resume: "/software-engineering-resume.pdf",
  },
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
