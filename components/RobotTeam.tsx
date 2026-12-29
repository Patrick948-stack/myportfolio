"use client";
import { useEffect, useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";
import Reveal from "./Reveal";

const COLS = 48;
const ROWS = 24;
const COLORS = ["#ff4d80", "#5cc8ff", "#ffd166", "#7ae582", "#c79bff", "#ff9f5c"];

interface Robot {
  x: number;
  y: number;
  heading: number;
  map: Uint8Array;
}

function newTeam(count: number): Robot[] {
  return Array.from({ length: count }, (_, i) => ({
    x: 3 + (i % 2) * 2,
    y: ROWS / 2 - count / 2 + i,
    heading: (Math.random() - 0.5) * 2,
    map: new Uint8Array(COLS * ROWS),
  }));
}

// A toy version of the question behind the research, not the lab simulator:
// robots only learn what a teammate has mapped while they are in range.
export default function RobotTeam() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [range, setRange] = useState(9);
  const [count, setCount] = useState(4);
  const [run, setRun] = useState(0);
  const [stats, setStats] = useState({ mapped: 0, repeated: 0 });
  const rangeRef = useRef(range);
  const targetRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    rangeRef.current = range;
  }, [range]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const team = newTeam(count);
    const visits = new Uint8Array(COLS * ROWS);
    let mapped = 0;
    let repeated = 0;
    let frame = 0;
    let ticks = 0;
    let visible = false;
    let last = 0;

    function step() {
      for (const robot of team) {
        // Head for the nearest cell this robot believes is unexplored.
        let goal = targetRef.current;
        if (!goal) {
          let best = Infinity;
          for (let i = 0; i < robot.map.length; i++) {
            if (robot.map[i]) continue;
            const dx = (i % COLS) + 0.5 - robot.x;
            const dy = Math.floor(i / COLS) + 0.5 - robot.y;
            const turn = Math.abs(Math.atan2(Math.sin(Math.atan2(dy, dx) - robot.heading), Math.cos(Math.atan2(dy, dx) - robot.heading)));
            const cost = Math.hypot(dx, dy) + turn * 2;
            if (cost < best) {
              best = cost;
              goal = { x: robot.x + dx, y: robot.y + dy };
            }
          }
        }
        if (goal) {
          robot.heading = Math.atan2(goal.y - robot.y, goal.x - robot.x);
          const stride = Math.min(0.35, Math.hypot(goal.x - robot.x, goal.y - robot.y));
          robot.x += Math.cos(robot.heading) * stride;
          robot.y += Math.sin(robot.heading) * stride;
        }
        for (let cy = Math.floor(robot.y) - 1; cy <= Math.floor(robot.y) + 1; cy++) {
          for (let cx = Math.floor(robot.x) - 1; cx <= Math.floor(robot.x) + 1; cx++) {
            if (cx < 0 || cy < 0 || cx >= COLS || cy >= ROWS) continue;
            const i = cy * COLS + cx;
            if (robot.map[i]) continue;
            robot.map[i] = 1;
            if (visits[i]) repeated++;
            else mapped++;
            if (visits[i] < 255) visits[i]++;
          }
        }
      }
      for (let a = 0; a < team.length; a++) {
        for (let b = a + 1; b < team.length; b++) {
          if (Math.hypot(team[a].x - team[b].x, team[a].y - team[b].y) > rangeRef.current) continue;
          for (let i = 0; i < visits.length; i++) {
            const known = team[a].map[i] | team[b].map[i];
            team[a].map[i] = known;
            team[b].map[i] = known;
          }
        }
      }
    }

    function draw() {
      if (!canvas || !ctx) return;
      const s = canvas.width / COLS;
      ctx.fillStyle = "#141414";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      for (let i = 0; i < visits.length; i++) {
        if (!visits[i]) continue;
        ctx.fillStyle = visits[i] > 1 ? "#a8431f" : "#343a42";
        ctx.fillRect((i % COLS) * s + 0.5, Math.floor(i / COLS) * s + 0.5, s - 1, s - 1);
      }
      ctx.lineWidth = s * 0.14;
      ctx.strokeStyle = "#ffffff";
      for (let a = 0; a < team.length; a++) {
        for (let b = a + 1; b < team.length; b++) {
          if (Math.hypot(team[a].x - team[b].x, team[a].y - team[b].y) > rangeRef.current) continue;
          ctx.beginPath();
          ctx.moveTo(team[a].x * s, team[a].y * s);
          ctx.lineTo(team[b].x * s, team[b].y * s);
          ctx.stroke();
        }
      }
      team.forEach((robot, i) => {
        ctx.strokeStyle = `${COLORS[i]}66`;
        ctx.beginPath();
        // Two robots link when their half-range circles touch.
        ctx.arc(robot.x * s, robot.y * s, (rangeRef.current / 2) * s, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = COLORS[i];
        ctx.beginPath();
        ctx.arc(robot.x * s, robot.y * s, s * 0.55, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    function publish() {
      setStats({ mapped: Math.round((mapped / visits.length) * 100), repeated });
    }

    function loop(now: number) {
      if (now - last > 33) {
        last = now;
        if (mapped < visits.length) step();
        draw();
        if (++ticks % 8 === 0) publish();
      }
      frame = requestAnimationFrame(loop);
    }

    if (reducedMotion) {
      // No animation: show how a finished run looks.
      for (let i = 0; i < 600 && mapped < visits.length; i++) step();
      draw();
      frame = requestAnimationFrame(publish);
      return () => cancelAnimationFrame(frame);
    }

    draw();
    const observer = new IntersectionObserver((updates) => {
      // A fast jump can deliver several updates at once. Only the last one is current.
      const entry = updates[updates.length - 1];
      if (entry.isIntersecting === visible) return;
      visible = entry.isIntersecting;
      if (visible) frame = requestAnimationFrame(loop);
      else cancelAnimationFrame(frame);
    });
    observer.observe(canvas);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [count, run]);

  function steer(e: ReactPointerEvent<HTMLCanvasElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    targetRef.current = {
      x: ((e.clientX - rect.left) / rect.width) * COLS,
      y: ((e.clientY - rect.top) / rect.height) * ROWS,
    };
  }
  const release = () => {
    targetRef.current = null;
  };

  return (
    <section id="robots" className="px-[6%] py-16 md:px-[10%]">
      <h2 data-smoke="form" className="text-4xl font-semibold text-white sm:text-6xl">Run a robot team</h2>
      <Reveal>
        <p className="mt-4 max-w-2xl leading-relaxed text-[#ababab]">
          Robots that can’t talk end up mapping the same ground twice. Change how far they can communicate and watch the orange cells, which more than one robot had to discover. Press and hold on the map to call the team over.
        </p>
      </Reveal>
      <Reveal delay={0.1} className="mt-8">
        <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#141414]">
          <canvas
            ref={canvasRef}
            width={1152}
            height={576}
            role="img"
            aria-label={`Map with ${count} robots exploring`}
            onPointerDown={steer}
            onPointerMove={(e) => e.buttons > 0 && steer(e)}
            onPointerUp={release}
            onPointerLeave={release}
            onPointerCancel={release}
            className="block w-full touch-pan-y"
          />
          <div className="grid items-center gap-5 border-t border-white/10 p-5 sm:grid-cols-[1fr_1fr_auto] sm:gap-8 sm:p-6">
            <label className="text-sm text-[#c9c9c9]">
              <span className="flex justify-between">Communication range <span className="tabular-nums text-white">{range} cells</span></span>
              <input type="range" min={0} max={30} value={range} onChange={(e) => setRange(Number(e.target.value))} className="mt-3 w-full accent-[#ff004f]" />
            </label>
            <label className="text-sm text-[#c9c9c9]">
              <span className="flex justify-between">Robots <span className="tabular-nums text-white">{count}</span></span>
              <input type="range" min={1} max={6} value={count} onChange={(e) => setCount(Number(e.target.value))} className="mt-3 w-full accent-[#ff004f]" />
            </label>
            <button type="button" data-cursor="link" onClick={() => setRun((n) => n + 1)} className="rounded-full border border-[#ff004f] px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-[#e60047]">
              Start over
            </button>
          </div>
          <p className="flex flex-wrap gap-x-8 gap-y-1 px-5 pb-5 text-sm text-[#ababab] sm:px-6">
            <span>Mapped <strong className="tabular-nums text-white">{stats.mapped}%</strong></span>
            <span>Repeated discoveries <strong className="tabular-nums text-[#ff9f5c]">{stats.repeated}</strong></span>
            <span>A simplified illustration, not the research simulator.</span>
          </p>
        </div>
      </Reveal>
    </section>
  );
}
