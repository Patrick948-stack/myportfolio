import type { Dictionary } from "@/dictionaries";
import type { ProjectTrack } from "@/types";

/** The papers and their titles are in English. Tags and summaries are in dictionaries/. */
export interface ResearchPaper {
  id: keyof Dictionary["research"]["papers"];
  track: ProjectTrack;
  iconKey: string;
  title: string;
  href: string;
}

export const papers: ResearchPaper[] = [
  {
    id: "astro-agent",
    track: "software",
    iconKey: "robot",
    title: "Astro-Agent Research Proposal",
    href: "/Astro_agent_research_proposal_Final_Version.pdf",
  },
  {
    id: "cell-phone-radiation",
    track: "mechanical",
    iconKey: "tower-broadcast",
    title: "Cell Phone Radiation Safety",
    href: "/Cell%20Phone%20Radiation%20Safety.pdf",
  },
  {
    id: "crazy-bounces",
    track: "mechanical",
    iconKey: "basketball",
    title: "Investigating Crazy Bounces",
    href: "/Investigating%20Crazy%20Bounces.pdf",
  },
  {
    id: "power-privilege",
    track: "mechanical",
    iconKey: "scale-balanced",
    title: "Power and Privilege Symposium Reflection",
    href: "/Power_and_Privilege_Symposium_Reflection.pdf",
  },
  {
    id: "relativistic-photography",
    track: "both",
    iconKey: "rocket",
    title: "Simulating Relativistic Photography with Python",
    href: "/Simulating%20Relativistic%20Photography%20with%20Python.pdf",
  },
  {
    id: "diffraction-metrology",
    track: "mechanical",
    iconKey: "microscope",
    title: "Testing Reliability of Diffraction Metrology",
    href: "/Testing%20Reliability%20of%20Diffraction%20Metrology.pdf",
  },
  {
    id: "electric-fields",
    track: "mechanical",
    iconKey: "bolt",
    title: "Electric Fields and Van der Waals Forces",
    href: "/electric_fields_vdw_noimages.pdf",
  },
];
