"use client";
import { useEffect, useRef, useState, type RefObject } from "react";
import { LogoMark } from "./Logo";
import { INTRO, nextProgress, phase } from "@/lib/intro-config";
import { splitPath } from "@/lib/language";
import { createSymbols, loadBackground } from "@/lib/intro-symbols";

declare global {
  interface Window {
    /** Left by the script in layout.tsx: when the intro was first painted, and the count so far. */
    __intro?: { at: number; shown: number };
  }
}

/**
 * Copies a heading letter by letter, each exactly over the original, so the
 * letters can move on their own and the real heading is never taken apart.
 */
function floatLetters(heading: HTMLElement) {
  const layer = document.createElement("div");
  layer.ariaHidden = "true";
  layer.style.cssText = "position:absolute;inset:0 auto auto 0;z-index:20;pointer-events:none";
  const { font, letterSpacing, color, lineHeight } = getComputedStyle(heading);
  Object.assign(layer.style, { font, letterSpacing, color, lineHeight });
  layer.style.setProperty("--duration", `${INTRO.letters.duration}s`);

  const range = document.createRange();
  const walker = document.createTreeWalker(heading, NodeFilter.SHOW_TEXT);
  let count = 0;
  while (walker.nextNode()) {
    const node = walker.currentNode as Text;
    let at = 0;
    for (const letter of node.data) {
      range.setStart(node, at);
      range.setEnd(node, (at += letter.length));
      const rect = range.getBoundingClientRect();
      if (!letter.trim()) continue;
      const span = document.createElement("span");
      span.className = "intro-letter";
      span.textContent = letter;
      span.style.left = `${rect.left + scrollX}px`;
      // The box of a character is taller than the line; center one on the other.
      span.style.top = `${rect.top + scrollY + rect.height / 2}px`;
      span.style.marginTop = `calc(${lineHeight} / -2)`;
      span.style.setProperty("--delay", `${count++ * INTRO.letters.stagger}s`);
      layer.append(span);
    }
  }
  document.body.append(layer);
  return layer;
}

/**
 * The loading screen on the landing page. A script in the root layout decides,
 * before anything is painted, whether it plays; globals.css does the hiding.
 */
export default function Intro({
  name,
  photo,
  tagline,
  headline,
}: {
  name: string;
  photo: RefObject<HTMLElement | null>;
  tagline: RefObject<HTMLElement | null>;
  headline: RefObject<HTMLElement | null>;
}) {
  const screen = useRef<HTMLDivElement>(null);
  const logo = useRef<HTMLDivElement>(null);
  const box = useRef<SVGSVGElement>(null);
  const outline = useRef<SVGRectElement>(null);
  const label = useRef<HTMLParagraphElement>(null);
  const percent = useRef<HTMLParagraphElement>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    const host = photo.current;
    const line = tagline.current;
    const title = headline.current;
    if (!root.dataset.intro || !host || !line || !title) return;

    const { after, loading } = INTRO;
    const start = window.__intro ?? { at: performance.now(), shown: 0 };
    let time = (performance.now() - start.at) / 1000;
    let shown = start.shown;
    let loaded = loading.weights.code;
    let onScreen = 0;
    let finishedAt: number | null = null;
    let last = performance.now();
    let frame = 0;
    let timer = 0;
    let over = false;
    let symbols: ReturnType<typeof createSymbols> | null = null;
    let letters: HTMLElement | null = null;

    /** Puts the page back exactly as it is without an intro. */
    function restore() {
      over = true;
      cancelAnimationFrame(frame);
      listeners.abort();
      delete root.dataset.intro;
      delete root.dataset.introStep;
      line!.style.cssText = "";
      title!.style.visibility = "";
      letters?.remove();
    }

    function finish() {
      restore();
      setDone(true);
    }

    /** Shows the finished page at once, with the intro fading off the top. */
    function skip() {
      if (over) return;
      restore();
      root.style.setProperty("--intro-skip", `${INTRO.skipFade}s`);
      root.dataset.introLeaving = "";
      timer = window.setTimeout(() => setDone(true), INTRO.skipFade * 1000);
    }

    const listeners = new AbortController();
    const { signal } = listeners;
    for (const event of ["pointerdown", "keydown", "scroll"]) {
      addEventListener(event, skip, { signal, capture: true });
    }
    // The wheel or swipe that skips shouldn't also move the page. Blocking the
    // event, not the scrollbar, means the layout never shifts.
    for (const event of ["wheel", "touchmove"]) {
      addEventListener(
        event,
        (e) => {
          if (e.cancelable) e.preventDefault();
          skip();
        },
        { signal, passive: false, capture: true },
      );
    }

    function step(now: number) {
      const delta = Math.min(0.1, (now - last) / 1000);
      last = now;
      time += delta;
      onScreen += delta;
      // The wait is counted in real time, so a slow computer can't stretch it.
      // Adding up shares can land a hair under 1.
      const waited = (now - start.at) / 1000;
      shown = nextProgress(shown, loaded > 0.999 ? 1 : loaded, waited, delta);
      if (shown >= 1 && finishedAt === null) {
        finishedAt = time;
        // No graphics, or the photo didn't make it in time: go to the page.
        if (!symbols) return skip();
      }
      const t = finishedAt === null ? -1 : time - finishedAt;

      const entrance = phase(onScreen, [0, 0.4]);
      const gone = phase(t, after.percentOut);
      const away = phase(t, after.logoOut);
      outline.current!.style.strokeDashoffset = String(1 - shown);
      percent.current!.textContent = `${Math.floor(shown * 100)}%`;
      percent.current!.style.opacity = String(1 - gone);
      percent.current!.style.filter = `blur(${gone * 8}px)`;
      logo.current!.style.transform = `translateY(${away * -110}%)`;
      box.current!.style.transform = `scale(${1 - away * 0.5})`;
      box.current!.style.opacity = String(1 - away);
      label.current!.style.opacity = String(entrance * (1 - away));
      screen.current!.style.opacity = String(1 - phase(t, after.symbolsIn));

      // The tagline waits in the middle, measured from where it will end up.
      line!.style.transform = "";
      const rect = line!.getBoundingClientRect();
      const spot = innerHeight * (innerWidth < INTRO.narrow ? 0.72 : 0.5);
      const shift = (spot - rect.top - rect.height / 2) * (1 - phase(t, after.taglineMove));
      line!.style.opacity = String(entrance);
      line!.style.transform = shift ? `translateY(${shift}px)` : "";

      if (symbols && t >= after.symbolsIn[0]) {
        const [from, to] = after.reveal;
        symbols.draw(
          time,
          INTRO.startScale + (1 - INTRO.startScale) * phase(t, after.settle),
          Math.min(1, Math.max(0, (t - from) / (to - from))),
        );
        if (t >= to) {
          symbols.dispose();
          symbols = null;
        }
      }
      if (t >= after.navIn && !root.dataset.introStep) root.dataset.introStep = "nav";
      if (t >= after.restIn && !letters) {
        letters = floatLetters(title!);
        title!.style.visibility = "hidden";
        root.dataset.introStep = "rest";
      }
      if (t >= after.end) return finish();
      frame = requestAnimationFrame((next) => {
        try {
          step(next);
        } catch {
          skip();
        }
      });
    }

    if (time >= loading.maxWait) {
      // The page took so long to arrive that the visitor has waited enough.
      frame = requestAnimationFrame(time < 6.5 ? skip : finish);
    } else {
      // From here this code is in charge, so the CSS safety net can stand down.
      root.dataset.intro = "live";
      // Something that fails to load counts as finished.
      loadBackground(host)
        .then((image) => {
          if (!over) symbols = createSymbols(host, image, INTRO.symbols, skip);
        })
        .catch(() => {})
        .finally(() => (loaded += loading.weights.image));
      document.fonts.ready.catch(() => {}).finally(() => (loaded += loading.weights.fonts));
      frame = requestAnimationFrame(step);
    }

    return () => {
      over = true;
      cancelAnimationFrame(frame);
      clearTimeout(timer);
      listeners.abort();
      symbols?.dispose();
      letters?.remove();
      line.style.cssText = "";
      title.style.visibility = "";
      delete root.dataset.introLeaving;
      delete root.dataset.introStep;
    };
  }, [photo, tagline, headline, done]);

  // Leaving the page mid-intro must not leave the next page hidden.
  useEffect(
    () => () => {
      if (splitPath(location.pathname).path !== "/") delete document.documentElement.dataset.intro;
    },
    [],
  );

  if (done) return null;

  return (
    <div
      ref={screen}
      aria-hidden
      className="intro absolute inset-x-0 top-0 h-svh overflow-hidden"
      style={{ background: INTRO.background }}
    >
      <div className="absolute left-1/2 top-1/2 h-[46vmin] w-[92vmin] -translate-x-1/2 -translate-y-1/2 -rotate-[24deg] rounded-[50%] bg-white/[0.03] blur-[70px]" />
      <div className="absolute left-1/2 top-1/2 h-32 w-32 -translate-x-1/2 -translate-y-1/2">
        <svg ref={box} viewBox="0 0 128 128" fill="none" className="absolute inset-0">
          <rect
            ref={outline}
            data-intro-outline
            suppressHydrationWarning
            x="1"
            y="1"
            width="126"
            height="126"
            rx="30"
            pathLength="1"
            stroke="#d8d8d8"
            strokeWidth="1.25"
            style={{ strokeDasharray: 1, strokeDashoffset: 1 }}
          />
        </svg>
        <div className="absolute inset-6 overflow-hidden">
          <div ref={logo} className="flex h-full items-center justify-center">
            <LogoMark className="w-full" />
          </div>
        </div>
      </div>
      <p
        ref={label}
        style={{ opacity: 0 }}
        className="absolute right-[6%] top-[22%] text-lg text-white md:right-[10%] min-[1100px]:top-1/2 min-[1100px]:-translate-y-1/2"
      >
        {name}
      </p>
      <p
        ref={percent}
        data-intro-percent
        suppressHydrationWarning
        className="absolute inset-x-0 bottom-10 text-center font-mono text-xs tabular-nums text-[#8a8a8a]"
      >
        0%
      </p>
    </div>
  );
}
