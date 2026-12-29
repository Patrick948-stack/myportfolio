"use client";
import { FaArrowUpRightFromSquare, FaGithub, FaPlay } from "react-icons/fa6";
import { isGitHub, type ProjectView } from "@/lib/projects";
import { useLanguage } from "./LanguageProvider";

const linkClass =
  "inline-flex items-center gap-2 py-1 text-sm font-medium text-white underline decoration-[#ff004f] decoration-2 underline-offset-4 transition-colors duration-200 hover:text-[#ff759f] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ff759f]";

/** A project's demo and source, whichever of them exist. */
export default function ProjectLinks({ project }: { project: ProjectView }) {
  const { t } = useLanguage();
  const { title, demoHref, source } = project;
  return (
    <>
      {demoHref && (
        <a href={demoHref} target="_blank" rel="noopener noreferrer" data-cursor="link" aria-label={t.work.openDemoFor(title)} className={linkClass}>
          <FaPlay aria-hidden className="text-xs" /> {t.work.openDemo}
        </a>
      )}
      {source && (
        <a href={source} target="_blank" rel="noopener noreferrer" data-cursor="link" aria-label={t.labeled(t.work.viewProject, title)} className={linkClass}>
          {isGitHub(source) ? <FaGithub aria-hidden /> : <FaArrowUpRightFromSquare aria-hidden className="text-xs" />}
          {isGitHub(source) ? "GitHub" : t.work.viewProject}
        </a>
      )}
    </>
  );
}
