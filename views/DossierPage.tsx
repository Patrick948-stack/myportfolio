import { cache, type ReactNode } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FaArrowLeft, FaArrowRight } from "react-icons/fa6";
import DataVizShowcase from "@/components/DataVizShowcase";
import LandOnDemo from "@/components/LandOnDemo";
import ProjectLinks from "@/components/ProjectLinks";
import ProjectVideo from "@/components/ProjectVideo";
import Reveal from "@/components/Reveal";
import RobotTeam from "@/components/RobotTeam";
import StationViewer from "@/components/StationViewer";
import { forTrack, projectTracks, type PortfolioTrack } from "@/data/project-tracks";
import { dictionaries, tagName, type Dictionary } from "@/dictionaries";
import { addresses, inLang, type Lang } from "@/lib/language";
import { dossierPath, resizedImage, viewProjects, type ProjectView } from "@/lib/projects";
import { getLocalContent } from "@/lib/site-content";

// Projects with something to play with on their page.
const demos: Record<string, ReactNode> = {
  "telescoping-pull-up-station": <StationViewer />,
  "multi-robot-exploration": <RobotTeam />,
  "mount-everest": <DataVizShowcase />,
};

export interface DossierProps {
  params: Promise<{ track: string; id: string }>;
}

// Shared by the page and its metadata, so the database is asked once.
const loadPortfolio = cache(async (lang: Lang) => viewProjects((await getLocalContent("portfolio", lang)).items));

async function findProject(lang: Lang, { params }: DossierProps) {
  const { track: name, id } = await params;
  if (!Object.hasOwn(projectTracks, name)) notFound();
  const track = name as PortfolioTrack;
  const projects = forTrack(await loadPortfolio(lang), track, "software");
  const at = projects.findIndex((project) => [project.id, encodeURIComponent(project.id)].includes(id));
  if (at < 0) notFound();
  return { track, project: projects[at], previous: projects[at - 1], next: projects[at + 1] };
}

export async function dossierMetadata(lang: Lang, props: DossierProps): Promise<Metadata> {
  const { track, project } = await findProject(lang, props);
  const title = `${project.title} | Patrick Mulikuza`;
  const { description, image } = project;
  // A shared project has two addresses. Search engines get the mechanical one.
  const path = dossierPath(project.track === "both" ? "mechanical" : track, project.id);
  return {
    title,
    description,
    alternates: addresses(lang, path),
    openGraph: { title, description, url: inLang(lang, path), type: "article", ...(image && { images: [{ url: image, alt: project.title }] }) },
    twitter: { card: image ? "summary_large_image" : "summary", title, description, ...(image && { images: [image] }) },
  };
}

/** Shown whole, and never larger than the file itself. */
function WholeImage({ src, alt, lazy }: { src: string; alt: string; lazy?: boolean }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- next/image needs the size up front, or it stretches small files
    <img src={resizedImage(src, 1920)} alt={alt} loading={lazy ? "lazy" : undefined} className="mx-auto h-auto max-h-[80svh] w-auto max-w-full rounded-xl" />
  );
}

function Facts({ project, t }: { project: ProjectView; t: Dictionary }) {
  const facts = [
    [t.dossier.years, project.years],
    [t.dossier.role, project.role],
    [t.dossier.status, project.status],
    [t.dossier.disciplines, project.tags.map((tag) => tagName(t, tag)).join(", ")],
  ].filter(([, value]) => value);
  if (!facts.length && !project.stack.length) return null;
  return (
    <dl className="mt-10 grid border-t border-white/10 sm:grid-cols-2 sm:gap-x-10">
      {facts.map(([label, value], i) => (
        <div key={label} className={`flex gap-4 border-b border-white/10 py-3 ${i % 2 === 0 && i === facts.length - 1 ? "sm:col-span-2" : ""}`}>
          <dt className="w-24 shrink-0 text-[#ababab]">{label}</dt>
          <dd className="tabular-nums text-white">{value}</dd>
        </div>
      ))}
      {project.stack.length > 0 && (
        <div className="flex gap-4 border-b border-white/10 py-3 sm:col-span-2">
          <dt className="w-24 shrink-0 text-[#ababab]">{t.dossier.stack}</dt>
          <dd>
            <ul className="flex flex-wrap gap-1.5">
              {project.stack.map((tool) => (
                <li key={tool} className="rounded-full border border-white/15 px-3 py-0.5 text-sm text-[#b5b5b5]">{tool}</li>
              ))}
            </ul>
          </dd>
        </div>
      )}
    </dl>
  );
}

function Neighbor({ href, project, label, className = "", children }: { href: string; project: ProjectView; label: string; className?: string; children: ReactNode }) {
  return (
    <Link href={href} data-cursor="link" className={`group flex items-center gap-4 rounded-[20px] border border-white/10 bg-[#141414] p-4 transition-colors duration-200 hover:border-[#ff004f] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ff759f] ${className}`}>
      {children}
      <span className="min-w-0">
        <span className="block text-sm text-[#ababab]">{label}</span>
        <span className="block font-semibold leading-snug text-white">{project.title}</span>
      </span>
    </Link>
  );
}

export default async function DossierPage({ lang, ...props }: DossierProps & { lang: Lang }) {
  const { track, project, previous, next } = await findProject(lang, props);
  const t = dictionaries[lang];
  const story = [
    { title: t.dossier.problem, body: project.problem },
    { title: t.dossier.approach, body: project.approach },
    { title: t.dossier.result, body: project.result },
  ].flatMap(({ title, body }) => (body ? [{ title, paragraphs: body.split(/\n\s*\n/) }] : []));

  return (
    <main className="px-[6%] pb-24 pt-28 md:px-[10%] side:pt-16">
      <article className="mx-auto max-w-[960px]">
        <Link
          href={inLang(lang, `/projects/${track}?project=${encodeURIComponent(project.id)}#portfolio`)}
          data-cursor="link"
          className="inline-flex items-center gap-2 py-1 text-sm text-[#ababab] transition-colors duration-200 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ff759f]"
        >
          <FaArrowLeft aria-hidden className="text-xs" /> {t.tracks[track].allProjects}
        </Link>

        <header className="relative mt-8">
          <span aria-hidden className="pointer-events-none absolute -top-10 right-0 -z-10 select-none text-[11rem] font-semibold leading-none tabular-nums text-transparent [-webkit-text-stroke:1px_rgb(255_255_255/0.12)] max-lg:hidden">
            {project.number}
          </span>
          <p className="tabular-nums text-[#ababab]">
            {t.dossier.label} <span className="text-[#ff004f]">{project.number}</span>
          </p>
          <h1 className="mt-2 max-w-[18ch] text-balance text-4xl font-semibold leading-tight text-white sm:text-6xl">
            {/* Keeps words like Pull-Up in one piece. */}
            {project.title.split(/(\S*-\S*)/).map((part, i) => (i % 2 ? <span key={i} className="whitespace-nowrap">{part}</span> : part))}
          </h1>
          {project.org && <p className="mt-3 text-lg text-[#ababab]">{project.org}</p>}
        </header>

        <Facts project={project} t={t} />

        {(project.demoHref || project.source) && (
          <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2">
            <ProjectLinks project={project} />
          </div>
        )}

        {project.image && (
          <div className="mt-10">
            <WholeImage src={project.image} alt={project.title} />
          </div>
        )}

        <p className="mt-10 max-w-[60ch] text-xl leading-relaxed text-white sm:text-2xl sm:leading-relaxed">{project.description}</p>

        {Object.hasOwn(demos, project.id) && (
          <>
            {demos[project.id]}
            <LandOnDemo />
          </>
        )}

        {story.map(({ title, paragraphs }, i) => (
          <Reveal key={title}>
            <section className="mt-10 border-t border-white/10 pt-8 md:grid md:grid-cols-[14rem_1fr]">
              <h2 className="text-2xl font-semibold text-white">
                <span className="mr-3 tabular-nums text-[#ff004f]">0{i + 1}</span>
                {title}
              </h2>
              <div className="space-y-4 text-lg leading-relaxed text-[#b5b5b5] max-md:mt-4">
                {paragraphs.map((paragraph, at) => (
                  <p key={at}>{paragraph}</p>
                ))}
              </div>
            </section>
          </Reveal>
        ))}

        {project.gallery && project.gallery.length > 0 && (
          <section className="mt-10 border-t border-white/10 pt-8">
            <h2 className="text-2xl font-semibold text-white">{t.dossier.moreImages}</h2>
            {/* The first is full width. The rest pair up, and one left over gets the whole row. */}
            <div className="mt-6 grid items-center gap-x-6 gap-y-10 sm:grid-cols-2">
              {project.gallery.map(({ src, alt, caption }, i, { length }) => (
                <Reveal key={i} delay={i > 0 && i % 2 === 0 ? 0.1 : 0} className={i === 0 || (i === length - 1 && length % 2 === 0) ? "sm:col-span-2" : ""}>
                  <figure>
                    {src.endsWith(".mp4") ? (
                      <ProjectVideo src={src} label={alt} />
                    ) : (
                      <a href={src} target="_blank" rel="noopener noreferrer" data-cursor="link" className="block rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ff759f]">
                        <WholeImage src={src} alt={alt} lazy />
                        <span className="sr-only"> {t.dossier.fullSize}</span>
                      </a>
                    )}
                    {caption?.trim() && <figcaption className="mt-3 text-center text-sm text-[#ababab]">{caption}</figcaption>}
                  </figure>
                </Reveal>
              ))}
            </div>
          </section>
        )}

        {(previous || next) && (
          <nav aria-label={t.dossier.moreProjects} className="mt-14 grid gap-4 border-t border-white/10 pt-8 sm:grid-cols-2">
            {previous && (
              <Neighbor href={inLang(lang, dossierPath(track, previous.id))} project={previous} label={t.dossier.previous}>
                <FaArrowLeft aria-hidden className="shrink-0 text-[#ff004f]" />
              </Neighbor>
            )}
            {next && (
              <Neighbor href={inLang(lang, dossierPath(track, next.id))} project={next} label={t.dossier.next} className="flex-row-reverse text-right sm:col-start-2">
                <FaArrowRight aria-hidden className="shrink-0 text-[#ff004f]" />
              </Neighbor>
            )}
          </nav>
        )}
      </article>
    </main>
  );
}
