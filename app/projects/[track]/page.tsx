import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Portfolio from "@/components/Portfolio";
import { projectTracks, type PortfolioTrack } from "@/data/project-tracks";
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
  const otherTrack = track === "mechanical" ? "software" : "mechanical";
  const { title, description } = projectTracks[track];
  const { items } = await getSiteContent("portfolio");
  const projects = items.filter((project) => project.track === "both" || (project.track ?? "software") === track);

  return (
    <main className="min-h-screen px-[10%] pb-20 pt-32 sm:pt-40">
      <header className="mb-10">
        <h1 className="text-4xl font-semibold text-white sm:text-6xl">{title}</h1>
        <p className="mt-4 max-w-xl text-[#ababab]">{description}</p>
        <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-sm">
          <Link className="underline underline-offset-4 hover:text-[#ff759f]" href={`/projects/${otherTrack}`}>
            {projectTracks[otherTrack].title}
          </Link>
          <a
            className="underline underline-offset-4 hover:text-[#ff759f]"
            href={track === "mechanical" ? "/my-cv.pdf" : "/software-engineering-resume.pdf"}
          >
            Résumé (PDF)
          </a>
        </div>
      </header>
      <Portfolio content={{ items: projects }} />
    </main>
  );
}
