import { dotContext, dotProgram, GLSL_RAMP, ramp, seededRandom, toColor, toCss, type Color } from "./dots";
import { EXPERIENCE } from "./experience-config";
import { canvasField, webglField, type Box, type FieldState } from "./experience-field";

const { anchor, thread, ribbon, red, front, drift, dotGap } = EXPERIENCE;

const FLOATS = 8; // x, y, along, row, then distance, radius, and two random numbers
const ANCHOR = -2; // "row" for the dot beside the list
const THREAD = -1; // "row" for the thread's dots
// How far past the end the front runs, so the last dots can finish unfolding.
const FRONT_END = 1 + front.unfold / front.open;
// Folds cover about 22% of the ribbon, so this keeps the overall share right.
const RED_IN_FOLDS = (1 - red.flat) / 0.22;

interface Track {
  row: HTMLElement;
  panel: HTMLElement;
  index: number;
  /** How far the front has traveled: 0 at the row, 1 at the ribbon's far end. */
  front: number;
  open: boolean;
  dots: Float32Array | null;
  buffer: WebGLBuffer | null;
}

interface Renderer {
  resize(width: number, height: number, ratio: number): void;
  clear(): void;
  drawField(state: FieldState): void;
  draw(track: Track, time: number): void;
  forget(track: Track): void;
  destroy(): void;
}

/* ---------- Where the dots rest: anchor, thread, then a flat ribbon ---------- */

// The canvas covers the section, so positions inside the list need its offset.
function layOut({ row, panel, index }: Track, list: HTMLElement) {
  const random = seededRandom(index + 1);
  const start = { x: list.offsetLeft + row.offsetLeft - anchor.left, y: list.offsetTop + row.offsetTop + anchor.drop };
  const end = {
    x: list.offsetLeft + panel.offsetLeft + panel.offsetWidth,
    y: list.offsetTop + panel.offsetTop - EXPERIENCE.ribbonHeight / 2,
  };

  // An S-curve that leaves the row and meets the ribbon heading straight left.
  const middle = (start.x + end.x) / 2;
  const curve = (t: number) => {
    const s = 1 - t;
    const [a, b, c, d] = [s * s * s, 3 * s * s * t, 3 * s * t * t, t * t * t];
    return { x: a * start.x + (b + c) * middle + d * end.x, y: (a + b) * start.y + (c + d) * end.y };
  };
  // Walk the curve in tiny steps and drop a dot every dotGap px.
  const path: { x: number; y: number; at: number }[] = [];
  let length = 0;
  let last = start;
  for (let i = 1; i <= 400; i++) {
    const point = curve(i / 400);
    length += Math.hypot(point.x - last.x, point.y - last.y);
    last = point;
    if (length >= (path.length + 1) * dotGap) path.push({ ...point, at: length });
  }

  const total = length + panel.offsetWidth;
  const dots: number[] = [start.x, start.y, 0, ANCHOR, 0, anchor.radius, 0, 0];
  for (const { x, y, at } of path) dots.push(x, y, at / length, THREAD, at / total, thread.radius, 0, 0);

  const columns = Math.floor(panel.offsetWidth / dotGap);
  for (let column = 0; column <= columns; column++) {
    const along = column / columns;
    const walked = along * panel.offsetWidth;
    for (let r = 0; r < ribbon.rows; r++) {
      const radius = ribbon.radius.min + (ribbon.radius.max - ribbon.radius.min) * random();
      dots.push(end.x - walked, end.y, along, r / (ribbon.rows - 1), (length + walked) / total, radius, random(), random());
    }
  }
  return new Float32Array(dots);
}

/* ---------- Motion: the same formulas in GLSL and in plain JavaScript ---------- */

const n = (value: number) => value.toFixed(5);

const VERTEX = `#version 300 es
layout(location=0) in vec4 aPoint;
layout(location=1) in vec4 aDot;
uniform vec2 uView;
uniform float uRatio, uTime, uFront, uIndex;
uniform vec3 uGray, uRed;
out vec4 vColor;
${GLSL_RAMP}
const float PI = 3.14159265;
void main() {
  float along = aPoint.z;
  float row = aPoint.w;
  // Time since the front passed this dot.
  float since = (uFront - aDot.x) * ${n(front.open)};
  float seen = ramp(since, 0.0, ${n(front.dotFade)});
  float taper = sin(PI * along);
  vec2 place = aPoint.xy;
  float alpha = ${n(anchor.opacity)};
  float redness = 0.0;

  if (row >= 0.0) {
    float halfWaves = ${n(ribbon.halfWaves)} + mod(uIndex, 4.0);
    float bend = ${n(ribbon.bend)} * sin(PI * 1.3 * along + ${n(drift.bend)} * uTime + uIndex);
    float phase = PI * halfWaves * along - ${n(drift.fold)} * uTime + ${n(ribbon.rowShift)} * row;
    float fold = ${n(ribbon.fold)} * sin(phase);
    float band = ${n(ribbon.band)} * (row - 0.5);
    place.y += (bend + fold + band) * taper * ramp(since, 0.0, ${n(front.unfold)});
    // How far apart neighboring rows are here. Near zero means a fold.
    float spread = ${n(ribbon.band)} + ${n(ribbon.fold * ribbon.rowShift)} * cos(phase);
    float bunched = 1.0 - ramp(abs(spread), 0.0, ${n(ribbon.band)});
    float share = ${n(red.share)} * (${n(red.flat)} + ${n(RED_IN_FOLDS)} * bunched);
    redness = 1.0 - ramp(aDot.z, share - 0.04, share + 0.04);
    alpha = mix(${n(ribbon.opacity.top)}, ${n(ribbon.opacity.bottom)}, row) * taper;
  } else if (row > ${n(ANCHOR + 0.5)}) {
    place.x += ${n(thread.ripple)} * taper * sin(along * 14.0 - uTime * 1.5);
    alpha = ${n(thread.opacity)};
  }

  gl_Position = vec4(place / uView * vec2(2.0, -2.0) + vec2(-1.0, 1.0), 0.0, 1.0);
  gl_PointSize = 2.0 * aDot.y * uRatio;
  alpha *= seen;
  vColor = vec4(mix(uGray, uRed, redness) * alpha, alpha);
}`;

function webglRenderer(canvas: HTMLCanvasElement, gray: Color, accent: Color): Renderer | null {
  const gl = dotContext(canvas);
  if (!gl) return null;
  const paintField = webglField(gl, gray);
  const program = dotProgram(gl, VERTEX);
  if (!program || !paintField) return null;
  let dpr = 1;
  const at = (name: string) => gl.getUniformLocation(program, name);
  const [view, pixelRatio, time, travel, index] = ["uView", "uRatio", "uTime", "uFront", "uIndex"].map(at);
  gl.uniform3fv(at("uGray"), gray);
  gl.uniform3fv(at("uRed"), accent);

  return {
    resize(width, height, ratio) {
      dpr = ratio;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      gl.useProgram(program);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(view, width, height);
      gl.uniform1f(pixelRatio, ratio);
    },
    clear() {
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
    },
    drawField(state) {
      paintField(state, dpr);
    },
    draw(track, seconds) {
      if (!track.dots) return;
      gl.useProgram(program);
      if (track.buffer) gl.bindBuffer(gl.ARRAY_BUFFER, track.buffer);
      else {
        track.buffer = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, track.buffer);
        gl.bufferData(gl.ARRAY_BUFFER, track.dots, gl.STATIC_DRAW);
      }
      gl.vertexAttribPointer(0, 4, gl.FLOAT, false, FLOATS * 4, 0);
      gl.vertexAttribPointer(1, 4, gl.FLOAT, false, FLOATS * 4, 16);
      gl.uniform1f(time, seconds);
      gl.uniform1f(travel, track.front);
      gl.uniform1f(index, track.index);
      gl.drawArrays(gl.POINTS, 0, track.dots.length / FLOATS);
    },
    forget(track) {
      gl.deleteBuffer(track.buffer);
      track.buffer = null;
    },
    destroy() {
      gl.deleteProgram(program);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}

function canvasRenderer(canvas: HTMLCanvasElement, gray: Color, accent: Color): Renderer | null {
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  const [grayCss, redCss] = [toCss(gray), toCss(accent)];
  const paintField = canvasField(ctx, gray);
  let size = { width: 0, height: 0 };

  return {
    resize(width, height, ratio) {
      size = { width, height };
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    },
    clear() {
      ctx.clearRect(0, 0, size.width, size.height);
    },
    drawField: paintField,
    draw({ dots, front: reached, index }, time) {
      if (!dots) return;
      for (let i = 0; i < dots.length; i += FLOATS) {
        const [x, restY, along, row, distance, radius, pick] = dots.subarray(i, i + FLOATS);
        if (row >= 0 && (i / FLOATS) % EXPERIENCE.fallbackSkip) continue;
        const since = (reached - distance) * front.open;
        const taper = Math.sin(Math.PI * along);
        let y = restY;
        let dx = 0;
        let alpha = row === ANCHOR ? anchor.opacity : thread.opacity;
        let isRed = false;
        if (row >= 0) {
          const bend = ribbon.bend * Math.sin(Math.PI * 1.3 * along + drift.bend * time + index);
          const phase = Math.PI * (ribbon.halfWaves + (index % 4)) * along - drift.fold * time + ribbon.rowShift * row;
          const height = bend + ribbon.fold * Math.sin(phase) + ribbon.band * (row - 0.5);
          y += height * taper * ramp(since, 0, front.unfold);
          const spread = ribbon.band + ribbon.fold * ribbon.rowShift * Math.cos(phase);
          isRed = pick < red.share * (red.flat + RED_IN_FOLDS * (1 - ramp(Math.abs(spread), 0, ribbon.band)));
          alpha = (ribbon.opacity.top + (ribbon.opacity.bottom - ribbon.opacity.top) * row) * taper;
        } else if (row === THREAD) {
          dx = thread.ripple * taper * Math.sin(along * 14 - time * 1.5);
        }
        alpha *= ramp(since, 0, front.dotFade);
        if (alpha < 0.01) continue;
        ctx.globalAlpha = alpha;
        ctx.fillStyle = isRed ? redCss : grayCss;
        ctx.fillRect(x + dx - radius, y - radius, radius * 2, radius * 2);
      }
      ctx.globalAlpha = 1;
    },
    forget() {},
    destroy() {},
  };
}

/* ---------- Running it ---------- */

export interface Dots {
  /** Sends the front out along the open panel, and back along the closing ones. */
  show(openId: string | null, closing: string[]): void;
  stop(): void;
}

const box = (left: number, top: number, width: number, height: number): Box => ({
  left, top, right: left + width, bottom: top + height,
});

/**
 * Draws the dot sheet, and beside a wide layout the thread and ribbon, into host.
 * host must cover the section that list is positioned in. With still set, nothing moves.
 */
export function startDots(host: HTMLElement, list: HTMLElement, { still, wide }: { still: boolean; wide: boolean }): Dots | null {
  const probe = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  if (!probe) return null;
  const tokens = getComputedStyle(document.documentElement);
  const gray = toColor(probe, tokens.getPropertyValue("--color-muted"));
  const accent = toColor(probe, tokens.getPropertyValue("--color-accent"));

  const tracks = new Map<string, Track>();
  const panels = wide ? [...list.querySelectorAll<HTMLElement>("[data-experience-panel]")] : [];
  panels.forEach((panel, index) => {
    const row = panel.previousElementSibling as HTMLElement;
    tracks.set(panel.id, { row, panel, index, front: 0, open: false, dots: null, buffer: null });
  });

  let canvas: HTMLCanvasElement;
  let renderer: Renderer | null = null;
  let frameId = 0;
  let lastTime = 0;
  let clock = 0;
  let onScreen = false;
  let listOnScreen = false;
  const nowhere = box(-1e4, -1e4, 0, 0);
  const state: FieldState = {
    width: 0, height: 0, time: 0, small: !wide, quiet: [nowhere, { ...nowhere }], pointer: { x: 0, y: 0, strength: 0 },
  };
  let pointerInside = false;
  const listeners = new AbortController();

  function attach(make: typeof webglRenderer) {
    canvas = document.createElement("canvas");
    canvas.style.cssText = "display:block;width:100%;height:100%";
    renderer = make(canvas, gray, accent);
    if (!renderer) return false;
    canvas.addEventListener("webglcontextlost", () => {
      canvas.remove();
      tracks.forEach((track) => (track.buffer = null));
      if (attach(canvasRenderer)) measure();
    }, { signal: listeners.signal });
    host.replaceChildren(canvas);
    return true;
  }

  function measure() {
    if (!renderer) return;
    state.width = host.offsetWidth;
    state.height = host.offsetHeight;
    renderer.resize(state.width, state.height, Math.min(window.devicePixelRatio || 1, EXPERIENCE.maxPixelRatio));
    // The list's own box also spans the panel column, so start from its first row.
    const rows = list.querySelector<HTMLElement>("button");
    const left = list.offsetLeft + (rows?.offsetLeft ?? 0);
    state.quiet[0] = box(left, list.offsetTop, list.offsetLeft + list.offsetWidth - left, list.offsetHeight);
    aim(1);
    tracks.forEach((track) => {
      renderer?.forget(track);
      track.dots = null;
    });
    // Resizing wipes the canvas, so repaint now rather than show a blank frame.
    paint();
  }

  // Slides the quiet area toward the open panel and the ribbon above it.
  function aim(amount: number) {
    const open = [...tracks.values()].find((track) => track.open)?.panel;
    if (!open) return;
    const { ribbonHeight } = EXPERIENCE;
    const goal = box(
      list.offsetLeft + open.offsetLeft, list.offsetTop + open.offsetTop - ribbonHeight,
      open.offsetWidth, open.offsetHeight + ribbonHeight
    );
    const quiet = state.quiet[1];
    const share = quiet.left < 0 ? 1 : amount;
    for (const side of ["left", "top", "right", "bottom"] as const) quiet[side] += (goal[side] - quiet[side]) * share;
  }

  function paint() {
    if (!renderer) return;
    renderer.clear();
    state.time = clock;
    renderer.drawField(state);
    tracks.forEach((track) => {
      if (track.front <= 0) return;
      track.dots ??= layOut(track, list);
      renderer?.draw(track, clock);
    });
  }

  function frame(now: number) {
    frameId = 0;
    if (!onScreen || document.hidden) {
      lastTime = 0;
      return;
    }
    const elapsed = lastTime ? now - lastTime : 16;
    const moving = listOnScreen && [...tracks.values()].some(({ open, front: f }) => (open ? f < FRONT_END : f > 0));
    // Full speed while something opens or closes, slower for the idle drift.
    // lastTime is 0 after a pause, and that first frame must always run.
    if (moving || !lastTime || elapsed >= 1000 / EXPERIENCE.idleFps - 4) {
      lastTime = now;
      const step = Math.min(elapsed, 50);
      clock += step / 1000;
      const ease = 1 - Math.exp(-step / 160);
      aim(ease);
      state.pointer.strength += ((pointerInside ? 1 : 0) - state.pointer.strength) * ease;
      // The first ribbon waits until the list is properly in view.
      if (listOnScreen) tracks.forEach((track) => {
        track.front = track.open
          ? Math.min(FRONT_END, track.front + step / front.open)
          : Math.max(0, track.front - (step * FRONT_END) / front.close);
      });
      paint();
    }
    schedule();
  }

  function schedule() {
    if (!still && !frameId && renderer) frameId = requestAnimationFrame(frame);
  }

  if (!attach(webglRenderer) && !attach(canvasRenderer)) return null;

  const resizer = new ResizeObserver(measure);
  resizer.observe(host);
  tracks.forEach(({ panel }) => resizer.observe(panel));
  // A fast jump can deliver several updates at once. Only the last one is current.
  const watcher = new IntersectionObserver((updates) => {
    onScreen = updates[updates.length - 1].isIntersecting;
    schedule();
  });
  watcher.observe(host);
  const listWatcher = new IntersectionObserver((updates) => {
    listOnScreen = updates[updates.length - 1].isIntersecting;
  }, { rootMargin: "0px 0px -15% 0px" });
  listWatcher.observe(list);
  if (EXPERIENCE.field.pointer.on && wide && !still) {
    window.addEventListener("pointermove", (event) => {
      const area = host.getBoundingClientRect();
      state.pointer.x = event.clientX - area.left;
      state.pointer.y = event.clientY - area.top;
      pointerInside = state.pointer.y > 0 && state.pointer.y < area.height;
    }, { passive: true, signal: listeners.signal });
  }
  document.addEventListener("visibilitychange", schedule, { signal: listeners.signal });

  return {
    show(openId, closing) {
      tracks.forEach((track, id) => {
        track.open = id === openId;
        if (still) track.front = track.open ? FRONT_END : 0;
        else if (!track.open && !closing.includes(id)) track.front = 0;
      });
      if (still) {
        aim(1);
        paint();
      } else schedule();
    },
    stop() {
      cancelAnimationFrame(frameId);
      listeners.abort();
      resizer.disconnect();
      watcher.disconnect();
      listWatcher.disconnect();
      renderer?.destroy();
      renderer = null;
      host.replaceChildren();
    },
  };
}
