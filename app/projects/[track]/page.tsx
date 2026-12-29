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
import RobotTeam from "@/components/RobotTeam";
import Services from "@/components/Services";
import SmokeText from "@/components/SmokeText";
import StationViewer from "@/components/StationViewer";
import TrackHero from "@/components/TrackHero";
import { forTrack, projectTracks, type PortfolioTrack } from "@/data/project-tracks";
import { getSiteContent } from "@/lib/site-content";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ track: string }> };

function resolveTrack(track: string): PortfolioTrack {
  if (track === "mechanical" || track === "software") return track;
  notFound();
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const track = resolveTrack((await params).track);
  return {
    title: `${projectTracks[track].title} | Patrick Mulikuza`,
    description: projectTracks[track].description,
    alternates: { canonical: `/projects/${track}` },
  };
}

export default async function ProjectTrackPage({ params }: Props) {
  const track = resolveTrack((await params).track);
  const [about, services, portfolio, comingNext, contact] = await Promise.all([
    getSiteContent("about"),
    getSiteContent("services"),
    getSiteContent("portfolio"),
    getSiteContent("comingNext"),
    getSiteContent("contact"),
  ]);
  const trackBio = track === "mechanical" ? about.bioMechanical : about.bioSoftware;
  const trackAbout = {
    ...about,
    bio: trackBio?.length ? trackBio : about.bio,
    skills: forTrack(about.skills, track),
    experiences: forTrack(about.experiences, track),
  };

  const projects = forTrack(portfolio.items, track, "software");

  return (
    // The key gives each side fresh tabs and filters when you switch.
    <main key={track}>
      <TrackHero track={track} />
      <About content={trackAbout} />
      <Experience content={trackAbout} />
      <ProjectOrbit
        // Only projects with a screenshot; the rest are still in the list below.
        projects={projects
          .filter((project) => project.image)
          .map(({ id, title, href, demoHref, image }) => ({ id, title, href: demoHref || href, image, alt: title }))}
        portraitSrc="/images/portrait.webp"
        depthSrc="/images/portrait-depth.webp"
      />
      <Portfolio content={{ items: projects }} />
      {track === "mechanical" ? <StationViewer /> : <DataVizShowcase />}
      <RobotTeam />
      <Services content={{ items: forTrack(services.items, track) }} />
      <Research track={track} />
      {track === "software" && <ComingNext content={comingNext} />}
      <Contact content={contact} resumeHref={projectTracks[track].resume} />
      <SmokeText />
    </main>
  );
}
