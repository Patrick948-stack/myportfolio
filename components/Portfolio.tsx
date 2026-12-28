import Image from "next/image";
import { FaArrowUpRightFromSquare, FaCode } from "react-icons/fa6";
import type { PortfolioContent } from "@/types";

const linkClass = "inline-flex items-center gap-2 rounded-sm text-sm font-medium text-white underline decoration-white/40 underline-offset-4 hover:text-[#ff759f] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ff759f]";

export default function Portfolio({ content }: { content: PortfolioContent }) {
  if (!content.items.length) {
    return <p className="text-[#ababab]">No projects in this section yet.</p>;
  }

  return (
    <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
      {content.items.map((project) => (
        <article key={project.id} className="flex h-full flex-col overflow-hidden rounded-xl border border-white/10 bg-[#141414]">
          {project.image ? (
            <Image
              src={project.image}
              alt={project.title}
              width={800}
              height={450}
              sizes="(min-width: 1280px) 26vw, (min-width: 640px) 40vw, 80vw"
              className="aspect-video w-full bg-[#0a0b0d] object-contain"
            />
          ) : (
            <div aria-hidden className="grid aspect-video place-items-center bg-[#1b1518] text-4xl text-[#ff759f]">
              <FaCode />
            </div>
          )}
          <div className="flex flex-1 flex-col p-5">
            <h2 className="text-xl font-semibold text-white">{project.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#ababab]">{project.description}</p>
            {(project.demoHref || (project.href && project.href !== "#")) && (
              <div className="mt-auto flex flex-wrap gap-x-5 gap-y-2 pt-5">
                {project.demoHref && (
                  <a href={project.demoHref} aria-label={`Open demo for ${project.title}`} className={linkClass}>
                    Open demo <FaArrowUpRightFromSquare aria-hidden className="text-xs" />
                  </a>
                )}
                {project.href && project.href !== "#" && (
                  <a href={project.href} aria-label={`View project: ${project.title}`} className={linkClass}>
                    {project.href.startsWith("https://github.com/") ? "GitHub" : "View project"}
                    <FaArrowUpRightFromSquare aria-hidden className="text-xs" />
                  </a>
                )}
              </div>
            )}
          </div>
        </article>
      ))}
    </div>
  );
}
