"use client";
import { useMemo, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { FaArrowUpRightFromSquare, FaCode, FaGithub, FaPlay } from "react-icons/fa6";
import Reveal from "./Reveal";
import TiltCard from "./TiltCard";
import { useSound } from "./SoundProvider";
import type { PortfolioContent, Project } from "@/types";

const INITIAL_COUNT = 7;
const linkClass =
  "inline-flex items-center gap-2 py-1 text-sm font-medium text-white underline decoration-[#ff004f] decoration-2 underline-offset-4 transition-colors hover:text-[#ff759f] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ff759f]";

function ProjectCard({ project, featured }: { project: Project; featured: boolean }) {
  const { hover, click } = useSound();
  const source = project.href && project.href !== "#" ? project.href : undefined;
  const onGitHub = source?.startsWith("https://github.com/");

  return (
    <TiltCard
      maxTilt={featured ? 2 : 5}
      onMouseEnter={hover}
      className={`group flex h-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#141414] transition-colors duration-500 hover:border-[#ff004f] ${
        featured ? "lg:flex-row" : ""
      }`}
    >
      <div className={`relative aspect-[16/10] shrink-0 overflow-hidden bg-[#1b1518] ${featured ? "lg:w-3/5" : ""}`}>
        {project.image ? (
          <Image
            src={project.image}
            alt=""
            fill
            sizes={featured ? "(min-width: 1024px) 50vw, 90vw" : "(min-width: 1280px) 27vw, (min-width: 640px) 42vw, 90vw"}
            className="object-cover object-top transition-transform duration-700 group-hover:scale-105"
          />
        ) : (
          <div aria-hidden className="grid h-full place-items-center text-5xl text-[#ff004f] transition-transform duration-700 group-hover:scale-110">
            <FaCode />
          </div>
        )}
        <div aria-hidden className="absolute inset-0 origin-bottom scale-y-0 bg-gradient-to-t from-[#ff004f]/70 to-transparent transition-transform duration-500 group-hover:scale-y-100" />
      </div>
      <div className={`flex flex-1 flex-col p-6 ${featured ? "lg:justify-center lg:p-10" : ""}`}>
        <h3 className={`font-semibold leading-snug text-white ${featured ? "text-2xl sm:text-3xl" : "text-xl"}`}>{project.title}</h3>
        <p className={`mt-3 leading-relaxed text-[#b5b5b5] ${featured ? "" : "text-sm"}`}>{project.description}</p>
        {(project.demoHref || source) && (
          <div className={`flex flex-wrap gap-x-6 gap-y-2 pt-5 ${featured ? "" : "mt-auto"}`}>
            {project.demoHref && (
              <a href={project.demoHref} target="_blank" rel="noopener noreferrer" data-cursor="link" onClick={click} aria-label={`Open demo for ${project.title}`} className={linkClass}>
                <FaPlay aria-hidden className="text-xs" /> Open demo
              </a>
            )}
            {source && (
              <a href={source} target="_blank" rel="noopener noreferrer" data-cursor="link" onClick={click} aria-label={`View project: ${project.title}`} className={linkClass}>
                {onGitHub ? <FaGithub aria-hidden /> : <FaArrowUpRightFromSquare aria-hidden className="text-xs" />}
                {onGitHub ? "GitHub" : "View project"}
              </a>
            )}
          </div>
        )}
      </div>
    </TiltCard>
  );
}

export default function Portfolio({ content }: { content: PortfolioContent }) {
  const { click } = useSound();
  const [filter, setFilter] = useState<string | null>(null);
  const [showAll, setShowAll] = useState(false);

  const filters = useMemo(() => [...new Set(content.items.flatMap((project) => project.tags ?? []))], [content.items]);
  const matching = filter ? content.items.filter((project) => project.tags?.includes(filter)) : content.items;
  const visible = showAll || filter ? matching : matching.slice(0, INITIAL_COUNT);

  return (
    <section id="portfolio" className="px-[6%] py-16 md:px-[10%]">
      <Reveal>
        <h2 className="text-4xl font-semibold text-white sm:text-6xl">My Work</h2>
      </Reveal>

      {filters.length > 1 && (
        <div role="group" aria-label="Filter projects" className="mt-8 flex flex-wrap gap-2.5">
          {[null, ...filters].map((tag) => (
            <button
              key={tag ?? "all"}
              type="button"
              aria-pressed={filter === tag}
              data-cursor="link"
              onClick={() => {
                click();
                setFilter(tag);
              }}
              className={`rounded-full border px-4 py-2 text-sm transition-colors duration-300 ${
                filter === tag ? "border-[#e60047] bg-[#e60047] text-white" : "border-white/15 text-[#c9c9c9] hover:border-[#ff004f] hover:text-white"
              }`}
            >
              {tag ?? "All"}
            </button>
          ))}
        </div>
      )}

      {content.items.length === 0 ? (
        <p className="mt-8 text-[#ababab]">No projects in this section yet.</p>
      ) : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          <AnimatePresence mode="popLayout" initial={false}>
            {visible.map((project, i) => {
              const featured = i === 0 && !filter;
              return (
                <motion.div
                  key={project.id}
                  layout
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                  className={featured ? "sm:col-span-full" : ""}
                >
                  <ProjectCard project={project} featured={featured} />
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}

      {!filter && content.items.length > INITIAL_COUNT && (
        <button
          type="button"
          data-cursor="link"
          onClick={() => {
            click();
            setShowAll((prev) => !prev);
          }}
          className="mx-auto mt-12 block rounded-full border border-[#ff004f] px-10 py-3.5 text-sm font-medium text-white transition-colors duration-300 hover:bg-[#e60047]"
        >
          {showAll ? "Show fewer" : `Show all ${content.items.length} projects`}
        </button>
      )}
    </section>
  );
}
