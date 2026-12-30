"use client";
import Link from "next/link";
import { motion } from "framer-motion";
import { FaArrowDown, FaArrowRight, FaFileLines } from "react-icons/fa6";
import { projectTracks, type PortfolioTrack } from "@/data/project-tracks";
import { markEnglish } from "@/dictionaries";
import { useLanguage } from "./LanguageProvider";
import Magnetic from "./Magnetic";
import RobotEye from "./RobotEye";
import { useSound } from "./SoundProvider";

const pill = "inline-flex items-center gap-3 rounded-full px-7 py-3.5 text-sm font-medium transition-colors duration-300";
const outline = `${pill} border border-[#ff004f] text-white hover:bg-[#e60047]`;

export default function TrackHero({ track }: { track: PortfolioTrack }) {
  const { hover, click } = useSound();
  const { t, to } = useLanguage();
  const { title, description } = t.tracks[track];
  const other = track === "mechanical" ? "software" : "mechanical";

  return (
    <header id="header" className="relative px-[6%] pb-16 pt-32 md:px-[10%] md:pb-20 md:pt-44 side:pt-28">
      {/* These sink back, not the header: menu links aim for the header, so it has to stay put. */}
      <div aria-hidden className="recede pointer-events-none absolute right-[8%] top-1/2 hidden h-52 w-52 -translate-y-1/3 lg:block">
        <RobotEye />
      </div>
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        className="lg:max-w-[70%]"
      >
        <div className="recede">
          <h1 className="text-balance text-4xl font-semibold leading-[1.05] tracking-tight text-white sm:text-6xl">{title}</h1>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-[#ababab]">{description}</p>
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Magnetic>
              <a href={projectTracks[track].resume} target="_blank" rel="noopener noreferrer" data-cursor="link" onMouseEnter={hover} onClick={click} className={`${pill} bg-[#e60047] text-white hover:bg-[#b80039]`}>
                <FaFileLines aria-hidden /> {markEnglish(t, t.trackHero.resume)}
              </a>
            </Magnetic>
            {/* Together, so they stay side by side when the row wraps. */}
            <div className="flex flex-wrap gap-4">
              <Magnetic>
                <a href="#portfolio" data-cursor="link" onMouseEnter={hover} onClick={click} className={outline}>
                  {t.trackHero.projects} <FaArrowDown aria-hidden />
                </a>
              </Magnetic>
              <Magnetic>
                <Link href={to(`/projects/${other}`)} data-cursor="link" onMouseEnter={hover} onClick={click} className={outline}>
                  {t.tracks[other].switchTo} <FaArrowRight aria-hidden />
                </Link>
              </Magnetic>
            </div>
          </div>
        </div>
      </motion.div>
    </header>
  );
}
