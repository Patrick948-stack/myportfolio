import { INTRO, photoLevels, type SymbolStyle } from "./intro-config";

const VERTEX = `#version 300 es
void main() {
  // One triangle big enough to cover the canvas.
  vec2 corner = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(corner * 2.0 - 1.0, 0.0, 1.0);
}`;

const FRAGMENT = `#version 300 es
precision highp float;
uniform sampler2D uImage, uDigits;
uniform vec2 uSize, uImageSize, uPosition;
uniform float uRatio, uCell, uBlack, uWhite, uScale, uTick, uShare, uDetail, uShadows, uReveal;
uniform bool uBinary;
out vec4 color;

float hash(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}

// Same crop as CSS "background-size: cover" with a background-position.
// px runs from the top left, in CSS pixels.
vec2 photoUv(vec2 px, float fit) {
  px = (px - uSize * 0.5) / uScale + uSize * 0.5;
  return (px - (uSize - uImageSize * fit) * uPosition) / (uImageSize * fit);
}

float brightness(vec2 uv, float level) {
  vec4 photo = textureLod(uImage, uv, level);
  return dot(photo.rgb, vec3(0.2126, 0.7152, 0.0722)) * photo.a;
}

void main() {
  vec2 px = vec2(gl_FragCoord.x / uRatio, uSize.y - gl_FragCoord.y / uRatio);
  float fit = max(uSize.x / uImageSize.x, uSize.y / uImageSize.y);
  vec2 cell = floor(px / uCell);
  vec2 center = (cell + 0.5) * uCell;
  vec2 p = fract(px / uCell) - 0.5;

  // Reading a level about as coarse as the cells avoids speckles. Pushing each
  // cell away from its surroundings keeps the eyes and smile readable.
  float level = log2(uCell / fit);
  vec2 uv = photoUv(center, fit);
  float lum = brightness(uv, max(0.0, level - 1.0));
  float around = brightness(uv, max(0.0, level + 2.0));
  lum = smoothstep(uBlack, uWhite, lum + (lum - around) * uDetail);
  lum = pow(lum, uShadows);

  float ink = 0.0;
  if (lum >= 0.05) {
    float soft = 0.75 / (uCell * uRatio);
    if (uBinary) {
      float one = step(0.5, hash(cell));
      if (hash(cell + uTick * 17.0) < uShare) one = 1.0 - one;
      ink = textureLod(uDigits, vec2((p.x + 0.5 + one) * 0.5, p.y + 0.5), log2(64.0 / (uCell * uRatio))).r;
      ink *= mix(0.22, 1.0, lum);
    } else if (lum < 0.3) {
      ink = 1.0 - smoothstep(-soft, soft, length(p) - mix(0.07, 0.14, (lum - 0.05) / 0.25));
      ink *= 0.6;
    } else {
      float t = (lum - 0.3) / 0.7;
      float ring = abs(length(p) - mix(0.2, 0.34, t)) - mix(0.045, 0.13, t);
      ink = (1.0 - smoothstep(-soft, soft, ring)) * mix(0.65, 1.0, t);
    }
  }
  vec3 symbol = mix(vec3(0.039, 0.043, 0.051), vec3(0.86), ink);

  // The reveal climbs from the bottom on a much larger grid. Each dot starts in
  // the photo's color and grows; once dots merge they turn see-through, showing
  // the page's own photo underneath, so there is nothing to line up at the end.
  vec2 coarse = floor(px / 24.0);
  vec2 middle = (coarse + 0.5) * 24.0;
  float y = 1.0 - middle.y / uSize.y;
  float edge = uReveal * 1.4 - 0.2 + (hash(coarse) - 0.5) * 0.15;
  float mask = 1.0 - smoothstep(edge - 0.1, edge + 0.1, y);
  float radius = mask * 0.78;
  float rim = 0.75 / (24.0 * uRatio);
  float dot24 = 1.0 - smoothstep(radius - rim, radius + rim, length(fract(px / 24.0) - 0.5));
  dot24 *= step(0.001, mask);

  // Red and blue separate slightly, only along the moving edge.
  vec2 split = vec2(12.0 * mask * (1.0 - mask), 0.0);
  float blur = max(0.0, log2(24.0 / fit) - 1.0);
  vec3 tint = vec3(
    textureLod(uImage, photoUv(middle + split, fit), blur).r,
    textureLod(uImage, photoUv(middle, fit), blur).g,
    textureLod(uImage, photoUv(middle - split, fit), blur).b
  );
  float alpha = 1.0 - dot24 * smoothstep(0.55, 1.0, mask);
  color = vec4(mix(symbol, tint, dot24) * alpha, alpha);
}`;

function program(gl: WebGL2RenderingContext) {
  const made = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(made, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(made);
  if (!gl.getProgramParameter(made, gl.LINK_STATUS)) throw new Error("Intro shader did not compile");
  return made;
}

function texture(gl: WebGL2RenderingContext, unit: number, source: TexImageSource) {
  const made = gl.createTexture();
  gl.activeTexture(gl.TEXTURE0 + unit);
  gl.bindTexture(gl.TEXTURE_2D, made);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return made;
}

/** A 0 and a 1 side by side, drawn in code. */
function digits() {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 64;
  const pen = canvas.getContext("2d")!;
  pen.fillStyle = "#000";
  pen.fillRect(0, 0, 128, 64);
  pen.fillStyle = "#fff";
  pen.font = "bold 66px ui-monospace, Menlo, Consolas, monospace";
  pen.textAlign = "center";
  pen.textBaseline = "alphabetic";
  pen.fillText("0", 32, 56);
  pen.fillText("1", 96, 56);
  return canvas;
}

/** Measures the photo itself, so the contrast suits whichever one is in use. */
function measure(image: HTMLImageElement) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 96;
  const pen = canvas.getContext("2d", { willReadFrequently: true })!;
  pen.drawImage(image, 0, 0, 96, 96);
  const { data } = pen.getImageData(0, 0, 96, 96);
  return photoLevels(
    Array.from({ length: 96 * 96 }, (_, i) => {
      const [r, g, b, a] = data.subarray(i * 4, i * 4 + 4);
      return ((0.2126 * r + 0.7152 * g + 0.0722 * b) / 255) * (a / 255);
    }),
  );
}

/** Loads the photo an element shows as its CSS background. */
export async function loadBackground(element: HTMLElement) {
  const url = getComputedStyle(element).backgroundImage.match(/url\("?(.*?)"?\)/)?.[1];
  if (!url) throw new Error("The hero has no photo");
  const image = new Image();
  image.crossOrigin = "anonymous";
  image.src = url;
  await image.decode();
  return image;
}

/** Draws `image` as symbols over `host`, matching its CSS background exactly. */
export function createSymbols(host: HTMLElement, image: HTMLImageElement, style: SymbolStyle, onLost: () => void) {
  const canvas = document.createElement("canvas");
  canvas.dataset.introSymbols = "";
  canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%";
  const gl = canvas.getContext("webgl2", { alpha: true, antialias: false });
  if (!gl) throw new Error("WebGL is not available");

  const made = program(gl);
  gl.useProgram(made);
  const textures = [texture(gl, 0, image), texture(gl, 1, digits())];
  const at = (name: string) => gl.getUniformLocation(made, name);
  const levels = measure(image);
  gl.uniform1i(at("uImage"), 0);
  gl.uniform1i(at("uDigits"), 1);
  gl.uniform2f(at("uImageSize"), image.naturalWidth, image.naturalHeight);
  gl.uniform1f(at("uBlack"), levels.black);
  gl.uniform1f(at("uWhite"), levels.white);
  gl.uniform1f(at("uShare"), INTRO.digitSwitch.share);
  gl.uniform1f(at("uDetail"), INTRO.detail);
  gl.uniform1f(at("uShadows"), INTRO.shadows);
  const live = { ratio: at("uRatio"), size: at("uSize"), position: at("uPosition"), cell: at("uCell"), binary: at("uBinary"), scale: at("uScale"), tick: at("uTick"), reveal: at("uReveal") };

  function resize() {
    const ratio = Math.min(devicePixelRatio || 1, INTRO.maxPixelRatio);
    const { clientWidth: width, clientHeight: height } = host;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    gl!.viewport(0, 0, canvas.width, canvas.height);
    gl!.uniform1f(live.ratio, ratio);
    gl!.uniform2f(live.size, width, height);
    const [x, y] = getComputedStyle(host).backgroundPosition.split(" ").map((n) => parseFloat(n) / 100);
    gl!.uniform2f(live.position, x, y);
  }
  resize();
  const observer = new ResizeObserver(resize);
  observer.observe(host);
  host.append(canvas);
  canvas.addEventListener("webglcontextlost", onLost);
  gl.uniform1i(live.binary, Number(style === "binary"));

  return {
    draw(time: number, scale: number, reveal: number) {
      gl.uniform1f(live.cell, (innerWidth < 768 ? INTRO.phoneCell : INTRO.cell)[style]);
      gl.uniform1f(live.scale, scale);
      gl.uniform1f(live.tick, Math.floor(time / INTRO.digitSwitch.every) % 1000);
      gl.uniform1f(live.reveal, reveal);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    dispose() {
      canvas.removeEventListener("webglcontextlost", onLost);
      observer.disconnect();
      canvas.remove();
      textures.forEach((t) => gl.deleteTexture(t));
      gl.deleteProgram(made);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}
