import { dotProgram, GLSL_RAMP, ramp, toCss, type Color } from "./dots";
import { EXPERIENCE } from "./experience-config";

const { field } = EXPERIENCE;
const SPEED = (2 * Math.PI) / field.secondsPerWave;

export interface Box {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

export interface FieldState {
  width: number;
  height: number;
  time: number;
  small: boolean;
  /** Places with text, where the dots nearly vanish: the list, then the open panel. */
  quiet: [Box, Box];
  /** strength eases from 0 to 1 as the pointer arrives, and back as it leaves. */
  pointer: { x: number; y: number; strength: number };
}

const n = (value: number) => value.toFixed(5);
const gridFor = (small: boolean) => (small ? field.small : field.large);
const tallFor = (height: number) => Math.min(field.height.share * height, field.height.max);

/* The sheet is a grid. Two slow waves set its top and bottom edges, the rows are
   spread between them, and a fold in the middle pushes rows together. Every dot in
   a column shares the same waves, so the sheet moves as one piece. */

const VERTEX = `#version 300 es
uniform vec2 uView, uGrid;
uniform float uRatio, uTime, uTall;
uniform vec4 uList, uPanel;
uniform vec3 uPointer, uGray;
out vec4 vColor;
${GLSL_RAMP}
const float TAU = 6.28318531;
float random(float seed) { return fract(sin(seed * 12.9898) * 43758.5453); }
// 1 well outside the box, falling to 0 at its edge and inside it.
float outside(vec2 p, vec4 box) {
  vec2 gap = max(max(box.xy - p, p - box.zw), 0.0);
  return ramp(length(gap), 0.0, ${n(field.quietEdge)});
}
void main() {
  float id = float(gl_VertexID);
  float u = floor(id / uGrid.y) / (uGrid.x - 1.0);
  float v = mod(id, uGrid.y) / (uGrid.y - 1.0);
  float t = uTime * ${n(SPEED)};

  float top = -0.5 * uTall + ${n(field.wave)} * uTall * sin(TAU * 1.1 * u + t);
  float bottom = 0.5 * uTall + ${n(field.wave)} * uTall * sin(TAU * 0.7 * u - 0.8 * t + 1.3);
  float fold = ${n(field.fold)} * uTall * sin(TAU * 1.6 * u + 0.6 * t) * sin(TAU * v);
  vec2 place = vec2(u * uView.x, 0.5 * uView.y + mix(top, bottom, v) + fold);

  vec2 away = place - uPointer.xy;
  float near = 1.0 - ramp(length(away), 0.0, ${n(field.pointer.radius)});
  place += normalize(away + 0.001) * near * ${n(field.pointer.push)} * uPointer.z;

  float alpha = ${n(field.opacity)} * mix(0.6, 1.0, random(id));
  alpha *= ramp(u, 0.0, ${n(field.endFade)}) * ramp(1.0 - u, 0.0, ${n(field.endFade)});
  alpha *= mix(${n(field.center)}, 1.0, ramp(abs(u - 0.5), 0.0, 0.3));
  alpha *= mix(${n(field.behindText)}, 1.0, min(outside(place, uList), outside(place, uPanel)));

  gl_Position = vec4(place / uView * vec2(2.0, -2.0) + vec2(-1.0, 1.0), 0.0, 1.0);
  gl_PointSize = 2.0 * mix(${n(field.radius.min)}, ${n(field.radius.max)}, random(id + 0.5)) * uRatio;
  vColor = vec4(uGray * alpha, alpha);
}`;

/** Returns a function that draws the sheet, or null if the shader won't compile. */
export function webglField(gl: WebGL2RenderingContext, gray: Color) {
  const program = dotProgram(gl, VERTEX);
  if (!program) return null;
  const at = Object.fromEntries(
    ["uView", "uGrid", "uRatio", "uTime", "uTall", "uList", "uPanel", "uPointer"].map((name) => [name, gl.getUniformLocation(program, name)])
  );
  gl.uniform3fv(gl.getUniformLocation(program, "uGray"), gray);
  // Dots are placed from their number alone, so this layout has no inputs.
  const noInputs = gl.createVertexArray();

  return ({ width, height, time, small, quiet, pointer }: FieldState, ratio: number) => {
    const { columns, rows } = gridFor(small);
    gl.useProgram(program);
    gl.bindVertexArray(noInputs);
    gl.uniform2f(at.uView, width, height);
    gl.uniform2f(at.uGrid, columns, rows);
    gl.uniform1f(at.uRatio, ratio);
    gl.uniform1f(at.uTime, time);
    gl.uniform1f(at.uTall, tallFor(height));
    [at.uList, at.uPanel].forEach((place, i) => {
      const { left, top, right, bottom } = quiet[i];
      gl.uniform4f(place, left, top, right, bottom);
    });
    gl.uniform3f(at.uPointer, pointer.x, pointer.y, pointer.strength);
    gl.drawArrays(gl.POINTS, 0, columns * rows);
    gl.bindVertexArray(null);
  };
}

/** The simpler version, always on the small grid and without the pointer push. */
export function canvasField(ctx: CanvasRenderingContext2D, gray: Color) {
  const css = toCss(gray);
  const outside = (x: number, y: number, box: Box) =>
    ramp(Math.hypot(Math.max(box.left - x, x - box.right, 0), Math.max(box.top - y, y - box.bottom, 0)), 0, field.quietEdge);

  return ({ width, height, time, quiet }: FieldState) => {
    const { columns, rows } = field.small;
    const tall = tallFor(height);
    const t = time * SPEED;
    const wave = (turns: number, u: number, shift: number) => Math.sin(2 * Math.PI * turns * u + shift);
    ctx.fillStyle = css;
    for (let column = 0; column < columns; column++) {
      const u = column / (columns - 1);
      const top = -0.5 * tall + field.wave * tall * wave(1.1, u, t);
      const bottom = 0.5 * tall + field.wave * tall * wave(0.7, u, -0.8 * t + 1.3);
      const fold = field.fold * tall * wave(1.6, u, 0.6 * t);
      const across =
        field.opacity * 0.8 * ramp(u, 0, field.endFade) * ramp(1 - u, 0, field.endFade) *
        (field.center + (1 - field.center) * ramp(Math.abs(u - 0.5), 0, 0.3));
      for (let row = 0; row < rows; row++) {
        const v = row / (rows - 1);
        const x = u * width;
        const y = 0.5 * height + top + (bottom - top) * v + fold * Math.sin(2 * Math.PI * v);
        const clear = Math.min(outside(x, y, quiet[0]), outside(x, y, quiet[1]));
        const alpha = across * (field.behindText + (1 - field.behindText) * clear);
        if (alpha < 0.01) continue;
        ctx.globalAlpha = alpha;
        ctx.fillRect(x - 0.7, y - 0.7, 1.4, 1.4);
      }
    }
    ctx.globalAlpha = 1;
  };
}
