// Nature (2026-12-27, Kaise Chalta Hai): what the big structures stand against. Water, rock and cut soil used to be flat
// blue with scratches, contour stripes and camouflage; these are lit surfaces computed in the shader in METRES of world
// space, so they need no UVs, never tile and keep their size on any geometry.
//
//   <RiverSurface size={[200, 80]} at={[0, 0, 0]} t={f / fps} flow={[2.5, 0]} wave={0.5} scale={9} foam={0.35} murk={0.7}
//     foamAt={[[0, 0, 4]]} />                          a river breaking round a 4 m pillar
//   <mesh material={rockMaterial({ tint: "#8d857a", scale: 6 })} />     any geometry; on moving things `space: "object"`
//   <mesh material={earthMaterial({ top: 0, layers: EARTH.alluvial })} />    the flat cut face of the ground
//   <WaterBurst at={[0, 0, 0]} t={sec} size={8} />     a splash about 8 m high, t seconds after the impact
//   <Inrush at={[0, 6, 0]} dir={[1, 0, 0]} t={sec} speed={9} radius={0.6} floorY={0} />   water pouring out of a hole
//   <Debris kind="concrete" at={[0, 12, 0]} t={sec} floorY={0} />       chunks breaking off, falling, settling
//
// Pure functions of their props: `t` is seconds and comes from the caller's frame; scatter is seeded. World noise swims
// over a thing that moves, so a moving rock takes `space: "object"`. Heights of splashes follow real gravity, which is
// what makes a big one look big: slow it only on purpose, by scaling `t`.
import React, { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { random } from "remotion";
import type { V3 } from "./stage";

const TAU = Math.PI * 2;
const G = 9.81;
const cl = (x: number) => Math.min(1, Math.max(0, x));
const sm = (a: number, b: number, x: number) => { const k = cl((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
type Uniforms = Record<string, THREE.IUniform>;

// ---- shared GLSL ---------------------------------------------------------------------------------------------------

/** noise with its own slope, (value 0..1, gradient): one call gives both a colour and a bump */
const NOISE = `
  float natHash(vec3 p) { p = fract(p * vec3(0.1031, 0.1030, 0.0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
  float natHash2(vec2 q) { vec3 p = fract(q.xyx * 0.1031); p += dot(p, p.yzx + 33.33); return fract((p.x + p.y) * p.z); }
  vec3 natH3(vec3 p) { p = fract(p * vec3(0.1031, 0.1030, 0.0973)); p += dot(p, p.yxz + 33.33); return fract((p.xxy + p.yxx) * p.zyx); }
  vec4 natN(vec3 x) {
    vec3 i = floor(x), w = fract(x);
    vec3 u = w * w * w * (w * (w * 6.0 - 15.0) + 10.0), du = 30.0 * w * w * (w * (w - 2.0) + 1.0);
    float a = natHash(i), b = natHash(i + vec3(1,0,0)), c = natHash(i + vec3(0,1,0)), d = natHash(i + vec3(1,1,0));
    float e = natHash(i + vec3(0,0,1)), f = natHash(i + vec3(1,0,1)), g = natHash(i + vec3(0,1,1)), h = natHash(i + vec3(1,1,1));
    float k1 = b - a, k2 = c - a, k3 = e - a, k4 = a - b - c + d, k5 = a - c - e + g, k6 = a - b - e + f, k7 = -a + b + c - d + e - f - g + h;
    return vec4(a + k1*u.x + k2*u.y + k3*u.z + k4*u.x*u.y + k5*u.y*u.z + k6*u.z*u.x + k7*u.x*u.y*u.z,
      du * vec3(k1 + k4*u.y + k6*u.z + k7*u.y*u.z, k2 + k5*u.z + k4*u.x + k7*u.z*u.x, k3 + k6*u.x + k5*u.y + k7*u.x*u.y));
  }
  vec3 natN2(vec2 x) {
    vec2 i = floor(x), w = fract(x);
    vec2 u = w * w * w * (w * (w * 6.0 - 15.0) + 10.0), du = 30.0 * w * w * (w * (w - 2.0) + 1.0);
    float a = natHash2(i), b = natHash2(i + vec2(1,0)), c = natHash2(i + vec2(0,1)), d = natHash2(i + vec2(1,1));
    return vec3(a + (b-a)*u.x + (c-a)*u.y + (a-b-c+d)*u.x*u.y, du * (vec2(b-a, c-a) + (a-b-c+d) * u.yx));
  }
  // grain fades out before it gets smaller than a pixel, so it never shimmers as the camera moves
  float natFade(float cells) { return 1.0 - smoothstep(0.25, 0.8, cells); }`;

/** bend `normal` by a surface slope given in metres per metre of `vNatP` */
const BUMP = `
  vec3 natBump(vec3 n, vec3 slope, vec3 p, vec3 vp, float face) {
    vec3 sx = dFdx(vp), sy = dFdy(vp);
    float hx = dot(slope, dFdx(p)), hy = dot(slope, dFdy(p));
    vec3 r1 = cross(sy, n), r2 = cross(n, sx);
    float det = dot(sx, r1) * face;
    vec3 nb = abs(det) * n - sign(det) * (hx * r1 + hy * r2);
    float nl = length(nb);
    return nl > 0.0 ? nb / nl : n;
  }`;

/** vNatP, the point in metres: in the world, or (NAT_OBJECT) in the thing's own unscaled frame, different per instance */
const WORLD_VERT = `
  {
    mat4 natM = modelMatrix;
    #ifdef USE_INSTANCING
      natM = modelMatrix * instanceMatrix;
    #endif
    #ifdef NAT_OBJECT
      vNatP = transformed * vec3(length(natM[0].xyz), length(natM[1].xyz), length(natM[2].xyz));
      #ifdef USE_INSTANCING
        vNatP += 7.3 * float(gl_InstanceID % 64);
      #endif
    #else
      vNatP = (natM * vec4(transformed, 1.0)).xyz;
    #endif
  }`;

type Shader = Parameters<THREE.Material["onBeforeCompile"]>[0];
/** put GLSL after a three chunk */
const after = (src: string, chunk: string, code: string) => src.replace(`#include <${chunk}>`, `#include <${chunk}>\n${code}`);

/** a solid ground material: `surface` sets natCol (colour, starts as the tint), natSlope and natRough from vNatP */
function solid(m: THREE.MeshStandardMaterial, name: string, u: Uniforms, decl: string, surface: string, object: boolean): THREE.MeshStandardMaterial {
  // three reads `defines` on every material; its typings only declare it on ShaderMaterial
  if (object) { const d = m as unknown as { defines?: Record<string, string> }; d.defines = { ...d.defines, NAT_OBJECT: "" }; }
  m.onBeforeCompile = (sh: Shader) => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = after(after(sh.vertexShader, "common", "varying vec3 vNatP;"), "project_vertex", WORLD_VERT);
    sh.fragmentShader = after(after(sh.fragmentShader, "common", `varying vec3 vNatP;\n${NOISE}\n${BUMP}\n${decl}`), "normal_fragment_maps", `
      {
        vec3 natCol = diffuseColor.rgb, natSlope = vec3(0.0);
        float natRough = roughnessFactor;
        vec3 natUp = inverseTransformDirection(normal, viewMatrix);
        vec3 natPx3 = fwidth(vNatP);
        float natPx = max(natPx3.x, max(natPx3.y, natPx3.z));
        ${surface}
        diffuseColor.rgb = natCol;
        roughnessFactor = clamp(natRough, 0.08, 1.0);
        normal = natBump(normal, natSlope, vNatP, -vViewPosition, faceDirection);
      }`);
  };
  m.customProgramCacheKey = () => `nature|${name}|${object ? 1 : 0}`;
  // three's own clone drops the shader hook; a fade clones a material before fading it
  m.clone = () => solid(new THREE.MeshStandardMaterial().copy(m), name, u, decl, surface, object) as never;
  m.userData.finished = true;   // materials.ts `finish` adds UV maps, which these don't use
  return m;
}

/** a clone that keeps its shader hook (three's own drops it): the look of `m` on a freshly made `to` */
function like<M extends THREE.Material>(m: M, to: M): M {
  to.opacity = m.opacity; to.transparent = m.transparent; to.depthWrite = m.depthWrite; to.side = m.side;
  (to as unknown as { color: THREE.Color }).color.copy((m as unknown as { color: THREE.Color }).color);
  return to;
}

const cache = new Map<string, THREE.MeshStandardMaterial>();
const cached = (key: string, make: () => THREE.MeshStandardMaterial) => {
  let m = cache.get(key);
  if (!m) cache.set(key, (m = make()));
  return m;
};
const snap = (x: number, n = 20) => Math.round(cl(x) * n) / n;

// ---- rock ----------------------------------------------------------------------------------------------------------

export type RockOptions = {
  /** the rock's main colour */
  tint?: string;
  /** metres across one broad patch; joints are about a third of it (a cliff 8-15, a boulder 1-2) */
  scale?: number;
  /** 0..1 wet: darker and shinier */
  wet?: number;
  /** world height below which the rock is wet (a waterline); needs `space: "world"` */
  wetBelow?: number;
  /** 0..1 how broken: joints, crevices and tilted faces (0 = smooth, like concrete; default 0.6) */
  cracks?: number;
  /** 0..1 pale dust on faces that look up */
  dust?: number;
  /** relief strength, 1 = normal */
  bump?: number;
  seed?: number;
  /** "object" on anything that moves or spins, or the pattern swims over it */
  space?: "world" | "object";
  side?: THREE.Side;
  opacity?: number;
  /** multiply the geometry's own vertex colours */
  vertexColors?: boolean;
};

const ROCK_DECL = `
  uniform float uRkScale, uRkWet, uRkWetY, uRkCracks, uRkDust, uRkBump; uniform vec3 uRkSeed;
  // broken blocks: distance to the joint between the two nearest, and which block this is
  float natBlocks(vec3 x, out vec3 id) {
    vec3 b = floor(x - 0.5); float d1 = 9.0, d2 = 9.0; id = b;
    for (int k = 0; k < 2; k++) for (int j = 0; j < 2; j++) for (int i = 0; i < 2; i++) {
      vec3 c = b + vec3(float(i), float(j), float(k));
      vec3 r = c + 0.5 + 0.56 * (natH3(c) - 0.5) - x;
      float d = dot(r, r);
      if (d < d1) { d2 = d1; d1 = d; id = c; } else if (d < d2) d2 = d;
    }
    return sqrt(d2) - sqrt(d1);
  }`;
const ROCK_SURFACE = `
  vec3 p = vNatP / uRkScale + uRkSeed; float px = natPx / uRkScale;
  vec4 broad = natN(p * 0.9), mid = natN(p * 2.6 + 7.7), fine = natN(p * 9.0 + 3.1);
  float ff = natFade(px * 9.0), fg = natFade(px * 30.0);
  float grain = mix(0.5, natN(p * 30.0).x, fg);
  // joints: blocks wider than tall, their edges bent by the noise so no grid shows
  vec3 id; float je = natBlocks(p * vec3(1.5, 2.2, 1.5) + 0.9 * (broad.yzw * 0.4 + mid.yzw * 0.25), id);
  vec3 tone = natH3(id + 19.0);
  float jf = uRkCracks * natFade(px * 4.0);
  float open = smoothstep(0.35, 0.7, natN(p * 1.7 + 31.0).x);          // a joint opens in places, closes in others
  float crev = jf * (1.0 - smoothstep(0.0, 0.03 + 0.06 * open + px * 3.0, je)) * (0.15 + 0.85 * open * open);
  // broad soft patches, warm to cool, never far from the tint
  natCol *= mix(vec3(0.84, 0.82, 0.80), vec3(1.13, 1.13, 1.12), smoothstep(0.2, 0.8, 0.65 * broad.x + 0.35 * mid.x));
  natCol *= 1.0 + 0.14 * jf * (tone.x - 0.5);
  natCol *= 0.93 + 0.14 * mix(0.5, fine.x, ff) * (0.6 + 0.8 * grain);
  natCol *= 1.0 - 0.3 * smoothstep(0.42, 0.16, mid.x);                 // hollows hold shade
  natCol *= 1.0 - 0.4 * crev;   // calm: a crevice is a shade, never an outline (2026-12-28 stills)
  natSlope = uRkBump * (0.16 * broad.yzw + 0.2 * mid.yzw + 0.16 * ff * fine.yzw + 0.5 * jf * (tone - 0.5));
  float up = smoothstep(0.35, 0.9, natUp.y + 0.25 * (mid.x - 0.5));
  natCol = mix(natCol, mix(natCol, vec3(0.62, 0.56, 0.47), 0.55), uRkDust * up * (1.0 - crev));
  float wet = max(uRkWet, 1.0 - smoothstep(uRkWetY - 0.04 * uRkScale, uRkWetY + 0.06 * uRkScale, vNatP.y + 0.12 * uRkScale * (mid.x - 0.5)));
  natCol *= mix(1.0, 0.56, wet);
  natRough = mix(0.9 + 0.08 * grain, 0.34 + 0.25 * mid.x, wet);`;

/** natural rock (see the file head): broad soft patches, broken joints with dark crevices, dust on top. Cached. */
export function rockMaterial(o: RockOptions = {}): THREE.MeshStandardMaterial {
  const { tint = "#8b8378", scale = 6, wetBelow = -1e4, cracks = 0.6, dust = 0.6, bump = 1, seed = 0, space = "world", side = THREE.FrontSide, vertexColors = false } = o;
  const wet = snap(o.wet ?? 0), opacity = snap(o.opacity ?? 1);
  return cached(["rock", tint, scale, wet, wetBelow, cracks, dust, bump, seed, space, side, opacity, vertexColors].join("|"), () =>
    solid(new THREE.MeshStandardMaterial({ color: tint, roughness: 0.92, metalness: 0, envMapIntensity: 0.6, side, vertexColors, transparent: opacity < 1, opacity }), "rock", {
      uRkScale: { value: scale }, uRkWet: { value: wet }, uRkWetY: { value: wetBelow }, uRkCracks: { value: cracks }, uRkDust: { value: dust }, uRkBump: { value: bump },
      uRkSeed: { value: new THREE.Vector3(random(`rk${seed}x`) * 60, random(`rk${seed}y`) * 60, random(`rk${seed}z`) * 60) },
    }, ROCK_DECL, ROCK_SURFACE, space === "object"));
}

// ---- cut ground ----------------------------------------------------------------------------------------------------

/** one layer of the ground; `depth` is how far below `top` it ENDS, in metres (the last one runs on down) */
export type EarthLayer = { name?: string; color: string; depth: number };
export type EarthOptions = {
  /** 1 to 5 layers, from the top down */
  layers?: EarthLayer[];
  /** world height of the ground surface */
  top?: number;
  /** metres over which the ground gets fully darker and damper (default: the last layer's depth) */
  depth?: number;
  /** 0..1 damp all over */
  wet?: number;
  /** how far the borders wander up and down, metres (default 3% of `depth`) */
  wave?: number;
  /** 0..1 how many stones */
  stones?: number;
  /** a stone's size in metres (default 1.2% of `depth`, at least 6 cm) */
  stone?: number;
  seed?: number;
  side?: THREE.Side;
};

/** ready grounds: river plain, Himalayan slope, Deccan trap, seabed */
export const EARTH = {
  alluvial: [{ name: "topsoil", color: "#6d5238", depth: 1.2 }, { name: "silt", color: "#a98a62", depth: 6 }, { name: "sand", color: "#bfa377", depth: 14 }, { name: "clay", color: "#8f7458", depth: 30 }],
  hill: [{ name: "topsoil", color: "#5f4a35", depth: 0.8 }, { name: "scree", color: "#94826b", depth: 6 }, { name: "weathered rock", color: "#8a7f71", depth: 16 }, { name: "rock", color: "#777069", depth: 40 }],
  deccan: [{ name: "black soil", color: "#4a3f36", depth: 2 }, { name: "murum", color: "#9a6b49", depth: 7 }, { name: "weathered basalt", color: "#786c60", depth: 15 }, { name: "basalt", color: "#5f5b57", depth: 35 }],
  seabed: [{ name: "mud", color: "#6f675a", depth: 4 }, { name: "clay", color: "#877a66", depth: 12 }, { name: "weathered basalt", color: "#746b61", depth: 20 }, { name: "basalt", color: "#5d5956", depth: 40 }],
} satisfies Record<string, EarthLayer[]>;

const EARTH_DECL = `
  uniform vec3 uErCol[5]; uniform float uErEnd[5];
  uniform float uErTop, uErDepth, uErWet, uErWave, uErStones, uErStone, uErSeed;`;
const EARTH_SURFACE = `
  vec3 p = vNatP + uErSeed; float d = uErTop - vNatP.y;
  float dk = clamp(d / uErDepth, 0.0, 1.0);
  // long gentle waves; the noise changes slowly with height, so no two borders run parallel
  float bf = 0.9 / max(uErDepth, 0.5);
  float bend = uErWave * (2.0 * natN(vec3(p.x, p.y * 0.6, p.z) * bf).x - 1.0 + 0.5 * natN(p * bf * 3.7 + 9.0).x - 0.25);
  float edge = max(natPx * 1.2, 0.12 * uErWave + 0.004 * uErDepth);
  natCol *= uErCol[0];
  vec3 tintBy = diffuseColor.rgb;
  for (int i = 0; i < 4; i++) natCol = mix(natCol, tintBy * uErCol[i + 1], smoothstep(-edge, edge, d + bend - uErEnd[i]));
  float cell = uErStone * 5.0;
  vec4 patchy = natN(p / (uErDepth * 0.16 + 0.2)), clod = natN(p / (uErStone * 2.2));
  float cf = natFade(natPx / (uErStone * 2.2)), gf = natFade(natPx / (uErStone * 0.45));
  natCol *= 0.94 + 0.12 * patchy.x;
  natCol *= 1.0 + 0.09 * cf * (clod.x - 0.5) + 0.1 * gf * (natN(p / (uErStone * 0.45)).x - 0.5);
  natSlope = 0.13 * cf * clod.yzw;
  // a few stones: at most one in a cell, most cells empty, all close to the soil's own tone
  vec3 sc = p / cell, si = floor(sc), sr = natH3(si + 3.0);
  float has = step(natHash(si + 11.0), 0.42 * uErStones);
  vec3 sq = (fract(sc) - (0.3 + 0.4 * sr)) * vec3(1.0, 1.35 + 0.5 * sr.x, 1.0) * cell / uErStone;
  float sd = length(sq) + 0.22 * (clod.x - 0.5), sf = has * natFade(natPx / uErStone);
  float st = sf * (1.0 - smoothstep(0.42 + 0.3 * sr.z, 0.5 + 0.3 * sr.z, sd));
  natCol = mix(natCol, natCol * (0.86 + 0.34 * sr.y), st);
  natCol *= 1.0 - 0.16 * sf * (1.0 - st) * smoothstep(0.95, 0.6, sd);
  natSlope = mix(natSlope, -0.5 * sq, st);
  float damp = clamp(uErWet + 0.35 * dk, 0.0, 1.0);
  natCol *= mix(1.0, 0.72, dk) * mix(1.0, 0.7, uErWet);
  natRough = mix(0.97, 0.62, damp * (0.7 + 0.6 * patchy.x));`;

/** the cut face of the ground: calm layers, so the tunnel or machine in front of it reads first. Cached. */
export function earthMaterial(o: EarthOptions = {}): THREE.MeshStandardMaterial {
  const layers = (o.layers && o.layers.length > 0 ? o.layers : EARTH.alluvial).slice(0, 5);
  const last = layers[layers.length - 1]!;
  const depth = Math.max(0.1, o.depth ?? last.depth);
  const { top = 0, wave = depth * 0.03, stones = 0.5, stone = Math.max(0.06, depth * 0.012), seed = 0, side = THREE.FrontSide } = o;
  const wet = snap(o.wet ?? 0);
  return cached(["earth", layers.map((l) => l.color + l.depth).join(","), depth, top, wave, stones, stone, seed, side, wet].join("|"), () => {
    const at = (i: number) => layers[Math.min(i, layers.length - 1)]!;
    return solid(new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.96, metalness: 0, envMapIntensity: 0.5, side }), "earth", {
      uErCol: { value: [0, 1, 2, 3, 4].map((i) => new THREE.Color(at(i).color)) },
      // the last layer never ends
      uErEnd: { value: [0, 1, 2, 3, 4].map((i) => (i < layers.length - 1 ? at(i).depth : 1e6)) },
      uErTop: { value: top }, uErDepth: { value: depth }, uErWet: { value: wet }, uErWave: { value: wave },
      uErStones: { value: cl(stones) }, uErStone: { value: stone }, uErSeed: { value: random(`er${seed}`) * 80 },
    }, EARTH_DECL, EARTH_SURFACE, false);
  });
}

// ---- the river -----------------------------------------------------------------------------------------------------

/** clean water to monsoon brown */
const MURK = { deep: "#6b5033", shallow: "#a78558", spray: "#d9c8ab" } as const;
const waterTint = (clean: string, murky: string, murk: number) => new THREE.Color(clean).lerp(new THREE.Color(murky), cl(murk));

const RIVER_COMMON = `
  varying vec3 vRvP;
  uniform float uRvT, uRvWave, uRvScale, uRvFoam; uniform vec2 uRvFlow; uniform vec3 uRvBreak[6]; uniform int uRvN;
  ${NOISE}
  vec2 rvDir() { return length(uRvFlow) > 0.01 ? normalize(uRvFlow) : vec2(1.0, 0.0); }
  void rvWave(vec2 q, vec2 dir, float len, float amp, vec3 warp, inout vec3 h) {
    float k = 6.28318 / len, a = k * dot(dir, q) - sqrt(9.81 * k) * 0.55 * uRvT + 5.0 * warp.x;
    float s = 0.5 + 0.5 * sin(a), c = pow(max(s, 0.0), 0.6);
    h += amp * vec3(2.0 * s * c - 0.85, 1.6 * c * cos(a) * (k * dir + 5.0 * warp.yz));   // sharper crests than troughs
  }
  // the rolling surface: (height, slope x, slope z), both in metres; the water carries its waves downstream
  vec3 rvSurface(vec2 xz) {
    vec2 q = xz - uRvFlow * uRvT, d = rvDir(), s = vec2(-d.y, d.x);
    float wf = 0.38 / uRvScale;
    vec3 warp = natN2(q * wf + 4.7); warp.yz *= wf;
    float swell = 0.45 + 0.95 * natN2(q * 0.21 / uRvScale + 0.02 * uRvT + 17.0).x;     // calm and rough stretches
    vec3 h = vec3(0.0);
    rvWave(q, normalize(d + 0.35 * s), uRvScale, 0.4, warp, h);
    rvWave(q, normalize(d - 0.8 * s), uRvScale * 0.63, 0.27, warp, h);
    rvWave(q, normalize(0.3 * d + s), uRvScale * 0.44, 0.19, warp, h);
    rvWave(q, normalize(-0.5 * d + 0.9 * s), uRvScale * 0.29, 0.1, warp, h);
    h *= uRvWave * swell;
    // water heaps up in front of whatever stands in it
    for (int i = 0; i < 6; i++) {
      if (i >= uRvN) break;
      vec2 r = xz - uRvBreak[i].xy; float l = max(length(r), 1e-3), w = 0.45 * uRvBreak[i].z + 0.1, e = (l - uRvBreak[i].z) / w;
      float up = 0.5 - 0.5 * dot(r / l, d), g = uRvWave * 0.9 * up * exp(-e * e);
      h.x += g; h.yz += g * (-2.0 * e / w) * r / l;
    }
    return h;
  }`;

const RIVER_NORMAL = `
  float rvFoam = 0.0;
  {
    vec3 h = rvSurface(vRvP.xz);
    vec2 q = vRvP.xz - uRvFlow * uRvT; vec2 d = rvDir();
    vec2 fw = fwidth(vRvP.xz); float px = max(fw.x, fw.y) / uRvScale;
    // two layers of ripples drifting apart, so the pattern is never a sliding picture
    float r1f = natFade(px * 6.0), r2f = natFade(px * 17.0);
    vec3 r1 = natN2((q + 0.35 * uRvT * d.yx) * 6.0 / uRvScale), r2 = natN2((q.yx - 0.5 * uRvT * d) * 17.0 / uRvScale + 8.0);
    float rough = 0.09 + 0.55 * min(uRvWave * 5.0 / uRvScale, 0.5);
    vec2 slope = h.yz + rough * (r1f * r1.yz + 0.6 * r2f * r2.zy);
    // foam: soft broken patches on the crests, and thick where the water breaks on something
    vec3 big = natN2(q * 0.55 / uRvScale + 3.1);
    float crest = smoothstep(0.1, 0.9, h.x / max(uRvWave, 1e-3));
    float cover = uRvFoam * (0.3 + 0.55 * crest + 0.5 * (big.x - 0.4));
    for (int i = 0; i < 6; i++) {
      if (i >= uRvN) break;
      vec2 r = vRvP.xz - uRvBreak[i].xy; float R = max(uRvBreak[i].z, 0.05), l = length(r);
      float al = dot(r, d) / R, ac = abs(dot(r, vec2(-d.y, d.x))) / R;
      float ring = smoothstep(0.7, 1.0, l / R) * (1.0 - smoothstep(1.05, 1.65, l / R + 0.5 * (big.x - 0.5)));
      float wake = smoothstep(0.0, 1.0, al) * (1.0 - smoothstep(1.5, 7.0, al)) * (1.0 - smoothstep(0.5, 1.2 + 0.18 * max(al, 0.0), ac));
      cover = max(cover, 0.72 * max(ring, 0.8 * wake));
    }
    vec3 f1 = natN2(q * 3.1 / uRvScale + 0.13 * uRvT + 21.0), f2 = natN2(q * 9.7 / uRvScale - 0.21 * uRvT);
    float tex = mix(0.5, f1.x, natFade(px * 3.1)) * 0.58 + mix(0.5, f2.x, natFade(px * 9.7)) * 0.42;
    rvFoam = smoothstep(1.0 - cover, 1.32 - cover, tex);
    slope += rvFoam * 0.25 * f2.yz;
    normal = faceDirection * normalize((viewMatrix * vec4(-slope.x, 1.0, -slope.y, 0.0)).xyz);
    // light comes through the thin tops of waves, not the hollows
    float thin = clamp(0.38 + 0.45 * h.x / max(uRvWave, 1e-3) + 0.25 * (big.x - 0.5), 0.0, 1.0);
    vec3 col = mix(diffuseColor.rgb, uRvShallow, thin);
    diffuseColor.rgb = mix(col, uRvSpray, 0.92 * rvFoam);
    diffuseColor.a = mix(diffuseColor.a, 1.0, rvFoam);
    // ripples too small to see still spread the glint
    roughnessFactor = mix(roughnessFactor + 0.14 * (1.0 - r2f) + 0.08 * (1.0 - r1f), 0.92, rvFoam);
  }`;

export type RiverProps = {
  /** metres along x and z */
  size?: [number, number];
  /** the surface's centre at rest */
  at?: V3;
  /** seconds */
  t: number;
  /** current along x and z, metres a second (a calm river 1, a flood 4-6) */
  flow?: [number, number];
  /** wave height, metres */
  wave?: number;
  /** metres from one main wave to the next */
  scale?: number;
  deep?: string;
  shallow?: string;
  /** 0..1: 0.15 calm, 0.4 lively, 0.8 rapids */
  foam?: number;
  /** 0..1 monsoon brown */
  murk?: number;
  /** grid cells along x and z (default: about 7 to a wave, at most 200) */
  segments?: [number, number];
  /** up to 6 places [x, z, radius] in WORLD metres where the water breaks on a pillar or a bank */
  foamAt?: [number, number, number][];
  opacity?: number;
};

/** the shader-lit water behind `RiverSurface`, for a water shape of your own (its uniforms are in `userData.u`) */
export function riverMaterial(shared?: Uniforms): THREE.MeshStandardMaterial {
  const u: Uniforms = shared ?? {
    uRvT: { value: 0 }, uRvWave: { value: 0.4 }, uRvScale: { value: 8 }, uRvFoam: { value: 0.3 }, uRvFlow: { value: new THREE.Vector2(1, 0) },
    uRvBreak: { value: Array.from({ length: 6 }, () => new THREE.Vector3(0, 0, 1)) }, uRvN: { value: 0 },
    uRvShallow: { value: new THREE.Color() }, uRvSpray: { value: new THREE.Color() },
  };
  const m = new THREE.MeshStandardMaterial({ roughness: 0.16, metalness: 0, envMapIntensity: 1.15 });
  m.onBeforeCompile = (sh: Shader) => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = after(after(sh.vertexShader, "common", RIVER_COMMON), "begin_vertex",
      "vRvP = (modelMatrix * vec4(position, 1.0)).xyz;\ntransformed.y += rvSurface(vRvP.xz).x;");
    sh.fragmentShader = after(after(sh.fragmentShader, "common", `${RIVER_COMMON}\nuniform vec3 uRvShallow, uRvSpray;`), "normal_fragment_maps", RIVER_NORMAL);
  };
  m.customProgramCacheKey = () => "nature|river";
  m.clone = () => like(m, riverMaterial(u)) as never;
  m.userData.finished = true;
  m.userData.u = u;
  return m;
}

/** Rolling, lit water on the x-z plane (keep its parent unscaled and level). */
export const RiverSurface: React.FC<RiverProps> = ({ size = [120, 60], at = [0, 0, 0], t, flow = [1.5, 0], wave = 0.35, scale = 8, deep = "#1d4a50", shallow = "#4f8f88",
  foam = 0.25, murk = 0, segments, foamAt = [], opacity = 1 }) => {
  const mat = useMemo(riverMaterial, []);
  const [w, d] = size;
  const seg = (m: number) => Math.round(Math.min(200, Math.max(24, (m / scale) * 7)));
  const sx = segments?.[0] ?? seg(w), sz = segments?.[1] ?? seg(d);
  const geo = useMemo(() => new THREE.PlaneGeometry(w, d, sx, sz).rotateX(-Math.PI / 2), [w, d, sx, sz]);
  useLayoutEffect(() => () => geo.dispose(), [geo]);
  const u = mat.userData.u as Uniforms;
  u.uRvT!.value = t; u.uRvWave!.value = Math.max(0, wave); u.uRvScale!.value = Math.max(0.05, scale); u.uRvFoam!.value = cl(foam);
  (u.uRvFlow!.value as THREE.Vector2).set(flow[0], flow[1]);
  const spots = foamAt.slice(0, 6);
  spots.forEach(([x, z, r], i) => (u.uRvBreak!.value as THREE.Vector3[])[i]!.set(x, z, r));
  u.uRvN!.value = spots.length;
  mat.color.copy(waterTint(deep, MURK.deep, murk));
  (u.uRvShallow!.value as THREE.Color).copy(waterTint(shallow, MURK.shallow, murk));
  (u.uRvSpray!.value as THREE.Color).copy(waterTint("#eef4f3", MURK.spray, murk * 0.8));
  mat.opacity = opacity;
  if (mat.transparent !== opacity < 1) { mat.transparent = opacity < 1; mat.needsUpdate = true; }
  return <mesh geometry={geo} material={mat} position={at} receiveShadow frustumCulled={false} />;
};

// ---- instances, drops and puffs ------------------------------------------------------------------------------------

/** draw exactly the matrices given this frame (at most `max`) */
const Swarm: React.FC<{ geo: THREE.BufferGeometry; mat: THREE.Material; mats: THREE.Matrix4[]; max: number; shadow?: boolean; order?: number }> = ({ geo, mat, mats, max, shadow = false, order = 0 }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const m = ref.current;
    if (!m) return;
    m.count = Math.min(max, mats.length);
    for (let i = 0; i < m.count; i++) m.setMatrixAt(i, mats[i]!);
    m.instanceMatrix.needsUpdate = true;
  });
  return <instancedMesh ref={ref} args={[geo, mat, max]} castShadow={shadow} receiveShadow={shadow} frustumCulled={false} renderOrder={order} />;
};

let dropG: THREE.BufferGeometry | null = null, quadG: THREE.BufferGeometry | null = null;
const dropGeometry = () => (dropG ??= new THREE.IcosahedronGeometry(1, 2));
const quadGeometry = () => (quadG ??= new THREE.PlaneGeometry(2, 2));
const dropMaterial = (c: THREE.Color) => cached(`drop|${c.getHexString()}`, () => {
  const m = new THREE.MeshStandardMaterial({ color: c, roughness: 0.22, metalness: 0, envMapIntensity: 1.3 });
  m.userData.finished = true;
  return m;
});

/** Soft ragged puffs that face the camera (spray, mist, dust). An instance's matrix carries its place, and on its
 * diagonal the radius (m), the opacity 0..1 and a seed: see `puff`. */
const puffs = new Map<string, THREE.MeshLambertMaterial>();
function puffMaterial(color: THREE.Color): THREE.MeshLambertMaterial {
  const key = color.getHexString(), had = puffs.get(key);
  if (had) return had;
  const m = makePuff(color);
  puffs.set(key, m);
  return m;
}
function makePuff(color: THREE.Color): THREE.MeshLambertMaterial {
  const m = new THREE.MeshLambertMaterial({ color, transparent: true, depthWrite: false });
  m.onBeforeCompile = (sh: Shader) => {
    sh.vertexShader = after(sh.vertexShader, "common", "varying vec2 vPfQ; varying vec2 vPfA;")
      // lit as a round thing: its normal leans outward from the middle
      .replace("#include <defaultnormal_vertex>", "vec3 transformedNormal = normalize(vec3(position.xy * 0.9, 0.8));")
      .replace("#include <project_vertex>", `
        vPfQ = position.xy; vPfA = vec2(instanceMatrix[1][1], instanceMatrix[2][2]);
        vec4 mvPosition = modelViewMatrix * vec4(instanceMatrix[3].xyz, 1.0);
        mvPosition.xy += position.xy * instanceMatrix[0][0] * length(modelMatrix[0].xyz);
        gl_Position = projectionMatrix * mvPosition;`);
    sh.fragmentShader = after(after(sh.fragmentShader, "common", `varying vec2 vPfQ; varying vec2 vPfA;\n${NOISE}`), "color_fragment", `
      {
        float n = 0.65 * natN2(vPfQ * 1.9 + vPfA.y * 13.0).x + 0.35 * natN2(vPfQ * 5.3 + vPfA.y * 29.0).x;
        diffuseColor.a *= vPfA.x * smoothstep(0.0, 0.55, 1.0 - length(vPfQ) - 0.55 * (n - 0.25));
        if (diffuseColor.a < 0.004) discard;
      }`);
  };
  m.customProgramCacheKey = () => "nature|puff";
  m.clone = () => like(m, makePuff(m.color)) as never;
  m.userData.finished = true;
  return m;
}
const puff = (x: number, y: number, z: number, radius: number, alpha: number, seed: number) =>
  new THREE.Matrix4().set(radius, 0, 0, x, 0, alpha, 0, y, 0, 0, seed + 0.01, z, 0, 0, 0, 1);

const Zp = new THREE.Vector3(0, 0, 1);
/** a drop of radius r at (x, y, z), drawn out along its velocity */
function drop(x: number, y: number, z: number, vx: number, vy: number, vz: number, r: number): THREE.Matrix4 {
  const v = new THREE.Vector3(vx, vy, vz), sp = v.length();
  const q = sp > 1e-4 ? new THREE.Quaternion().setFromUnitVectors(Zp, v.divideScalar(sp)) : new THREE.Quaternion();
  const s = 1 + Math.min(0.9, sp * 0.05);
  return new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), q, new THREE.Vector3(r / Math.sqrt(s), r / Math.sqrt(s), r * s));
}

/** a sheet of water: a unit grid (its uv) placed by `place` (GLSL `vec3 shP(vec2 uv)`), thinned to holes by `alpha`
 * (GLSL, sets `a` and `white` from vShUv and vShN) */
function sheetMaterial(name: string, u: Uniforms, place: string, alpha: string): THREE.MeshStandardMaterial {
  const m = new THREE.MeshStandardMaterial({ roughness: 0.2, metalness: 0, transparent: true, depthWrite: false, side: THREE.DoubleSide, envMapIntensity: 1.2 });
  const decl = Object.keys(u).map((k) => `uniform ${u[k]!.value instanceof THREE.Vector3 ? "vec3" : u[k]!.value instanceof THREE.Color ? "vec3" : "float"} ${k};`).join("\n");
  m.onBeforeCompile = (sh: Shader) => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = after(sh.vertexShader, "common", `varying vec2 vShUv;\n${decl}\n${NOISE}\n${place}`)
      .replace("#include <beginnormal_vertex>", `
        vShUv = uv;
        vec3 shA = shP(uv), shU = shP(uv + vec2(0.008, 0.0)) - shA, shV = (uv.y > 0.5 ? -1.0 : 1.0) * (shP(uv + vec2(0.0, uv.y > 0.5 ? -0.02 : 0.02)) - shA);
        vec3 objectNormal = cross(shU, shV);   // the side the grid's triangles face, or both sides light inside out
        objectNormal = length(objectNormal) > 1e-9 ? normalize(objectNormal) : vec3(0.0, 1.0, 0.0);`)
      .replace("#include <begin_vertex>", "vec3 transformed = shA;");
    sh.fragmentShader = after(after(after(sh.fragmentShader, "common", `varying vec2 vShUv;\n${decl}\n${NOISE}`), "color_fragment", `
      float white = 0.5;
      { float a = 1.0; ${alpha} diffuseColor.rgb = mix(diffuseColor.rgb, uShSpray, white); diffuseColor.a *= a; if (diffuseColor.a < 0.01) discard; }`),
    "roughnessmap_fragment", "roughnessFactor = mix(roughnessFactor, 0.75, white);");
  };
  m.customProgramCacheKey = () => `nature|sheet|${name}`;
  m.clone = () => like(m, sheetMaterial(name, u, place, alpha)) as never;
  m.userData.finished = true;
  m.userData.u = u;
  return m;
}

// ---- a splash ------------------------------------------------------------------------------------------------------

const CROWN = `
  vec3 shP(vec2 g) {
    float a = g.x * 6.28318; vec2 c = vec2(cos(a), sin(a));
    float n = natN(vec3(c * 1.6, uShSeed)).x, k = natN(vec3(c * 5.0, uShSeed + 9.0)).x;
    float top = uShH * (0.55 + 0.7 * n + 0.45 * (k - 0.5));
    float r = uShR * (1.0 + 0.5 * g.y * g.y) * (1.0 + 0.3 * (n - 0.5));
    return vec3(c.x * r, top * g.y, c.y * r) + uShLean * top * g.y;
  }`;
const CROWN_ALPHA = `
  float an = vShUv.x * 6.28318; vec2 c = vec2(cos(an), sin(an));
  float n = 0.6 * natN(vec3(c * 5.0, vShUv.y * 3.0 - 2.0 * uShT)).x + 0.4 * natN(vec3(c * 13.0, vShUv.y * 7.0 - 3.0 * uShT)).x;
  a = uShA * (1.0 - smoothstep(0.35, 1.0, vShUv.y + 0.9 * (n - 0.45))) * smoothstep(0.0, 0.08, vShUv.y + 0.03);
  white = clamp(0.3 + 0.55 * vShUv.y + 0.9 * (n - 0.4), 0.0, 1.0);`;

export type BurstProps = {
  /** where it hits, on the water's surface */
  at?: V3;
  /** seconds since the impact (nothing is drawn before 0 or once it has fallen back) */
  t: number;
  /** about how high it throws the water, metres */
  size?: number;
  /** which way it is thrown; its sideways part leans the whole splash (default straight up) */
  dir?: V3;
  seed?: number;
  /** drops */
  count?: number;
  /** 0..1 monsoon brown */
  murk?: number;
  /** 0..1 mist left hanging */
  mist?: number;
};

/** how long a splash of `size` lasts, seconds (the mist included) */
export const burstSeconds = (size: number) => 2.6 * Math.sqrt((8 * size) / G) / 2 + 0.8;

/** A splash: a crown of water rising and tearing, white clumps, drops on real paths, then mist. */
export const WaterBurst: React.FC<BurstProps> = ({ at = [0, 0, 0], t, size = 4, dir = [0, 1, 0], seed = 1, count = 420, murk = 0, mist = 0.7 }) => {
  const T = Math.sqrt((8 * size) / G);   // up `size` metres and back
  const len = Math.hypot(...dir) || 1;
  const lx = dir[0] / len, lz = dir[2] / len;
  const drops = useMemo(() => Array.from({ length: count }, (_, i) => {
    const r = (k: string) => random(`burst${seed}|${i}|${k}`);
    // many small, few large
    return { a: r("a") * TAU, up: 0.3 + 0.95 * r("u") ** 1.4, out: 0.12 + 0.75 * r("o"), wait: 0.16 * r("w"), rad: 0.004 + 0.017 * r("r") ** 4 };
  }), [seed, count]);
  const clumps = useMemo(() => Array.from({ length: 34 }, (_, i) => {
    const r = (k: string) => random(`clump${seed}|${i}|${k}`);
    return { a: r("a") * TAU, up: 0.35 + 0.6 * r("u"), out: 0.1 + 0.4 * r("o"), wait: 0.1 * r("w"), rad: 0.09 + 0.12 * r("r"), s: r("s"), mist: i >= 20 };
  }), [seed]);
  const crown = useMemo(() => sheetMaterial("crown", {
    uShH: { value: 0 }, uShR: { value: 1 }, uShA: { value: 0 }, uShT: { value: 0 }, uShSeed: { value: 0 }, uShLean: { value: new THREE.Vector3() }, uShSpray: { value: new THREE.Color() },
  }, CROWN, CROWN_ALPHA), []);
  const grid = useMemo(() => new THREE.PlaneGeometry(1, 1, 96, 12), []);
  useLayoutEffect(() => () => { grid.dispose(); crown.dispose(); }, [grid, crown]);
  if (!(t >= 0) || t > burstSeconds(size) || size <= 0) return null;

  const spray = waterTint("#eaf2f3", MURK.spray, murk * 0.8);
  const x = cl(t / (0.85 * T)), u = crown.userData.u as Uniforms;
  u.uShH!.value = size * 0.62 * 4 * x * (1 - x) + 1e-3;
  u.uShR!.value = size * (0.1 + 0.34 * (1 - Math.exp((-2.6 * t) / T)));
  u.uShA!.value = 0.92 * (1 - sm(0.55, 1, x));
  u.uShT!.value = t; u.uShSeed!.value = random(`crown${seed}`) * 40;
  (u.uShLean!.value as THREE.Vector3).set(lx * 0.7, 0, lz * 0.7);
  (u.uShSpray!.value as THREE.Color).copy(spray);
  crown.color.copy(waterTint("#7fb0b3", MURK.shallow, murk));

  const v0 = Math.sqrt(2 * G * size);
  const fly = (d: { a: number; up: number; out: number; wait: number }) => {
    const s = t - d.wait * T;
    const vy = v0 * d.up, vo = (size * d.out) / (0.5 * T), push = v0 * 0.55 * d.up;
    const vx = Math.cos(d.a) * vo + lx * push, vz = Math.sin(d.a) * vo + lz * push, r0 = size * 0.12;
    return { s, x: Math.cos(d.a) * r0 + vx * s, y: vy * s - 0.5 * G * s * s, z: Math.sin(d.a) * r0 + vz * s, vx, vy: vy - G * s, vz };
  };
  const dm: THREE.Matrix4[] = [], pm: THREE.Matrix4[] = [];
  for (const d of drops) {
    const p = fly(d);
    if (p.s < 0 || p.y < 0) continue;
    dm.push(drop(p.x, p.y, p.z, p.vx, p.vy, p.vz, size * d.rad * (1 - 0.35 * cl(p.s / T))));
  }
  const life = burstSeconds(size);
  for (const c of clumps) {
    const k = c.wait * T;
    if (c.mist) {
      // mist: carried up, stops, hangs, thins
      const s = t - k - 0.12 * T, h = 1 - Math.exp((-2.4 * Math.max(0, s)) / T);
      const al = mist * 0.3 * sm(0, 0.3 * T, s) * (1 - sm(0.45 * life, life, t));
      if (al > 0.005) pm.push(puff(Math.cos(c.a) * size * c.out * 1.3 * h + lx * size * 0.6 * h, size * c.up * 0.75 * h, Math.sin(c.a) * size * c.out * 1.3 * h + lz * size * 0.6 * h, size * (0.16 + c.rad + 0.24 * h), al, c.s));
      continue;
    }
    const p = fly(c), al = 0.85 * sm(0, 0.06 * T, p.s) * (1 - sm(0.55 * T, 1.05 * T, p.s));
    if (p.s >= 0 && p.y > -0.03 * size && al > 0.01) pm.push(puff(p.x, p.y, p.z, size * c.rad * (0.7 + 0.8 * cl(p.s / T)), al, c.s));
  }
  return (
    <group position={at}>
      {u.uShA!.value > 0.01 && <mesh geometry={grid} material={crown} frustumCulled={false} renderOrder={2} />}
      <Swarm geo={dropGeometry()} mat={dropMaterial(spray)} mats={dm} max={count} />
      <Swarm geo={quadGeometry()} mat={puffMaterial(spray)} mats={pm} max={clumps.length} order={3} />
    </group>
  );
};

// ---- water pouring in ----------------------------------------------------------------------------------------------

const JET = `
  vec3 shP(vec2 g) {
    float a = g.x * 6.28318, s = g.y * uShEnd;
    vec3 vel = uShV - vec3(0.0, 9.81 * s, 0.0), tg = normalize(vel + vec3(1e-5, 0.0, 0.0)), up = cross(uShSide, tg);
    vec2 c = vec2(cos(a), sin(a));
    float born = (s - uShT) * 5.0;                     // when this water left the hole: lumps ride with it
    float n = natN(vec3(c * 1.3, born)).x - 0.5, k = natN(vec3(c * 3.1, born * 2.3 + 5.0)).x - 0.5;
    float r = uShR * (1.0 + uShSpread * s) * (1.0 + (0.18 + 0.7 * min(s, 1.2)) * n + 0.45 * min(s * 1.5, 1.0) * k);
    return uShV * s - vec3(0.0, 4.905 * s * s, 0.0) + r * (c.x * uShSide + c.y * up);
  }`;
const JET_ALPHA = `
  float an = vShUv.x * 6.28318, s = vShUv.y * uShEnd, born = (s - uShT) * 5.0; vec2 c = vec2(cos(an), sin(an));
  float n = 0.6 * natN(vec3(c * 2.6, born * 1.6)).x + 0.4 * natN(vec3(c * 7.0, born * 4.2)).x;
  white = clamp(0.12 + 0.75 * min(s * 1.3, 1.0) + 1.1 * (n - 0.5), 0.0, 1.0);
  a = 0.97 * smoothstep(-0.05, 0.3, n + 0.42 - 0.5 * min(s * 0.7, 1.0) - 0.75 * uShLoose * smoothstep(0.7, 1.0, vShUv.y));`;
const POOL_ALPHA = `
  vec2 c = vShUv * 2.0 - 1.0; float r = length(c);
  vec2 o = c / max(r, 0.05);
  float n = 0.55 * natN(vec3(c * 3.0 - o * uShT * 0.7, uShT * 0.8)).x + 0.45 * natN(vec3(c * 8.0 - o * uShT * 1.3, uShT * 1.3 + 7.0)).x;
  a = uShA * smoothstep(0.0, 0.4, 1.0 - r - 0.85 * (n - 0.2)); white = clamp(0.55 + 0.9 * (n - 0.35), 0.0, 1.0);`;

export type InrushProps = {
  /** the middle of the hole */
  at?: V3;
  /** which way the water leaves it */
  dir?: V3;
  /** seconds since it broke through: the front travels out from the hole; pass a large t for a jet already running */
  t: number;
  /** metres a second at the hole */
  speed?: number;
  /** the hole's radius, metres */
  radius?: number;
  /** 0..1 how much is flowing (grows or dies away) */
  k?: number;
  /** the height it lands on, in the same space as `at` */
  floorY?: number;
  /** how fast the jet widens, per second of flight */
  spread?: number;
  murk?: number;
  seed?: number;
  count?: number;
};

/** when and where the jet lands: seconds of flight and the point, in the space of `at` */
export function inrushLanding(at: V3, dir: V3, speed: number, floorY: number): { s: number; at: V3 } {
  const len = Math.hypot(...dir) || 1, v = dir.map((x) => (x / len) * speed) as V3;
  const s = (v[1] + Math.sqrt(Math.max(0, v[1] * v[1] + 2 * G * Math.max(0, at[1] - floorY)))) / G;
  return { s, at: [at[0] + v[0] * s, floorY, at[2] + v[2] * s] };
}

/** Water pouring out of a hole: a lumpy jet that whitens, spreads and falls, loose drops round it, foam where it lands. */
export const Inrush: React.FC<InrushProps> = ({ at = [0, 4, 0], dir = [1, 0, 0], t, speed = 8, radius = 0.4, k = 1, floorY = 0, spread = 0.9, murk = 0.3, seed = 1, count = 260 }) => {
  const jet = useMemo(() => sheetMaterial("jet", {
    uShV: { value: new THREE.Vector3(1, 0, 0) }, uShSide: { value: new THREE.Vector3(0, 0, 1) }, uShEnd: { value: 1 }, uShR: { value: 1 }, uShSpread: { value: 1 }, uShT: { value: 0 }, uShLoose: { value: 0 }, uShSpray: { value: new THREE.Color() },
  }, JET, JET_ALPHA), []);
  const pool = useMemo(() => sheetMaterial("pool", { uShR: { value: 1 }, uShA: { value: 0 }, uShT: { value: 0 }, uShSpray: { value: new THREE.Color() } },
    "vec3 shP(vec2 g) { vec2 c = g * 2.0 - 1.0; return vec3(c.x * uShR, 0.0, -c.y * uShR); }", POOL_ALPHA), []);
  const grid = useMemo(() => new THREE.PlaneGeometry(1, 1, 28, 64), []);
  const flat = useMemo(() => new THREE.PlaneGeometry(1, 1, 1, 1), []);
  useLayoutEffect(() => () => { grid.dispose(); flat.dispose(); jet.dispose(); pool.dispose(); }, [grid, flat, jet, pool]);
  const seeds = useMemo(() => Array.from({ length: count }, (_, i) => {
    const r = (c: string) => random(`inrush${seed}|${i}|${c}`);
    return { ph: r("p"), a: r("a") * TAU, sp: r("s"), v: 0.8 + 0.32 * r("v"), rad: 0.035 + 0.11 * r("r") ** 3 };
  }), [seed, count]);
  const flow = cl(k);
  if (!(t > 0) || flow < 0.01) return null;

  const v0 = speed * (0.55 + 0.45 * flow), R = radius * Math.sqrt(flow);
  const land = inrushLanding(at, dir, v0, floorY);
  const len = Math.hypot(...dir) || 1, d = dir.map((x) => x / len) as V3;
  const V = new THREE.Vector3(...d).multiplyScalar(v0);
  const side = new THREE.Vector3(-d[2], 0, d[0]);
  if (side.lengthSq() < 1e-4) side.set(0, 0, 1); else side.normalize();
  const upv = new THREE.Vector3().crossVectors(side, new THREE.Vector3(...d));
  const spray = waterTint("#eaf2f3", MURK.spray, murk * 0.8), body = waterTint("#6fa3a6", MURK.shallow, murk);
  const u = jet.userData.u as Uniforms;
  (u.uShV!.value as THREE.Vector3).copy(V); (u.uShSide!.value as THREE.Vector3).copy(side);
  u.uShEnd!.value = Math.max(0.01, Math.min(land.s, t)); u.uShR!.value = R; u.uShSpread!.value = spread; u.uShT!.value = t;
  u.uShLoose!.value = t < land.s ? 1 : 0.25;     // the travelling front is torn, a landed jet nearly whole
  (u.uShSpray!.value as THREE.Color).copy(spray); jet.color.copy(body);

  const dm: THREE.Matrix4[] = [], pm: THREE.Matrix4[] = [];
  const period = Math.max(0.15, land.s);
  for (const q of seeds) {
    const turn = Math.floor(t / period + q.ph), s = (t / period + q.ph - turn) * period;   // seconds since this drop left
    if (s > t) continue;                                                      // it would have left before the break
    const off = R * (0.75 + 0.5 * q.sp), go = v0 * (0.03 + 0.13 * q.sp);
    const a = q.a + 2.4 * turn, ca = Math.cos(a), sa = Math.sin(a);   // each round leaves another way
    const ox = side.x * ca + upv.x * sa, oy = side.y * ca + upv.y * sa, oz = side.z * ca + upv.z * sa;
    const vx = V.x * q.v + ox * go, vy = V.y * q.v + oy * go, vz = V.z * q.v + oz * go;
    const y = at[1] + oy * off + vy * s - 0.5 * G * s * s;
    if (y < floorY) continue;
    dm.push(drop(at[0] + ox * off + vx * s, y, at[2] + oz * off + vz * s, vx, vy - G * s, vz, Math.min(0.16, R * q.rad) * sm(0, 0.15 * period, s)));
  }
  // where it lands: churning clumps thrown up and out again and again, and a spreading patch of foam
  const since = t - land.s, wide = R * (1 + spread * land.s), hit = sm(0, 0.35, since);
  if (since > 0) for (let i = 0; i < 26; i++) {
    const r = (c: string) => random(`land${seed}|${i}|${c}`);
    const P = 0.45 + 0.5 * r("p"), raw = since / P + r("o"), c = raw - Math.floor(raw), a = r("a") * TAU + 2.4 * Math.floor(raw);
    if (c * P > since) continue;
    const out = wide * (0.3 + (1.5 + 1.6 * r("d")) * c), h = wide * (0.7 + 1.5 * r("h")) * 4 * c * (1 - c) * 0.8;
    pm.push(puff(land.at[0] + Math.cos(a) * out + d[0] * wide * 1.4 * c, floorY + 0.12 * wide + h, land.at[2] + Math.sin(a) * out + d[2] * wide * 1.4 * c,
      wide * (0.45 + 0.75 * c), 0.7 * hit * flow * sm(0, 0.15, c) * (1 - sm(0.45, 1, c)), r("s")));
  }
  const pu = pool.userData.u as Uniforms;
  pu.uShR!.value = wide * (1.5 + 3.2 * (1 - Math.exp(-1.1 * Math.max(0, since)))); pu.uShA!.value = 0.9 * hit * flow; pu.uShT!.value = t;
  (pu.uShSpray!.value as THREE.Color).copy(spray); pool.color.copy(body);
  return (
    <group>
      <mesh geometry={grid} material={jet} position={at} frustumCulled={false} renderOrder={2} />
      {since > 0 && <mesh geometry={flat} material={pool} position={[land.at[0] + d[0] * wide, floorY + 0.03, land.at[2] + d[2] * wide]} frustumCulled={false} renderOrder={1} />}
      <Swarm geo={dropGeometry()} mat={dropMaterial(spray)} mats={dm} max={count} />
      <Swarm geo={quadGeometry()} mat={puffMaterial(spray)} mats={pm} max={26} order={3} />
    </group>
  );
};

// ---- things breaking off -------------------------------------------------------------------------------------------

export type DebrisKind = "rock" | "concrete" | "steel";
export type DebrisProps = {
  kind?: DebrisKind;
  /** the middle of what breaks */
  at?: V3;
  /** seconds since the break (nothing is drawn before 0) */
  t: number;
  /** the size of the part that breaks: chunks start spread through this box, metres */
  area?: V3;
  /** a middling chunk's size, metres */
  size?: number;
  count?: number;
  /** the push it gets, metres a second */
  push?: V3;
  /** how far chunks scatter sideways, metres a second */
  spread?: number;
  /** the height they settle on, in the same space as `at` */
  floorY?: number;
  /** seconds over which the chunks let go, one after another */
  stagger?: number;
  tint?: string;
  /** 0..1 dust thrown up where they land */
  dust?: number;
  seed?: number;
};

/** a broken lump about 1 m across: a subdivided body cut flat by random planes, so it has faces and edges */
function chunkGeometry(kind: "rock" | "concrete", v: number): THREE.BufferGeometry {
  const src = kind === "rock" ? new THREE.IcosahedronGeometry(0.62, 4) : new THREE.BoxGeometry(1, 0.72, 0.86, 6, 6, 6).toNonIndexed();
  const p = src.attributes.position as THREE.BufferAttribute, q = new THREE.Vector3();
  const planes = Array.from({ length: kind === "rock" ? 11 : 7 }, (_, i) => {
    const r = (c: string) => random(`chunk${kind}${v}|${i}|${c}`);
    const z = 2 * r("z") - 1, a = r("a") * TAU, s = Math.sqrt(1 - z * z);
    return { n: new THREE.Vector3(s * Math.cos(a), z, s * Math.sin(a)), d: kind === "rock" ? 0.34 + 0.2 * r("d") : 0.4 + 0.16 * r("d") };
  });
  for (let i = 0; i < p.count; i++) {
    q.fromBufferAttribute(p, i);
    for (const { n, d } of planes) { const over = q.dot(n) - d; if (over > 0) q.addScaledVector(n, -over); }
    p.setXYZ(i, q.x, q.y, q.z);
  }
  // points that a cut brought together leave slivers without a direction: drop them
  const out: number[] = [], a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), n = new THREE.Vector3();
  for (let i = 0; i + 2 < p.count; i += 3) {
    a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1); c.fromBufferAttribute(p, i + 2);
    n.crossVectors(b.clone().sub(a), c.clone().sub(a));
    if (n.length() > 1e-7) out.push(...a.toArray(), ...b.toArray(), ...c.toArray());
  }
  src.dispose();
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(out, 3));
  g.computeVertexNormals();
  return g;
}

/** torn steel about 1 m long: a stub of I-beam, a bent plate, an angle */
function steelGeometry(v: number): THREE.BufferGeometry {
  const box = (w: number, h: number, l: number, x: number, y: number) => new THREE.BoxGeometry(w, h, l, 1, 1, 10).translate(x, y, 0);
  const g = v === 0 ? mergeGeometries([box(0.3, 0.035, 1.2, 0, 0.17), box(0.3, 0.035, 1.2, 0, -0.17), box(0.028, 0.32, 1.2, 0, 0)])!
    : v === 1 ? box(0.7, 0.03, 0.95, 0, 0) : mergeGeometries([box(0.24, 0.028, 1.35, 0.1, -0.1), box(0.028, 0.24, 1.35, -0.01, 0)])!;
  const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) { const z = p.getZ(i), b = z + 0.15; p.setY(i, p.getY(i) + (b > 0 ? (0.16 + 0.2 * v) * b * b : 0)); }   // bent where it tore
  g.computeVertexNormals();
  return g;
}

/** the reinforcement sticking out of a concrete chunk */
function rebarGeometry(v: number): THREE.BufferGeometry {
  return mergeGeometries([0, 1, 2].map((i) => {
    const l = 1.15 + 0.4 * random(`bar${v}|${i}`);
    return new THREE.CylinderGeometry(0.016, 0.016, l, 7).rotateZ(Math.PI / 2 + 0.12 * (random(`bar${v}|${i}r`) - 0.5)).translate(0.1 * (random(`bar${v}|${i}x`) - 0.5), 0.05, (i - 1) * 0.22);
  }))!;
}
const debrisGeos = new Map<string, THREE.BufferGeometry>();
const debrisGeo = (kind: DebrisKind | "rebar", v: number) => {
  const key = `${kind}${v}`;
  let g = debrisGeos.get(key);
  if (!g) debrisGeos.set(key, (g = kind === "steel" ? steelGeometry(v) : kind === "rebar" ? rebarGeometry(v) : chunkGeometry(kind, v)));
  return g;
};
const steelMat = (color: string, rough: number) => cached(`steel|${color}|${rough}`, () => {
  const m = new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: 0.7 });
  m.userData.finished = true;
  return m;
});
const TINT: Record<DebrisKind, string> = { rock: "#857c70", concrete: "#a9a59c", steel: "#6b7076" };

/** Chunks letting go, falling, bouncing once and lying still. */
export const Debris: React.FC<DebrisProps> = ({ kind = "rock", at = [0, 5, 0], t, area = [2, 1, 2], size = 0.5, count = 28, push = [0, 0, 0], spread = 1.2, floorY = 0, stagger = 0.35, tint, dust = 0.5, seed = 1 }) => {
  const [ax, ay, az] = area, [px, py, pz] = push;
  const parts = useMemo(() => Array.from({ length: count }, (_, i) => {
    const r = (c: string) => random(`debris${seed}|${i}|${c}`);
    const c = (k: string) => 2 * r(k) - 1;
    return {
      v: i % 3, s: 0.45 + 1.25 * r("s") ** 2.2, wait: r("w"),
      x: (c("x") * ax) / 2, y: (c("y") * ay) / 2, z: (c("z") * az) / 2, vx: c("vx"), vy: c("vy"), vz: c("vz"), pk: 0.6 + 0.7 * r("k"),
      q: new THREE.Quaternion().setFromEuler(new THREE.Euler(c("e1") * 3, c("e2") * 3, c("e3") * 3)),
      axis: new THREE.Vector3(c("a1"), c("a2") * 0.4, c("a3") + 0.05).normalize(), w: 1.5 + 4.5 * r("sp"), yaw: r("yaw") * TAU, d: r("d"),
    };
  }), [seed, count, ax, ay, az]);
  if (!(t >= 0)) return null;

  const mats: THREE.Matrix4[][] = [[], [], []], pm: THREE.Matrix4[] = [];
  const thick = kind === "steel" ? 0.16 : kind === "concrete" ? 0.3 : 0.36;   // half height when lying
  const yAxis = new THREE.Vector3(0, 1, 0);
  parts.forEach((c, i) => {
    const S = size * c.s, s = Math.max(0, t - stagger * c.wait), y0 = at[1] + c.y, rest = Math.min(y0, floorY + thick * S);
    const vx = px * c.pk + c.vx * spread, vy = py * c.pk + c.vy * spread * 0.5, vz = pz * c.pk + c.vz * spread;
    const land = (vy + Math.sqrt(vy * vy + 2 * G * (y0 - rest))) / G;
    const vHit = G * land - vy, up = 0.22 * Math.max(0, vHit), hop = (2 * up) / G;
    const fall = Math.min(s, land), b = Math.max(0, s - land);
    const slide = 0.4 * 0.3 * (1 - Math.exp(-b / 0.3));                        // seconds' worth of sliding on
    const y = s < land ? y0 + vy * s - 0.5 * G * s * s : b < hop ? rest + up * b - 0.5 * G * b * b : rest;
    const spin = (c.w / Math.sqrt(Math.max(0.3, S))) * (fall + slide);
    const q = new THREE.Quaternion().setFromAxisAngle(c.axis, spin).multiply(c.q);
    if (b > 0) q.slerp(new THREE.Quaternion().setFromAxisAngle(yAxis, c.yaw), sm(0, hop + 0.25, b));   // comes to lie flat
    const x = at[0] + c.x + vx * (fall + slide), z = at[2] + c.z + vz * (fall + slide);
    mats[c.v]!.push(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), q, new THREE.Vector3(S, S, S)));
    if (dust > 0 && i % 2 === 0 && b > 0) {
      const k = b / (1.4 + c.d), al = 0.42 * dust * sm(0, 0.12, k) * (1 - sm(0.3, 1, k)) * cl(vHit / 6);
      if (al > 0.005) pm.push(puff(x + c.vx * k * S, rest + S * (0.2 + 1.1 * k), z + c.vz * k * S, S * (0.9 + 2.6 * Math.sqrt(k)), al, c.d));
    }
  });
  const color = tint ?? TINT[kind];
  const mat = kind === "steel" ? steelMat(color, 0.48)
    : rockMaterial({ tint: color, scale: size * (kind === "rock" ? 1.6 : 2.4), cracks: kind === "rock" ? 0.6 : 0.15, dust: 0.2, bump: kind === "rock" ? 1 : 0.7, space: "object", seed });
  const dustC = new THREE.Color(kind === "rock" ? "#b9a88e" : "#c4bfb4");
  return (
    <group>
      {[0, 1, 2].map((v) => <Swarm key={v} geo={debrisGeo(kind, v)} mat={mat} mats={mats[v]!} max={Math.max(1, Math.ceil(count / 3))} shadow />)}
      {kind === "concrete" && [0, 1, 2].map((v) => <Swarm key={`b${v}`} geo={debrisGeo("rebar", v)} mat={steelMat("#6a4a38", 0.7)} mats={mats[v]!} max={Math.max(1, Math.ceil(count / 3))} shadow />)}
      {dust > 0 && <Swarm geo={quadGeometry()} mat={puffMaterial(dustC)} mats={pm} max={Math.max(1, Math.ceil(count / 2))} order={3} />}
    </group>
  );
};
