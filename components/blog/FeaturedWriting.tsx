"use client";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { FaArrowUpRightFromSquare } from "react-icons/fa6";
import { featuredWriting, type FeaturedArticle } from "@/data/featured-writing";
import { useLanguage } from "@/components/LanguageProvider";
import { useSound } from "@/components/SoundProvider";

const topics = [...new Set(featuredWriting.map((article) => article.topic))];

export default function FeaturedWriting() {
  const [topic, setTopic] = useState<FeaturedArticle["topic"] | null>(null);
  const { t } = useLanguage();
  const { hover, click } = useSound();
  const visible = topic ? featuredWriting.filter((article) => article.topic === topic) : featuredWriting;

  return (
    <section id="featured-writing" className="mt-14">
      <h2 className="text-3xl font-semibold text-white sm:text-4xl">{t.blog.featured}</h2>
      <p className="mt-3 max-w-2xl leading-relaxed text-[#ababab]">
        {t.blog.featuredIntro}
      </p>
      <div role="group" aria-label={t.blog.filter} className="mt-7 flex flex-wrap gap-2.5">
        {[null, ...topics].map((name) => (
          <button
            key={name ?? "all"}
            type="button"
            aria-pressed={topic === name}
            data-cursor="link"
            onClick={() => {
              click();
              setTopic(name);
            }}
            className={`rounded-full border px-4 py-2 text-sm transition-colors duration-300 ${
              topic === name ? "border-[#e60047] bg-[#e60047] text-white" : "border-white/15 text-[#c9c9c9] hover:border-[#ff004f] hover:text-white"
            }`}
          >
            {name ? t.blog.topics[name] : t.blog.all}
          </button>
        ))}
      </div>
      <ul className="mt-8 border-t border-white/10">
        <AnimatePresence mode="popLayout" initial={false}>
          {visible.map((article) => (
            <motion.li
              key={article.href}
              layout
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="border-b border-white/10"
            >
              <a
                href={article.href}
                target="_blank"
                rel="noopener noreferrer"
                data-cursor="link"
                onMouseEnter={hover}
                onClick={click}
                className="group relative isolate grid gap-x-10 gap-y-2 overflow-hidden px-1 py-6 focus-visible:outline-2 focus-visible:outline-[#ff759f] md:grid-cols-[1fr_9rem_auto] md:items-center md:px-5"
              >
                <span aria-hidden className="absolute inset-0 -z-10 origin-left scale-x-0 bg-[#d10041] transition-transform duration-500 ease-out group-hover:scale-x-100" />
                <span>
                  <span className="block text-xl font-medium leading-snug text-white">
                    <span lang="en">{article.title}</span>
                    {t.inEnglish && <span className="whitespace-nowrap text-sm font-normal text-[#ababab] transition-colors duration-500 group-hover:text-white"> {t.inEnglish}</span>}
                  </span>
                  <span className="mt-1.5 block max-w-2xl text-sm leading-relaxed text-[#ababab] transition-colors duration-500 group-hover:text-white">
                    {t.blog.stories[article.id].summary}
                  </span>
                </span>
                <span className="text-sm text-[#ababab] transition-colors duration-500 group-hover:text-white">{t.blog.stories[article.id].date}</span>
                <FaArrowUpRightFromSquare aria-hidden className="hidden text-sm text-[#ff4d80] transition duration-500 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-white md:block" />
              </a>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
    </section>
  );
}
