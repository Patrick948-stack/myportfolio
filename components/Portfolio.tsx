"use client";
import { useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore, type CSSProperties, type KeyboardEvent, type MouseEvent, type PointerEvent, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { FaArrowLeft, FaArrowRight, FaCode, FaPause, FaPlay } from "react-icons/fa6";
import type { PortfolioTrack } from "@/data/project-tracks";
import { tagName } from "@/dictionaries";
import { dossierPath, isLocalImage, type ProjectView } from "@/lib/projects";
import { frontCard, makeRing, offsetFrom, poseAt, SPACING, type Ring } from "@/lib/ring";
import { useLanguage } from "./LanguageProvider";
import ProjectLinks from "./ProjectLinks";

const focusRing = "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ff759f]";

/** How long each card spends at the front, and the wait after someone picks one. */
const SECONDS_PER_CARD = 10;
const WAIT_AFTER_TOUCH = 8000;
/** The layers behind a card that give it thickness, in pixels. */
const LAYERS = [-4, -8, -12];

/** The front card sits a little off square, so its thickness shows. */
const RESTING_TILT = { x: 2, y: -6 };

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)");
function watchMotion(onChange: () => void) {
  const query = reducedMotion();
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

const waitFromNow = () => performance.now() + WAIT_AFTER_TOUCH;

/** Puts the chosen project in the address, so coming back lands on the same card. */
function rememberInUrl(id: string) {
  const url = new URL(window.location.href);
  if (url.searchParams.get("project") === id) return;
  url.searchParams.set("project", id);
  window.history.replaceState(null, "", url);
}

function CardBody({ project, selected }: { project: ProjectView; selected: boolean }) {
  const { t } = useLanguage();
  return (
    <>
      <div className="flex min-h-5 justify-between text-sm leading-5 tabular-nums text-[#ababab]">
        <span className={`transition-colors duration-200 ${selected ? "text-[#ff004f]" : ""}`}>{project.number}</span>
        {project.years && <span>{project.years}</span>}
      </div>
      <div className="relative z-1 mt-3 aspect-[4/3] shrink-0 overflow-hidden rounded-xl bg-[#1b1518]">
        {project.image ? (
          <Image
            src={project.image}
            alt=""
            fill
            sizes="(min-width: 400px) 320px, 80vw"
            unoptimized={!isLocalImage(project.image)}
            draggable={false}
            className="object-cover object-top"
          />
        ) : (
          <span
            aria-hidden
            className="grid h-full place-items-center text-5xl text-[#ff004f]"
          >
            <FaCode />
          </span>
        )}
      </div>
      <h3 className="mt-4 line-clamp-2 text-xl font-semibold leading-snug text-white">{project.title}</h3>
      {project.org && <p className="mt-1 truncate text-sm text-[#ababab]">{project.org}</p>}
      {project.tags.length > 0 && (
        <ul className="mt-auto flex flex-wrap gap-1.5 pt-4">
          {project.tags.map((tag) => (
            <li key={tag} className="rounded-full border border-white/15 px-2.5 py-0.5 text-xs text-[#b5b5b5]">
              {tagName(t, tag)}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

function Caption({ project, track, onOpen, children }: { project: ProjectView; track: PortfolioTrack; onOpen?: () => void; children?: ReactNode }) {
  const { t, to } = useLanguage();
  // The year alone is already on the card.
  const meta = project.org && [project.org, project.years].filter(Boolean).join(", ");
  return (
    <div className="mx-auto max-w-[60ch] text-center">
      <p className="sr-only">{project.title}</p>
      {meta && <p className="mb-2 text-sm tabular-nums text-[#ff004f]">{meta}</p>}
      <p className="leading-relaxed text-[#b5b5b5]">{project.description}</p>
      <div className="mt-4 flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
        <Link
          href={to(dossierPath(track, project.id))}
          prefetch={false}
          data-cursor="link"
          onClick={onOpen}
          aria-label={t.labeled(t.work.seeDossier, project.title)}
          className={`inline-flex items-center gap-2 rounded-full border border-[#ff004f] px-5 py-2 text-sm font-medium text-white transition-colors duration-200 hover:bg-[#e60047] ${focusRing}`}
        >
          {t.work.seeDossier} <FaArrowRight aria-hidden className="text-xs" />
        </Link>
        {children}
        <ProjectLinks project={project} />
      </div>
    </div>
  );
}

function ArrowButton({ label, disabled, onClick, className, children }: { label: string; disabled: boolean; onClick: () => void; className: string; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      data-cursor="link"
      onClick={onClick}
      className={`absolute top-1/2 z-10 -mt-5.5 grid h-11 w-11 place-items-center rounded-full border border-white/20 bg-[#141414] text-white transition-[border-color,opacity] duration-200 enabled:hover:border-[#ff004f] disabled:opacity-30 ${focusRing} ${className}`}
    >
      {children}
    </button>
  );
}

interface Props {
  projects: ProjectView[];
  track: PortfolioTrack;
  /** The project named in the address, read on the server. */
  initialId?: string;
}

/** Turns a card's place on the ring into styles. The drawing loop sets the same ones. */
function cardStyle(ring: Ring, card: number, position: number) {
  const { angle, fade } = poseAt(ring, card, position);
  return {
    transform: `rotateY(${angle.toFixed(3)}deg) translateZ(calc(var(--card) * ${ring.radius.toFixed(4)}))`,
    pointerEvents: fade < 0.15 ? "none" : "auto",
    "--fade": fade.toFixed(2),
    // The light stays put while the card turns under it.
    "--sheen": `${(50 - angle * 1.6).toFixed(1)}%`,
  } as const;
}

export default function Portfolio({ projects, track, initialId }: Props) {
  const { t, to } = useLanguage();
  const [start] = useState(() => Math.max(0, projects.findIndex((project) => project.id === initialId)));
  const [filter, setFilter] = useState<string | null>(null);
  // `byHand` is false when the ring turned there by itself: that shouldn't change
  // the address or interrupt a screen reader.
  const [choice, setChoice] = useState<{ id?: string; byHand: boolean }>({ id: projects[start]?.id, byHand: false });
  const [playing, setPlaying] = useState(true);
  // The server can't know this, so the first render says no everywhere.
  const still = useSyncExternalStore(watchMotion, () => reducedMotion().matches, () => false);

  const stageRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  // Everything that changes every frame lives here, so turning never re-renders.
  const motion = useRef({
    position: start,
    /** Where a turn we started is heading. Cards passed on the way aren't selected. */
    target: null as number | null,
    front: start,
    waitUntil: 0,
    resting: false,
    drag: null as null | { x: number; from: number; moved: boolean; speed: number; lastX: number; lastTime: number },
    tilt: { ...RESTING_TILT, toX: RESTING_TILT.x, toY: RESTING_TILT.y },
  });

  const filters = useMemo(() => [...new Set(projects.flatMap((project) => project.tags))], [projects]);
  const shown = useMemo(() => (filter ? projects.filter((p) => p.tags.includes(filter)) : projects), [projects, filter]);
  const ring = useMemo(() => makeRing(shown.length), [shown.length]);
  const index = Math.max(0, shown.findIndex((project) => project.id === choice.id));
  const selected = shown[index] as ProjectView | undefined;

  const cardWidth = () => (listRef.current?.children[0] as HTMLElement | undefined)?.offsetWidth || 320;

  function draw() {
    const { position, tilt } = motion.current;
    const front = frontCard(ring, position);
    // The glow leans toward the pointer.
    stageRef.current?.parentElement?.style.setProperty("--glow-x", `${(50 + (tilt.y - RESTING_TILT.y) * 3).toFixed(1)}%`);
    [...(listRef.current?.children ?? [])].forEach((child, i) => {
      const card = child as HTMLElement;
      for (const [name, value] of Object.entries(cardStyle(ring, i, position))) {
        if (name.startsWith("--")) card.style.setProperty(name, value);
        else card.style.setProperty(name === "pointerEvents" ? "pointer-events" : name, value);
      }
      card.style.setProperty("--tilt", i === front ? `rotateX(${tilt.x.toFixed(2)}deg) rotateY(${tilt.y.toFixed(2)}deg)` : "rotateX(0deg)");
    });
  }

  /** Turns to a card. `to` may be past either end when the ring loops. */
  function turnTo(to: number) {
    const m = motion.current;
    const goal = ring.loop ? to : Math.min(Math.max(to, 0), ring.count - 1);
    const project = shown[frontCard(ring, goal)];
    if (!project) return;
    setChoice({ id: project.id, byHand: true });
    m.front = frontCard(ring, goal);
    m.waitUntil = waitFromNow();
    m.target = goal;
    if (still) {
      m.position = goal;
      m.target = null;
      draw();
    }
  }

  const step = (by: number) => turnTo(Math.round(motion.current.target ?? motion.current.position) + by);

  function select(card: number) {
    const { position } = motion.current;
    turnTo(Math.round(position + offsetFrom(ring, card, position)));
  }

  // Start on the card from the address. The browser's back button reuses the page
  // as it was first rendered, so the address is checked again here.
  useLayoutEffect(() => {
    const id = new URLSearchParams(window.location.search).get("project");
    const at = Math.max(0, projects.findIndex((project) => project.id === (id ?? initialId)));
    // eslint-disable-next-line react-hooks/set-state-in-effect -- only the browser knows the current address
    setChoice({ id: projects[at]?.id, byHand: false });
    Object.assign(motion.current, { position: at, target: null, front: at, waitUntil: waitFromNow() });
  }, [projects, initialId]);

  useLayoutEffect(draw);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || !shown.length) return;
    let frame = 0;
    let last = 0;
    let direction = 1;

    function tick(now: number) {
      frame = requestAnimationFrame(tick);
      const m = motion.current;
      const seconds = Math.min((now - last) / 1000, 0.05);
      last = now;
      const before = `${m.position},${m.tilt.x},${m.tilt.y}`;

      let drifting = false;
      if (m.target !== null) {
        m.position += (m.target - m.position) * (1 - Math.exp(-7 * seconds));
        if (Math.abs(m.target - m.position) < 0.002) {
          m.position = ring.loop ? frontCard(ring, m.target) : m.target;
          m.target = null;
        }
      } else if (playing && !still && !m.drag && !m.resting && now > m.waitUntil && ring.count > 1) {
        drifting = true;
        // Slower while a card faces you, a little quicker between two.
        const pace = 1.25 * (1 - 0.6 * Math.cos(2 * Math.PI * m.position));
        m.position += (direction * pace * seconds) / SECONDS_PER_CARD;
        if (!ring.loop && (m.position <= 0 || m.position >= ring.count - 1)) {
          m.position = Math.min(Math.max(m.position, 0), ring.count - 1);
          direction = m.position <= 0 ? 1 : -1;
        }
      }

      m.tilt.x += (m.tilt.toX - m.tilt.x) * (1 - Math.exp(-8 * seconds));
      m.tilt.y += (m.tilt.toY - m.tilt.y) * (1 - Math.exp(-8 * seconds));
      if (Math.abs(m.tilt.toX - m.tilt.x) < 0.01) m.tilt.x = m.tilt.toX;
      if (Math.abs(m.tilt.toY - m.tilt.y) < 0.01) m.tilt.y = m.tilt.toY;

      const front = frontCard(ring, m.position);
      if (m.target === null && front !== m.front) {
        m.front = front;
        setChoice({ id: shown[front].id, byHand: !drifting });
      }
      if (before !== `${m.position},${m.tilt.x},${m.tilt.y}`) draw();
    }

    // Sideways scrolling turns the ring. Up and down still moves the page.
    let settle = 0;
    function handleWheel(event: WheelEvent) {
      if (Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;
      event.preventDefault();
      const m = motion.current;
      const wanted = m.position + event.deltaX / (cardWidth() * SPACING);
      m.target = null;
      m.position = ring.loop ? wanted : Math.min(Math.max(wanted, 0), ring.count - 1);
      m.waitUntil = waitFromNow();
      clearTimeout(settle);
      settle = window.setTimeout(() => turnTo(Math.round(m.position)), 140);
    }

    const observer = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      last = performance.now();
      if (entry.isIntersecting) frame = requestAnimationFrame(tick);
    });
    observer.observe(stage);
    stage.addEventListener("wheel", handleWheel, { passive: false });
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      clearTimeout(settle);
      stage.removeEventListener("wheel", handleWheel);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- draw and turnTo only depend on these
  }, [ring, shown, playing, still]);

  // Waits for the ring to settle: browsers limit how often the address may change.
  useEffect(() => {
    if (!choice.byHand || !choice.id) return;
    const id = choice.id;
    const timer = setTimeout(() => rememberInUrl(id), 200);
    return () => clearTimeout(timer);
  }, [choice]);

  function handlePointerDown(event: PointerEvent) {
    if (event.button !== 0) return;
    const m = motion.current;
    m.drag = { x: event.clientX, from: m.position, moved: false, speed: 0, lastX: event.clientX, lastTime: event.timeStamp };
  }

  function handlePointerMove(event: PointerEvent) {
    const m = motion.current;
    const { drag } = m;
    if (event.pointerType === "mouse" && !still) {
      const box = event.currentTarget.getBoundingClientRect();
      m.tilt.toY = ((event.clientX - box.left) / box.width - 0.5) * 16;
      m.tilt.toX = (0.5 - (event.clientY - box.top) / box.height) * 8;
    }
    if (!drag) return;
    if (!drag.moved) {
      if (Math.abs(event.clientX - drag.x) < 6) return;
      drag.moved = true;
      m.target = null;
      event.currentTarget.setPointerCapture?.(event.pointerId);
    }
    const size = cardWidth() * SPACING;
    const wanted = drag.from - (event.clientX - drag.x) / size;
    m.position = ring.loop ? wanted : Math.min(Math.max(wanted, -0.3), ring.count - 0.7);
    drag.speed = -(event.clientX - drag.lastX) / size / Math.max(event.timeStamp - drag.lastTime, 1);
    drag.lastX = event.clientX;
    drag.lastTime = event.timeStamp;
  }

  function handlePointerUp(event: PointerEvent) {
    const m = motion.current;
    const { drag } = m;
    m.drag = null;
    if (!drag?.moved) return;
    // A flick carries on a little, then lands on a card. Holding still first cancels it.
    const speed = event.timeStamp - drag.lastTime > 80 ? 0 : drag.speed;
    turnTo(Math.round(m.position + Math.min(Math.max(speed * 180, -2), 2)));
  }

  /** Reading or tabbing through something stops the slow turn. */
  const rest = {
    onPointerEnter: (event: PointerEvent) => {
      if (event.pointerType === "mouse") motion.current.resting = true;
    },
    onPointerLeave: () => {
      motion.current.resting = false;
      Object.assign(motion.current.tilt, { toX: RESTING_TILT.x, toY: RESTING_TILT.y });
    },
    onFocus: (event: { target: Element }) => {
      if (event.target.matches(":focus-visible")) motion.current.resting = true;
    },
    onBlur: () => {
      motion.current.resting = false;
    },
  };

  function handleCardClick(event: MouseEvent, at: number) {
    if (at === index) return rememberInUrl(shown[at].id);
    const plain = event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;
    if (!plain) return;
    event.preventDefault();
    select(at);
  }

  function handleKeyDown(event: KeyboardEvent) {
    const by = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
    if (!by || event.metaKey || event.ctrlKey || event.altKey) return;
    event.preventDefault();
    if (!ring.loop && !shown[index + by]) return;
    const at = Math.round(motion.current.target ?? motion.current.position) + by;
    // Focusing a card already turns to it, so this must come first.
    listRef.current?.children[frontCard(ring, at)]?.querySelector("a")?.focus({ preventScroll: true });
    turnTo(at);
  }

  function showOnly(tag: string | null) {
    if (tag === filter) return;
    const first = tag ? projects.find((p) => p.tags.includes(tag)) : projects[0];
    setFilter(tag);
    setChoice({ id: first?.id, byHand: true });
    Object.assign(motion.current, { position: 0, target: null, front: 0, waitUntil: waitFromNow() });
  }

  function togglePlaying() {
    setPlaying(!playing);
    motion.current.waitUntil = 0;
    // Stop on a card, not between two.
    if (playing) motion.current.target = Math.round(motion.current.position);
  }

  const pause = !still && shown.length > 1 && (
    <button
      type="button"
      data-cursor="link"
      onClick={togglePlaying}
      className={`inline-flex items-center gap-2 rounded-full border border-white/20 px-5 py-2 text-sm font-medium text-white transition-colors duration-200 hover:border-[#ff004f] ${focusRing}`}
    >
      {playing ? <FaPause aria-hidden className="text-xs" /> : <FaPlay aria-hidden className="text-xs" />}
      {playing ? t.work.pause : t.work.play}
    </button>
  );

  return (
    <section id="portfolio" className="ring-glow overflow-x-clip pb-16 pt-10">
      <div className="px-[6%] md:px-[10%]">
        <div className="flex items-baseline justify-between gap-6">
          <h2 data-smoke="form" className="text-4xl font-semibold text-white sm:text-6xl">{t.work.title}</h2>
          {selected && (
            <p className="text-sm tabular-nums text-[#ababab]">
              <span className="text-white">{index + 1}</span> {t.work.of} {shown.length}
            </p>
          )}
        </div>

        {filters.length > 1 && (
          <div role="group" aria-label={t.work.filter} className="mt-5 flex flex-wrap gap-x-4 gap-y-1 border-b border-white/10 pb-2.5">
            {[null, ...filters].map((tag) => {
              const current = filter === tag;
              return (
                <button
                  key={tag ?? "all"}
                  type="button"
                  aria-pressed={current}
                  data-cursor="link"
                  onClick={() => showOnly(tag)}
                  className={`group flex items-center gap-2 py-1.5 text-[15px] transition-colors duration-200 hover:text-white ${focusRing} ${current ? "text-white" : "text-[#ababab]"}`}
                >
                  <span
                    aria-hidden
                    className={`h-px transition-[width,background-color] duration-200 ${current ? "w-6 bg-[#ff004f]" : "w-3 bg-white/40 group-hover:w-5 group-hover:bg-white"}`}
                  />
                  {tag ? tagName(t, tag) : t.work.all}{" "}
                  <span className={`text-sm tabular-nums ${current ? "text-[#ff004f]" : ""}`}>
                    {tag ? projects.filter((p) => p.tags.includes(tag)).length : projects.length}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {!selected ? (
        <p className="mt-8 px-[6%] text-[#ababab] md:px-[10%]">{t.work.none}</p>
      ) : (
        <>
          {/* On wide screens the ring stops short of the menu's numbers. */}
          <div className="stand-up relative mt-2 side:mx-24">
            <ArrowButton label={t.work.previous} disabled={!ring.loop && index === 0} onClick={() => step(-1)} className="left-1 md:left-[2%]">
              <FaArrowLeft aria-hidden />
            </ArrowButton>
            <div
              ref={stageRef}
              {...rest}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              onDragStart={(event) => event.preventDefault()}
              className="ring-stage touch-pan-y select-none py-4 [--card:min(20rem,74vw)]"
            >
              <ul
                ref={listRef}
                aria-label={t.work.list}
                onKeyDown={handleKeyDown}
                style={{ transform: `translateZ(calc(var(--card) * ${-ring.radius}))` }}
                className="grid justify-center [transform-style:preserve-3d]"
              >
                {shown.map((project, i) => (
                  <li
                    key={project.id}
                    style={cardStyle(ring, i, start) as CSSProperties}
                    className="flex w-(--card) [grid-area:1/1] [transform-style:preserve-3d]"
                  >
                    <Link
                      href={to(dossierPath(track, project.id))}
                      prefetch={false}
                      draggable={false}
                      data-cursor="link"
                      aria-current={i === index}
                      onClick={(event) => handleCardClick(event, i)}
                      onFocus={(event) => {
                        // Only for the keyboard: a mouse also focuses, just before it clicks.
                        if (event.currentTarget.matches(":focus-visible")) select(i);
                      }}
                      className="relative flex w-full rounded-[20px] [transform-style:preserve-3d] [transform:var(--tilt)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ff759f]"
                    >
                      {LAYERS.map((depth) => (
                        <span key={depth} aria-hidden className="metal-edge" style={{ transform: `translateZ(${depth}px)` }} />
                      ))}
                      <div className={`metal flex w-full flex-col p-4 opacity-(--fade) ${i === index ? "border-[#ff004f]" : ""} transition-[border-color] duration-200`}>
                        <CardBody project={project} selected={i === index} />
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <ArrowButton label={t.work.next} disabled={!ring.loop && index === shown.length - 1} onClick={() => step(1)} className="right-1 md:right-[2%]">
              <FaArrowRight aria-hidden />
            </ArrowButton>
          </div>

          {/* Unseen copies of every caption hold the height of the tallest one. */}
          <div {...rest} className="mt-3 grid px-[6%] *:[grid-area:1/1]">
            {projects.map((project) => (
              <div key={project.id} aria-hidden className="invisible">
                <Caption project={project} track={track}>
                  {pause}
                </Caption>
              </div>
            ))}
            <div aria-live={choice.byHand ? "polite" : "off"} data-caption>
              <Caption project={selected} track={track} onOpen={() => rememberInUrl(selected.id)}>
                {pause}
              </Caption>
            </div>
          </div>
        </>
      )}
    </section>
  );
}
