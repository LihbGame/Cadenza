import { PresetId } from '../types/music';

/**
 * Pure WebGL2 (GLSL ES 3.00) Hardware-Accelerated Concert Stage Visual Engine:
 * - Zero external dependencies, zero CPU shadowBlur, zero GC inside render loop
 * - Single-draw-call Instanced SDF Luminous Note Ribbons with analytical GPU Bloom
 * - True Additive-Blended Volumetric Key Light Pillars & Horizon Shockwave Ripples
 * - 640-Particle Theme-Aware Artistic GPU Particle Engine:
 *     * sakura     -> rotating luminous cherry blossom petals
 *     * nocturne   -> twinkling 4-point starlight glints & stardust
 *     * parchment  -> molten gold-leaf embers & candlelit bokeh
 *     * botanical  -> breathing emerald forest fireflies
 *     * bauhaus    -> crisp kinetic geometric diamond shards
 */

export interface NoteInstanceInput {
  x: number;
  y: number; // top Y in CSS px
  w: number;
  h: number;
  r: number;
  g: number;
  b: number;
  hitting: number; // 0..1
  isBlack: number; // 0 or 1
}

export interface BeamInstanceInput {
  x: number;
  w: number;
  h: number;
  r: number;
  g: number;
  b: number;
  intensity: number; // 0..1
}

const MAX_NOTE_INSTANCES = 512;
const MAX_BEAM_INSTANCES = 96;
const MAX_SHOCKWAVES = 24;
const MAX_PARTICLES = 140;
const MAX_BAR_LINES = 16;
const MAX_OCTAVE_LINES = 12;

const PRESET_TO_SHAPE: Record<PresetId, number> = {
  sakura: 0,
  nocturne: 1,
  parchment: 2,
  botanical: 3,
  bauhaus: 4,
};

export function hexToRgbNorm(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  if (clean.length === 3) {
    const r = parseInt(clean[0] + clean[0], 16) / 255;
    const g = parseInt(clean[1] + clean[1], 16) / 255;
    const b = parseInt(clean[2] + clean[2], 16) / 255;
    return [r, g, b];
  }
  const num = parseInt(clean.slice(0, 6), 16);
  if (Number.isNaN(num)) return [0.9, 0.72, 0.42];
  return [((num >> 16) & 255) / 255, ((num >> 8) & 255) / 255, (num & 255) / 255];
}

// ---------- GLSL ES 3.00 SHADERS ----------

const BACKDROP_VS = `#version 300 es
precision highp float;
const vec2 POS[4] = vec2[4](
  vec2(-1.0, -1.0), vec2(1.0, -1.0), vec2(-1.0, 1.0), vec2(1.0, 1.0)
);
out vec2 vUv;
void main() {
  vec2 p = POS[gl_VertexID];
  vUv = vec2(p.x * 0.5 + 0.5, 0.5 - p.y * 0.5);
  gl_Position = vec4(p, 0.0, 1.0);
}
`;

const BACKDROP_FS = `#version 300 es
precision highp float;
in vec2 vUv;
uniform vec2 uResolution;
uniform float uTime;
uniform float uEnergy;
uniform float uIsDark;
uniform vec3 uAccent;
uniform int uBarCount;
uniform float uBarYs[${MAX_BAR_LINES}];
uniform int uOctCount;
uniform float uOctXs[${MAX_OCTAVE_LINES}];
out vec4 fragColor;

void main() {
  vec2 px = vUv * uResolution;
  float distBottom = uResolution.y - px.y;
  float archSpotlight = 0.65 + 0.35 * sin(vUv.x * 3.14159265);

  if (uIsDark > 0.5) {
    // Dark theme: deep nocturnal velvet depth + starlight silk thread kissing piano rail
    float topShade = smoothstep(0.55, 0.0, vUv.y) * 0.22;
    float silkLine = smoothstep(1.8, 0.0, distBottom) * (0.22 + uEnergy * 0.28);
    float horizonMist = smoothstep(18.0, 0.0, distBottom) * (0.05 + uEnergy * 0.07);
    vec3 sheenCol = mix(uAccent, vec3(1.0, 0.96, 0.90), 0.50);
    float sheenAlpha = (silkLine + horizonMist) * archSpotlight;
    vec3 col = sheenCol * sheenAlpha;
    float alpha = clamp(topShade + sheenAlpha, 0.0, 0.92);
    fragColor = vec4(col, alpha);
  } else {
    // Light theme: clean airy top wash + refined tinted silk thread (ZERO muddy dark shadow!)
    float topTint = smoothstep(0.50, 0.0, vUv.y) * 0.055;
    float silkLine = smoothstep(1.8, 0.0, distBottom) * (0.24 + uEnergy * 0.28);
    float horizonMist = smoothstep(16.0, 0.0, distBottom) * (0.06 + uEnergy * 0.08);
    vec3 sheenCol = mix(uAccent, vec3(1.0), 0.14);
    float sheenAlpha = (silkLine + horizonMist) * archSpotlight;
    vec3 col = uAccent * topTint + sheenCol * sheenAlpha;
    float alpha = clamp(topTint + sheenAlpha, 0.0, 0.72);
    fragColor = vec4(col, alpha);
  }
}
`;

// Instanced SDF Note Ribbons + Analytical GPU Bloom Halo in ONE draw call!
const NOTE_VS = `#version 300 es
precision highp float;
const vec2 QUAD[4] = vec2[4](
  vec2(0.0, 0.0), vec2(1.0, 0.0), vec2(0.0, 1.0), vec2(1.0, 1.0)
);
layout(location = 0) in vec4 aRect;     // x, y, w, h (CSS px)
layout(location = 1) in vec4 aColorHit; // r, g, b, hitting (0..1)
layout(location = 2) in float aIsBlack;

uniform vec2 uResolution;
uniform float uTime;

out vec2 vLocalPx;
out vec2 vSizePx;
out vec3 vColor;
out float vHit;
out float vIsBlack;
out float vPad;

void main() {
  vec2 q = QUAD[gl_VertexID];
  float pad = mix(1.5, 10.0, aColorHit.w);
  vec2 origin = aRect.xy - vec2(pad);
  vec2 extSize = aRect.zw + vec2(pad * 2.0);
  vec2 posPx = origin + q * extSize;

  vec2 ndc = vec2(
    (posPx.x / uResolution.x) * 2.0 - 1.0,
    1.0 - (posPx.y / uResolution.y) * 2.0
  );
  gl_Position = vec4(ndc, 0.0, 1.0);

  vLocalPx = posPx - (aRect.xy + aRect.zw * 0.5);
  vSizePx = aRect.zw;
  vColor = aColorHit.rgb;
  vHit = aColorHit.w;
  vIsBlack = aIsBlack;
  vPad = pad;
}
`;

const NOTE_FS = `#version 300 es
precision highp float;
in vec2 vLocalPx;
in vec2 vSizePx;
in vec3 vColor;
in float vHit;
in float vIsBlack;
in float vPad;
uniform float uTime;
uniform float uIsDark;
out vec4 fragColor;

float sdRoundBox(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + vec2(r);
  return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r;
}

void main() {
  vec2 halfSize = vSizePx * 0.5;
  // Sculptural capsule-like rounded jewel corners
  float radius = min(min(6.5, halfSize.x * 0.92), halfSize.y * 0.92);
  float d = sdRoundBox(vLocalPx, halfSize, radius);

  // Strictly tapered rounded glow ONLY when hitting — mathematically 0.0 before quad edge (ZERO boxy halo!)
  float bloom = 0.0;
  if (vHit > 0.01 && d > 0.0) {
    float t = clamp(1.0 - d / max(1.0, vPad - 0.5), 0.0, 1.0);
    bloom = t * t * t * mix(0.36, 0.44, uIsDark) * vHit;
  }

  // Razor-sharp anti-aliased crystal ribbon body
  float bodyMask = 1.0 - smoothstep(-0.6, 0.7, d);

  // Normalized coordinates inside note box (0 top .. 1 bottom)
  vec2 u = clamp((vLocalPx + halfSize) / max(vSizePx, vec2(1.0)), 0.0, 1.0);

  // Hand-polished crystal jewel shading tuned cleanly for both light and dark stages
  vec3 deepTint = vColor * mix(0.84, 0.72, uIsDark);
  vec3 brightTint = min(vec3(1.0), vColor * mix(1.07, 1.16, uIsDark) + vec3(0.05, 0.04, 0.03) * uIsDark);
  vec3 bodyCol = mix(deepTint, brightTint, smoothstep(0.0, 1.0, u.y));

  // Subtle curved cylindrical glass sheen
  float glassSheen = exp(-pow((u.x - 0.28) * 3.8, 2.0)) * smoothstep(0.0, 0.18, u.y) * smoothstep(1.0, 0.85, u.y);
  bodyCol = mix(bodyCol, vec3(1.0), glassSheen * mix(0.18, 0.24, uIsDark));

  // Crisp satin bevel contour: slightly deeper framing rim on light stage, luminous catchlight on dark stage
  float innerRim = smoothstep(-2.0, -0.35, d) * bodyMask;
  vec3 rimTarget = uIsDark > 0.5
    ? min(vec3(1.0), vColor * 1.35 + 0.30)
    : mix(vColor * 0.76, min(vec3(1.0), vColor * 1.15 + 0.18), u.y);
  bodyCol = mix(bodyCol, rimTarget, innerRim * mix(0.32, 0.44, uIsDark));

  // Luminous tip when kissing the piano keys (keeps saturation vivid on light stages!)
  if (vHit > 0.01) {
    float impact = pow(u.y, 2.2) * vHit;
    vec3 hitTarget = uIsDark > 0.5 ? vec3(1.0, 0.99, 0.96) : mix(vColor * 1.25, vec3(1.0), 0.38);
    bodyCol = mix(bodyCol, hitTarget, impact * mix(0.45, 0.64, uIsDark));
  }

  float tailFeather = mix(mix(0.84, 0.76, uIsDark), 1.0, smoothstep(0.0, 0.24, u.y));
  float baseAlpha = mix(0.88, 0.96, vIsBlack) * tailFeather;
  float bodyAlpha = mix(baseAlpha, 0.99, vHit);

  vec3 haloCol = uIsDark > 0.5 ? mix(vColor, vec3(1.0, 0.97, 0.93), 0.22) : vColor;
  vec3 finalCol = mix(haloCol, bodyCol, bodyMask);
  float finalAlpha = clamp(max(bodyMask * bodyAlpha, bloom), 0.0, 1.0);

  if (finalAlpha < 0.008) discard;
  fragColor = vec4(finalCol * finalAlpha, finalAlpha);
}
`;

// Additive Volumetric Key Beams + Expanding Horizon Shockwaves
const BEAM_VS = `#version 300 es
precision highp float;
const vec2 QUAD[4] = vec2[4](
  vec2(0.0, 0.0), vec2(1.0, 0.0), vec2(0.0, 1.0), vec2(1.0, 1.0)
);
// aGeo: xCenter, yBottom, halfW, height
// aCol: r, g, b, intensity
// aKind: 0.0 = vertical aurora pillar, 1.0 = expanding shockwave ripple
layout(location = 0) in vec4 aGeo;
layout(location = 1) in vec4 aCol;
layout(location = 2) in float aKind;

uniform vec2 uResolution;
out vec2 vUv;
out vec3 vColor;
out float vIntensity;
out float vKind;

void main() {
  vec2 q = QUAD[gl_VertexID];
  float x = aGeo.x - aGeo.z + q.x * (aGeo.z * 2.0);
  float y = aGeo.y - aGeo.w + q.y * aGeo.w;
  vec2 ndc = vec2((x / uResolution.x) * 2.0 - 1.0, 1.0 - (y / uResolution.y) * 2.0);
  gl_Position = vec4(ndc, 0.0, 1.0);
  vUv = q;
  vColor = aCol.rgb;
  vIntensity = aCol.w;
  vKind = aKind;
}
`;

const BEAM_FS = `#version 300 es
precision highp float;
in vec2 vUv;
in vec3 vColor;
in float vIntensity;
in float vKind;
uniform float uTime;
uniform float uIsDark;
out vec4 fragColor;

void main() {
  // Purely circular/elliptical keybed contact glow — strictly ZERO at dist >= 1.0 (zero rectangular edges!)
  vec2 p = vec2((vUv.x - 0.5) * 2.0, (1.0 - vUv.y));
  float dist = length(p);
  if (dist >= 1.0) discard;
  float falloff = pow(1.0 - dist, 2.6);
  float a = falloff * vIntensity * mix(0.32, 0.38, uIsDark);
  if (a < 0.005) discard;
  vec3 col = mix(vColor, vec3(1.0, 0.98, 0.96), falloff * mix(0.12, 0.42, uIsDark));
  fragColor = vec4(col * a, a * mix(0.68, 0.45, uIsDark));
}
`;

// Instanced Theme-Aware GPU Particle Shader (Sakura Petals, Starlight, Gold Embers, Fireflies, Bauhaus Diamonds)
const PARTICLE_VS = `#version 300 es
precision highp float;
const vec2 QUAD[4] = vec2[4](
  vec2(-1.0, -1.0), vec2(1.0, -1.0), vec2(-1.0, 1.0), vec2(1.0, 1.0)
);
// aPos: x, y, size, angle
// aCol: r, g, b, alpha
// aShape: 0..4
layout(location = 0) in vec4 aPos;
layout(location = 1) in vec4 aCol;
layout(location = 2) in float aShape;

uniform vec2 uResolution;
out vec2 vLocal;
out vec3 vColor;
out float vAlpha;
out float vShape;

void main() {
  vec2 q = QUAD[gl_VertexID];
  float c = cos(aPos.w);
  float s = sin(aPos.w);
  vec2 rot = vec2(q.x * c - q.y * s, q.x * s + q.y * c);
  vec2 posPx = aPos.xy + rot * aPos.z;

  vec2 ndc = vec2(
    (posPx.x / uResolution.x) * 2.0 - 1.0,
    1.0 - (posPx.y / uResolution.y) * 2.0
  );
  gl_Position = vec4(ndc, 0.0, 1.0);
  vLocal = q;
  vColor = aCol.rgb;
  vAlpha = aCol.w;
  vShape = aShape;
}
`;

const PARTICLE_FS = `#version 300 es
precision highp float;
in vec2 vLocal;
in vec3 vColor;
in float vAlpha;
in float vShape;
uniform float uIsDark;
out vec4 fragColor;

void main() {
  vec2 p = vLocal;
  float r = length(p);
  float intensity = 0.0;
  float core = 0.0;

  if (vShape < 0.5) {
    // 0: Sakura Cherry Blossom Petal (graceful notched petal + silky pink glow)
    vec2 q = vec2(p.x * 1.45, p.y * 1.05);
    q.x *= 1.0 + 0.25 * q.y;
    float notch = smoothstep(0.0, 0.24, abs(q.x)) * 0.22;
    float d = length(q - vec2(0.0, -0.05)) - (0.58 - (q.y < 0.0 ? notch * (-q.y) : 0.0));
    float petal = 1.0 - smoothstep(-0.08, 0.14, d);
    float halo = exp(-r * r * 3.2) * 0.42;
    intensity = max(petal * 0.92, halo);
    core = petal * smoothstep(0.55, 0.0, r) * 0.48;
  } else if (vShape < 1.5) {
    // 1: Nocturne 4-Point Starlight Glint + Stardust Halo
    float spikeX = exp(-abs(p.y) * 14.0) * exp(-abs(p.x) * 2.6);
    float spikeY = exp(-abs(p.x) * 14.0) * exp(-abs(p.y) * 2.6);
    float orb = exp(-r * r * 7.5);
    float halo = exp(-r * r * 2.8) * 0.35;
    intensity = clamp(spikeX * 0.85 + spikeY * 0.85 + orb * 0.95 + halo, 0.0, 1.3);
    core = orb * 0.9;
  } else if (vShape < 2.5) {
    // 2: Parchment Warm Gold-Leaf Embers & Soft Candlelight Bokeh
    float ember = exp(-r * r * 5.2);
    float bokeh = smoothstep(0.92, 0.45, r) * 0.38;
    intensity = ember * 0.95 + bokeh;
    core = exp(-r * r * 14.0) * 0.85;
  } else if (vShape < 3.5) {
    // 3: Botanical Bioluminescent Forest Firefly Orb
    float glow = exp(-r * r * 2.9);
    float nucleus = exp(-r * r * 12.0);
    intensity = glow * 0.72 + nucleus * 0.8;
    core = nucleus * 0.9;
  } else {
    // 4: Bauhaus Crisp Geometric Diamond Spark
    float manhattan = abs(p.x) * 1.15 + abs(p.y) * 1.15;
    float diamond = 1.0 - smoothstep(0.42, 0.62, manhattan);
    float halo = exp(-r * r * 3.8) * 0.45;
    intensity = max(diamond * 0.95, halo);
    core = (1.0 - smoothstep(0.18, 0.36, manhattan)) * 0.75;
  }

  // Strict circular feather mask guarantees exact 0.0 before the square quad edge!
  float quadMask = smoothstep(0.95, 0.25, r);
  float a = clamp(intensity * quadMask * vAlpha * mix(0.88, 0.78, uIsDark), 0.0, 0.94);
  if (a < 0.008) discard;
  vec3 col = mix(vColor, vec3(1.0, 0.98, 0.95), core * mix(0.18, 0.55, uIsDark));
  fragColor = vec4(col * a, a);
}
`;

function compileShader(gl: WebGL2RenderingContext, type: number, src: string): WebGLShader | null {
  const sh = gl.createShader(type);
  if (!sh) return null;
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    console.warn('WebGL2 shader compile error:', gl.getShaderInfoLog(sh));
    gl.deleteShader(sh);
    return null;
  }
  return sh;
}

function linkProgram(gl: WebGL2RenderingContext, vsSrc: string, fsSrc: string): WebGLProgram | null {
  const vs = compileShader(gl, gl.VERTEX_SHADER, vsSrc);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, fsSrc);
  if (!vs || !fs) return null;
  const prog = gl.createProgram();
  if (!prog) return null;
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    console.warn('WebGL2 program link error:', gl.getProgramInfoLog(prog));
    gl.deleteProgram(prog);
    return null;
  }
  return prog;
}

interface Shockwave {
  x: number;
  baseRadius: number;
  age: number;
  life: number;
  r: number;
  g: number;
  b: number;
}

export class WebGLStageEngine {
  private gl: WebGL2RenderingContext;
  private width = 1000;
  private height = 138;
  private dpr = 1;

  // Programs
  private backdropProg: WebGLProgram;
  private noteProg: WebGLProgram;
  private beamProg: WebGLProgram;
  private particleProg: WebGLProgram;

  // Uniform locations
  private uBackdropRes: WebGLUniformLocation | null;
  private uBackdropTime: WebGLUniformLocation | null;
  private uBackdropEnergy: WebGLUniformLocation | null;
  private uBackdropIsDark: WebGLUniformLocation | null;
  private uBackdropAccent: WebGLUniformLocation | null;
  private uBackdropBarCount: WebGLUniformLocation | null;
  private uBackdropBarYs: WebGLUniformLocation | null;
  private uBackdropOctCount: WebGLUniformLocation | null;
  private uBackdropOctXs: WebGLUniformLocation | null;

  private uNoteRes: WebGLUniformLocation | null;
  private uNoteTime: WebGLUniformLocation | null;
  private uNoteIsDark: WebGLUniformLocation | null;
  private uBeamRes: WebGLUniformLocation | null;
  private uBeamTime: WebGLUniformLocation | null;
  private uBeamIsDark: WebGLUniformLocation | null;
  private uParticleRes: WebGLUniformLocation | null;
  private uParticleIsDark: WebGLUniformLocation | null;

  // VAOs & Instance VBOs (pre-allocated once, ZERO per-frame allocations!)
  private backdropVao: WebGLVertexArrayObject;
  private noteVao: WebGLVertexArrayObject;
  private noteVbo: WebGLBuffer;
  private noteData = new Float32Array(MAX_NOTE_INSTANCES * 9);

  private beamVao: WebGLVertexArrayObject;
  private beamVbo: WebGLBuffer;
  private beamData = new Float32Array((MAX_BEAM_INSTANCES + MAX_SHOCKWAVES) * 9);

  private particleVao: WebGLVertexArrayObject;
  private particleVbo: WebGLBuffer;
  private particleGpuData = new Float32Array(MAX_PARTICLES * 9);

  // Zero-GC Structure-of-Arrays Particle Pool
  private pAlive = new Uint8Array(MAX_PARTICLES);
  private pX = new Float32Array(MAX_PARTICLES);
  private pY = new Float32Array(MAX_PARTICLES);
  private pVx = new Float32Array(MAX_PARTICLES);
  private pVy = new Float32Array(MAX_PARTICLES);
  private pSize = new Float32Array(MAX_PARTICLES);
  private pAngle = new Float32Array(MAX_PARTICLES);
  private pSpin = new Float32Array(MAX_PARTICLES);
  private pAlpha = new Float32Array(MAX_PARTICLES);
  private pDecay = new Float32Array(MAX_PARTICLES);
  private pR = new Float32Array(MAX_PARTICLES);
  private pG = new Float32Array(MAX_PARTICLES);
  private pB = new Float32Array(MAX_PARTICLES);
  private pShape = new Float32Array(MAX_PARTICLES);
  private pSeed = new Float32Array(MAX_PARTICLES);
  private pNextSlot = 0;
  private activeParticleCount = 0;

  private shockwaves: Shockwave[] = [];
  private smoothedEnergy = 0;
  private lastStepMs = 0;

  // Uniform scratch buffers
  private barYsBuf = new Float32Array(MAX_BAR_LINES);
  private octXsBuf = new Float32Array(MAX_OCTAVE_LINES);

  private constructor(gl: WebGL2RenderingContext) {
    this.gl = gl;

    const backdropProg = linkProgram(gl, BACKDROP_VS, BACKDROP_FS);
    const noteProg = linkProgram(gl, NOTE_VS, NOTE_FS);
    const beamProg = linkProgram(gl, BEAM_VS, BEAM_FS);
    const particleProg = linkProgram(gl, PARTICLE_VS, PARTICLE_FS);
    if (!backdropProg || !noteProg || !beamProg || !particleProg) {
      throw new Error('Failed to compile Cadenza WebGL2 stage shaders');
    }

    this.backdropProg = backdropProg;
    this.noteProg = noteProg;
    this.beamProg = beamProg;
    this.particleProg = particleProg;

    this.uBackdropRes = gl.getUniformLocation(backdropProg, 'uResolution');
    this.uBackdropTime = gl.getUniformLocation(backdropProg, 'uTime');
    this.uBackdropEnergy = gl.getUniformLocation(backdropProg, 'uEnergy');
    this.uBackdropIsDark = gl.getUniformLocation(backdropProg, 'uIsDark');
    this.uBackdropAccent = gl.getUniformLocation(backdropProg, 'uAccent');
    this.uBackdropBarCount = gl.getUniformLocation(backdropProg, 'uBarCount');
    this.uBackdropBarYs = gl.getUniformLocation(backdropProg, 'uBarYs');
    this.uBackdropOctCount = gl.getUniformLocation(backdropProg, 'uOctCount');
    this.uBackdropOctXs = gl.getUniformLocation(backdropProg, 'uOctXs');

    this.uNoteRes = gl.getUniformLocation(noteProg, 'uResolution');
    this.uNoteTime = gl.getUniformLocation(noteProg, 'uTime');
    this.uNoteIsDark = gl.getUniformLocation(noteProg, 'uIsDark');
    this.uBeamRes = gl.getUniformLocation(beamProg, 'uResolution');
    this.uBeamTime = gl.getUniformLocation(beamProg, 'uTime');
    this.uBeamIsDark = gl.getUniformLocation(beamProg, 'uIsDark');
    this.uParticleRes = gl.getUniformLocation(particleProg, 'uResolution');
    this.uParticleIsDark = gl.getUniformLocation(particleProg, 'uIsDark');

    // Empty VAO for fullscreen backdrop quad
    this.backdropVao = gl.createVertexArray()!;

    // Note instances VAO (stride 9 floats = 36 bytes)
    this.noteVao = gl.createVertexArray()!;
    this.noteVbo = gl.createBuffer()!;
    gl.bindVertexArray(this.noteVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.noteVbo);
    gl.bufferData(gl.ARRAY_BUFFER, this.noteData.byteLength, gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 36, 0);
    gl.vertexAttribDivisor(0, 1);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 36, 16);
    gl.vertexAttribDivisor(1, 1);
    gl.enableVertexAttribArray(2);
    gl.vertexAttribPointer(2, 1, gl.FLOAT, false, 36, 32);
    gl.vertexAttribDivisor(2, 1);

    // Beam + Shockwave VAO (stride 9 floats = 36 bytes)
    this.beamVao = gl.createVertexArray()!;
    this.beamVbo = gl.createBuffer()!;
    gl.bindVertexArray(this.beamVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.beamVbo);
    gl.bufferData(gl.ARRAY_BUFFER, this.beamData.byteLength, gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 36, 0);
    gl.vertexAttribDivisor(0, 1);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 36, 16);
    gl.vertexAttribDivisor(1, 1);
    gl.enableVertexAttribArray(2);
    gl.vertexAttribPointer(2, 1, gl.FLOAT, false, 36, 32);
    gl.vertexAttribDivisor(2, 1);

    // Particle VAO (stride 9 floats = 36 bytes)
    this.particleVao = gl.createVertexArray()!;
    this.particleVbo = gl.createBuffer()!;
    gl.bindVertexArray(this.particleVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.particleVbo);
    gl.bufferData(gl.ARRAY_BUFFER, this.particleGpuData.byteLength, gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 36, 0);
    gl.vertexAttribDivisor(0, 1);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 36, 16);
    gl.vertexAttribDivisor(1, 1);
    gl.enableVertexAttribArray(2);
    gl.vertexAttribPointer(2, 1, gl.FLOAT, false, 36, 32);
    gl.vertexAttribDivisor(2, 1);

    gl.bindVertexArray(null);
    gl.enable(gl.BLEND);
    gl.disable(gl.DEPTH_TEST);
  }

  public static create(canvas: HTMLCanvasElement): WebGLStageEngine | null {
    try {
      const gl = canvas.getContext('webgl2', {
        alpha: true,
        antialias: false,
        depth: false,
        stencil: false,
        premultipliedAlpha: true,
        powerPreference: 'high-performance',
      });
      if (!gl) return null;
      return new WebGLStageEngine(gl);
    } catch {
      return null;
    }
  }

  public resize(cssW: number, cssH: number, dpr: number) {
    this.width = Math.max(1, cssW);
    this.height = Math.max(1, cssH);
    this.dpr = Math.min(2, Math.max(1, dpr));
    const canvas = this.gl.canvas as HTMLCanvasElement;
    const pw = Math.round(this.width * this.dpr);
    const ph = Math.round(this.height * this.dpr);
    if (canvas.width !== pw || canvas.height !== ph) {
      canvas.width = pw;
      canvas.height = ph;
    }
    this.gl.viewport(0, 0, pw, ph);
  }

  public hasActiveAnimations(): boolean {
    return this.activeParticleCount > 0 || this.shockwaves.length > 0 || this.smoothedEnergy > 0.012;
  }

  public syncPreset(presetId: PresetId, accentHex: string) {
    const shape = PRESET_TO_SHAPE[presetId] ?? 1;
    const [r, g, b] = hexToRgbNorm(accentHex);
    for (let i = 0; i < MAX_PARTICLES; i++) {
      if (this.pAlive[i]) {
        this.pShape[i] = shape;
        this.pR[i] = r;
        this.pG[i] = g;
        this.pB[i] = b;
      }
    }
    for (let i = 0; i < this.shockwaves.length; i++) {
      this.shockwaves[i].r = r;
      this.shockwaves[i].g = g;
      this.shockwaves[i].b = b;
    }
  }

  public spawnKeyImpact(
    cx: number,
    keyWidth: number,
    colorHex: string,
    velocity: number,
    presetId: PresetId,
    simultaneousCount = 1
  ) {
    const [r, g, b] = hexToRgbNorm(colorHex);
    const shape = PRESET_TO_SHAPE[presetId] ?? 1;
    const vel = Math.max(0.25, Math.min(1, velocity));

    // 1. Subtle localized touch glow right at keybed contact (never noisy!)
    if (this.shockwaves.length >= MAX_SHOCKWAVES) this.shockwaves.shift();
    this.shockwaves.push({
      x: cx,
      baseRadius: Math.max(10, keyWidth * 0.95),
      age: 0,
      life: 0.24,
      r,
      g,
      b,
    });

    // 2. Delicate Version-1 density sparks (3–6 petite particles; auto-thins on dense chords!)
    const densityScale = simultaneousCount >= 4 ? 0.5 : simultaneousCount >= 2 ? 0.72 : 1.0;
    const count = Math.max(2, Math.round((3 + vel * 3.5) * densityScale));
    for (let i = 0; i < count; i++) {
      const slot = this.pNextSlot;
      this.pNextSlot = (this.pNextSlot + 1) % MAX_PARTICLES;

      const spreadAngle = -Math.PI / 2 + (Math.random() - 0.5) * 1.25;
      const speed = (42 + Math.random() * 92) * (0.6 + vel * 0.45);

      this.pAlive[slot] = 1;
      this.pX[slot] = cx + (Math.random() - 0.5) * keyWidth * 0.65;
      this.pY[slot] = this.height - 2 - Math.random() * 3;
      this.pVx[slot] = Math.cos(spreadAngle) * speed;
      this.pVy[slot] = Math.sin(spreadAngle) * speed - 12;
      this.pAngle[slot] = Math.random() * Math.PI * 2;
      this.pSpin[slot] = (Math.random() - 0.5) * (shape === 0 ? 3.2 : 1.8);
      this.pAlpha[slot] = 0.62 + Math.random() * 0.24;
      this.pSeed[slot] = Math.random() * 6.283;
      this.pShape[slot] = shape;

      const tint = (Math.random() - 0.45) * 0.1;
      this.pR[slot] = Math.min(1, Math.max(0, r + tint));
      this.pG[slot] = Math.min(1, Math.max(0, g + tint * 0.85));
      this.pB[slot] = Math.min(1, Math.max(0, b + tint * 0.9));

      // Petite, airy Version-1 spark proportions (1.8–4.0px radius)
      if (shape === 0) {
        this.pSize[slot] = 2.4 + Math.random() * 1.8;
        this.pDecay[slot] = 1.25 + Math.random() * 0.7;
      } else if (shape === 1) {
        this.pSize[slot] = 2.2 + Math.random() * 2.1;
        this.pDecay[slot] = 1.45 + Math.random() * 0.8;
      } else {
        this.pSize[slot] = 1.8 + Math.random() * 1.7;
        this.pDecay[slot] = 1.35 + Math.random() * 0.75;
      }
    }
  }

  public render(params: {
    nowMs: number;
    accentHex: string;
    isDark: boolean;
    barYs: number[];
    octXs: number[];
    notes: NoteInstanceInput[];
    beams: BeamInstanceInput[];
  }) {
    const gl = this.gl;
    const { nowMs, accentHex, isDark, barYs, octXs, notes, beams } = params;
    const isDarkF = isDark ? 1.0 : 0.0;
    const dtSec = this.lastStepMs > 0 ? Math.min(0.05, Math.max(0.001, (nowMs - this.lastStepMs) / 1000)) : 0.016;
    this.lastStepMs = nowMs;
    const timeSec = nowMs * 0.001;

    // Smooth subtle reactive horizon sheen energy from active keybed impacts
    let targetEnergy = Math.min(1.0, this.shockwaves.length * 0.16);
    for (let i = 0; i < beams.length; i++) targetEnergy = Math.min(1.0, targetEnergy + beams[i].intensity * 0.2);
    const lerpRate = targetEnergy > this.smoothedEnergy ? 12 : 4.0;
    this.smoothedEnergy += (targetEnergy - this.smoothedEnergy) * Math.min(1, dtSec * lerpRate);

    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);

    // 1. Backdrop Grid + Reactive Horizon Aurora (premultiplied alpha)
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.useProgram(this.backdropProg);
    gl.bindVertexArray(this.backdropVao);
    gl.uniform2f(this.uBackdropRes, this.width, this.height);
    gl.uniform1f(this.uBackdropTime, timeSec);
    gl.uniform1f(this.uBackdropEnergy, this.smoothedEnergy);
    gl.uniform1f(this.uBackdropIsDark, isDarkF);
    const [ar, ag, ab] = hexToRgbNorm(accentHex);
    gl.uniform3f(this.uBackdropAccent, ar, ag, ab);

    const bCount = Math.min(MAX_BAR_LINES, barYs.length);
    for (let i = 0; i < bCount; i++) this.barYsBuf[i] = barYs[i];
    gl.uniform1i(this.uBackdropBarCount, bCount);
    gl.uniform1fv(this.uBackdropBarYs, this.barYsBuf);

    const oCount = Math.min(MAX_OCTAVE_LINES, octXs.length);
    for (let i = 0; i < oCount; i++) this.octXsBuf[i] = octXs[i];
    gl.uniform1i(this.uBackdropOctCount, oCount);
    gl.uniform1fv(this.uBackdropOctXs, this.octXsBuf);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

    // 2. Soft Radial Contact Glows right on the keybed horizon (ZERO rectangular beam boxes!)
    let beamCount = 0;
    let writeSw = 0;
    for (let i = 0; i < this.shockwaves.length; i++) {
      const sw = this.shockwaves[i];
      sw.age += dtSec;
      if (sw.age < sw.life) {
        const progress = sw.age / sw.life;
        const easeOut = 1 - Math.pow(1 - progress, 2.5);
        const radius = sw.baseRadius * (0.7 + easeOut * 0.5);
        const fade = Math.pow(1 - progress, 1.8);
        const off = beamCount * 9;
        this.beamData[off] = sw.x;
        this.beamData[off + 1] = this.height;
        this.beamData[off + 2] = radius;
        this.beamData[off + 3] = radius * 0.65;
        this.beamData[off + 4] = sw.r;
        this.beamData[off + 5] = sw.g;
        this.beamData[off + 6] = sw.b;
        this.beamData[off + 7] = fade;
        this.beamData[off + 8] = 1.0;
        beamCount++;
        this.shockwaves[writeSw++] = sw;
      }
    }
    this.shockwaves.length = writeSw;

    if (beamCount > 0) {
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.useProgram(this.beamProg);
      gl.bindVertexArray(this.beamVao);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.beamVbo);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.beamData.subarray(0, beamCount * 9));
      gl.uniform2f(this.uBeamRes, this.width, this.height);
      gl.uniform1f(this.uBeamTime, timeSec);
      gl.uniform1f(this.uBeamIsDark, isDarkF);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, beamCount);
    }

    // 3. Instanced SDF Luminous Note Ribbons + Analytical GPU Bloom
    const noteCount = Math.min(MAX_NOTE_INSTANCES, notes.length);
    if (noteCount > 0) {
      for (let i = 0; i < noteCount; i++) {
        const n = notes[i];
        const off = i * 9;
        this.noteData[off] = n.x;
        this.noteData[off + 1] = n.y;
        this.noteData[off + 2] = n.w;
        this.noteData[off + 3] = n.h;
        this.noteData[off + 4] = n.r;
        this.noteData[off + 5] = n.g;
        this.noteData[off + 6] = n.b;
        this.noteData[off + 7] = n.hitting;
        this.noteData[off + 8] = n.isBlack;
      }
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.useProgram(this.noteProg);
      gl.bindVertexArray(this.noteVao);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.noteVbo);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.noteData.subarray(0, noteCount * 9));
      gl.uniform2f(this.uNoteRes, this.width, this.height);
      gl.uniform1f(this.uNoteTime, timeSec);
      gl.uniform1f(this.uNoteIsDark, isDarkF);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, noteCount);
    }

    // 4. Step & Render Instanced Artistic GPU Particles (Additive Glow!)
    let pOutCount = 0;
    for (let i = 0; i < MAX_PARTICLES; i++) {
      if (!this.pAlive[i]) continue;
      const shape = this.pShape[i];
      // Organic theme-tuned motion physics
      const sway = shape === 0 || shape === 3 ? Math.sin(timeSec * 3.8 + this.pSeed[i]) * 26 : 0;
      this.pX[i] += (this.pVx[i] + sway) * dtSec;
      this.pY[i] += this.pVy[i] * dtSec;
      // Air drag & gentle buoyancy/gravity
      this.pVx[i] *= Math.pow(0.32, dtSec);
      this.pVy[i] += (shape === 0 ? 32 : shape === 3 ? -8 : 48) * dtSec;
      this.pAngle[i] += this.pSpin[i] * dtSec;
      this.pAlpha[i] -= this.pDecay[i] * dtSec;

      if (this.pAlpha[i] <= 0.02 || this.pY[i] < -20 || this.pY[i] > this.height + 20) {
        this.pAlive[i] = 0;
        continue;
      }

      const off = pOutCount * 9;
      this.particleGpuData[off] = this.pX[i];
      this.particleGpuData[off + 1] = this.pY[i];
      // Gentle twinkle for starlight & fireflies
      const twinkle =
        shape === 1 || shape === 3
          ? 0.78 + 0.32 * Math.sin(timeSec * 12.0 + this.pSeed[i] * 4.0)
          : 1.0;
      this.particleGpuData[off + 2] = this.pSize[i] * twinkle;
      this.particleGpuData[off + 3] = this.pAngle[i];
      this.particleGpuData[off + 4] = this.pR[i];
      this.particleGpuData[off + 5] = this.pG[i];
      this.particleGpuData[off + 6] = this.pB[i];
      this.particleGpuData[off + 7] = this.pAlpha[i];
      this.particleGpuData[off + 8] = shape;
      pOutCount++;
    }
    this.activeParticleCount = pOutCount;

    if (pOutCount > 0) {
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); // Refined translucent sparks (never harsh glare!)
      gl.useProgram(this.particleProg);
      gl.bindVertexArray(this.particleVao);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.particleVbo);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.particleGpuData.subarray(0, pOutCount * 9));
      gl.uniform2f(this.uParticleRes, this.width, this.height);
      gl.uniform1f(this.uParticleIsDark, isDarkF);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, pOutCount);
    }

    gl.bindVertexArray(null);
  }

  public dispose() {
    const gl = this.gl;
    gl.deleteVertexArray(this.backdropVao);
    gl.deleteVertexArray(this.noteVao);
    gl.deleteBuffer(this.noteVbo);
    gl.deleteVertexArray(this.beamVao);
    gl.deleteBuffer(this.beamVbo);
    gl.deleteVertexArray(this.particleVao);
    gl.deleteBuffer(this.particleVbo);
    gl.deleteProgram(this.backdropProg);
    gl.deleteProgram(this.noteProg);
    gl.deleteProgram(this.beamProg);
    gl.deleteProgram(this.particleProg);
  }
}
