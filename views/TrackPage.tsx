import type { Metadata } from "next";
import { notFound } from "next/navigation";
import About from "@/components/About";
import Experience from "@/components/Experience";
import ComingNext from "@/components/ComingNext";
import Contact from "@/components/Contact";
import DataVizShowcase from "@/components/DataVizShowcase";
import Portfolio from "@/components/Portfolio";
import ProjectOrbit from "@/components/ProjectOrbit";
import Research from "@/components/Research";
import Seam from "@/components/Seam";
import Services from "@/components/Services";
import SmokeText from "@/components/SmokeText";
import TrackHero from "@/components/TrackHero";
import { forTrack, projectTracks, type PortfolioTrack } from "@/data/project-tracks";
import { dictionaries } from "@/dictionaries";
import { addresses, type Lang } from "@/lib/language";
import { viewProjects } from "@/lib/projects";
import { getLocalContent } from "@/lib/site-content";

export interface TrackProps {
  params: Promise<{ track: string }>;
  searchParams: Promise<{ project?: string | string[] }>;
}

function resolveTrack(track: string): PortfolioTrack {
  if (track === "mechanical" || track === "software") return track;
  notFound();
}

export async function trackMetadata(lang: Lang, { params }: TrackProps): Promise<Metadata> {
  const track = resolveTrack((await params).track);
  const { title, description } = dictionaries[lang].tracks[track];
  return {
    title: `${title} | Patrick Mulikuza`,
    description,
    alternates: addresses(lang, `/projects/${track}`),
  };
}

export default async function TrackPage({ lang, params, searchParams }: TrackProps & { lang: Lang }) {
  const track = resolveTrack((await params).track);
  const { project } = await searchParams;
  const [about, services, portfolio, comingNext, contact] = await Promise.all([
    getLocalContent("about", lang),
    getLocalContent("services", lang),
    getLocalContent("portfolio", lang),
    getLocalContent("comingNext", lang),
    getLocalContent("contact", lang),
  ]);
  const trackBio = track === "mechanical" ? about.bioMechanical : about.bioSoftware;
  const trackAbout = {
    ...about,
    bio: trackBio?.length ? trackBio : about.bio,
    skills: forTrack(about.skills, track),
    experiences: forTrack(about.experiences, track),
  };

  // Numbered first, so a project keeps its number on both pages.
  const projects = forTrack(viewProjects(portfolio.items), track, "software");

  return (
    // The key gives each side fresh tabs and filters when you switch.
    <main key={track}>
      <TrackHero track={track} />
      <Seam seed={1} />
      <About content={trackAbout} />
      <Seam seed={2} />
      <Experience content={trackAbout} />
      <ProjectOrbit
        // Only projects with a screenshot; the rest are still in the list below.
        projects={projects
          .filter((project) => project.image)
          .map(({ id, title, source, demoHref, image }) => ({ id, title, href: demoHref || source || "#", image, alt: title }))}
        portraitSrc="/images/portrait.webp"
        depthSrc="/images/portrait-depth.webp"
      />
      <Portfolio projects={projects} track={track} initialId={typeof project === "string" ? project : undefined} />
      <Seam seed={3} />
      {track === "software" && <DataVizShowcase />}
      <Services content={{ items: forTrack(services.items, track) }} />
      <Seam seed={4} />
      <Research track={track} />
      {track === "software" && <ComingNext content={comingNext} />}
      <Seam seed={5} />
      <Contact content={contact} resumeHref={projectTracks[track].resume} />
      <SmokeText />
    </main>
  );
}
