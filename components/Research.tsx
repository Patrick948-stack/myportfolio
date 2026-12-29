"use client";
import {
  FaArrowUpRightFromSquare,
  FaRobot,
  FaTowerBroadcast,
  FaBasketball,
  FaScaleBalanced,
  FaRocket,
  FaMicroscope,
  FaBolt,
} from "react-icons/fa6";
import type { IconType } from "react-icons";
import { papers } from "@/data/research";
import { forTrack, type PortfolioTrack } from "@/data/project-tracks";
import { markEnglish } from "@/dictionaries";
import { useLanguage } from "./LanguageProvider";
import Reveal from "./Reveal";
import TiltCard from "./TiltCard";
import { useSound } from "./SoundProvider";

const iconMap: Record<string, IconType> = {
  robot: FaRobot,
  "tower-broadcast": FaTowerBroadcast,
  basketball: FaBasketball,
  "scale-balanced": FaScaleBalanced,
  rocket: FaRocket,
  microscope: FaMicroscope,
  bolt: FaBolt,
};

export default function Research({ track }: { track?: PortfolioTrack }) {
  const { t } = useLanguage();
  const { hover, click } = useSound();

  return (
    <section id="research" className="px-[6%] py-16 md:px-[10%]">
      <h2 data-smoke="form" className="text-4xl sm:text-6xl font-semibold text-white">
        {t.research.title}
      </h2>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(300px,100%),1fr))] gap-8 mt-12">
        {(track ? forTrack(papers, track) : papers).map((paper, i) => {
          const Icon = iconMap[paper.iconKey];
          return (
            <Reveal key={paper.id} delay={(i % 3) * 0.08}>
              <TiltCard
                maxTilt={5}
                onMouseEnter={hover}
                className="bg-[#262626] rounded-xl p-8 flex flex-col h-full border border-transparent transition-colors duration-300 hover:border-[#ff004f]"
              >
                {Icon && <Icon className="text-4xl text-[#ff004f] mb-4" />}
                <span className="inline-block bg-[#ff004f]/10 text-[#ff004f] text-xs font-semibold uppercase tracking-wider px-2.5 py-1 rounded mb-4 w-fit">
                  {t.research.papers[paper.id].tag}
                </span>
                <h3 lang="en" className="text-lg font-semibold text-white mb-3 leading-snug">
                  {paper.title}
                </h3>
                <p className="text-[#ababab] text-sm leading-relaxed flex-1">
                  {t.research.papers[paper.id].description}
                </p>
                <a
                  href={paper.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cursor="link"
                  onClick={click}
                  className="inline-flex items-center gap-2 mt-5 text-[#ff004f] text-sm font-medium transition-all duration-200 hover:gap-3 w-fit"
                >
                  {markEnglish(t, t.research.read)} <FaArrowUpRightFromSquare className="text-xs" />
                </a>
              </TiltCard>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}
