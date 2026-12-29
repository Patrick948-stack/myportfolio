"use client";
import Image from "next/image";
import { useState } from "react";
import { FaPlay } from "react-icons/fa6";
import { useLanguage } from "./LanguageProvider";
import Reveal from "./Reveal";
import { useSound } from "./SoundProvider";

const VIEWER = "https://patrick948-stack.github.io/telescoping-design-pull-up-bar--dips/";

// The 3D page loads only on request: it is heavy, and an active 3D canvas
// would otherwise catch the scroll of anyone passing by.
export default function StationViewer() {
  const [open, setOpen] = useState(false);
  const { t } = useLanguage();
  const { hover, click } = useSound();

  return (
    <section id="try-it" className="mt-10 scroll-mt-8 border-t border-white/10 pt-8">
      <h2 className="text-2xl font-semibold text-white">{t.station.title}</h2>
      <Reveal>
        <p className="mt-4 max-w-2xl leading-relaxed text-[#ababab]">
          {t.station.intro}
        </p>
      </Reveal>
      <Reveal delay={0.1} className="mt-8">
        <div className="relative h-[70svh] max-h-[640px] min-h-[420px] overflow-hidden rounded-2xl border border-white/10 bg-[#f4f4f4]">
          {open ? (
            <iframe src={VIEWER} title={t.station.frame} className="h-full w-full" />
          ) : (
            <button
              type="button"
              data-cursor="link"
              onMouseEnter={hover}
              onClick={() => {
                click();
                setOpen(true);
              }}
              className="group h-full w-full focus-visible:outline-4 focus-visible:-outline-offset-4 focus-visible:outline-[#e60047]"
            >
              <Image src="/images/projects/pullup-folded.webp" alt="" fill sizes="(min-width: 960px) 960px, 90vw" className="object-contain p-6 pb-24 transition-transform duration-700 group-hover:scale-105" />
              <span className="absolute bottom-6 left-1/2 inline-flex -translate-x-1/2 items-center gap-3 whitespace-nowrap rounded-full bg-[#e60047] px-7 py-3.5 text-sm font-medium text-white transition-colors group-hover:bg-[#b80039]">
                <FaPlay aria-hidden /> {t.station.open}
              </span>
            </button>
          )}
        </div>
      </Reveal>
    </section>
  );
}
