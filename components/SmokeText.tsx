"use client";
import { useEffect } from "react";

// Headings marked data-smoke="form" gather out of smoke as they scroll in and
// dissolve as they leave at the top. The HTML text never goes away: only its
// opacity changes, and the grains exist only while it is partly transparent.
const SMOKE = {
  // How long a heading takes to gather, in ms.
  duration: { desktop: 1000, touch: 700 },
  // Most grains per heading.
  maxGrains: { desktop: 12000, touch: 5000, fallback2d: 2500 },
  // How far grains drift: the smallest of a px limit and a share of the screen.
  reach: { px: 128, width: 0.14, height: 0.17 },
  // How far each grain strays from its ribbon. Lower is silkier, higher is dustier.
  jitter: 0.17,
  // Share of grains that turn red mid-flight. The rest turn gray.
  redShare: 0.22,
  // Grain radius in CSS px.
  radius: { min: 0.45, max: 0.65 },
  // Gathering starts when the heading's top rises above this share of the screen.
  enterAt: 0.8,
  // Dissolving starts at this share from the top, but never lower than maxPx:
  // the menu links park headings 144px down, and those must stay whole.
  leaveAt: { share: 0.15, maxPx: 136 },
  // Scroll distance over which a heading dissolves.
  leaveOver: 110,
  // Scrolling faster than this (px per ms) shows the text without the effect.
  skipSpeed: 6,
  maxPixelRatio: 2,
};

const FLOATS = 8; // x, y, order, along, and four random numbers per grain
const SAMPLE_SCALE = 2;

type Color = [number, number, number];

interface Heading {
  el: HTMLElement;
  /** 0 = still smoke, 1 = settled. */
  gathered: number;
  gathering: boolean;
  points: Float32Array | null;
  color: Color;
  /** Phase at which the last line has fully landed. */
  full: number;
  hold: number;
  buffer: WebGLBuffer | null;
  shownOpacity: number;
}

interface Frame {
  x: number;
  y: number;
  phaseIn: number;
  phaseOut: number;
  visibility: number;
  reach: number;
}

interface Renderer {
  canvas: HTMLCanvasElement;
  maxGrains: number;
  resize(width: number, height: number, ratio: number): void;
  clear(): void;
  draw(heading: Heading, frame: Frame): void;
  forget(heading: Heading): void;
  destroy(): void;
}

export function ramp(x: number, lo: number, hi: number) {
  const t = Math.min(1, Math.max(0, (x - lo) / (hi - lo)));
  return t * t * (3 - 2 * t);
}

// The same seed every time, so the smoke moves the same way every time.
function seededRandom(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ---------- Sampling: turn the drawn text into a list of points ---------- */

function sampleText(el: HTMLElement, ctx: CanvasRenderingContext2D, maxGrains: number) {
  const box = el.getBoundingClientRect();
  const style = getComputedStyle(el);
  const range = document.createRange();
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const words: { text: string; x: number; top: number; bottom: number }[] = [];

  // Asking the browser where each word sits handles wrapping and spacing.
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    for (const match of (node.textContent ?? "").matchAll(/\S+/g)) {
      range.setStart(node, match.index);
      range.setEnd(node, match.index + match[0].length);
      const rect = range.getClientRects()[0];
      if (!rect) continue;
      let text = match[0];
      if (style.textTransform === "uppercase") text = text.toUpperCase();
      else if (style.textTransform === "lowercase") text = text.toLowerCase();
      words.push({ text, x: rect.left - box.left, top: rect.top - box.top, bottom: rect.bottom - box.top });
    }
  }

  const lines: (typeof words)[] = [];
  for (const word of words) {
    const line = lines.at(-1);
    if (line && Math.abs(line[0].top - word.top) < 4) line.push(word);
    else lines.push([word]);
  }

  // Each line gets its own strip, with room for letters that overhang.
  const pad = 8;
  const found: number[] = []; // x, y, order, along
  for (const [index, line] of lines.entries()) {
    const top = line[0].top - pad;
    const width = Math.ceil((box.width + pad * 2) * SAMPLE_SCALE);
    const height = Math.ceil((line[0].bottom - line[0].top + pad * 2) * SAMPLE_SCALE);
    ctx.canvas.width = width;
    ctx.canvas.height = height;
    ctx.scale(SAMPLE_SCALE, SAMPLE_SCALE);
    ctx.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    if ("letterSpacing" in ctx) ctx.letterSpacing = style.letterSpacing === "normal" ? "0px" : style.letterSpacing;
    ctx.fillStyle = "#fff";
    for (const word of line) {
      const ascent = Math.round(ctx.measureText(word.text).fontBoundingBoxAscent);
      ctx.fillText(word.text, word.x + pad, pad + ascent);
    }

    const { data } = ctx.getImageData(0, 0, width, height);
    const order = lines.length > 1 ? index / (lines.length - 1) : 0;
    const first = found.length;
    // Column by column, so the order of the points follows reading order.
    for (let px = 0; px < width; px++) {
      for (let py = 0; py < height; py++) {
        if (data[(py * width + px) * 4 + 3] <= 100) continue;
        found.push((px + 0.5) / SAMPLE_SCALE - pad, (py + 0.5) / SAMPLE_SCALE + top, order, 0);
      }
    }
    const left = found[first];
    const right = found[found.length - 4];
    for (let i = first; i < found.length; i += 4) found[i + 3] = (found[i] - left) / Math.max(1, right - left);
  }

  const total = found.length / 4;
  const count = Math.min(total, maxGrains);
  const random = seededRandom(7);
  const points = new Float32Array(count * FLOATS);
  for (let i = 0; i < count; i++) {
    // A random pick within each equal slice avoids visible stripes.
    const from = Math.min(total - 1, Math.floor(((i + random()) * total) / count)) * 4;
    points.set([found[from], found[from + 1], found[from + 2], found[from + 3], random(), random(), random(), random()], i * FLOATS);
  }
  const lastOrder = lines.length > 1 ? 1 : 0;
  return { points, hold: 0.645 + 0.245 * lastOrder };
}

/* ---------- Motion: the same formulas in GLSL and in plain JavaScript ---------- */

// "loose" is 0 when a grain sits on its letter and 1 when it has drifted away.
const VERTEX = `#version 300 es
layout(location=0) in vec4 aPoint;
layout(location=1) in vec4 aRandom;
uniform vec2 uView, uOrigin;
uniform float uIn, uOut, uReach, uCount, uRatio, uVisibility, uRedShare, uJitter;
uniform vec2 uRadius;
uniform vec3 uText, uGray, uRed;
out vec4 vColor;

float ramp(float x, float lo, float hi) {
  float t = clamp((x - lo) / (hi - lo), 0.0, 1.0);
  return t * t * (3.0 - 2.0 * t);
}
float travel(float phase) {
  float start = 0.17 * aPoint.z + 0.06 + 0.056 * aPoint.w + 0.055 * aRandom.x;
  float end = 0.645 + 0.245 * aPoint.z + 0.057 * aPoint.w + 0.04 * aRandom.y;
  return ramp(phase, start, end);
}
void main() {
  float loose = max(1.0 - travel(uIn), travel(uOut));
  vec2 home = uOrigin + aPoint.xy;
  float stream = floor(aRandom.z * 3.0);
  float curl = 14.0 * float(gl_VertexID) / uCount + 5.6 * loose + 0.67 * stream;
  vec2 swirl = vec2(0.65 * cos(curl), 0.53 * sin(1.3 * curl));
  swirl += uJitter * (vec2(aRandom.w, fract(aRandom.x * 7.0 + aRandom.y)) - 0.5) * 2.0;
  swirl += 0.35 * clamp((uView * 0.5 - home) / (uReach * 3.0), -1.0, 1.0);
  vec2 place = home + swirl * uReach * loose;

  gl_Position = vec4(place / uView * vec2(2.0, -2.0) + vec2(-1.0, 1.0), 0.0, 1.0);
  gl_PointSize = 2.0 * mix(uRadius.x, uRadius.y, aRandom.w) * uRatio;
  float alpha = mix(0.9, mix(0.25, 0.65, aRandom.w), ramp(loose, 0.0, 0.4));
  alpha *= (1.0 - ramp(loose, 0.7, 1.0)) * uVisibility;
  vec3 tint = fract(aRandom.z * 17.0) < uRedShare ? uRed : uGray;
  vColor = vec4(mix(uText, tint, ramp(loose, 0.0, 0.45)) * alpha, alpha);
}`;

const FRAGMENT = `#version 300 es
precision mediump float;
in vec4 vColor;
out vec4 color;
void main() {
  color = vColor * (1.0 - smoothstep(0.25, 0.5, length(gl_PointCoord - 0.5)));
}`;

function webglRenderer(canvas: HTMLCanvasElement, maxGrains: number, gray: Color, red: Color): Renderer | null {
  const gl = canvas.getContext("webgl2", { alpha: true, antialias: false, depth: false, powerPreference: "low-power" });
  if (!gl) return null;

  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }
  gl.useProgram(program);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.enableVertexAttribArray(0);
  gl.enableVertexAttribArray(1);
  const at = (name: string) => gl.getUniformLocation(program, name);
  const uniforms = {
    origin: at("uOrigin"), phaseIn: at("uIn"), phaseOut: at("uOut"), reach: at("uReach"),
    count: at("uCount"), visibility: at("uVisibility"), text: at("uText"), view: at("uView"), ratio: at("uRatio"),
  };
  gl.uniform3fv(at("uGray"), gray);
  gl.uniform3fv(at("uRed"), red);
  gl.uniform1f(at("uRedShare"), SMOKE.redShare);
  gl.uniform1f(at("uJitter"), SMOKE.jitter);
  gl.uniform2f(at("uRadius"), SMOKE.radius.min, SMOKE.radius.max);

  return {
    canvas,
    maxGrains,
    resize(width, height, ratio) {
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(uniforms.view, width, height);
      gl.uniform1f(uniforms.ratio, ratio);
    },
    clear() {
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
    },
    draw(heading, frame) {
      if (!heading.points) return;
      if (heading.buffer) gl.bindBuffer(gl.ARRAY_BUFFER, heading.buffer);
      else {
        heading.buffer = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, heading.buffer);
        gl.bufferData(gl.ARRAY_BUFFER, heading.points, gl.STATIC_DRAW);
      }
      gl.vertexAttribPointer(0, 4, gl.FLOAT, false, FLOATS * 4, 0);
      gl.vertexAttribPointer(1, 4, gl.FLOAT, false, FLOATS * 4, 16);
      const count = heading.points.length / FLOATS;
      gl.uniform2f(uniforms.origin, frame.x, frame.y);
      gl.uniform1f(uniforms.phaseIn, frame.phaseIn);
      gl.uniform1f(uniforms.phaseOut, frame.phaseOut);
      gl.uniform1f(uniforms.reach, frame.reach);
      gl.uniform1f(uniforms.visibility, frame.visibility);
      gl.uniform1f(uniforms.count, count);
      gl.uniform3fv(uniforms.text, heading.color);
      gl.drawArrays(gl.POINTS, 0, count);
    },
    forget(heading) {
      gl.deleteBuffer(heading.buffer);
      heading.buffer = null;
    },
    destroy() {
      gl.deleteProgram(program);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
      canvas.remove();
    },
  };
}

function canvasRenderer(canvas: HTMLCanvasElement, maxGrains: number, gray: Color, red: Color): Renderer | null {
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  let width = 0;
  let height = 0;
  const css = (c: Color) => `rgb(${c.map((v) => Math.round(v * 255)).join(" ")})`;
  const travel = (phase: number, order: number, along: number, n: number, q: number) =>
    ramp(phase, 0.17 * order + 0.06 + 0.056 * along + 0.055 * n, 0.645 + 0.245 * order + 0.057 * along + 0.04 * q);
  const lean = (distance: number, reach: number) => 0.35 * Math.min(1, Math.max(-1, distance / (reach * 3)));

  return {
    canvas,
    maxGrains,
    resize(w, h, ratio) {
      width = w;
      height = h;
      canvas.width = Math.round(w * ratio);
      canvas.height = Math.round(h * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    },
    clear() {
      ctx.clearRect(0, 0, width, height);
    },
    draw({ points, color }, { x, y, phaseIn, phaseOut, visibility, reach }) {
      if (!points) return;
      const count = points.length / FLOATS;
      for (let i = 0; i < count; i++) {
        const [px, py, order, along, n, q, v, w] = points.subarray(i * FLOATS, (i + 1) * FLOATS);
        const loose = Math.max(1 - travel(phaseIn, order, along, n, q), travel(phaseOut, order, along, n, q));
        const alpha = (0.9 + (0.25 + 0.4 * w - 0.9) * ramp(loose, 0, 0.4)) * (1 - ramp(loose, 0.7, 1)) * visibility;
        if (alpha < 0.01) continue;
        const curl = (14 * i) / count + 5.6 * loose + 0.67 * Math.floor(v * 3);
        const dx = 0.65 * Math.cos(curl) + 2 * SMOKE.jitter * (w - 0.5) + lean(width / 2 - x - px, reach);
        const dy = 0.53 * Math.sin(1.3 * curl) + 2 * SMOKE.jitter * (((n * 7 + q) % 1) - 0.5) + lean(height / 2 - y - py, reach);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = css(loose < 0.2 ? color : (v * 17) % 1 < SMOKE.redShare ? red : gray);
        ctx.fillRect(x + px + dx * reach * loose - 0.6, y + py + dy * reach * loose - 0.6, 1.2, 1.2);
      }
      ctx.globalAlpha = 1;
    },
    forget() {},
    destroy() {
      canvas.remove();
    },
  };
}

/* ---------- Scrolling: decide what each heading should look like ---------- */

function startSmoke(): () => void {
  const elements = [...document.querySelectorAll<HTMLElement>('[data-smoke="form"]')];
  const sampler = elements.length ? document.createElement("canvas").getContext("2d", { willReadFrequently: true }) : null;
  if (!sampler) return () => {};

  const toColor = (value: string): Color => {
    sampler.canvas.width = sampler.canvas.height = 1;
    sampler.fillStyle = value;
    sampler.fillRect(0, 0, 1, 1);
    const [r, g, b] = sampler.getImageData(0, 0, 1, 1).data;
    return [r / 255, g / 255, b / 255];
  };
  const tokens = getComputedStyle(document.documentElement);
  const gray = toColor(tokens.getPropertyValue("--color-muted"));
  const red = toColor(tokens.getPropertyValue("--color-accent"));
  const touch = window.matchMedia("(pointer: coarse)").matches;
  const device = touch ? "touch" : "desktop";

  const newCanvas = () => {
    const canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    // Below the menu (z-50), above the page.
    canvas.style.cssText = "position:fixed;left:0;top:0;pointer-events:none;z-index:40";
    return canvas;
  };
  const fallback = () => canvasRenderer(newCanvas(), SMOKE.maxGrains.fallback2d, gray, red);
  let renderer = webglRenderer(newCanvas(), SMOKE.maxGrains[device], gray, red) ?? fallback();
  if (!renderer) return () => {};

  let frameId = 0;
  let resizeTimer = 0;
  let lastTime = 0;
  let lastScroll = window.scrollY;
  let dirty = false; // is anything painted on the canvas?
  const listeners = new AbortController();

  const headings: Heading[] = elements.map((el) => {
    // Only hide what the visitor can't see yet.
    const offscreen = el.getBoundingClientRect().top > window.innerHeight;
    return {
      el, gathered: offscreen ? 0 : 1, gathering: false, points: null, buffer: null,
      color: toColor(getComputedStyle(el).color), hold: 0.645, full: 0.755, shownOpacity: 1,
    };
  });

  function setOpacity(heading: Heading, value: number) {
    if (heading.shownOpacity === value) return;
    heading.shownOpacity = value;
    if (value === 1) heading.el.style.removeProperty("opacity");
    else heading.el.style.opacity = String(value);
  }

  function measure(heading: Heading) {
    if (heading.points || !renderer || !sampler) return;
    const { points, hold } = sampleText(heading.el, sampler, renderer.maxGrains);
    heading.points = points;
    heading.hold = hold;
    heading.full = hold + 0.11;
  }

  function invalidate(heading: Heading) {
    heading.points = null;
    renderer?.forget(heading);
  }

  function render(now: number) {
    frameId = 0;
    if (!renderer) return;
    const height = window.innerHeight;
    const width = document.documentElement.clientWidth;
    const elapsed = lastTime ? now - lastTime : 16;
    const speed = Math.abs(window.scrollY - lastScroll) / Math.max(8, elapsed);
    lastScroll = window.scrollY;

    const reach = Math.min(SMOKE.reach.px, SMOKE.reach.width * width, SMOKE.reach.height * height);
    const leaveFrom = Math.min(SMOKE.leaveAt.share * height, SMOKE.leaveAt.maxPx);
    let moving = false;
    if (dirty) renderer.clear();
    dirty = false;

    for (const heading of headings) {
      const rect = heading.el.getBoundingClientRect();
      const left = Math.min(1, Math.max(0, (leaveFrom - rect.top) / SMOKE.leaveOver));

      if (heading.gathered < 1) {
        if (!heading.gathering && rect.top < height * SMOKE.enterAt) heading.gathering = true;
        if (heading.gathering) {
          // Jumped past, or flying by too fast to watch: just show the text.
          const passed = rect.top < leaveFrom;
          const step = Math.min(elapsed, 50) / SMOKE.duration[device];
          heading.gathered = passed || speed > SMOKE.skipSpeed ? 1 : Math.min(1, heading.gathered + step);
          if (heading.gathered < 1) moving = true;
        }
      }
      if (rect.top < height * 1.5 && rect.bottom > -height) measure(heading);

      const phaseIn = heading.gathered * heading.full;
      const phaseOut = left * heading.full;
      const opacity =
        heading.gathered === 0 ? 0 : ramp(phaseIn, heading.hold, heading.full) * (1 - ramp(phaseOut, 0, 0.11));
      setOpacity(heading, opacity);

      const inView = rect.bottom > -reach * 2 && rect.top < height + reach;
      if (opacity < 1 && heading.gathered > 0 && left < 1 && inView) {
        // Browsers draw text on whole page pixels, so the grains snap there too.
        const x = Math.round(rect.left + window.scrollX) - window.scrollX;
        const y = Math.round(rect.top + window.scrollY) - window.scrollY;
        renderer.draw(heading, { x, y, phaseIn, phaseOut, visibility: 1 - opacity, reach });
        dirty = true;
      }
    }
    // Keep going only while something is gathering. Dissolving follows the
    // scroll position, so it needs a new frame only when the page scrolls.
    lastTime = moving ? now : 0;
    if (moving) schedule();
  }

  function schedule() {
    if (!frameId) frameId = requestAnimationFrame(safely(render));
  }

  function safely<A extends unknown[]>(fn: (...args: A) => void) {
    return (...args: A) => {
      try {
        fn(...args);
      } catch (error) {
        console.error("Smoke effect stopped:", error);
        stop();
      }
    };
  }

  function fit() {
    if (!renderer) return;
    const width = document.documentElement.clientWidth;
    const height = window.innerHeight;
    renderer.canvas.style.width = `${width}px`;
    renderer.canvas.style.height = `${height}px`;
    renderer.resize(width, height, Math.min(window.devicePixelRatio || 1, SMOKE.maxPixelRatio));
    schedule();
  }

  function attach(next: Renderer | null) {
    renderer = next;
    if (!renderer) return stop();
    document.body.append(renderer.canvas);
    renderer.canvas.addEventListener("webglcontextlost", () => {
      renderer?.canvas.remove();
      headings.forEach((heading) => {
        heading.buffer = null;
        heading.points = null;
      });
      attach(fallback());
    }, { signal: listeners.signal });
    fit();
  }

  // Fires when a heading rewraps, and when the page grows or shrinks around it.
  const sizes = new WeakMap<Element, string>();
  const observer = new ResizeObserver((entries) => {
    for (const { target, contentRect } of entries) {
      const size = `${contentRect.width}x${contentRect.height}`;
      const heading = headings.find(({ el }) => el === target);
      if (heading && sizes.has(target) && sizes.get(target) !== size) invalidate(heading);
      sizes.set(target, size);
    }
    schedule();
  });

  function stop() {
    cancelAnimationFrame(frameId);
    window.clearTimeout(resizeTimer);
    listeners.abort();
    observer.disconnect();
    headings.forEach((heading) => {
      if (renderer) renderer.forget(heading);
      heading.el.style.removeProperty("opacity");
    });
    renderer?.destroy();
    renderer = null;
  }

  attach(renderer);
  window.addEventListener("scroll", schedule, { passive: true, signal: listeners.signal });
  window.addEventListener("resize", () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(safely(() => {
      headings.forEach(invalidate);
      fit();
    }), 150);
  }, { signal: listeners.signal });
  observer.observe(document.body);
  headings.forEach(({ el }) => observer.observe(el));
  return stop;
}

/** Turns the effect on for every data-smoke heading on the page it is placed in. */
export default function SmokeText() {
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let stop: (() => void) | undefined;
    let gone = false;

    async function update() {
      stop?.();
      stop = undefined;
      if (reduced.matches) return;
      await document.fonts?.ready;
      if (gone || reduced.matches || stop) return;
      try {
        stop = startSmoke();
      } catch (error) {
        console.error("Smoke effect unavailable:", error);
      }
    }

    update();
    reduced.addEventListener?.("change", update);
    return () => {
      gone = true;
      reduced.removeEventListener?.("change", update);
      stop?.();
    };
  }, []);

  return null;
}
