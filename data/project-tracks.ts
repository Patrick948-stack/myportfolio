export const projectTracks = {
  mechanical: {
    title: "Mechanical Engineering",
    description: "Mechanisms, robotics, and the work that goes into testing a design.",
  },
  software: {
    title: "Software Engineering",
    description: "Tools I’ve built for students, researchers, and robots.",
  },
} as const;

export type PortfolioTrack = keyof typeof projectTracks;
