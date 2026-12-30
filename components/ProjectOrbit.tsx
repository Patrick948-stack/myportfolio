"use client";
import dynamic from "next/dynamic";
import { Component, useCallback, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { FaPause, FaPlay } from "react-icons/fa6";
import { ORBIT } from "@/lib/orbit-config";
import type { OrbitProject } from "./ProjectOrbitScene";
import { useLanguage } from "./LanguageProvider";
import { useSound } from "./SoundProvider";

// Three.js only loads in the browser, once the stage is close to the screen.
const Scene = dynamic(() => import("./ProjectOrbitScene"), { ssr: false });

function useMedia(query: string) {
  return useSyncExternalStore(
    (onChange) => {
      const media = window.matchMedia(query);
      media.addEventListener("change", onChange);
      return () => media.removeEventListener("change", onChange);
    },
    () => window.matchMedia(query).matches,
    () => false
  );
}

function hasWebGL() {
  const gl = document.createElement("canvas").getContext("webgl2");
  gl?.getExtension("WEBGL_lose_context")?.loseContext();
  return Boolean(gl);
}

/** Reports anything that breaks inside the 3D scene, so the photo can take over. */
class SceneGuard extends Component<{ onError: () => void; children: ReactNode }, { broken: boolean }> {
  state = { broken: false };
  static getDerivedStateFromError() {
    return { broken: true };
  }
  componentDidCatch() {
    this.props.onError();
  }
  render() {
    return this.state.broken ? null : this.props.children;
  }
}

/** The portrait as an ordinary image, sized and placed like the one in the scene. */
function StillPortrait({ src }: { src: string }) {
  const { camera, portrait, sceneY } = ORBIT;
  const visible = 2 * camera.z * Math.tan((camera.fov * Math.PI) / 360);
  const height = portrait.height / visible;
  const top = 0.5 - sceneY / visible - portrait.head.y * height;
  const fade = `linear-gradient(to top, transparent ${portrait.fade.from * 100}%, black ${portrait.fade.to * 100}%)`;
  return (
    // eslint-disable-next-line @next/next/no-img-element -- must also work inside <noscript>
    <img
      src={src}
      alt=""
      className="absolute left-1/2 max-w-none"
      style={{
        height: `${height * 100}%`,
        top: `${top * 100}%`,
        transform: `translateX(${-portrait.head.x * 100}%)`,
        maskImage: fade,
      }}
    />
  );
}

interface Props {
  projects: OrbitProject[];
  portraitSrc: string;
  depthSrc: string;
}

export default function ProjectOrbit({ projects, portraitSrc, depthSrc }: Props) {
  const stageRef = useRef<HTMLDivElement>(null);
  const { t } = useLanguage();
  const { click } = useSound();
  const [near, setNear] = useState(false);
  const [onScreen, setOnScreen] = useState(false);
  const [failed, setFailed] = useState(false);
  const [paused, setPaused] = useState(false);
  // Stable, because the scene reloads its images if this changes.
  const fail = useCallback(() => setFailed(true), []);
  const reducedMotion = useMedia("(prefers-reduced-motion: reduce)");
  const touch = useMedia("(hover: none)");

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    // A fast jump can deliver several updates at once. Only the last one is current.
    const loader = new IntersectionObserver(
      (updates) => {
        if (!updates.at(-1)?.isIntersecting) return;
        loader.disconnect();
        if (hasWebGL()) setNear(true);
        else setFailed(true);
      },
      { rootMargin: "600px" }
    );
    const watcher = new IntersectionObserver((updates) => setOnScreen(Boolean(updates.at(-1)?.isIntersecting)));
    loader.observe(stage);
    watcher.observe(stage);
    return () => {
      loader.disconnect();
      watcher.disconnect();
    };
  }, []);

  if (projects.length === 0) return null;

  return (
    <div className="relative">
      {/* Decorative: every project has a real link in the section below. */}
      <div ref={stageRef} aria-hidden className="orbit-stage fade-through relative h-[65svh] overflow-hidden md:h-[85svh]">
        {failed ? (
          <StillPortrait src={portraitSrc} />
        ) : (
          near && (
            <SceneGuard onError={fail}>
              <Scene
                projects={projects}
                portraitSrc={portraitSrc}
                depthSrc={depthSrc}
                stageRef={stageRef}
                onScreen={onScreen}
                moving={!paused && !reducedMotion}
                still={reducedMotion}
                touch={touch}
                onFail={fail}
              />
            </SceneGuard>
          )
        )}
        <noscript>
          <StillPortrait src={portraitSrc} />
        </noscript>
      </div>
      {near && !failed && !reducedMotion && (
        <button
          type="button"
          data-cursor="link"
          aria-label={paused ? t.orbit.play : t.orbit.pause}
          onClick={() => {
            click();
            setPaused((was) => !was);
          }}
          className="absolute bottom-6 left-1/2 grid h-11 w-11 -translate-x-1/2 place-items-center rounded-full border border-white/15 bg-black/50 text-sm text-[#c9c9c9] transition-colors duration-300 hover:border-[#ff004f] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ff759f]"
        >
          {paused ? <FaPlay aria-hidden className="translate-x-px" /> : <FaPause aria-hidden />}
        </button>
      )}
    </div>
  );
}
