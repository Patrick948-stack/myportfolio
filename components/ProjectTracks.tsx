import Link from "next/link";
import { FaArrowRight } from "react-icons/fa6";
import { projectTracks } from "@/data/project-tracks";
import Reveal from "./Reveal";

export default function ProjectTracks() {
  return (
    <section id="portfolio" className="px-[10%] py-12">
      <Reveal>
        <h2 className="text-5xl font-semibold text-white sm:text-6xl">Projects</h2>
        <div className="mt-8 grid gap-5 sm:grid-cols-2">
          {Object.entries(projectTracks).map(([track, { title, description }]) => (
            <Link
              key={track}
              href={`/projects/${track}`}
              className="group block rounded-xl border border-white/10 bg-[#141414] p-6 transition-colors hover:border-[#ff004f] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ff759f]"
            >
              <span className="flex items-center justify-between gap-4 text-xl font-semibold text-white">
                {title}
                <FaArrowRight aria-hidden className="shrink-0 text-[#ff759f]" />
              </span>
              <span className="mt-2 block text-sm leading-relaxed text-[#ababab]">{description}</span>
            </Link>
          ))}
        </div>
      </Reveal>
    </section>
  );
}
