"use client";
import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";

interface RevealProps {
  children: ReactNode;
  /** Comes in a little later than its neighbors: 0.1 is about 60px of scrolling. */
  delay?: number;
  className?: string;
}

/**
 * Tilts up into place as it scrolls in and eases away as it leaves. The motion
 * is in globals.css (.reveal) and follows the scroll itself, without JavaScript.
 * Browsers that can't do that yet get a one-time fade instead.
 */
export default function Reveal({ children, delay = 0, className = "" }: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || globalThis.CSS?.supports?.("animation-timeline: view()")) return;
    const observer = new IntersectionObserver(
      (updates) => {
        if (!updates.some((update) => update.isIntersecting)) return;
        el.dataset.seen = "";
        observer.disconnect();
      },
      { rootMargin: "0px 0px -60px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className={`reveal ${className}`} style={{ "--late": delay } as CSSProperties}>
      {children}
    </div>
  );
}
