"use client";
import { useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore, type CSSProperties, type FocusEvent, type PointerEvent, type RefObject } from "react";
import Image from "next/image";
import { FaPause, FaPlay, FaXmark } from "react-icons/fa6";
import { isLocalImage } from "@/lib/projects";
import { brightness, COLUMN_SPACING, facing, makeWall, ROWS, type Wall } from "@/lib/wall";
import type { ComingNextContent, ComingNextProject } from "@/types";
import BinaryArt, { flipDigits } from "./BinaryArt";
import { useLanguage } from "./LanguageProvider";

const focusRing = "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ff759f]";

const SECONDS_PER_TURN = 110;
const WAIT_AFTER_TOUCH = 4000;
/** The layers behind a card that give it thickness, in pixels. */
const LAYERS = [-5, -10];

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)");
function watchMotion(onChange: () => void) {
  const query = reducedMotion();
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

/** Turns a column's place on the wall into styles. The drawing loop sets the same ones. */
function columnStyle(wall: Wall, column: number, turned: number) {
  const angle = facing(wall, column, turned);
  return {
    transform: `rotateY(${angle.toFixed(3)}deg) translateZ(calc(var(--card) * ${wall.radius.toFixed(4)}))`,
    pointerEvents: Math.abs(angle) > 75 ? "none" : "auto",
    "--fade": brightness(angle).toFixed(2),
    // The light stays put while the wall turns under it.
    "--sheen": `${(50 - angle * 1.6).toFixed(1)}%`,
  } as const;
}

function Plan({ project, dialogRef, onClose }: { project: ComingNextProject; dialogRef: RefObject<HTMLDialogElement | null>; onClose: () => void }) {
  const t = useLanguage().t.comingNext;
  const done = project.todos.filter((todo) => todo.done).length;
  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="plan-name"
      onClose={onClose}
      onClick={(event) => {
        // The dialog itself is only hit outside its content.
        if (event.target === event.currentTarget) event.currentTarget.close();
      }}
      className="menu-panel m-auto max-h-[88dvh] w-[min(60rem,92vw)] overflow-y-auto overscroll-contain rounded-[20px] border border-white/15 bg-[#121214] p-0 text-left text-white backdrop:bg-black/75 backdrop:backdrop-blur-sm"
    >
      <div className="grid md:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
        <div className="metal rounded-none border-0 [--art:min(80vw,26rem)] md:[--art:min(38vw,26rem)]">
          <div className="grid place-items-center p-4 md:sticky md:top-0 md:h-[min(88dvh,38rem)]">
            {project.image ? (
              <Image src={project.image} alt="" width={640} height={480} unoptimized={!isLocalImage(project.image)} className="h-auto w-full rounded-xl object-cover" />
            ) : (
              <BinaryArt id={project.id} />
            )}
          </div>
        </div>
        <div className="p-6 sm:p-8">
          <div className="flex items-start justify-between gap-4">
            <h3 id="plan-name" className="text-3xl font-semibold leading-tight text-balance">{project.name}</h3>
            <button
              type="button"
              onClick={() => dialogRef.current?.close()}
              aria-label={t.close}
              className={`-mr-2 -mt-1 grid h-11 w-11 shrink-0 place-items-center rounded-full text-lg text-[#ababab] transition-colors duration-200 hover:text-white ${focusRing}`}
            >
              <FaXmark aria-hidden />
            </button>
          </div>
          <h4 className="mt-5 text-sm font-medium text-[#ff4d84]">{t.need}</h4>
          <p className="mt-1 leading-relaxed text-[#c9c9c9]">{project.needBehind}</p>
          <h4 className="mt-5 text-sm font-medium text-[#ff4d84]">{t.description}</h4>
          <p className="mt-1 leading-relaxed text-[#c9c9c9]">{project.description}</p>
          {project.techStack.length > 0 && (
            <>
              <h4 className="mt-5 text-sm font-medium text-[#ff4d84]">{t.stack}</h4>
              <ul className="mt-2 flex flex-wrap gap-2">
                {project.techStack.map((tool) => (
                  <li key={tool} className="rounded-2xl border border-white/15 px-3 py-1 text-sm text-[#b5b5b5]">{tool}</li>
                ))}
              </ul>
            </>
          )}
          {project.todos.length > 0 && (
            <>
              <h4 className="mt-6 flex justify-between text-sm font-medium text-[#ff4d84]">
                {t.plan} <span className="font-normal tabular-nums text-[#ababab]">{t.steps(done, project.todos.length)}</span>
              </h4>
              <ol className="mt-2 divide-y divide-white/8 text-[15px] leading-snug text-[#b5b5b5]">
                {project.todos.map((todo, i) => (
                  <li key={todo.id} className="flex gap-4 py-2">
                    <span aria-hidden className="w-5 shrink-0 text-right tabular-nums text-[#8a8a8a]">{i + 1}</span>
                    <span className={`min-w-0 wrap-anywhere ${todo.done ? "text-[#8a8a8a] line-through" : ""}`}>{todo.text}</span>
                    {todo.done && <span className="sr-only">({t.done})</span>}
                  </li>
                ))}
              </ol>
            </>
          )}
        </div>
      </div>
    </dialog>
  );
}

export default function ComingNext({ content }: { content: ComingNextContent }) {
  const { t } = useLanguage();
  const projects = content.items;
  const wall = useMemo(() => makeWall(Math.max(projects.length, 1)), [projects.length]);
  const [openId, setOpenId] = useState<string | null>(null);
  const [playing, setPlaying] = useState(true);
  // The server can't know this, so the first render says no everywhere.
  const still = useSyncExternalStore(watchMotion, () => reducedMotion().matches, () => false);

  const stageRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  // Everything that changes every frame lives here, so turning never re-renders.
  const motion = useRef({
    /** Degrees the wall has turned. */
    turned: 0,
    /** Where a turn we started is heading. */
    target: null as number | null,
    /** Degrees a second, left over from a flick. */
    speed: 0,
    waitUntil: 0,
    resting: false,
    drag: null as null | { x: number; from: number; moved: boolean; lastX: number; lastTime: number },
    /** A drag ends with a click on whatever is under it. That click isn't a choice. */
    dragged: false,
  });

  const columns = () => [...(stageRef.current?.querySelectorAll<HTMLElement>("[data-column]") ?? [])];

  function draw() {
    columns().forEach((element, column) => {
      for (const [name, value] of Object.entries(columnStyle(wall, column, motion.current.turned))) {
        element.style.setProperty(name === "pointerEvents" ? "pointer-events" : name, value);
      }
    });
  }
  useLayoutEffect(draw);

  /** How far a finger turns the wall, so the front follows it. */
  const degreesPerPixel = () => {
    const card = stageRef.current?.querySelector<HTMLElement>("[data-column]")?.offsetWidth || 272;
    return wall.step / (card * COLUMN_SPACING);
  };

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || !projects.length) return;
    let frame = 0;
    let last = 0;
    let nextFlip = 0;

    function tick(now: number) {
      frame = requestAnimationFrame(tick);
      const m = motion.current;
      const seconds = Math.min((now - last) / 1000, 0.05);
      last = now;
      const before = m.turned;
      if (m.target !== null) {
        m.turned += (m.target - m.turned) * (still ? 1 : 1 - Math.exp(-6 * seconds));
        if (Math.abs(m.target - m.turned) < 0.02) {
          m.turned = m.target;
          m.target = null;
        }
      } else if (Math.abs(m.speed) > 0.5) {
        m.turned += m.speed * seconds;
        m.speed *= Math.exp(-2.6 * seconds);
      } else if (playing && !still && !m.drag && !m.resting && now > m.waitUntil && !dialogRef.current?.open) {
        m.turned -= (360 / SECONDS_PER_TURN) * seconds;
      }
      if (before !== m.turned) draw();

      // A few digits change on one of the cards facing you.
      if (playing && !still && now > nextFlip && !dialogRef.current?.open) {
        nextFlip = now + 160;
        const near = columns().filter((_, column) => Math.abs(facing(wall, column, m.turned)) < 60);
        const cards = near[Math.floor(Math.random() * near.length)]?.querySelectorAll(".binary");
        if (cards?.length) flipDigits(cards[Math.floor(Math.random() * cards.length)]);
      }
    }

    // Sideways scrolling turns the wall. Up and down still moves the page.
    function handleWheel(event: WheelEvent) {
      if (Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;
      event.preventDefault();
      const m = motion.current;
      m.target = null;
      m.speed = 0;
      m.turned -= event.deltaX * degreesPerPixel();
      m.waitUntil = performance.now() + WAIT_AFTER_TOUCH;
      draw();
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
      stage.removeEventListener("wheel", handleWheel);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- draw only depends on these
  }, [wall, projects.length, playing, still]);

  useEffect(() => {
    if (openId && !dialogRef.current?.open) dialogRef.current?.showModal();
  }, [openId]);

  if (projects.length === 0) return null;
  const open = projects.find((project) => project.id === openId);

  function handlePointerDown(event: PointerEvent) {
    motion.current.dragged = false;
    if (event.button !== 0) return;
    const m = motion.current;
    m.speed = 0;
    m.target = null;
    m.drag = { x: event.clientX, from: m.turned, moved: false, lastX: event.clientX, lastTime: event.timeStamp };
  }

  function handlePointerMove(event: PointerEvent) {
    const m = motion.current;
    const { drag } = m;
    if (!drag) return;
    if (!drag.moved) {
      if (Math.abs(event.clientX - drag.x) < 6) return;
      drag.moved = m.dragged = true;
      event.currentTarget.setPointerCapture?.(event.pointerId);
    }
    m.turned = drag.from + (event.clientX - drag.x) * degreesPerPixel();
    m.speed = (((event.clientX - drag.lastX) * degreesPerPixel()) / Math.max(event.timeStamp - drag.lastTime, 1)) * 1000;
    drag.lastX = event.clientX;
    drag.lastTime = event.timeStamp;
    draw();
  }

  function handlePointerUp(event: PointerEvent) {
    const m = motion.current;
    const { drag } = m;
    m.drag = null;
    if (!drag?.moved) return;
    // A flick carries on a little. Holding still before letting go cancels it.
    const held = event.timeStamp - drag.lastTime > 80;
    m.speed = held || still ? 0 : Math.min(Math.max(m.speed, -140), 140);
    m.waitUntil = performance.now() + WAIT_AFTER_TOUCH;
  }

  /** Brings a card that was reached with the keyboard around to the front. */
  function handleFocus(event: FocusEvent, column: number) {
    if (!event.target.matches(":focus-visible")) return;
    const m = motion.current;
    m.resting = true;
    m.speed = 0;
    m.target = m.turned - facing(wall, column, m.turned);
  }

  return (
    <section id="coming-next" className="ring-glow overflow-x-clip pb-16 pt-16">
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4 px-[6%] md:px-[10%]">
        <div>
          <h2 className="text-4xl font-semibold text-white sm:text-6xl">{t.comingNext.title}</h2>
          <p className="mt-3 max-w-xl text-[#ababab]">{t.comingNext.intro}</p>
        </div>
        {!still && (
          <button
            type="button"
            data-cursor="link"
            onClick={() => {
              Object.assign(motion.current, { waitUntil: 0, speed: 0 });
              setPlaying(!playing);
            }}
            className={`inline-flex items-center gap-2 rounded-full border border-white/20 px-5 py-2 text-sm font-medium text-white transition-colors duration-200 hover:border-[#ff004f] ${focusRing}`}
          >
            {playing ? <FaPause aria-hidden className="text-xs" /> : <FaPlay aria-hidden className="text-xs" />}
            {playing ? t.work.pause : t.work.play}
          </button>
        )}
      </div>

      <div
        ref={stageRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onPointerEnter={(event) => {
          if (event.pointerType === "mouse") motion.current.resting = true;
        }}
        onPointerLeave={() => {
          motion.current.resting = false;
        }}
        onBlur={() => {
          motion.current.resting = false;
        }}
        onDragStart={(event) => event.preventDefault()}
        className="wall-stage stand-up mt-6 touch-pan-y select-none py-6 side:mx-24"
      >
        <ul
          aria-label={t.comingNext.list}
          style={{ transform: `translateZ(calc(var(--card) * ${-wall.radius}))` }}
          className="grid justify-center [transform-style:preserve-3d]"
        >
          {Array.from({ length: wall.columns }, (_, column) => (
            <li
              key={column}
              data-column
              role="presentation"
              aria-hidden={wall.bricks[column * ROWS].copy || undefined}
              style={columnStyle(wall, column, 0) as CSSProperties}
              className="w-(--card) [grid-area:1/1] [transform-style:preserve-3d]"
            >
              <ul role="presentation" className="grid gap-[calc(var(--card)*0.06)] [transform-style:preserve-3d]">
                {wall.bricks.slice(column * ROWS, (column + 1) * ROWS).map(({ project: at, row, copy }) => {
                  const project = projects[at];
                  return (
                    <li key={row} aria-hidden={copy || undefined} className="h-(--row) [transform-style:preserve-3d]">
                      <button
                        type="button"
                        tabIndex={copy ? -1 : undefined}
                        data-cursor="link"
                        aria-haspopup="dialog"
                        onFocus={(event) => handleFocus(event, column)}
                        onClick={() => {
                          if (!motion.current.dragged) setOpenId(project.id);
                        }}
                        className="group relative flex h-full w-full rounded-[20px] text-left transition-transform duration-300 [transform-style:preserve-3d] hover:[transform:translateZ(18px)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ff759f]"
                      >
                        {LAYERS.map((depth) => (
                          <span key={depth} aria-hidden className="metal-edge" style={{ transform: `translateZ(${depth}px)` }} />
                        ))}
                        <span className="metal flex w-full flex-col items-center justify-between overflow-hidden p-[calc(1rem-1px)] pb-3 opacity-(--fade) transition-[border-color] duration-200 group-hover:border-[#ff004f]">
                          {project.image ? (
                            <span className="relative w-full flex-1 overflow-hidden rounded-xl">
                              <Image src={project.image} alt="" fill sizes="272px" unoptimized={!isLocalImage(project.image)} draggable={false} className="object-cover" />
                            </span>
                          ) : (
                            <BinaryArt id={project.id} />
                          )}
                          <span className="mt-2 line-clamp-2 w-full text-[clamp(0.8rem,calc(var(--card)*0.062),1.05rem)] font-semibold leading-snug text-white">{project.name}</span>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </li>
          ))}
        </ul>
      </div>

      {open && <Plan key={open.id} project={open} dialogRef={dialogRef} onClose={() => setOpenId(null)} />}
    </section>
  );
}
