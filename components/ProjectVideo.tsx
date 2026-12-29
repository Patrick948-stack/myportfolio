"use client";
import { useEffect, useRef, useState } from "react";
import { FaPause, FaPlay } from "react-icons/fa6";
import { useLanguage } from "./LanguageProvider";

/** A short silent clip with a still picture beside it: run.mp4 needs run.webp. */
export default function ProjectVideo({ src, label }: { src: string; label: string }) {
  const { t } = useLanguage();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  // Pausing it by hand keeps it paused, even after scrolling away and back.
  const stopped = useRef(false);

  // Plays only while it's on screen, and never by itself for people who ask for
  // less motion.
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    stopped.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const observer = new IntersectionObserver(
      (updates) => {
        if (!updates[updates.length - 1].isIntersecting) video.pause();
        else if (!stopped.current) video.play().catch(() => {});
      },
      { threshold: 0.4 }
    );
    observer.observe(video);
    return () => observer.disconnect();
  }, []);

  function toggle() {
    const video = videoRef.current;
    if (!video) return;
    stopped.current = !video.paused;
    if (video.paused) video.play().catch(() => {});
    else video.pause();
  }

  return (
    <div className="relative mx-auto w-fit">
      <video
        ref={videoRef}
        src={src}
        poster={src.replace(/\.mp4$/, ".webp")}
        aria-label={label}
        muted
        loop
        playsInline
        preload="metadata"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        className="h-auto max-h-[80svh] w-auto max-w-full rounded-xl"
      />
      <button
        type="button"
        data-cursor="link"
        onClick={toggle}
        aria-label={t.labeled(playing ? t.dossier.pauseClip : t.dossier.playClip, label)}
        className="absolute bottom-3 right-3 grid h-10 w-10 place-items-center rounded-full border border-white/20 bg-[#141414]/85 text-sm text-white transition-colors duration-200 hover:border-[#ff004f] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ff759f]"
      >
        {playing ? <FaPause aria-hidden /> : <FaPlay aria-hidden />}
      </button>
    </div>
  );
}
