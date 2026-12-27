// The colour grade and the film grain of the 3D look pass (post.tsx). Both are small shader effects made
// in code, after tone mapping: a grade (white balance, contrast S-curve, lift/gain, saturation and a
// teal-shadow / warm-highlight split) and a grain seeded by the frame number, so the same frame always
// gives the same pixels (postprocessing's Noise effect is random per call, never use it here).
import { BlendFunction, Effect } from "postprocessing";
import * as THREE from "three";

export type Grade = {
  /** S-curve strength (0 = none, 0.15 = a gentle lift for AgX's flat curve, negative flattens) */
  contrast: number;
  /** 1 = unchanged */
  saturation: number;
  /** white balance: + warmer (amber), − cooler (blue) */
  warmth: number;
  /** + greener, − more magenta */
  tint: number;
  /** split toning: teal shadows, warm highlights (0 = off, 1 = the default amount) */
  split: number;
  /** raises the blacks (0..0.05) */
  lift: number;
  /** highlight gain (1 = unchanged) */
  gain: number;
};

export const GRADES = {
  /** the studio look: AgX's flatter curve lifted back to punchy, a touch warm, a light split */
  studio: { contrast: 0.4, saturation: 1.15, warmth: 0.08, tint: 0, split: 0.8, lift: -0.01, gain: 1.02 },
  /** documentary / disaster: cooler, grittier, less colour, firmer blacks */
  doc: { contrast: 0.45, saturation: 0.9, warmth: -0.12, tint: 0.03, split: 1.1, lift: 0, gain: 1 },
  /** night: cold, deep blues, warm practicals kept by the split */
  night: { contrast: 0.42, saturation: 1.08, warmth: -0.22, tint: -0.02, split: 1.4, lift: -0.008, gain: 1.03 },
  /** daylight (DayStage): a clean sunny grade, warm highlights, sky kept blue (firmer since 2026-12-27: the sets
   * read grey and hazy on a phone) */
  day: { contrast: 0.44, saturation: 1.24, warmth: 0.07, tint: 0.01, split: 0.6, lift: -0.012, gain: 1.02 },
  /** no grade */
  none: { contrast: 0, saturation: 1, warmth: 0, tint: 0, split: 0, lift: 0, gain: 1 },
} as const satisfies Record<string, Grade>;

export type GradeName = keyof typeof GRADES;
export type GradeSpec = GradeName | (Partial<Grade> & { base?: GradeName });

export function resolveGrade(g: GradeSpec | undefined, fallback: GradeName = "studio"): Grade {
  if (!g) return GRADES[fallback];
  if (typeof g === "string") return GRADES[g] ?? GRADES[fallback];
  const { base, ...rest } = g;
  return { ...GRADES[base ?? fallback], ...rest };
}

const GRADE_FRAG = /* glsl */ `
uniform float contrast;
uniform float saturation;
uniform vec3 balance;
uniform float split;
uniform float lift;
uniform float gain;
void mainImage(const in vec4 inputColor, const in vec2 uv, out vec4 outputColor) {
  // grade in a display-like (gamma 2.2) space, so the curve acts on what the eye sees
  vec3 c = pow(max(inputColor.rgb, vec3(0.0)), vec3(1.0 / 2.2));
  c *= balance;
  vec3 s = clamp(c, 0.0, 1.0);
  vec3 curve = s * s * (3.0 - 2.0 * s);
  c = contrast >= 0.0 ? mix(c, curve, contrast) : mix(c, vec3(0.5), -contrast);
  c = c * gain + lift * (1.0 - c);
  float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
  c = mix(vec3(l), c, saturation);
  float w = smoothstep(0.05, 0.95, l);
  c += split * ((1.0 - w) * (1.0 - w) * vec3(-0.018, 0.006, 0.028) + w * w * vec3(0.026, 0.008, -0.022));
  c = clamp(c, 0.0, 1.0);
  outputColor = vec4(pow(c, vec3(2.2)), inputColor.a);
}`;

export class GradeEffect extends Effect {
  constructor() {
    super("GradeEffect", GRADE_FRAG, {
      blendFunction: BlendFunction.NORMAL,
      uniforms: new Map<string, THREE.Uniform>([
        ["contrast", new THREE.Uniform(0)],
        ["saturation", new THREE.Uniform(1)],
        ["balance", new THREE.Uniform(new THREE.Vector3(1, 1, 1))],
        ["split", new THREE.Uniform(0)],
        ["lift", new THREE.Uniform(0)],
        ["gain", new THREE.Uniform(1)],
      ]),
    });
  }
  set(g: Grade): void {
    const u = this.uniforms;
    u.get("contrast")!.value = g.contrast;
    u.get("saturation")!.value = g.saturation;
    (u.get("balance")!.value as THREE.Vector3).set(1 + g.warmth * 0.07, 1 + g.tint * 0.04, 1 - g.warmth * 0.07);
    u.get("split")!.value = g.split;
    u.get("lift")!.value = g.lift;
    u.get("gain")!.value = g.gain;
  }
}

// Dave Hoskins' hash (no sin: the same result on every GPU and in software GL); the frame shifts the
// sample point, so grain moves from frame to frame yet frame N is always the same
const GRAIN_FRAG = /* glsl */ `
uniform float amount;
uniform float seed;
float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}
void mainImage(const in vec4 inputColor, const in vec2 uv, out vec4 outputColor) {
  if (amount <= 0.0) { outputColor = inputColor; return; }
  vec2 p = floor(uv * resolution) + vec2(mod(seed * 113.0, 1999.0), mod(seed * 71.0, 1993.0));
  float n = (hash12(p) + hash12(p + 17.0)) - 1.0;
  vec3 d = pow(max(inputColor.rgb, vec3(0.0)), vec3(1.0 / 2.2));
  float l = dot(d, vec3(0.2126, 0.7152, 0.0722));
  // strongest in the mid-tones, as on film; none in pure black or white
  float m = 4.0 * l * (1.0 - l) * 0.75 + 0.25;
  d = clamp(d + n * amount * m, 0.0, 1.0);
  outputColor = vec4(pow(d, vec3(2.2)), inputColor.a);
}`;

export class GrainEffect extends Effect {
  constructor() {
    super("GrainEffect", GRAIN_FRAG, {
      blendFunction: BlendFunction.NORMAL,
      uniforms: new Map<string, THREE.Uniform>([["amount", new THREE.Uniform(0.035)], ["seed", new THREE.Uniform(0)]]),
    });
  }
  set(amount: number, frame: number): void {
    this.uniforms.get("amount")!.value = amount;
    this.uniforms.get("seed")!.value = Math.max(0, frame) % 997;
  }
}
