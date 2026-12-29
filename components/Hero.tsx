"use client";
import Link from "next/link";
import { useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";
import { motion, useMotionTemplate, useMotionValue, useReducedMotion, useSpring, useTransform } from "framer-motion";
import { FaArrowRight, FaCode, FaGears } from "react-icons/fa6";
import { projectTracks, type PortfolioTrack } from "@/data/project-tracks";
import Intro from "./Intro";
import RobotEye from "./RobotEye";
import Typewriter from "./Typewriter";
import { useSound } from "./SoundProvider";
import type { HeroContent } from "@/types";

const trackIcons = { mechanical: FaGears, software: FaCode };

export default function Hero({ content }: { content: HeroContent }) {
  const { hover, click } = useSound();
  const reducedMotion = useReducedMotion();
  const [active, setActive] = useState<PortfolioTrack | null>(null);
  const ref = useRef<HTMLElement>(null);
  const photo = useRef<HTMLDivElement>(null);
  const tagline = useRef<HTMLParagraphElement>(null);
  const headline = useRef<HTMLHeadingElement>(null);

  // Pointer position, 0–1 across the screen. Drives the photo and the glow.
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const sx = useSpring(px, { stiffness: 60, damping: 20 });
  const sy = useSpring(py, { stiffness: 60, damping: 20 });
  const photoX = useTransform(sx, [0, 1], [14, -14]);
  const photoY = useTransform(sy, [0, 1], [10, -10]);
  const glowX = useTransform(sx, [0, 1], [0, 100]);
  const glowY = useTransform(sy, [0, 1], [0, 100]);
  const glow = useMotionTemplate`radial-gradient(480px circle at ${glowX}% ${glowY}%, rgba(255,0,79,0.16), transparent 70%)`;

  function handlePointerMove(e: ReactPointerEvent) {
    if (reducedMotion || e.pointerType !== "mouse" || !ref.current) return;
    // The photo starts following the mouse once the intro is over.
    if (document.documentElement.dataset.intro) return;
    const rect = ref.current.getBoundingClientRect();
    px.set((e.clientX - rect.left) / rect.width);
    py.set((e.clientY - rect.top) / rect.height);
  }

  return (
    <section
      id="header"
      ref={ref}
      onPointerMove={handlePointerMove}
      className="relative flex min-h-svh flex-col justify-end overflow-hidden"
    >
      <motion.div
        ref={photo}
        aria-hidden
        style={{
          x: photoX,
          y: photoY,
          ...(content.backgroundImage ? { backgroundImage: `url(${content.backgroundImage})` } : {}),
        }}
        className={`intro-stage absolute -inset-5 bg-cover max-md:bottom-[34%] max-md:[mask-image:linear-gradient(black_55%,transparent)] ${content.backgroundImage ? "bg-center" : "hero-bg"}`}
      />
      <div aria-hidden className="intro-stage absolute inset-0 bg-gradient-to-b from-black/30 via-transparent via-40% to-[#0a0b0d] to-90%" />
      <motion.div aria-hidden style={{ background: glow }} className="intro-late absolute inset-0" />
      <Intro name={content.headline} photo={photo} tagline={tagline} headline={headline} />

      <div
        aria-hidden
        className="intro-late pointer-events-none absolute right-[5%] top-[4.5rem] z-10 h-16 w-16 md:h-20 md:w-20 lg:right-[9%] lg:top-[34%] lg:h-44 lg:w-44"
      >
        <RobotEye />
      </div>

      <div className="relative z-10 px-[6%] pb-24 pt-[46svh] md:px-[10%] md:pt-40">
        <p className="intro-late min-h-[1.5em] text-lg font-medium text-[#ff4d80]">
          <Typewriter words={content.titles} />
        </p>
        <h1 ref={headline} className="mt-2 text-4xl font-semibold leading-none tracking-tight sm:text-6xl lg:text-7xl">{content.headline}</h1>
        <p ref={tagline} className="intro-tagline mt-4 max-w-sm md:mt-5 text-base leading-relaxed text-[#c9c9c9] sm:text-lg">{content.subtitle}</p>

        <nav aria-label="Choose a side of my work" className="intro-last mt-8 grid gap-4 md:mt-12 md:grid-cols-2">
          {(Object.keys(projectTracks) as PortfolioTrack[]).map((track) => {
            const Icon = trackIcons[track];
            const { title, description } = projectTracks[track];
            return (
              <Link
                key={track}
                href={`/projects/${track}`}
                data-cursor="link"
                onMouseEnter={() => {
                  setActive(track);
                  hover();
                }}
                onMouseLeave={() => setActive(null)}
                onClick={click}
                className={`group relative isolate flex items-center gap-5 overflow-hidden rounded-2xl border border-white/15 bg-black/50 p-5 backdrop-blur-md transition duration-500 hover:border-[#ff004f] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ff759f] active:scale-[0.98] sm:p-7 ${
                  active && active !== track ? "md:opacity-50" : ""
                }`}
              >
                <span
                  aria-hidden
                  className="absolute inset-0 -z-10 origin-left scale-x-0 bg-[#d10041] transition-transform duration-500 ease-out group-hover:scale-x-100 group-focus-visible:scale-x-100"
                />
                <Icon
                  aria-hidden
                  className={`shrink-0 text-3xl text-[#ff4d80] transition duration-500 group-hover:text-white group-focus-visible:text-white sm:text-4xl ${
                    track === "mechanical" ? "group-hover:rotate-90" : "group-hover:scale-110"
                  }`}
                />
                <span className="flex-1">
                  <span className="block text-xl font-semibold leading-tight text-white sm:text-2xl">{title}</span>
                  <span className="mt-1.5 hidden text-sm leading-relaxed text-[#c9c9c9] transition-colors duration-500 group-hover:text-white sm:block">
                    {description}
                  </span>
                </span>
                <FaArrowRight aria-hidden className="shrink-0 text-lg text-white transition-transform duration-500 group-hover:translate-x-1.5" />
              </Link>
            );
          })}
        </nav>
      </div>
    </section>
  );
}
