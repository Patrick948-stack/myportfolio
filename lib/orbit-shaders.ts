export const vertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

/**
 * Breaks soft, drifting patches of a picture into small squares.
 *
 * Everything is decided once per square, at its center: whether it is switched
 * on, and which single point of the picture it shows.
 */
const pixelPatches = /* glsl */ `
  uniform float uPixels;     // 0 turns the effect off, 1 is full
  uniform float uPixelRatio;
  uniform float uTime;
  uniform float uCell;       // square size, in CSS px
  uniform float uPatch;      // patch size, in CSS px
  uniform float uThreshold;

  float random(vec3 p) {
    p = fract(p * vec3(0.1031, 0.1030, 0.0973));
    p += dot(p, p.yxz + 33.33);
    return fract((p.x + p.y) * p.z);
  }

  // Smooth noise: random values on a 3D grid, blended. The third direction is time.
  float noise(vec3 p) {
    vec3 i = floor(p);
    vec3 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(mix(random(i), random(i + vec3(1, 0, 0)), f.x),
          mix(random(i + vec3(0, 1, 0)), random(i + vec3(1, 1, 0)), f.x), f.y),
      mix(mix(random(i + vec3(0, 0, 1)), random(i + vec3(1, 0, 1)), f.x),
          mix(random(i + vec3(0, 1, 1)), random(i + vec3(1, 1, 1)), f.x), f.y),
      f.z);
  }

  // x, y: how far this square's center is, in screen px. z: 1 if it is on.
  vec3 pixelate(float keepClear) {
    vec2 px = gl_FragCoord.xy / uPixelRatio;
    vec2 cell = floor(px / uCell);
    vec2 center = (cell + 0.5) * uCell;
    float level = noise(vec3(center / uPatch, uTime));
    // A little randomness per square gives the patches a crumbling edge.
    level += (random(vec3(cell, 7.0)) - 0.5) * 0.12;
    float on = step(uThreshold, level - keepClear - (1.0 - uPixels) * 2.0);
    return vec3((center - px) * uPixelRatio, on);
  }

  float cellOutline() {
    vec2 p = abs(fract(gl_FragCoord.xy / uPixelRatio / uCell) - 0.5);
    return step(0.5 - 1.0 / uCell, max(p.x, p.y));
  }
`;

export const portraitShader = /* glsl */ `
  uniform sampler2D uPortrait;
  uniform sampler2D uDepth;
  uniform vec2 uMouse;
  uniform float uPivot;
  uniform float uStrength;
  uniform float uAspect;
  uniform vec2 uFade;
  uniform vec4 uEyes;
  uniform float uEyeRadius;
  varying vec2 vUv;
  ${pixelPatches}

  void main() {
    // Distance from the line between the eyes. Patches stay away from it.
    vec2 stretch = vec2(uAspect, 1.0);
    vec2 toPoint = (vUv - uEyes.xy) * stretch;
    vec2 eyeLine = (uEyes.zw - uEyes.xy) * stretch;
    float along = clamp(dot(toPoint, eyeLine) / dot(eyeLine, eyeLine), 0.0, 1.0);
    float nearEyes = 1.0 - smoothstep(uEyeRadius, uEyeRadius * 1.6, length(toPoint - eyeLine * along));

    vec3 pixel = pixelate(nearEyes * 2.0);
    vec2 dx = dFdx(vUv);
    vec2 dy = dFdy(vUv);
    vec2 uv = vUv + (dx * pixel.x + dy * pixel.y) * pixel.z;

    // Nearer points look further along the photo, so they slide further.
    float depth = texture2D(uDepth, uv).r;
    vec2 offset = uMouse * vec2(1.0, 0.5) * (depth - uPivot) * uStrength;
    vec4 color = textureGrad(uPortrait, uv + offset, dx, dy);

    color.rgb += cellOutline() * pixel.z * 0.015;
    gl_FragColor = vec4(color.rgb, color.a * smoothstep(uFade.x, uFade.y, vUv.y));
    #include <colorspace_fragment>
  }
`;

export const cardShader = /* glsl */ `
  uniform sampler2D uImage;
  uniform float uImageAspect;
  uniform vec2 uSize;
  uniform float uCorner;
  uniform float uOpacity;
  uniform float uSoftenWhite;
  varying vec2 vUv;
  ${pixelPatches}

  // Distance to the edge of a rounded rectangle: negative inside.
  float edgeDistance(vec2 uv) {
    vec2 q = abs((uv - 0.5) * uSize) - uSize * 0.5 + uCorner;
    return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - uCorner;
  }

  void main() {
    vec3 pixel = pixelate(0.0);
    vec2 dx = dFdx(vUv);
    vec2 dy = dFdy(vUv);
    vec2 point = vUv + (dx * pixel.x + dy * pixel.y) * pixel.z;

    float soft = fwidth(edgeDistance(vUv));
    float edge = edgeDistance(point);
    float inside = 1.0 - smoothstep(-soft, 0.0, edge);
    float border = smoothstep(-soft * 2.5, -soft, edge);

    // Fill the card like object-fit: cover, keeping the top of tall screenshots.
    float ratio = uSize.x / uSize.y / uImageAspect;
    vec2 scale = ratio > 1.0 ? vec2(1.0, 1.0 / ratio) : vec2(ratio, 1.0);
    vec2 start = ratio > 1.0 ? vec2(0.0, 1.0 - scale.y) : vec2(0.5 - 0.5 * ratio, 0.0);
    vec3 color = textureGrad(uImage, point * scale + start, dx * scale, dy * scale).rgb;

    // White screenshots would hide the face, so bright areas are more see-through.
    float soften = 1.0 - uSoftenWhite * dot(color, vec3(0.2126, 0.7152, 0.0722));
    color = mix(color * soften, vec3(0.55), border * 0.5);
    color += cellOutline() * pixel.z * 0.1;
    gl_FragColor = vec4(color, inside * uOpacity * soften);
    #include <colorspace_fragment>
  }
`;
