"use client";
import { useEffect, useRef, useState } from "react";
import { FaMountain } from "react-icons/fa6";
import { useLanguage } from "./LanguageProvider";
import Reveal from "./Reveal";

export default function DataVizShowcase() {
  const t = useLanguage().t.everest;
  const plotRef = useRef<HTMLDivElement>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const container = plotRef.current;
    if (!container) return;

    let disposed = false;
    let cleanup: (() => void) | undefined;

    Promise.all([
      import("plotly.js-dist-min"),
      fetch("/everest-elevation.json").then((r) => r.json()),
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    ]).then(([Plotly, data]: [any, { z: (number | null)[][] }]) => {
      if (disposed) return;
      Plotly.newPlot(
        container,
        [
          {
            type: "surface",
            z: data.z,
            colorscale: "Earth",
            showscale: true,
            colorbar: {
              title: { text: "m", side: "right" },
              tickfont: { color: "#ababab", size: 11 },
              titlefont: { color: "#ababab" },
              len: 0.6,
            },
          },
        ],
        {
          paper_bgcolor: "transparent",
          scene: {
            bgcolor: "rgba(0,0,0,0)",
            xaxis: { visible: false },
            yaxis: { visible: false },
            zaxis: {
              title: t.axis,
              color: "#ababab",
              gridcolor: "#333",
            },
            camera: { eye: { x: 1.4, y: 1.4, z: 0.9 } },
            aspectmode: "manual",
            aspectratio: { x: 1, y: 1, z: 0.5 },
          },
          margin: { l: 0, r: 0, t: 0, b: 0 },
          font: { color: "#ababab", family: "Newsreader, serif" },
        },
        { responsive: true, displayModeBar: false }
      );
      setLoaded(true);
      cleanup = () => Plotly.purge(container);
    });

    return () => {
      disposed = true;
      cleanup?.();
    };
  }, [t.axis]);

  // The map would swallow every scroll that passes over it and stop the page.
  // Until someone clicks or taps it, scrolling and swiping go to the page.
  useEffect(() => {
    const container = plotRef.current;
    if (!container) return;
    let inUse = false;
    const listeners = new AbortController();
    const { signal } = listeners;
    const pass = (event: Event) => {
      if (!inUse) event.stopPropagation();
    };
    for (const name of ["wheel", "touchstart", "touchmove"]) {
      container.addEventListener(name, pass, { capture: true, passive: true, signal });
    }
    container.addEventListener("click", () => (inUse = true), { capture: true, signal });
    container.addEventListener("pointerleave", (event) => {
      if (event.pointerType === "mouse") inUse = false;
    }, { signal });
    document.addEventListener("pointerdown", (event) => {
      if (!container.contains(event.target as Node)) inUse = false;
    }, { signal });
    return () => listeners.abort();
  }, []);

  return (
    <section id="visualization" className="mt-10 scroll-mt-8 border-t border-white/10 pt-8">
      <h2 className="text-2xl font-semibold text-white">{t.title}</h2>
      <Reveal>
        <p className="mt-4 max-w-2xl leading-relaxed text-[#ababab]">
          {t.intro}
        </p>
      </Reveal>
      <Reveal delay={0.1} className="mt-8">
        <div className="relative h-[450px] w-full overflow-hidden rounded-2xl border border-white/10 bg-[#141414]">
          {!loaded && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 animate-pulse">
              <FaMountain className="text-5xl text-white/10" />
              <div className="h-2 w-40 rounded-full bg-white/10" />
              <span className="text-xs text-[#666]">
                {t.loading}
              </span>
            </div>
          )}
          <div ref={plotRef} className="w-full h-full" />
        </div>
      </Reveal>
    </section>
  );
}
