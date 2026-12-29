"use client";
import Image from "next/image";
import type { AboutContent } from "@/types";
import { useLanguage } from "./LanguageProvider";
import Reveal from "./Reveal";
import TiltCard from "./TiltCard";

export default function About({ content }: { content: AboutContent }) {
  const { t } = useLanguage();
  return (
    <section id="about" className="px-[6%] py-16 md:px-[10%] text-[#ababab]">
      <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:gap-16">
        {/* Below the text when stacked, so the menu link lands on the heading. */}
        <Reveal className="max-lg:order-last sm:max-lg:max-w-md">
          <TiltCard maxTilt={6} className="rounded-2xl">
            <Image
              src={content.photo || "/images/user.png"}
              alt="Patrick Mulikuza"
              width={1024}
              height={1536}
              sizes="(min-width: 1024px) 32vw, (min-width: 640px) 448px, 90vw"
              className="h-auto w-full rounded-2xl"
            />
          </TiltCard>
        </Reveal>

        <Reveal delay={0.1} className="min-w-0">
          <h2 className="text-4xl sm:text-6xl font-semibold text-white mb-6">
            {t.about.title}
          </h2>

          {content.bio.map((paragraph, i) => (
            <p key={i} className="mb-4 text-lg leading-relaxed last:mb-0">
              {paragraph}
            </p>
          ))}
        </Reveal>
      </div>
    </section>
  );
}
