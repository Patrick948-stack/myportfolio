"use client";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import {
  FaArrowUpRightFromSquare,
  FaCertificate,
  FaCloud,
  FaCode,
  FaCubes,
  FaDiagramProject,
  FaLanguage,
  FaScrewdriverWrench,
  FaUsers,
} from "react-icons/fa6";
import type { IconType } from "react-icons";
import type { Dictionary } from "@/dictionaries";
import type { AboutContent } from "@/types";
import { EXPERIENCE } from "@/lib/experience-config";
import { startDots, type Dots } from "@/lib/experience-ribbon";
import { useLanguage } from "./LanguageProvider";
import { useSound } from "./SoundProvider";

// Read by the panel rules in globals.css.
const timing = {
  "--open-wipe": `${EXPERIENCE.openWipe}ms`,
  "--open-fade": `${EXPERIENCE.openFade}ms`,
  "--close-wipe": `${EXPERIENCE.closeWipe}ms`,
  "--wipe-ease": EXPERIENCE.easing,
} as CSSProperties;

const isWide = () => window.matchMedia(EXPERIENCE.wide).matches;

const skillIcons: Record<string, IconType> = {
  code: FaCode,
  cubes: FaCubes,
  tools: FaScrewdriverWrench,
  cloud: FaCloud,
  concepts: FaDiagramProject,
  people: FaUsers,
  language: FaLanguage,
  certificate: FaCertificate,
};

interface Entry {
  id: string;
  aside: ReactNode;
  title: string;
  subtitle?: string;
  category?: string;
  link?: string;
  body: ReactNode;
}

function toGroups({ experiences, educations, skills }: AboutContent, t: Dictionary["experience"]) {
  const groups: { label: string; entries: Entry[] }[] = [
    {
      label: t.work,
      entries: experiences.map((job, i) => ({
        id: `work-${i}`,
        aside: job.period,
        title: job.org,
        subtitle: job.role,
        category: job.category,
        link: job.link,
        body: <p>{job.description}</p>,
      })),
    },
    {
      label: t.education,
      entries: educations.map((school, i) => ({
        id: `education-${i}`,
        aside: school.year,
        title: school.institution,
        subtitle: school.degree,
        category: t.education,
        body: (
          <>
            <p>{school.degree}</p>
            <p>{school.location}</p>
          </>
        ),
      })),
    },
    {
      label: t.skills,
      entries: skills.map((skill, i) => {
        const Icon = skillIcons[skill.iconKey];
        return {
          id: `skills-${i}`,
          aside: Icon && <Icon aria-hidden />,
          title: skill.category,
          category: t.skills,
          body: (
            <ul className="flex flex-wrap gap-2">
              {skill.items.map((item) => (
                <li key={item} className="rounded-full bg-white/5 px-3 py-1 text-base">{item}</li>
              ))}
            </ul>
          ),
        };
      }),
    },
  ];
  return groups.filter(({ entries }) => entries.length > 0);
}

export default function Experience({ content }: { content: AboutContent }) {
  const t = useLanguage().t.experience;
  const groups = toGroups(content, t);
  const first = groups[0]?.entries[0].id ?? null;
  // openId is null when every row is folded, which only the accordion allows.
  // closing lists the panels closed most recently, newest first.
  const [{ openId, closing }, setPanels] = useState<{ openId: string | null; closing: string[] }>({
    openId: first,
    closing: [],
  });
  const listRef = useRef<HTMLDivElement>(null);
  const dotsRef = useRef<HTMLDivElement>(null);
  const drawingRef = useRef<Dots | null>(null);
  const hoverTimer = useRef(0);
  const { hover, click } = useSound();

  // Line each panel up with its row, but never let it leave the section.
  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const pairs = [...list.querySelectorAll<HTMLElement>("[data-experience-panel]")].map((panel) => ({
      panel,
      row: panel.previousElementSibling as HTMLElement,
    }));

    const place = () => {
      const tops = pairs.map(({ panel, row }) => {
        const lowest = list.offsetHeight - panel.offsetHeight;
        return Math.max(EXPERIENCE.ribbonHeight, Math.min(row.offsetTop, lowest));
      });
      pairs.forEach(({ panel }, i) => panel.style.setProperty("--panel-top", `${tops[i]}px`));
    };
    place();
    const observer = new ResizeObserver(place);
    observer.observe(list);
    pairs.forEach(({ panel }) => observer.observe(panel));
    return () => observer.disconnect();
  }, [content]);

  useEffect(() => () => window.clearTimeout(hoverTimer.current), []);

  // Dots hold still under reduced motion. Narrow screens get only the background sheet.
  const panelsRef = useRef({ openId, closing });
  useEffect(() => {
    const wide = window.matchMedia(EXPERIENCE.wide);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const stop = () => {
      drawingRef.current?.stop();
      drawingRef.current = null;
    };
    const start = () => {
      stop();
      if (!listRef.current || !dotsRef.current) return;
      try {
        drawingRef.current = startDots(dotsRef.current, listRef.current, { still: reduced.matches, wide: wide.matches });
        drawingRef.current?.show(panelsRef.current.openId, panelsRef.current.closing);
      } catch (error) {
        console.error("Experience dots unavailable:", error);
      }
    };
    start();
    wide.addEventListener("change", start);
    reduced.addEventListener("change", start);
    return () => {
      wide.removeEventListener("change", start);
      reduced.removeEventListener("change", start);
      stop();
    };
  }, [content]);

  useEffect(() => {
    panelsRef.current = { openId, closing };
    drawingRef.current?.show(openId, closing);
  }, [openId, closing]);

  // The side-by-side layout always shows one entry.
  useEffect(() => {
    const wide = window.matchMedia(EXPERIENCE.wide);
    const update = () => {
      if (wide.matches) setPanels((panels) => (panels.openId ? panels : { ...panels, openId: first }));
    };
    wide.addEventListener("change", update);
    return () => wide.removeEventListener("change", update);
  }, [first]);

  function show(id: string | null) {
    window.clearTimeout(hoverTimer.current);
    setPanels((panels) => {
      if (panels.openId === id) return panels;
      const left = [panels.openId, ...panels.closing].filter((other) => other !== null && other !== id);
      return { openId: id, closing: (left as string[]).slice(0, EXPERIENCE.maxClosing) };
    });
  }

  function handleClick(id: string) {
    click();
    show(!isWide() && id === openId ? null : id);
  }

  // The wait lets the pointer cross the list without opening every row.
  function handleEnter(id: string) {
    window.clearTimeout(hoverTimer.current);
    if (id === openId || !isWide()) return;
    hoverTimer.current = window.setTimeout(() => {
      hover();
      show(id);
    }, EXPERIENCE.hoverDelay);
  }

  if (!first) return null;

  return (
    <section id="experience" className="relative isolate px-[6%] py-16 md:px-[10%]">
      <div ref={dotsRef} aria-hidden className="pointer-events-none absolute inset-0 -z-10" />
      <h2 data-smoke="form" className="text-4xl font-semibold text-white sm:text-6xl">{t.title}</h2>

      <div ref={listRef} style={timing} className="relative mt-10 wide:min-h-[30rem] wide:pl-[calc(100%-22rem)]">
        {groups.map(({ label, entries }) => (
          <div key={label} className="mb-12 last:mb-0">
            <h3 className="mb-3 text-sm font-medium uppercase tracking-[0.18em] text-muted">{label}</h3>
            <ul>
              {entries.map((entry) => {
                const open = entry.id === openId;
                return (
                  <li key={entry.id}>
                    <button
                      type="button"
                      aria-expanded={open}
                      aria-controls={entry.id}
                      data-cursor="link"
                      onClick={() => handleClick(entry.id)}
                      onPointerEnter={() => handleEnter(entry.id)}
                      onPointerLeave={() => window.clearTimeout(hoverTimer.current)}
                      onFocus={() => isWide() && show(entry.id)}
                      className="fade-through group grid w-full grid-cols-[6rem_1fr] items-baseline gap-x-4 rounded-sm py-3.5 text-left outline-offset-4 focus-visible:outline-2 focus-visible:outline-accent"
                    >
                      <span className={`text-sm leading-snug tabular-nums transition-colors duration-300 ${open ? "text-accent" : "text-muted/80"}`}>
                        {entry.aside}
                      </span>
                      <span>
                        <span className={`block text-lg leading-snug transition-colors duration-300 group-hover:text-white ${open ? "text-white" : "text-muted"}`}>
                          {entry.title}
                        </span>
                        {entry.subtitle && (
                          <span className="mt-1 block text-sm leading-snug text-muted/80">{entry.subtitle}</span>
                        )}
                      </span>
                    </button>

                    <div
                      id={entry.id}
                      data-experience-panel={open ? "open" : closing.includes(entry.id) ? "closing" : "closed"}
                      className={`mb-4 bg-muted/[0.03] p-6 wide:absolute wide:left-0 wide:top-[var(--panel-top,66px)] wide:mb-0 wide:w-[min(40rem,calc(100%-25rem))] wide:p-10 ${open ? "" : "hidden wide:block"}`}
                    >
                      {entry.category && (
                        <p className="mb-3 text-xs font-medium uppercase tracking-[0.18em] text-muted">{entry.category}</p>
                      )}
                      <h4 className="text-2xl font-semibold leading-tight text-white sm:text-3xl">{entry.title}</h4>
                      <div className="mt-4 space-y-2 text-lg leading-relaxed text-muted">{entry.body}</div>
                      {entry.link && (
                        <a
                          href={entry.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          data-cursor="link"
                          aria-label={t.visitName(entry.title)}
                          className="mt-5 inline-flex items-center gap-2 border-b-2 border-accent text-white"
                        >
                          {t.visit} <FaArrowUpRightFromSquare aria-hidden className="text-xs" />
                        </a>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
