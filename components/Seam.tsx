"use client";
import { useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";
import { makeDigits, poseDigit, SEAM } from "@/lib/seam";

/**
 * Ones and zeros that carry one section into the next, moved by the scroll.
 * Decorative, and it takes up no room: it lies over the padding between them.
 */
export default function Seam({ seed = 1 }: { seed?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (reducedMotion || !canvas || !ctx) return;

    let digits = makeDigits(0, seed);
    let width = 0;
    let shown = -1;
    let last = 0;
    let frame = 0;
    let visible = false;

    function draw(now: number) {
      frame = 0;
      const { top, height } = canvas!.getBoundingClientRect();
      const target = 1 - (top + height / 2) / window.innerHeight;
      // Follow the scroll with a little weight. Start in place when it first appears.
      const elapsed = last ? Math.min(now - last, 60) : 0;
      shown = shown < 0 ? target : shown + (target - shown) * (1 - Math.exp(-elapsed / SEAM.lag));

      ctx!.clearRect(0, 0, width, height);
      for (const digit of digits) {
        const { y, alpha, pulse, one } = poseDigit(digit, shown);
        if (alpha < 0.02) continue;
        ctx!.globalAlpha = alpha;
        ctx!.fillStyle = pulse > 0.25 ? "#ff2a69" : "#c9c9cf";
        ctx!.fillText(one ? "1" : "0", digit.x * width, height / 2 + y * SEAM.reach);
      }

      const settled = Math.abs(target - shown) < 0.0005;
      last = settled ? 0 : now;
      if (!settled) schedule();
    }
    function schedule() {
      if (visible && !frame) frame = requestAnimationFrame(draw);
    }
    function fit() {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      const { clientWidth, clientHeight } = canvas!;
      width = clientWidth;
      canvas!.width = width * ratio;
      canvas!.height = clientHeight * ratio;
      ctx!.setTransform(ratio, 0, 0, ratio, 0, 0);
      ctx!.font = `700 ${SEAM.size}px ui-monospace, Menlo, Consolas, monospace`;
      ctx!.textAlign = "center";
      ctx!.textBaseline = "middle";
      digits = makeDigits(Math.round(width / (width < 640 ? SEAM.gap.phone : SEAM.gap.desktop)), seed);
      schedule();
    }

    const sizes = new ResizeObserver(fit);
    const watcher = new IntersectionObserver((updates) => {
      visible = Boolean(updates.at(-1)?.isIntersecting);
      if (!visible) {
        shown = -1;
        last = 0;
      }
      schedule();
    });
    sizes.observe(canvas);
    watcher.observe(canvas);
    window.addEventListener("scroll", schedule, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      sizes.disconnect();
      watcher.disconnect();
      window.removeEventListener("scroll", schedule);
    };
  }, [seed, reducedMotion]);

  return (
    <div aria-hidden className="pointer-events-none relative h-0">
      <canvas ref={ref} data-seam className="absolute inset-x-[6%] -top-16 h-32 w-[88%] md:inset-x-[10%] md:w-[80%]" />
    </div>
  );
}
