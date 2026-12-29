// Shared by the effects drawn in dots: the smoke headings and the Experience ribbon.

export type Color = [number, number, number];

/** 0 before lo, 1 after hi, and an S-curve in between. */
export function ramp(x: number, lo: number, hi: number) {
  const t = Math.min(1, Math.max(0, (x - lo) / (hi - lo)));
  return t * t * (3 - 2 * t);
}

/** The same function for shaders. */
export const GLSL_RAMP = `
float ramp(float x, float lo, float hi) {
  float t = clamp((x - lo) / (hi - lo), 0.0, 1.0);
  return t * t * (3.0 - 2.0 * t);
}`;

/** Random numbers that repeat exactly for the same seed. */
export function seededRandom(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Turns any CSS color into numbers from 0 to 1. Clears the canvas it is given. */
export function toColor(ctx: CanvasRenderingContext2D, value: string): Color {
  ctx.canvas.width = ctx.canvas.height = 1;
  ctx.fillStyle = value;
  ctx.fillRect(0, 0, 1, 1);
  const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
  return [r / 255, g / 255, b / 255];
}

export const toCss = (color: Color) => `rgb(${color.map((v) => Math.round(v * 255)).join(" ")})`;

// Round dots. The vertex shader hands over a color already multiplied by its alpha.
const FRAGMENT = `#version 300 es
precision mediump float;
in vec4 vColor;
out vec4 color;
void main() {
  color = vColor * (1.0 - smoothstep(0.25, 0.5, length(gl_PointCoord - 0.5)));
}`;

export function dotContext(canvas: HTMLCanvasElement) {
  return canvas.getContext("webgl2", { alpha: true, antialias: false, depth: false, powerPreference: "low-power" });
}

/** Compiles a vertex shader that places dots, and sets up normal alpha blending. */
export function dotProgram(gl: WebGL2RenderingContext, vertex: string): WebGLProgram | null {
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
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
  return program;
}
