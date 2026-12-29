import type { Dictionary } from "@/dictionaries";

/** The articles and their titles are in English. Summaries and dates are in dictionaries/. */
export interface FeaturedArticle {
  id: keyof Dictionary["blog"]["stories"];
  title: string;
  topic: keyof Dictionary["blog"]["topics"];
  href: string;
}

const WHITMAN = "https://www.whitman.edu";

// Stories Patrick wrote for Whitman College, hosted on whitman.edu.
export const featuredWriting: FeaturedArticle[] = [
  {
    id: "frisbee-fanatic",
    title: "Whitman’s Ultimate Turned a Reluctant Athlete into a Frisbee Fanatic",
    topic: "Personal stories",
    href: `${WHITMAN}/admission-and-aid/student-voices/whitmans-ultimate-turned-a-reluctant-athlete-into-a-frisbee-fanatic`,
  },
  {
    id: "neuroscientist",
    title: "The Origins of a Neuroscientist",
    topic: "Careers & research",
    href: `${WHITMAN}/whitman-stories/whitman-magazine/spring-2026/the-origins-of-a-student-neuroscientist`,
  },
  {
    id: "roll-modelz",
    title: "‘Roll Modelz’: Whittie Filmmakers Flip the Script on Lowriders & Chicano Culture",
    topic: "Creative work",
    href: `${WHITMAN}/whitman-stories/roll-modelz-whittie-filmmakers-flip-the-script-on-lowriders-and-chicano-culture`,
  },
  {
    id: "ultimate-clubs",
    title: "Come for the Disc, Stay for the People: Inside Whitman’s Ultimate Club Teams",
    topic: "Campus life",
    href: `${WHITMAN}/whitman-stories/come-for-the-disc-stay-for-the-people-inside-whitmans-ultimate-club-teams`,
  },
  {
    id: "med-school",
    title: "Charting a Path to Med School & Beyond at Whitman",
    topic: "Careers & research",
    href: `${WHITMAN}/whitman-stories/charting-a-path-to-med-school-and-beyond-at-whitman`,
  },
  {
    id: "puzzle-room",
    title: "Whitman Students Bring Human-Centered Design to Life in Puzzle Room Project",
    topic: "Creative work",
    href: `${WHITMAN}/whitman-stories/whitman-students-bring-human-centered-design-to-life-in-puzzle-room-project`,
  },
  {
    id: "seattle",
    title: "Summer in the Emerald City: Whitman Students Find Amazing Internship Opportunities in Seattle",
    topic: "Careers & research",
    href: `${WHITMAN}/whitman-stories/summer-in-the-emerald-city-whitman-students-find-amazing-internship-opportunities-in-seattle`,
  },
  {
    id: "career-advisor",
    title: "Need Job Apps & Interview Advice? Ask a Student Career Advisor",
    topic: "Personal stories",
    href: `${WHITMAN}/admission-and-aid/student-voices/need-job-apps-interview-advice-ask-a-student-career-advisor`,
  },
  {
    id: "study-abroad",
    title: "From First Steps to Farewell: Tag Along With Whitman’s Study Abroad Students",
    topic: "Campus life",
    href: `${WHITMAN}/whitman-stories/from-first-steps-to-farewell-tag-along-with-whitmans-study-abroad-students`,
  },
  {
    id: "first-year-seminars",
    title: "Fascinating First Year Seminars: How Learning Launches Off at Whitman",
    topic: "Campus life",
    href: `${WHITMAN}/whitman-stories/fascinating-first-year-seminars-how-learning-launches-off-at-whitman`,
  },
  {
    id: "goldwater",
    title: "Whitman Juniors Vee Edwards & Nicola Myers Selected as Goldwater Scholars",
    topic: "Careers & research",
    href: `${WHITMAN}/whitman-stories/whitman-juniors-vee-edwards-and-nicola-myers-selected-as-goldwater-scholars`,
  },
  {
    id: "ultimate-nationals",
    title: "Whitman Sweets Head to Ultimate Nationals in First-Ever West Coast Showdown",
    topic: "Campus life",
    href: `${WHITMAN}/whitman-stories/whitman-sweets-head-to-ultimate-nationals-in-first-ever-west-coast-showdown`,
  },
  {
    id: "mayo-clinic",
    title: "Whitman Students Selected for Mayo Clinic Summer Fellowship",
    topic: "Careers & research",
    href: `${WHITMAN}/whitman-stories/whitman-students-selected-for-mayo-clinic-summer-fellowship`,
  },
  {
    id: "black-history-month",
    title: "Whitman College Celebrates Black History Month",
    topic: "Campus life",
    href: `${WHITMAN}/whitman-stories/whitman-college-celebrates-black-history-month`,
  },
];
