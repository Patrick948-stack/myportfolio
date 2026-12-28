export interface FeaturedArticle {
  title: string;
  summary: string;
  topic: "Personal stories" | "Campus life" | "Careers & research" | "Creative work";
  date?: string;
  href: string;
}

const WHITMAN = "https://www.whitman.edu";

// Stories Patrick wrote for Whitman College, hosted on whitman.edu.
export const featuredWriting: FeaturedArticle[] = [
  {
    title: "Whitman’s Ultimate Turned a Reluctant Athlete into a Frisbee Fanatic",
    summary: "I was an all-sports dropout. Then a very patient Frisbee team got hold of me.",
    topic: "Personal stories",
    href: `${WHITMAN}/admission-and-aid/student-voices/whitmans-ultimate-turned-a-reluctant-athlete-into-a-frisbee-fanatic`,
  },
  {
    title: "The Origins of a Neuroscientist",
    summary: "How Sofia Del Fiol went from a first chemistry class to presenting epilepsy research at a national conference.",
    topic: "Careers & research",
    date: "Spring 2026",
    href: `${WHITMAN}/whitman-stories/whitman-magazine/spring-2026/the-origins-of-a-student-neuroscientist`,
  },
  {
    title: "‘Roll Modelz’: Whittie Filmmakers Flip the Script on Lowriders & Chicano Culture",
    summary: "Two recent grads made a documentary about a Walla Walla lowrider club and earned its trust by showing up.",
    topic: "Creative work",
    date: "Winter 2026",
    href: `${WHITMAN}/whitman-stories/roll-modelz-whittie-filmmakers-flip-the-script-on-lowriders-and-chicano-culture`,
  },
  {
    title: "Come for the Disc, Stay for the People: Inside Whitman’s Ultimate Club Teams",
    summary: "Players on both Ultimate teams on competing hard, dancing at halftime, and welcoming beginners.",
    topic: "Campus life",
    date: "April 2026",
    href: `${WHITMAN}/whitman-stories/come-for-the-disc-stay-for-the-people-inside-whitmans-ultimate-club-teams`,
  },
  {
    title: "Charting a Path to Med School & Beyond at Whitman",
    summary: "What four years of getting ready for med school look like, through senior Marika Cartier’s story.",
    topic: "Careers & research",
    date: "March 2026",
    href: `${WHITMAN}/whitman-stories/charting-a-path-to-med-school-and-beyond-at-whitman`,
  },
  {
    title: "Whitman Students Bring Human-Centered Design to Life in Puzzle Room Project",
    summary: "Behind the scenes as students turn a school building into a fairy-tale puzzle world for Halloween.",
    topic: "Creative work",
    date: "December 2025",
    href: `${WHITMAN}/whitman-stories/whitman-students-bring-human-centered-design-to-life-in-puzzle-room-project`,
  },
  {
    title: "Summer in the Emerald City: Whitman Students Find Amazing Internship Opportunities in Seattle",
    summary: "Cancer research, nonprofit work, and art collections, and what a summer in Seattle taught the interns.",
    topic: "Careers & research",
    date: "December 2025",
    href: `${WHITMAN}/whitman-stories/summer-in-the-emerald-city-whitman-students-find-amazing-internship-opportunities-in-seattle`,
  },
  {
    title: "Need Job Apps & Interview Advice? Ask a Student Career Advisor",
    summary: "From sweating through my first mock interview to helping other students get ready for theirs.",
    topic: "Personal stories",
    href: `${WHITMAN}/admission-and-aid/student-voices/need-job-apps-interview-advice-ask-a-student-career-advisor`,
  },
  {
    title: "Fascinating First Year Seminars: How Learning Launches Off at Whitman",
    summary: "Monsters, James Baldwin, and how your brain learns: a tour of the courses first-years can take.",
    topic: "Campus life",
    date: "June 2025",
    href: `${WHITMAN}/whitman-stories/fascinating-first-year-seminars-how-learning-launches-off-at-whitman`,
  },
  {
    title: "Whitman College Celebrates Black History Month",
    summary: "History talks, poetry, art, and a hair care workshop: a month on campus and the groups behind it.",
    topic: "Campus life",
    date: "February 2025",
    href: `${WHITMAN}/whitman-stories/whitman-college-celebrates-black-history-month`,
  },
];
