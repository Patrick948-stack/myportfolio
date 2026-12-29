"use client";
import { useCallback, useEffect, useMemo, useRef, useState, type RefObject } from "react";
import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";
import { ORBIT } from "@/lib/orbit-config";
import { fillSlots } from "@/lib/orbit-layout";
import { cardShader, portraitShader, vertexShader } from "@/lib/orbit-shaders";

export interface OrbitProject {
  id: string;
  title: string;
  href: string;
  image?: string;
  alt: string;
}

interface Motion {
  /** False while paused, and for visitors who asked for reduced motion. */
  moving: boolean;
  /** Reduced motion: changes happen at once instead of easing. */
  still: boolean;
  touch: boolean;
}

interface SceneProps extends Motion {
  projects: OrbitProject[];
  portraitSrc: string;
  depthSrc: string;
  onScreen: boolean;
  stageRef: RefObject<HTMLDivElement | null>;
  onFail: () => void;
}

interface Textures {
  portrait: THREE.Texture;
  depth: THREE.Texture;
  cards: Map<string, THREE.Texture>;
}

type Pointer = RefObject<{ x: number; y: number }>;
/** The smoothed pointer, plus a clock that only runs while things are moving. */
type View = RefObject<{ x: number; y: number; time: number }>;

const { damp, lerp } = THREE.MathUtils;

/** Stands in for a screenshot that did not load: just the project title. */
function placeholder(title: string) {
  const canvas = document.createElement("canvas");
  canvas.width = 800;
  canvas.height = 500;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const font = getComputedStyle(document.body).fontFamily;
    ctx.fillStyle = "#26262a";
    ctx.fillRect(0, 0, 800, 500);
    ctx.textAlign = "center";
    ctx.fillStyle = "#ffffff";
    ctx.font = `600 68px ${font}`;
    ctx.fillText(title, 400, 240, 720);
  }
  return new THREE.CanvasTexture(canvas);
}

/** Asks Next's image service for a small WebP, so screenshots need no second copy. */
const smallImage = (src: string) => `/_next/image?url=${encodeURIComponent(src)}&w=828&q=75`;

function useTextures(projects: OrbitProject[], portraitSrc: string, depthSrc: string, onFail: () => void) {
  const [textures, setTextures] = useState<Textures | null>(null);

  useEffect(() => {
    let cancelled = false;
    const loaded: THREE.Texture[] = [];
    const loader = new THREE.TextureLoader();
    const keep = (texture: THREE.Texture, colorSpace: THREE.ColorSpace) => {
      texture.colorSpace = colorSpace;
      texture.anisotropy = 4;
      if (cancelled) texture.dispose();
      else loaded.push(texture);
      return texture;
    };
    const loadCard = async (project: OrbitProject) => {
      const texture = await (project.image ? loader.loadAsync(smallImage(project.image)) : Promise.reject()).catch(() =>
        placeholder(project.title)
      );
      return [project.id, keep(texture, THREE.SRGBColorSpace)] as const;
    };

    Promise.all([
      loader.loadAsync(portraitSrc).then((t) => keep(t, THREE.SRGBColorSpace)),
      // Depth is a measurement, not a color, so it must not be converted.
      loader.loadAsync(depthSrc).then((t) => keep(t, THREE.NoColorSpace)),
      Promise.all(projects.map(loadCard)),
    ])
      .then(([portrait, depth, cards]) => {
        if (!cancelled) setTextures({ portrait, depth, cards: new Map(cards) });
      })
      .catch(() => {
        if (!cancelled) onFail();
      });

    return () => {
      cancelled = true;
      loaded.forEach((texture) => texture.dispose());
    };
  }, [projects, portraitSrc, depthSrc, onFail]);

  return textures;
}

const isNarrow = (stagePx: number) => stagePx < ORBIT.small.below;
const patchSize = (stagePx: number) => (isNarrow(stagePx) ? ORBIT.pixels.patch.small : ORBIT.pixels.patch.large);

const pixelUniforms = () => ({
  uPixels: { value: 0 },
  uPixelRatio: { value: 1 },
  uTime: { value: 0 },
  uCell: { value: ORBIT.pixels.cell },
  uPatch: { value: ORBIT.pixels.patch.large },
  uThreshold: { value: ORBIT.pixels.threshold },
});

function Portrait({ portrait, depth, view, pixels }: { portrait: THREE.Texture; depth: THREE.Texture; view: View; pixels: boolean }) {
  const materialRef = useRef<THREE.ShaderMaterial>(null);
  const { height, aspect, head, fade } = ORBIT.portrait;
  const width = height * aspect;

  const uniforms = useMemo(
    () => ({
      ...pixelUniforms(),
      uPortrait: { value: portrait },
      uDepth: { value: depth },
      uMouse: { value: new THREE.Vector2() },
      uPivot: { value: ORBIT.parallax.pivot },
      uStrength: { value: ORBIT.parallax.strength },
      uAspect: { value: aspect },
      uFade: { value: new THREE.Vector2(fade.from, fade.to) },
      uEyes: { value: new THREE.Vector4(...ORBIT.pixels.eyes) },
      uEyeRadius: { value: ORBIT.pixels.eyeRadius },
    }),
    [portrait, depth, aspect, fade]
  );

  useFrame(({ gl, size }) => {
    const material = materialRef.current;
    if (!material) return;
    material.uniforms.uMouse.value.set(view.current.x, view.current.y);
    material.uniforms.uTime.value = view.current.time;
    material.uniforms.uPixels.value = pixels ? 1 : 0;
    material.uniforms.uPixelRatio.value = gl.getPixelRatio();
    material.uniforms.uPatch.value = patchSize(size.width);
  });

  return (
    // Placed so the center of the head is the center of the ring.
    <mesh position={[(0.5 - head.x) * width, (head.y - 0.5) * height, 0]} renderOrder={1}>
      <planeGeometry args={[width, height]} />
      <shaderMaterial
        ref={materialRef}
        vertexShader={vertexShader}
        fragmentShader={portraitShader}
        uniforms={uniforms}
        transparent
        depthTest={false}
        depthWrite={false}
      />
    </mesh>
  );
}

const point = new THREE.Vector3();

/** Cards behind the head can't be hovered or clicked. */
function raycastFront(this: THREE.Mesh, raycaster: THREE.Raycaster, hits: THREE.Intersection[]) {
  if (this.matrixWorld.elements[14] >= 0) THREE.Mesh.prototype.raycast.call(this, raycaster, hits);
}

interface CardProps {
  texture: THREE.Texture;
  geometry: THREE.PlaneGeometry;
  angle: number;
  y: number;
  radius: number;
  view: View;
  pixels: boolean;
  still: boolean;
  active: boolean;
  onEnter: (event: ThreeEvent<PointerEvent>) => void;
  onLeave: () => void;
  onPick: (event: ThreeEvent<MouseEvent>) => void;
  /** Told where the bottom of the active card is, in px. */
  onPlace: (x: number, y: number) => void;
}

function Card({ texture, geometry, angle, y, radius, view, pixels, still, active, onEnter, onLeave, onPick, onPlace }: CardProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const materialRef = useRef<THREE.ShaderMaterial>(null);
  const raised = useRef(0);
  const { width, height, corner } = ORBIT.card;

  const uniforms = useMemo(() => {
    const image = texture.image as { width: number; height: number };
    return {
      ...pixelUniforms(),
      uImage: { value: texture },
      uImageAspect: { value: image.width / image.height },
      uSize: { value: new THREE.Vector2(width, height) },
      uCorner: { value: corner },
      uOpacity: { value: 0 },
      uSoftenWhite: { value: ORBIT.softenWhite },
    };
  }, [texture, width, height, corner]);

  useFrame(({ gl, camera, size }, delta) => {
    const mesh = meshRef.current;
    const material = materialRef.current;
    if (!mesh || !material) return;

    const goal = active ? 1 : 0;
    raised.current = still ? goal : damp(raised.current, goal, ORBIT.hover.ease, Math.min(delta, 0.1));
    const lift = raised.current;

    const z = mesh.getWorldPosition(point).z;
    const nearness = THREE.MathUtils.clamp((z / radius + 1) / 2, 0, 1);
    // Whole number: behind or in front of the portrait, which is 1.
    // Fraction: farther cards first, so cards on the same side overlap correctly.
    mesh.renderOrder = (z < 0 ? 0 : 2) + nearness * 0.9 + (active ? 1 : 0);
    mesh.scale.setScalar(lerp(1, ORBIT.hover.scale, lift));

    const { back, front } = ORBIT.opacity;
    const { uniforms: values } = material;
    values.uOpacity.value = lerp(lerp(back, front, THREE.MathUtils.smoothstep(nearness, 0, 1)), 1, lift);
    values.uSoftenWhite.value = ORBIT.softenWhite * (1 - lift);
    values.uTime.value = view.current.time;
    values.uPixels.value = pixels ? 1 - lift : 0;
    values.uPixelRatio.value = gl.getPixelRatio();
    values.uPatch.value = patchSize(size.width);

    if (active) {
      mesh.localToWorld(point.set(0, -height / 2, 0)).project(camera);
      onPlace(((point.x + 1) / 2) * size.width, ((1 - point.y) / 2) * size.height);
    }
  });

  return (
    <mesh
      ref={meshRef}
      geometry={geometry}
      position={[radius * Math.sin(angle), y, radius * Math.cos(angle)]}
      rotation-y={angle}
      raycast={raycastFront}
      onPointerOver={onEnter}
      onPointerOut={onLeave}
      onClick={onPick}
    >
      <shaderMaterial
        ref={materialRef}
        vertexShader={vertexShader}
        fragmentShader={cardShader}
        uniforms={uniforms}
        side={THREE.DoubleSide}
        transparent
        depthTest={false}
        depthWrite={false}
      />
    </mesh>
  );
}

interface StageProps extends Motion {
  projects: OrbitProject[];
  textures: Textures;
  target: Pointer;
  active: number | null;
  onActivate: (slot: number | null, title?: string) => void;
  onPlace: (x: number, y: number) => void;
}

/** Everything on the stage, plus the state that it shares. */
function Stage({ projects, textures, target, active, onActivate, onPlace, moving, still, touch }: StageProps) {
  const { rows, ring, card, small, parallax } = ORBIT;
  const tiltRef = useRef<THREE.Group>(null);
  const spinRef = useRef<THREE.Group>(null);
  const view = useRef({ x: 0, y: 0, time: 0 });
  const speed = useRef(0);
  const invalidate = useThree((state) => state.invalidate);
  const stagePx = useThree((state) => state.size.width);
  const stageWidth = useThree((state) => state.viewport.width);

  const slotCount = rows.length * (isNarrow(stagePx) ? small.slotsPerRow : ORBIT.slotsPerRow);
  const radius = Math.min(ring.radius, stageWidth / 2 - small.margin);
  const pixels = ORBIT.pixels.on && !still;

  const geometry = useMemo(() => new THREE.PlaneGeometry(card.width, card.height), [card]);
  useEffect(() => () => geometry.dispose(), [geometry]);

  const slots = useMemo(
    () =>
      fillSlots(projects.length, slotCount).map((project, slot) => ({
        project: projects[project],
        y: rows[slot % rows.length],
        angle: (slot / slotCount) * Math.PI * 2,
      })),
    [projects, rows, slotCount]
  );

  // With reduced motion nothing redraws by itself, so ask after every change.
  useEffect(() => {
    if (still) invalidate();
  });

  useFrame((_, delta) => {
    // Capped so nothing jumps after the tab has been in the background.
    const step = Math.min(delta, 0.1);
    const now = view.current;
    if (moving) now.time += step * ORBIT.pixels.speed;

    let goalX = moving ? target.current.x : 0;
    let goalY = moving ? target.current.y : 0;
    if (moving && touch) {
      const phase = (performance.now() / 1000 / parallax.sway.seconds) * Math.PI * 2;
      goalX = Math.sin(phase) * parallax.sway.x;
      goalY = Math.sin(phase * 0.7) * parallax.sway.y;
    }
    now.x = still ? 0 : damp(now.x, goalX, parallax.follow, step);
    now.y = still ? 0 : damp(now.y, goalY, parallax.follow, step);

    speed.current = still ? 0 : damp(speed.current, moving && active === null ? ORBIT.speed : 0, ORBIT.brake, step);
    if (spinRef.current) spinRef.current.rotation.y += speed.current * step;
    tiltRef.current?.rotation.set(ring.tiltX - now.y * parallax.ringLean, now.x * parallax.ringLean, ring.tiltZ);
  });

  function pick(event: ThreeEvent<MouseEvent>, slot: number, project: OrbitProject) {
    event.stopPropagation();
    if (event.delta > 8) return; // a drag, not a click
    // There is no hover on touch, so the first tap shows the title.
    if (touch && active !== slot) return onActivate(slot, project.title);
    if (/^https?:/.test(project.href)) window.open(project.href, "_blank", "noopener,noreferrer");
    else document.getElementById("portfolio")?.scrollIntoView({ behavior: still ? "auto" : "smooth" });
  }

  return (
    <group position-y={ORBIT.sceneY}>
      <Portrait portrait={textures.portrait} depth={textures.depth} view={view} pixels={pixels} />
      {/* The outer group leans, the inner one spins. That way the ring turns
          around its own tilted axis instead of wobbling. */}
      <group ref={tiltRef} rotation={[ring.tiltX, 0, ring.tiltZ]}>
        <group ref={spinRef}>
          {slots.map(({ project, y, angle }, slot) => (
            <Card
              key={slot}
              texture={textures.cards.get(project.id)!}
              geometry={geometry}
              angle={angle}
              y={y}
              radius={radius}
              view={view}
              pixels={pixels}
              still={still}
              active={active === slot}
              onEnter={(event) => {
                event.stopPropagation();
                if (!touch) onActivate(slot, project.title);
              }}
              onLeave={() => !touch && onActivate(null)}
              onPick={(event) => pick(event, slot, project)}
              onPlace={onPlace}
            />
          ))}
        </group>
      </group>
    </group>
  );
}

const LABEL_HALF = 120;

export default function ProjectOrbitScene(props: SceneProps) {
  const { projects, portraitSrc, depthSrc, onScreen, stageRef, onFail, moving, still, touch } = props;
  const textures = useTextures(projects, portraitSrc, depthSrc, onFail);
  const target = useRef({ x: 0, y: 0 });
  const labelRef = useRef<HTMLParagraphElement>(null);
  const [active, setActive] = useState<number | null>(null);
  // Kept after the pointer leaves, so the words are still there while fading out.
  const [title, setTitle] = useState("");

  const activate = useCallback((slot: number | null, name?: string) => {
    setActive(slot);
    if (name) setTitle(name);
  }, []);

  const placeLabel = useCallback((x: number, y: number) => {
    const label = labelRef.current;
    if (!label?.parentElement) return;
    const { clientWidth } = label.parentElement;
    const left = Math.min(Math.max(x, LABEL_HALF + 8), clientWidth - LABEL_HALF - 8);
    label.style.transform = `translate(${left - LABEL_HALF}px, ${y + 12}px)`;
  }, []);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    function follow(event: PointerEvent) {
      if (event.pointerType !== "mouse" || !stage) return;
      const box = stage.getBoundingClientRect();
      target.current.x = ((event.clientX - box.left) / box.width) * 2 - 1;
      target.current.y = 1 - ((event.clientY - box.top) / box.height) * 2;
    }
    function recenter() {
      target.current.x = 0;
      target.current.y = 0;
    }
    stage.addEventListener("pointermove", follow);
    stage.addEventListener("pointerleave", recenter);
    return () => {
      stage.removeEventListener("pointermove", follow);
      stage.removeEventListener("pointerleave", recenter);
    };
  }, [stageRef]);

  return (
    <div
      data-cursor={active === null ? undefined : "link"}
      className={`absolute inset-0 transition-opacity duration-1000 motion-reduce:transition-none ${textures ? "opacity-100" : "opacity-0"} ${active === null ? "" : "cursor-pointer"}`}
    >
      <Canvas
        flat
        dpr={[1, ORBIT.maxPixelRatio]}
        camera={{ fov: ORBIT.camera.fov, position: [0, 0, ORBIT.camera.z] }}
        frameloop={!onScreen ? "never" : still ? "demand" : "always"}
        gl={{ alpha: true, antialias: true }}
        onCreated={({ gl }) => gl.domElement.addEventListener("webglcontextlost", onFail, { once: true })}
        onPointerMissed={() => setActive(null)}
      >
        {textures && (
          <Stage
            projects={projects}
            textures={textures}
            target={target}
            active={active}
            onActivate={activate}
            onPlace={placeLabel}
            moving={moving}
            still={still}
            touch={touch}
          />
        )}
      </Canvas>
      <p
        ref={labelRef}
        className={`pointer-events-none absolute left-0 top-0 w-60 text-balance text-center text-base font-medium leading-snug text-white [text-shadow:0_1px_10px_#000,0_0_3px_#000] transition-opacity duration-300 ${active === null ? "opacity-0" : "opacity-100"}`}
      >
        {title}
      </p>
    </div>
  );
}
