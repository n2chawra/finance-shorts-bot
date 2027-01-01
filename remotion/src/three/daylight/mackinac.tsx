// The Mackinac Bridge and the Straits of Mackinac (first made for v-20270102-111, Built Like That, "Pick a Lane"), ported
// from the owner-approved stills' plain three.js (channels/_labs/giant-structures/mackinac/core.js) to this kit.
//
// World, in METRES: the bridge runs along z, midspan at z = 0, the main towers at z = ±579 (3,800 ft main span), the
// cable anchorages at z = ±1128 (1,800 ft side spans), the structure ends on the shores at z = ±3900. North (St. Ignace,
// the toll plaza) is +z, south (Mackinaw City) is -z. Southbound traffic drives -z in the right-hand lanes x > 0. The
// roadway is 60.6 m (199 ft) above the water at midspan; the towers are 168 m (552 ft) tall. Water at y = 0.
// Four lanes: solid asphalt outside (|x| 4..7.9), open steel grating inside (|x| 0.5..4) that you can see the water through.
//
//   <DayStage sun={MK_SUN.day} fogColor={MK_MOOD.day.fog} fog={{ near: 900, far: 9000 }} ...>
//     <StraitsSky mood="day" t={sec} />                 sky with lit clouds, its own reflections, the camera's far plane
//     <StraitsWater t={sec} centre={[x, z]} />          choppy blue-green water, dense grid round `centre`
//     <MackinacBridge sway={0} ghost={0} span="main" grate={{ z: 6 }} />
//     <Traffic lane={MK.lane.southOuter} t={sec} count={6} />  <Freighter x={80} z={300} t={sec} />  <Gulls at={[..]} t={sec} />
//     <BridgeShadows at={[0, 60, 0]} box={700} />        shadows for a wide shot (the stage's sun box is a few metres)
//   </DayStage>
//
// Pure functions of their props (`t` seconds from the caller's frame); scatter is seeded (remotion `random`); repeated
// parts are instanced. Text on signs comes in as props; no figure is typed here.
import { Environment } from "@react-three/drei";
import { useThree } from "@react-three/fiber";
import React, { useLayoutEffect, useMemo, useRef } from "react";
import { random } from "remotion";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { concreteMap } from "./materials";
import { riverMaterial } from "./nature";
import type { V3 } from "./stage";

type Shader = Parameters<THREE.Material["onBeforeCompile"]>[0];
type Uniforms = Record<string, THREE.IUniform>;
const TAU = Math.PI * 2;
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const after = (src: string, chunk: string, code: string) => src.replace(`#include <${chunk}>`, `#include <${chunk}>\n${code}`);
const rnd = (seed: string, i: number) => random(`${seed}:${i}`);

// ---- dimensions ----------------------------------------------------------------------------------------------------

/** Key dimensions in metres (see the header for the axes). */
export const MK = {
  /** main towers at z = ±tower */
  tower: 579,
  /** cable anchorages at z = ±anchor */
  anchor: 1128,
  /** tower top above the water */
  top: 168,
  /** road surface above the water at midspan (199 ft) */
  deck: 60.6,
  /** the structure meets the shore at z = ±shore; the road reaches land height at z = ±land */
  shore: 3900,
  land: 4150,
  /** ground height on both shores */
  landY: 6,
  /** St. Ignace toll plaza (north, +z) */
  tollZ: 4320,
  /** the stiffening trusses and the main cables at x = ±truss; the railings at x = ±rail */
  truss: 10.35,
  cable: 10.35,
  rail: 8.3,
  /** road edges: asphalt |x| gridOut..road, grating |x| gridIn..gridOut, median inside ±gridIn */
  road: 7.9,
  gridOut: 4.0,
  gridIn: 0.5,
  /** lane centres from -x to +x (index 0..3); x > 0 drives south (-z) */
  lanes: [-5.95, -2.25, 2.25, 5.95] as const,
  lane: { northOuter: -5.95, northInner: -2.25, southInner: 2.25, southOuter: 5.95 },
  laneWidth: 3.7,
  /** stiffening truss depth in the suspended spans (38 ft) and in the approach spans */
  trussDepth: 11.6,
  approachDepth: 7,
  /** truss panel length */
  panel: 12,
  /** the tower legs' centres at the deck (x) and the piers under them */
  legX: 13.5,
  /** the grating cells (x, z) and their bars' half thickness */
  cell: [0.125, 0.15] as const,
} as const;

/** Road surface height at z. */
export function deckY(z: number): number {
  const a = Math.abs(z);
  if (a < 1500) return MK.deck - 9 * (a / 1500) ** 2;
  if (a < MK.shore) return Math.max(14, 51.6 - (a - 1500) * 0.016);
  return Math.max(MK.landY, 14 - ((a - MK.shore) * (14 - MK.landY)) / (MK.land - MK.shore));
}
/** How far (m, +x) the deck at z has moved when the middle of the main span has moved `sway` m: largest at midspan,
 * easing to nothing at the towers. */
export function swayAt(z: number, sway: number): number {
  if (Math.abs(z) >= MK.tower) return 0;
  const c = Math.cos((z / MK.tower) * (Math.PI / 2));
  return sway * c * c;
}
/** The road surface point at lane position x and z (with the deck swayed by `sway`). */
export function deckPoint(x: number, z: number, sway = 0): V3 {
  return [x + swayAt(z, sway), deckY(z), z];
}
/** Main cable height at z (between the anchorages). */
export function cableY(z: number): number {
  const a = Math.abs(z), lo = MK.deck + 3.4, sad = MK.top + 3.6;
  if (a <= MK.tower) return lo + (sad - lo) * (a / MK.tower) ** 2;
  const u = cl((a - MK.tower) / (MK.anchor - MK.tower)), end = deckY(MK.anchor) + 1.2;
  return sad + (end - sad) * u - 24 * Math.sin(Math.PI * u);
}
/** The shoreline (z of the water's edge) at x, on the north (+1) or south (-1) shore. */
export function shoreZ(x: number, side: 1 | -1): number {
  return side * (MK.shore - 30 + 38 * Math.sin(x / 310 + (side > 0 ? 1.3 : 0)) + 22 * Math.sin(x / 97 + 0.4) + 0.00004 * x * x);
}

/** Suggested sun (DayStage `sun`, also StraitsSky `sun`) and haze per mood. */
export const MK_SUN: Record<StraitsMood, V3> = { day: [-18, 17, -15], late: [-24, 10, 11], storm: [-17, 12, -18] };

// ---- shared helpers ------------------------------------------------------------------------------------------------

const BOX = new THREE.BoxGeometry(1, 1, 1);
const CYL = new THREE.CylinderGeometry(0.5, 0.5, 1, 10);
type Beam = [V3, V3, number, number];   // a, b, width, height
const o3 = new THREE.Object3D(), Yup = new THREE.Vector3(0, 1, 0);
/** a box (or a round rod) from a to b */
function beamMatrix([a, b, w, h]: Beam, round = false): THREE.Matrix4 {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), l = Math.max(1e-3, d.length());
  o3.position.copy(A).add(B).multiplyScalar(0.5);
  o3.rotation.set(0, 0, 0); o3.quaternion.identity(); o3.up.set(0, 1, 0);
  if (round) o3.quaternion.setFromUnitVectors(Yup, d.clone().normalize());
  else {
    if (Math.abs(d.y / l) > 0.999) o3.up.set(0, 0, 1);
    o3.lookAt(o3.position.clone().add(d));
  }
  o3.scale.set(w, round ? l : h, round ? w : l);
  o3.updateMatrix();
  return o3.matrix.clone();
}

/** an instanced mesh of fixed matrices (and optional colours), rebuilt when the list changes */
const Inst: React.FC<{ geo: THREE.BufferGeometry; mat: THREE.Material; mats: THREE.Matrix4[]; colors?: THREE.Color[]; shadow?: boolean; receive?: boolean }> = ({
  geo, mat, mats, colors, shadow = true, receive = true,
}) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const m = ref.current;
    if (!m) return;
    m.count = mats.length;
    for (let i = 0; i < mats.length; i++) m.setMatrixAt(i, mats[i]!);
    if (colors) for (let i = 0; i < colors.length && i < mats.length; i++) m.setColorAt(i, colors[i]!);
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  });
  if (!mats.length) return null;
  return <instancedMesh key={mats.length} ref={ref} args={[geo, mat, mats.length]} castShadow={shadow} receiveShadow={receive} frustumCulled={false} />;
};

const texCache = new Map<string, THREE.CanvasTexture>();
function canvasTex(key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, srgb = true): THREE.CanvasTexture {
  const hit = texCache.get(key);
  if (hit) return hit;
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 8;
  texCache.set(key, t);
  return t;
}

const std = (color: string, rough = 0.6, metal = 0, extra: THREE.MeshStandardMaterialParameters = {}) => {
  const m = new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal, ...extra });
  m.userData.finished = true;
  return m;
};

// a small noise for the steel and the roads (hash-based value noise)
const NOISE = `
  float mkH(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
  float mkN(vec2 x) { vec2 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(mkH(i), mkH(i + vec2(1, 0)), f.x), mix(mkH(i + vec2(0, 1)), mkH(i + 1.0), f.x), f.y); }`;

// ---- the sway: every deck part moves sideways in the vertex shader ------------------------------------------------------

type SwayU = { uMkSway: { value: number }; uMkInv: { value: THREE.Matrix4 }; uMkX: { value: THREE.Vector3 }; uMkGap: { value: THREE.Vector2 } };
const newSwayU = (): SwayU => ({ uMkSway: { value: 0 }, uMkInv: { value: new THREE.Matrix4() }, uMkX: { value: new THREE.Vector3(1, 0, 0) }, uMkGap: { value: new THREE.Vector2(1e9, 1e9) } });
const SWAY_DECL = `
  uniform float uMkSway; uniform mat4 uMkInv; uniform vec3 uMkX; uniform vec2 uMkGap;
  varying vec3 vMkP;
  float mkShift(vec3 p) {
    float a = abs(p.z); if (a >= ${MK.tower.toFixed(1)}) return 0.0;
    float c = cos(p.z * ${(Math.PI / 2 / MK.tower).toFixed(8)});
    return uMkSway * c * c * clamp(1.0 - (p.y - 61.0) / 130.0, 0.0, 1.0);
  }`;
const SWAY_VERT = `
  {
    mat4 mkM = modelMatrix;
    #ifdef USE_INSTANCING
      mkM = mkM * instanceMatrix;
    #endif
    vec3 mkW = (mkM * vec4(transformed, 1.0)).xyz;
    vMkP = (uMkInv * vec4(mkW, 1.0)).xyz;
    float mkD = mkShift(vMkP);
    if (mkD != 0.0) transformed += inverse(mat3(mkM)) * (uMkX * mkD);
  }`;
/** give a material the deck's sway (and, with `frag`, fragment code that can read vMkP, the unswayed bridge position) */
function swayable<M extends THREE.MeshStandardMaterial>(m: M, u: SwayU, key: string, frag?: { at: string; code: string; decl?: string }): M {
  m.onBeforeCompile = (sh: Shader) => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = after(after(sh.vertexShader, "common", SWAY_DECL), "begin_vertex", SWAY_VERT);
    sh.fragmentShader = after(sh.fragmentShader, "common", `uniform vec2 uMkGap; varying vec3 vMkP;\n${NOISE}\n${frag?.decl ?? ""}`);
    if (frag) sh.fragmentShader = after(sh.fragmentShader, frag.at, frag.code);
  };
  m.customProgramCacheKey = () => `mk-sway|${key}`;
  m.userData.finished = true;
  return m;
}

/** painted steel: fine mottling and darker weathering low on members */
const PAINT_FRAG = `
  {
    float n = mkN(vMkP.xz * 0.35 + vMkP.y * 0.2) * 0.6 + mkN(vMkP.zy * 2.1) * 0.4;
    diffuseColor.rgb *= 0.9 + 0.16 * n;
  }`;
/** asphalt in metres: grain, patches and two worn tyre tracks per lane */
const ROAD_FRAG = `
  {
    vec2 p = vMkP.xz;
    float px = max(fwidth(p.x), fwidth(p.y));
    float g = mix(mkN(p * 9.0), 0.5, smoothstep(0.01, 0.06, px)) * 0.5 + mkN(p * 0.7) * 0.3 + mkN(p * 0.08 + 3.0) * 0.2;
    float lane = abs(abs(p.x) - 5.95);
    float track = smoothstep(0.35, 0.0, abs(lane - 0.8)) * 0.6;
    diffuseColor.rgb *= 0.82 + 0.3 * g - 0.08 * track;
  }`;
/** the open grating: holes you see the water through; further away they merge into a darker, streaked lane */
const GRATE_DECL = "uniform vec3 uMkFar;";
const GRATE_FRAG = `
  {
    vec2 p = vMkP.xz;
    if (p.y > uMkGap.x && p.y < uMkGap.y) discard;
    float px = max(length(vec2(dFdx(p.x), dFdy(p.x))), length(vec2(dFdx(p.y), dFdy(p.y))));
    vec2 C = vec2(${MK.cell[0]}, ${MK.cell[1]});
    vec2 q = abs(fract(p / C) - 0.5) * C;                          // metres from the middle of a hole
    float bx = smoothstep(C.x * 0.5 - 0.011 - px * 0.6, C.x * 0.5 - 0.011 + px * 0.6, q.x);   // bearing bars (run along z)
    float bz = smoothstep(C.y * 0.5 - 0.008 - px * 0.6, C.y * 0.5 - 0.008 + px * 0.6, q.y);   // cross bars
    float bar = max(bx, bz);
    float far = smoothstep(0.012, 0.045, px);
    diffuseColor.a = mix(bar, 1.0, far);
    float streak = mix(bx, 0.32, smoothstep(0.04, 0.12, px));
    diffuseColor.rgb = mix(diffuseColor.rgb, mix(uMkFar, diffuseColor.rgb, streak), far);
    diffuseColor.rgb *= 0.9 + 0.2 * mkN(p * 1.3);
  }`;

/** ivory tower steel: plates with seams and rivet rows, in world metres (needs no UVs), weathering streaks */
function ivoryMaterial(): THREE.MeshStandardMaterial {
  const m = std("#fbe2b0", 0.58, 0.04, { envMapIntensity: 0.75 });
  m.onBeforeCompile = (sh: Shader) => {
    sh.vertexShader = after(after(sh.vertexShader, "common", "varying vec3 vIvW; varying vec3 vIvN;"), "project_vertex", `
      { mat4 ivM = modelMatrix;
        #ifdef USE_INSTANCING
          ivM = ivM * instanceMatrix;
        #endif
        vIvW = (ivM * vec4(transformed, 1.0)).xyz; vIvN = normalize(mat3(ivM) * objectNormal); }`);
    sh.fragmentShader = after(after(sh.fragmentShader, "common", `varying vec3 vIvW; varying vec3 vIvN;\n${NOISE}`), "color_fragment", `
      {
        vec3 an = abs(vIvN);
        float hc = an.x > an.z ? vIvW.z : vIvW.x;
        if (an.y > 0.7) hc = vIvW.x + vIvW.z;
        float y = an.y > 0.7 ? vIvW.z : vIvW.y;
        float px = max(max(fwidth(hc), fwidth(y)), 1e-4);
        float row = floor(y / 4.6);
        float fy = abs(fract(y / 4.6 + 0.5) - 0.5) * 4.6;
        float fx = abs(fract((hc + row * 0.77) / 1.55 + 0.5) - 0.5) * 1.55;
        float sw = max(0.02, px * 0.7);
        float seam = 1.0 - smoothstep(sw, sw + px * 1.5, min(fy, fx));
        float see = 1.0 - smoothstep(0.12, 0.6, px);
        float plate = mkH(vec2(row, floor((hc + row * 0.77) / 1.55)));
        diffuseColor.rgb *= 0.95 + 0.08 * plate;
        vec2 rv = vec2(abs(fract(hc / 0.24) - 0.5) * 0.24, min(abs(fy - 0.16), abs(fx - 0.14)));
        float rvD = length(rv);
        float rivet = 1.0 - smoothstep(0.03, 0.03 + px, rvD);
        float rim = smoothstep(0.02, 0.03, rvD) * (1.0 - smoothstep(0.03, 0.045 + px, rvD));
        float rf = 1.0 - smoothstep(0.008, 0.03, px);
        diffuseColor.rgb *= 1.0 - 0.2 * seam * see;
        diffuseColor.rgb *= 1.0 + (0.1 * rivet - 0.22 * rim) * rf;
        // rain streaks running down from the struts, darker grime near the water
        float st = mkN(vec2(hc * 1.7, y * 0.04)) * mkN(vec2(hc * 0.4 + 7.0, y * 0.11));
        diffuseColor.rgb *= 1.0 - 0.14 * smoothstep(0.25, 0.7, st) - 0.12 * smoothstep(30.0, 9.0, vIvW.y);
        diffuseColor.rgb *= 0.95 + 0.08 * mkN(vec2(hc, y) * 0.3);
      }`);
  };
  m.customProgramCacheKey = () => "mk-ivory";
  return m;
}

// ---- geometry builders ---------------------------------------------------------------------------------------------

type Sec = { y: number; cx: number; hx: number; hz: number; ch: number };
function octo(s: Sec): V3[] {
  const { y, cx, hx, hz, ch } = s, a = hz - ch, b = hx - ch;
  return ([[hx, a], [hx, -a], [b, -hz], [-b, -hz], [-hx, -a], [-hx, a], [-b, hz], [b, hz]] as [number, number][]).map(([x, z]) => [cx + x, y, z] as V3);
}
/** a chamfered, tapering prism through sections (same y twice makes a ledge), flat shaded, capped */
function loft(secs: Sec[]): THREE.BufferGeometry {
  const p: number[] = [];
  const tri = (a: V3, b: V3, c: V3) => p.push(...a, ...b, ...c);
  const rings = secs.map(octo);
  for (let i = 0; i < rings.length - 1; i++) {
    const L = rings[i]!, U = rings[i + 1]!;
    for (let k = 0; k < 8; k++) {
      const a = L[k]!, b = L[(k + 1) % 8]!, c = U[(k + 1) % 8]!, d = U[k]!;
      tri(a, b, c); tri(a, c, d);
    }
  }
  const cap = (r: V3[], up: boolean) => {
    const c: V3 = [r.reduce((s, v) => s + v[0], 0) / 8, r[0]![1], 0];
    for (let k = 0; k < 8; k++) up ? tri(c, r[k]!, r[(k + 1) % 8]!) : tri(c, r[(k + 1) % 8]!, r[k]!);
  };
  cap(rings[0]!, false); cap(rings[rings.length - 1]!, true);
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3));
  g.computeVertexNormals();
  g.setAttribute("uv", new THREE.Float32BufferAttribute(new Array((p.length / 3) * 2).fill(0), 2));
  return g;
}
/** a strip on the deck from x0 to x1 at height yo above the road, following deckY, uv in metres (x, z) */
function ribbon(x0: number, x1: number, yo: number, z0: number, z1: number, step = 6, flip = false): THREE.BufferGeometry {
  const p: number[] = [], uv: number[] = [], ix: number[] = [];
  let n = 0;
  for (let z = z0; ; z = Math.min(z + step, z1)) {
    const y = deckY(z) + yo;
    p.push(x0, y, z, x1, y, z); uv.push(x0, z, x1, z);
    if (n) flip ? ix.push(n * 2 - 2, n * 2 - 1, n * 2, n * 2 - 1, n * 2 + 1, n * 2) : ix.push(n * 2 - 2, n * 2, n * 2 - 1, n * 2 - 1, n * 2, n * 2 + 1);
    n++;
    if (z >= z1) break;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(ix);
  g.computeVertexNormals();
  return g;
}
/** a vertical strip along the deck at x from yo0 to yo1 above the road (a slab's edge) */
function wall(x: number, yo0: number, yo1: number, z0: number, z1: number, out: 1 | -1, step = 6): THREE.BufferGeometry {
  const p: number[] = [], uv: number[] = [], ix: number[] = [];
  let n = 0;
  for (let z = z0; ; z = Math.min(z + step, z1)) {
    const y = deckY(z);
    p.push(x, y + yo0, z, x, y + yo1, z); uv.push(z, yo0, z, yo1);
    if (n) out > 0 ? ix.push(n * 2 - 2, n * 2, n * 2 - 1, n * 2 - 1, n * 2, n * 2 + 1) : ix.push(n * 2 - 2, n * 2 - 1, n * 2, n * 2 - 1, n * 2 + 1, n * 2);
    n++;
    if (z >= z1) break;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(ix);
  g.computeVertexNormals();
  return g;
}
/** a slab: top, underside and both edges */
function slab(x0: number, x1: number, top: number, th: number, z0: number, z1: number): THREE.BufferGeometry {
  return mergeGeometries([ribbon(x0, x1, top, z0, z1), ribbon(x0, x1, top - th, z0, z1, 6, true), wall(x1, top - th, top, z0, z1, 1), wall(x0, top - th, top, z0, z1, -1)]);
}

// ---- the towers --------------------------------------------------------------------------------------------------

/** the legs' shape: centre, half width (x), half depth (z) at height y */
const leg = (y: number) => {
  const k = cl((y - 8) / 158);
  return { cx: lerp(14.2, 12.0, k), hx: lerp(3.0, 2.1, k), hz: lerp(4.25, 3.2, k) };
};
const legIn = (y: number) => { const l = leg(y); return l.cx - l.hx; };
/** the openings between the struts: [bottom, top, chamfer at the bottom corners, chamfer at the top corners] */
const OPENINGS: [number, number, number, number][] = [[9.6, 28, 0, 3.2], [36, 82, 0, 3.6], [90, 108.5, 1.6, 2.4], [115.5, 134.5, 1.6, 2.4], [141.5, 159, 1.6, 2.4]];
/** struts' [bottom, top] */
const STRUTS: [number, number][] = [[28, 36], [82, 90], [108.5, 115.5], [134.5, 141.5], [159, 168]];

let towerGeo: THREE.BufferGeometry | null = null;
function towerGeometry(): THREE.BufferGeometry {
  if (towerGeo) return towerGeo;
  const parts: THREE.BufferGeometry[] = [];
  for (const s of [-1, 1]) {
    const sec = (y: number, grow = 0, ch = 0.75): Sec => { const l = leg(y); return { y, cx: s * l.cx, hx: l.hx + grow, hz: l.hz + grow, ch: ch + grow * 0.5 }; };
    parts.push(loft([sec(7.5, 0.7), sec(10, 0.7), sec(10), sec(58.8), sec(58.8, 0.3), sec(60.4, 0.3), sec(60.4), sec(117), sec(117, 0.28), sec(118.6, 0.28), sec(118.6),
      sec(165), sec(165, 0.5), sec(169.2, 0.5), sec(169.2, 0.2), sec(170.2, 0.2)]));
    // the cable saddle housing on top of each leg, under the cable
    const sad = new THREE.BoxGeometry(3.6, 2.6, 8.2).toNonIndexed();
    sad.translate(s * MK.cable, 171.4, 0);
    parts.push(sad);
    // vertical pilaster ribs on each leg's outer face (the cellular legs' plate lines)
    for (const dz of [-1.6, 1.6]) {
      const y0 = 10, y1 = 165, l0 = leg(y0), l1 = leg(y1);
      const rib = loft([{ y: y0, cx: s * (l0.cx + l0.hx), hx: 0.18, hz: 0.28, ch: 0.08 }, { y: y1, cx: s * (l1.cx + l1.hx), hx: 0.18, hz: 0.28, ch: 0.08 }]);
      rib.translate(0, 0, dz);
      parts.push(rib);
    }
  }
  // the frame between the legs: struts with chamfered (knee-braced) openings, one bevelled plate
  const shape = new THREE.Shape();
  const yb = 8.6, yt = 168;
  shape.moveTo(-(legIn(yb) + 0.45), yb); shape.lineTo(legIn(yb) + 0.45, yb); shape.lineTo(legIn(yt) + 0.45, yt); shape.lineTo(-(legIn(yt) + 0.45), yt); shape.closePath();
  for (const [y0, y1, cb, ct] of OPENINGS) {
    const h = new THREE.Path(), x0 = legIn(y0) - 0.05, x1 = legIn(y1) - 0.05;
    h.moveTo(-x0 + cb, y0); h.lineTo(x0 - cb, y0); if (cb) h.lineTo(x0, y0 + cb);
    h.lineTo(x1, y1 - ct); h.lineTo(x1 - ct, y1); h.lineTo(-x1 + ct, y1); h.lineTo(-x1, y1 - ct);
    if (cb) h.lineTo(-x0, y0 + cb);
    h.closePath();
    shape.holes.push(h);
  }
  const frame = new THREE.ExtrudeGeometry(shape, { depth: 4.0, bevelEnabled: true, bevelThickness: 0.22, bevelSize: 0.22, bevelSegments: 1, curveSegments: 1 });
  frame.translate(0, 0, -2.0);
  parts.push(frame.toNonIndexed());
  // fascia bands along each strut's top and bottom edges, both faces
  for (const [y0, y1] of STRUTS) for (const y of [y0 + 0.35, y1 - 0.35]) {
    const w = 2 * legIn(y) + 0.6;
    const b = new THREE.BoxGeometry(w, 0.45, 4.9).toNonIndexed();
    b.translate(0, y, 0);
    parts.push(b);
  }
  // a walkway gallery and railing stubs on the top strut
  const top = new THREE.BoxGeometry(2 * legIn(168) + 1, 0.6, 5.4).toNonIndexed();
  top.translate(0, 168.3, 0);
  parts.push(top);
  for (const p of parts) { p.deleteAttribute("uv"); if (p.getAttribute("normal") == null) p.computeVertexNormals(); }
  towerGeo = mergeGeometries(parts.map((p) => { const q = p.index ? p.toNonIndexed() : p; return q; }))!;
  return towerGeo;
}

/** one main tower at z (in bridge coordinates), its concrete pier, its aviation lights */
const Tower: React.FC<{ z: number; ivory: THREE.Material; pier: THREE.Material; beacon: THREE.Material }> = ({ z, ivory, pier, beacon }) => {
  const geo = useMemo(towerGeometry, []);
  return (
    <group position={[0, 0, z]}>
      <mesh geometry={geo} material={ivory} castShadow receiveShadow />
      {/* the caisson piers under the legs and the wall between them */}
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh position={[s * 14.2, -1, 0]} material={pier} castShadow receiveShadow>
            <cylinderGeometry args={[10.5, 11.5, 14, 40]} />
          </mesh>
          <mesh position={[s * 14.2, 6.6, 0]} material={pier} castShadow receiveShadow>
            <cylinderGeometry args={[9.6, 10.5, 1.2, 40]} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 2.5, 0]} material={pier} castShadow receiveShadow>
        <boxGeometry args={[28, 9, 12]} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={`b${s}`} position={[s * 12.0, 173.2, 0]} material={beacon}>
          <sphereGeometry args={[0.55, 12, 8]} />
        </mesh>
      ))}
    </group>
  );
};

// ---- the bridge ----------------------------------------------------------------------------------------------------

export type BridgeSpan = "main" | "all" | [number, number];
export type BridgeProps = {
  /** metres the middle of the main span has moved sideways (+x); true scale (35 ft is 10.7) */
  sway?: number;
  /** 0..1: a glowing yellow dashed outline of the deck's normal place */
  ghost?: number;
  /** what to draw: "main" (the suspension bridge, anchorage to anchorage), "all" (shore to shore) or [z0, z1] */
  span?: BridgeSpan;
  /** real 3D grating bars (10 cm deep) on both grating lanes from z - len/2 to z + len/2, for shots at the wheel */
  grate?: { z: number; len?: number } | null;
  /** 0..1 street lamps and the necklace lights on */
  lamps?: number;
  /** the outline's line width (m) */
  ghostWidth?: number;
};

const spanRange = (s: BridgeSpan): [number, number] => (s === "main" ? [-MK.anchor - 70, MK.anchor + 70] : s === "all" ? [-MK.shore, MK.shore] : [Math.min(s[0], s[1]), Math.max(s[0], s[1])]);

const GREEN = "#3f7d5c", RAILG = "#4b8a68";

export const MackinacBridge: React.FC<BridgeProps> = ({ sway = 0, ghost = 0, span = "main", grate = null, lamps = 0, ghostWidth = 0.6 }) => {
  const [z0, z1] = spanRange(span);
  const u = useMemo(newSwayU, []);
  const root = useRef<THREE.Group>(null);
  u.uMkSway.value = sway;
  const gz0 = grate ? grate.z - (grate.len ?? 30) / 2 : 1e9, gz1 = grate ? grate.z + (grate.len ?? 30) / 2 : 1e9;
  u.uMkGap.value.set(gz0, gz1);
  // the sway works in the bridge's own coordinates, wherever the group is put
  useLayoutEffect(() => {
    const g = root.current;
    if (!g) return;
    g.updateWorldMatrix(true, false);
    u.uMkInv.value.copy(g.matrixWorld).invert();
    u.uMkX.value.set(1, 0, 0).transformDirection(g.matrixWorld);
  });

  const M = useMemo(() => {
    const green = swayable(std(GREEN, 0.5, 0.25), u, "green", { at: "color_fragment", code: PAINT_FRAG });
    const rail = swayable(std(RAILG, 0.48, 0.3), u, "rail", { at: "color_fragment", code: PAINT_FRAG });
    const cable = swayable(std("#467f63", 0.55, 0.3), u, "cable");
    const road = swayable(std("#5a5d61", 0.9), u, "road", { at: "color_fragment", code: ROAD_FRAG });
    const grateM = swayable(std("#8f9998", 0.5, 0.55, { alphaTest: 0.5, alphaToCoverage: true, side: THREE.DoubleSide }), u, "grate", { at: "color_fragment", code: GRATE_FRAG, decl: GRATE_DECL });
    const gu = { uMkFar: { value: new THREE.Color("#22343a") } };
    const prev = grateM.onBeforeCompile;
    grateM.onBeforeCompile = (sh, r) => { prev.call(grateM, sh, r); Object.assign(sh.uniforms, gu); };
    const bars = swayable(std("#98a2a1", 0.42, 0.6), u, "bars");
    const curb = swayable(std("#a8a59b", 0.85), u, "curb");
    const white = swayable(std("#f1eee2", 0.7), u, "white");
    const yellow = swayable(std("#f0b72a", 0.65), u, "yellow");
    const lamp = swayable(std("#fff4d8", 0.4, 0, { emissive: new THREE.Color("#ffd89a"), emissiveIntensity: 0 }), u, "lamp");
    const ivory = ivoryMaterial();
    const pier = std("#aaa79c", 0.92, 0, { map: concreteMap([2, 3], "#b3afa3") });
    const beacon = std("#ff3322", 0.4, 0, { emissive: new THREE.Color("#ff2a12"), emissiveIntensity: 2.2 });
    const glow = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 1.9, 0.45), transparent: true, depthWrite: false, toneMapped: false });
    const halo = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 1.1, 0.15), transparent: true, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending });
    return { green, rail, cable, road, grateM, bars, curb, white, yellow, lamp, ivory, pier, beacon, glow, halo };
  }, [u]);
  M.lamp.emissiveIntensity = 2.5 * cl(lamps);
  M.glow.opacity = 0.95 * cl(ghost);
  M.halo.opacity = 0.4 * cl(ghost);

  // ---- the roadway strips
  const roadGeo = useMemo(() => {
    const zr = (a: number, b: number) => [Math.max(a, z0), Math.min(b, z1)] as const;
    const [a, b] = zr(-MK.shore, MK.shore);
    const asph = mergeGeometries([slab(MK.gridOut, MK.road, 0, 0.28, a, b), slab(-MK.road, -MK.gridOut, 0, 0.28, a, b)]);
    const grid = mergeGeometries([ribbon(MK.gridIn, MK.gridOut, -0.01, a, b, 6), ribbon(-MK.gridOut, -MK.gridIn, -0.01, a, b, 6)]);
    const curb = mergeGeometries([slab(MK.road, 8.65, 0.22, 0.5, a, b), slab(-8.65, -MK.road, 0.22, 0.5, a, b), slab(-MK.gridIn, MK.gridIn, 0.2, 0.5, a, b)]);
    const walk = mergeGeometries([slab(8.65, 10.75, -0.35, 0.2, a, b), slab(-10.75, -8.65, -0.35, 0.2, a, b)]);
    const lines = (list: [number, number][], y = 0.012) => mergeGeometries(list.map(([x0, x1]) => ribbon(x0, x1, y, a, b, 6)));
    const white = lines([[3.93, 4.07], [-4.07, -3.93], [7.28, 7.42], [-7.42, -7.28]]);
    const yellow = lines([[0.53, 0.64], [-0.64, -0.53]], 0.205);
    return { asph, grid, curb, walk, white, yellow };
  }, [z0, z1]);

  // ---- the stiffening truss, floor system, railings, lamp posts
  const inst = useMemo(() => {
    const truss: Beam[] = [], rail: Beam[] = [], stringer: Beam[] = [], post: THREE.Matrix4[] = [], arm: Beam[] = [], head: THREE.Matrix4[] = [];
    const P = (x: number, y: number, z: number): V3 => [x, deckY(z) + y, z];
    const st = MK.panel, zs = Math.ceil(z0 / st) * st;
    for (let z = zs; z < z1 - 0.5; z += st) {
      const z2 = Math.min(z + st, z1), zm = (z + z2) / 2;
      if (Math.abs(zm) > MK.shore) continue;
      const D = Math.abs(zm) < 1700 ? -MK.trussDepth : -MK.approachDepth;
      for (const x of [-MK.truss, MK.truss]) {
        truss.push([P(x, -0.9, z), P(x, -0.9, z2), 0.7, 0.95], [P(x, D, z), P(x, D, z2), 0.7, 0.95], [P(x, -0.9, z), P(x, D, z), 0.42, 0.55]);
        const f = Math.round(z / st) % 2 === 0;
        truss.push([P(x, f ? -1 : D + 0.4, z), P(x, f ? D + 0.4 : -1, z2), 0.45, 0.5]);
        // a lighter sub-diagonal crossing it
        truss.push([P(x, (D - 1) / 2, z), P(x, f ? -1 : D + 0.4, zm), 0.22, 0.25]);
      }
      truss.push([P(-MK.truss, -1.3, z), P(MK.truss, -1.3, z), 0.5, 1.0], [P(-MK.truss, D, z), P(MK.truss, D, z), 0.4, 0.5], [P(-MK.truss, D, z), P(MK.truss, D, z2), 0.3, 0.3]);
      // stringers under both deck types (seen through the grating)
      for (const x of [-6.9, -5.1, -3.75, -0.75, 0.75, 3.75, 5.1, 6.9]) stringer.push([P(x, -0.55, z), P(x, -0.55, z2), 0.16, 0.55]);
      // railings: three rails, a post every 2 m
      for (const x of [-MK.rail, MK.rail]) {
        for (const [y, w] of [[0.62, 0.08], [0.98, 0.08], [1.34, 0.12]] as [number, number][]) rail.push([P(x, y, z), P(x, y, z2), w, w * 1.25]);
        for (let q = z; q < z2 - 0.1; q += 2) post.push(beamMatrix([P(x, 0.22, q), P(x, 1.4, q), 0.1, 0.1]));
      }
      // lamp posts every 48 m, alternating sides
      if (Math.round(z / st) % 4 === 0) {
        const s = Math.round(z / (st * 4)) % 2 === 0 ? 1 : -1, x = s * 8.45;
        post.push(beamMatrix([P(x, 0.22, z), P(x, 9.5, z), 0.2, 0.2]));
        arm.push([P(x, 9.4, z), P(x - s * 2.4, 9.9, z), 0.12, 0.12]);
        o3.position.set(x - s * 2.55, deckY(z) + 9.75, z); o3.rotation.set(0, 0, 0); o3.quaternion.identity(); o3.scale.set(0.9, 0.22, 0.45); o3.updateMatrix();
        head.push(o3.matrix.clone());
      }
    }
    // hangers from the main cables to the truss
    const hang: Beam[] = [];
    for (let z = -MK.anchor + 12; z <= MK.anchor - 12; z += st) {
      if (z < z0 || z > z1 || Math.abs(Math.abs(z) - MK.tower) < 7) continue;
      const cy = cableY(z) - 0.3, dy = deckY(z) - 0.6;
      if (cy > dy + 0.6) for (const x of [-MK.cable, MK.cable]) hang.push([[x, dy, z], [x, cy, z], 0.11, 0.11]);
    }
    // approach piers and the anchorages' stepped blocks
    const piers: Beam[] = [];
    for (const s of [-1, 1]) {
      const zs2: number[] = [];
      for (let z = MK.anchor + 60; z < 1700; z += 60) zs2.push(z);
      for (let z = 1700; z < MK.shore; z += 96) zs2.push(z);
      for (const za of zs2) {
        const z = s * za;
        if (z < z0 || z > z1) continue;
        const D = za < 1700 ? MK.trussDepth : MK.approachDepth, y = deckY(z) - D - 0.6;
        for (const x of [-8.5, 8.5]) piers.push([[x, -3, z], [x, y, z], 4.2, 6.5]);
        piers.push([[-10.8, y - 1.2, z], [10.8, y - 1.2, z], 4.8, 2.4], [[-8.5, y * 0.45, z], [8.5, y * 0.45, z], 2.2, 2.2]);
      }
    }
    return {
      truss: truss.map((b) => beamMatrix(b)), rail: rail.map((b) => beamMatrix(b)), stringer: stringer.map((b) => beamMatrix(b)), post,
      arm: arm.map((b) => beamMatrix(b)), head, hang: hang.map((b) => beamMatrix(b, true)), piers: piers.map((b) => beamMatrix(b)),
    };
  }, [z0, z1]);

  // ---- the main cables (with cable bands) and the necklace lights
  const cables = useMemo(() => {
    const a = Math.max(-MK.anchor, z0), b = Math.min(MK.anchor, z1);
    if (b <= a) return null;
    const geos: THREE.BufferGeometry[] = [];
    const bands: THREE.Matrix4[] = [], bulbs: THREE.Matrix4[] = [];
    for (const x of [-MK.cable, MK.cable]) {
      const pts: THREE.Vector3[] = [];
      for (let z = a; ; z = Math.min(z + 6, b)) { pts.push(new THREE.Vector3(x, cableY(z), z)); if (z >= b) break; }
      geos.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, "centripetal"), Math.max(8, pts.length * 2), 0.33, 10, false));
      for (let z = Math.ceil(a / 12) * 12; z <= b; z += 12) {
        const y = cableY(z), d = cableY(z + 0.5) - cableY(z - 0.5);
        o3.position.set(x, y, z); o3.rotation.set(-Math.atan2(d, 1), 0, 0); o3.scale.set(0.82, 0.82, 0.55); o3.updateMatrix();
        bands.push(o3.matrix.clone());
        if (Math.round(z / 12) % 3 === 0) { o3.position.set(x, y + 0.5, z); o3.rotation.set(0, 0, 0); o3.scale.set(0.3, 0.3, 0.3); o3.updateMatrix(); bulbs.push(o3.matrix.clone()); }
      }
    }
    return { tube: mergeGeometries(geos), bands, bulbs };
  }, [z0, z1]);

  // ---- the real grating patch
  const bars = useMemo(() => {
    if (!grate) return [] as THREE.Matrix4[];
    const out: THREE.Matrix4[] = [];
    const C = MK.cell;
    for (const s of [-1, 1]) {
      for (let x = MK.gridIn; x <= MK.gridOut + 1e-6; x += C[0]) {
        for (let z = gz0; z < gz1 - 0.01; z += 3) {
          const zb = Math.min(z + 3, gz1);
          out.push(beamMatrix([[s * x, deckY(z) - 0.05, z], [s * x, deckY(zb) - 0.05, zb], 0.022, 0.1]));
        }
      }
      for (let z = gz0 + C[1] / 2; z < gz1; z += C[1]) out.push(beamMatrix([[s * MK.gridIn, deckY(z) - 0.03, z], [s * MK.gridOut, deckY(z) - 0.03, z], 0.016, 0.06]));
      // the frame angles along each side of the lane
      for (const x of [MK.gridIn, MK.gridOut]) out.push(beamMatrix([[s * x, deckY(gz0) - 0.08, gz0], [s * x, deckY(gz1) - 0.08, gz1], 0.08, 0.16]));
    }
    return out;
  }, [grate ? grate.z : null, grate ? grate.len : null]); // eslint-disable-line react-hooks/exhaustive-deps

  // ---- the ghost: dashes along both edges of the deck's normal place
  const dashes = useMemo(() => {
    const out: THREE.Matrix4[] = [];
    const a = Math.max(-MK.tower - 260, z0), b = Math.min(MK.tower + 260, z1);
    for (const x of [-8.6, 8.6]) for (let z = a; z < b; z += 21) {
      o3.position.set(x, deckY(z + 6) + 0.45, z + 6); o3.rotation.set(0, 0, 0); o3.quaternion.identity(); o3.scale.set(1, 1, 12); o3.updateMatrix();
      out.push(o3.matrix.clone());
    }
    return out;
  }, [z0, z1]);
  const glowBox = useMemo(() => new THREE.BoxGeometry(ghostWidth, ghostWidth * 0.5, 1), [ghostWidth]);
  const haloBox = useMemo(() => new THREE.BoxGeometry(ghostWidth * 3.2, ghostWidth * 1.6, 1.15), [ghostWidth]);

  const towers = [-MK.tower, MK.tower].filter((z) => z >= z0 - 10 && z <= z1 + 10);
  const anchors = [-MK.anchor, MK.anchor].filter((z) => z >= z0 - 60 && z <= z1 + 60);
  return (
    <group ref={root}>
      <mesh geometry={roadGeo.asph} material={M.road} castShadow receiveShadow frustumCulled={false} />
      <mesh geometry={roadGeo.grid} material={M.grateM} receiveShadow frustumCulled={false} />
      <mesh geometry={roadGeo.curb} material={M.curb} castShadow receiveShadow frustumCulled={false} />
      <mesh geometry={roadGeo.walk} material={M.green} castShadow receiveShadow frustumCulled={false} />
      <mesh geometry={roadGeo.white} material={M.white} receiveShadow frustumCulled={false} />
      <mesh geometry={roadGeo.yellow} material={M.yellow} receiveShadow frustumCulled={false} />
      <Inst geo={BOX} mat={M.green} mats={inst.truss} />
      <Inst geo={BOX} mat={M.green} mats={inst.stringer} />
      <Inst geo={BOX} mat={M.rail} mats={inst.rail} />
      <Inst geo={BOX} mat={M.rail} mats={inst.post} />
      <Inst geo={BOX} mat={M.rail} mats={inst.arm} />
      <Inst geo={BOX} mat={M.lamp} mats={inst.head} shadow={false} />
      <Inst geo={CYL} mat={M.cable} mats={inst.hang} />
      <Inst geo={BOX} mat={M.pier} mats={inst.piers} />
      <Inst geo={BOX} mat={M.bars} mats={bars} />
      {cables && (
        <>
          <mesh geometry={cables.tube} material={M.cable} castShadow receiveShadow frustumCulled={false} />
          <Inst geo={CYL_BAND} mat={M.cable} mats={cables.bands} shadow={false} />
          {lamps > 0 && <Inst geo={BULB} mat={M.lamp} mats={cables.bulbs} shadow={false} receive={false} />}
        </>
      )}
      {towers.map((z) => <Tower key={z} z={z} ivory={M.ivory} pier={M.pier} beacon={M.beacon} />)}
      {anchors.map((z) => {
        const sg = Math.sign(z), y = deckY(z), top = y - MK.trussDepth - 0.4;
        return (
          <group key={z} position={[0, 0, z]}>
            {/* the anchorage block under the deck, the cable housings either side of it */}
            <mesh position={[0, (top - 4) / 2, sg * 36]} material={M.pier} castShadow receiveShadow>
              <boxGeometry args={[40, top + 4, 80]} />
            </mesh>
            {[-1, 1].map((s) => (
              <mesh key={s} position={[s * 11.6, (top + y + 3.5) / 2, sg * 16]} material={M.pier} castShadow receiveShadow>
                <boxGeometry args={[4.8, y + 3.5 - top, 36]} />
              </mesh>
            ))}
            <mesh position={[0, top - 6, sg * 60]} material={M.pier} castShadow receiveShadow>
              <boxGeometry args={[46, 12, 44]} />
            </mesh>
          </group>
        );
      })}
      {ghost > 0.001 && (
        <>
          <Inst geo={glowBox} mat={M.glow} mats={dashes} shadow={false} receive={false} />
          <Inst geo={haloBox} mat={M.halo} mats={dashes} shadow={false} receive={false} />
        </>
      )}
    </group>
  );
};
const CYL_BAND = new THREE.CylinderGeometry(0.5, 0.5, 1, 12).rotateX(Math.PI / 2);
const BULB = new THREE.SphereGeometry(1, 8, 6);

/** Shadows for a wide shot: moves the stage's sun so its shadow box covers `box` metres round `at` (the stage's own box
 * is a few metres round the subject). Put inside the DayStage. */
export const BridgeShadows: React.FC<{ at: V3; box: number }> = ({ at, box }) => {
  const scene = useThree((s) => s.scene);
  useLayoutEffect(() => {
    const sun = scene.getObjectByName("sun") as THREE.DirectionalLight | undefined;
    if (!sun) return;
    const dir = sun.position.clone().sub(sun.target.position).normalize();
    if (dir.lengthSq() < 0.5) return;
    sun.target.position.set(...at);
    sun.target.updateMatrixWorld();
    sun.position.set(...at).addScaledVector(dir, box * 2.5);
    const c = sun.shadow.camera;
    c.left = c.bottom = -box; c.right = c.top = box; c.near = 1; c.far = box * 5;
    c.updateProjectionMatrix();
    sun.shadow.normalBias = box * 0.0009;
    sun.shadow.bias = -0.0002;
  });
  return null;
};

// ---- the water ------------------------------------------------------------------------------------------------------

export type WaterProps = {
  /** seconds */
  t: number;
  /** 0..1: grey, rougher, more whitecaps */
  storm?: number;
  /** metres across (square) */
  size?: number;
  /** where the grid is densest (under the camera's look point) */
  centre?: [number, number];
  /** wave height (m) and wavelength (m) on a calm day; `storm` raises both */
  wave?: number;
  scale?: number;
  /** 0..1 whitecaps on a calm day */
  foam?: number;
  /** foam where the water breaks on the piers and anchorages (in world coordinates with the bridge at the origin) */
  piers?: boolean;
  /** radians the bridge's group is turned by round y (so the pier foam lands on the piers) */
  bridgeYaw?: number;
};

const gradedPlane = (size: number, n: number, cx: number, cz: number) => {
  const g = new THREE.PlaneGeometry(2, 2, n, n).rotateX(-Math.PI / 2);
  const p = g.attributes.position as THREE.BufferAttribute;
  const f = (u: number) => Math.sign(u) * (size / 2) * Math.abs(u) ** 2.4;
  for (let i = 0; i < p.count; i++) p.setXYZ(i, cx + f(p.getX(i)), 0, cz + f(p.getZ(i)));
  g.computeVertexNormals();
  return g;
};

/** The Straits: deep blue-green choppy water with waves and whitecaps, moving with `t`; `storm` greys and roughens it. */
export const StraitsWater: React.FC<WaterProps> = ({ t, storm = 0, size = 30000, centre = [0, 0], wave = 0.5, scale = 11, foam = 0.42, piers = true, bridgeYaw = 0 }) => {
  const mat = useMemo(() => {
    const m = riverMaterial();
    m.roughness = 0.14;
    m.envMapIntensity = 0.75;
    return m;
  }, []);
  const geo = useMemo(() => gradedPlane(size, 190, centre[0], centre[1]), [size, centre[0], centre[1]]); // eslint-disable-line react-hooks/exhaustive-deps
  useLayoutEffect(() => () => geo.dispose(), [geo]);
  const s = cl(storm);
  const u = mat.userData.u as Uniforms;
  u.uRvT!.value = t;
  u.uRvWave!.value = lerp(wave, wave * 2.6, s);
  u.uRvScale!.value = lerp(scale, scale * 1.45, s);
  u.uRvFoam!.value = lerp(foam, Math.min(0.75, foam * 1.9), s);
  (u.uRvFlow!.value as THREE.Vector2).set(lerp(0.35, 1.6, s), lerp(-0.7, -2.4, s));
  const spots: [number, number, number][] = piers ? [[-14.2, -MK.tower, 11], [14.2, -MK.tower, 11], [-14.2, MK.tower, 11], [14.2, MK.tower, 11], [0, -MK.anchor - 34, 24], [0, MK.anchor + 34, 24]] : [];
  const cy = Math.cos(bridgeYaw), sy = Math.sin(bridgeYaw);
  spots.forEach(([x, z, r], i) => (u.uRvBreak!.value as THREE.Vector3[])[i]!.set(x * cy + z * sy, -x * sy + z * cy, r));
  u.uRvN!.value = spots.length;
  mat.color.set("#063f55").lerp(new THREE.Color("#2e4247"), s);
  (u.uRvShallow!.value as THREE.Color).set("#1f7c8a").lerp(new THREE.Color("#60777a"), s);
  (u.uRvSpray!.value as THREE.Color).set("#eef6f6").lerp(new THREE.Color("#d9e0e1"), s);
  return <mesh geometry={geo} material={mat} receiveShadow frustumCulled={false} />;
};

// ---- the sky --------------------------------------------------------------------------------------------------------

export type StraitsMood = "day" | "late" | "storm";
type MoodSpec = { top: string; mid: string; low: string; cloud: string; shade: string; cover: number; sun: string; fog: string; below: string };
/** per mood: the sky's colours, the fog colour to pass the DayStage (`fogColor`) */
export const MK_MOOD: Record<StraitsMood, MoodSpec> = {
  day: { top: "#1559b0", mid: "#5fabe4", low: "#f2dcb4", cloud: "#ffffff", shade: "#b4c6da", cover: 0.47, sun: "#fff0d2", fog: "#b3d2e6", below: "#2a6f86" },
  late: { top: "#2f6fc0", mid: "#8fb6d6", low: "#ffc98c", cloud: "#fff0dc", shade: "#c48a94", cover: 0.5, sun: "#ffc27a", fog: "#e9c8a8", below: "#4b6a78" },
  storm: { top: "#1d2733", mid: "#475866", low: "#9fb0ae", cloud: "#8b9aa3", shade: "#25303a", cover: 0.74, sun: "#d8e4e6", fog: "#7e8f96", below: "#2a3a40" },
};

function skyMaterial(): THREE.ShaderMaterial {
  const C = () => new THREE.Color();
  return new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, depthTest: true, fog: false, toneMapped: false,
    uniforms: { top: { value: C() }, mid: { value: C() }, low: { value: C() }, cl: { value: C() }, sh: { value: C() }, sc: { value: C() }, below: { value: C() },
      s: { value: new THREE.Vector3(0, 1, 0) }, cover: { value: 0.5 }, drift: { value: 0 } },
    vertexShader: "varying vec3 d; void main(){ d = normalize(position); vec4 p = projectionMatrix * mat4(mat3(modelViewMatrix)) * vec4(position, 1.0); gl_Position = p.xyww; }",
    fragmentShader: `varying vec3 d; uniform vec3 top, mid, low, cl, sh, sc, s, below; uniform float cover, drift;
      float h(vec3 p){ p = fract(p * 0.3183 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
      float n(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
        return mix(mix(mix(h(i), h(i + vec3(1,0,0)), f.x), mix(h(i + vec3(0,1,0)), h(i + vec3(1,1,0)), f.x), f.y),
                   mix(mix(h(i + vec3(0,0,1)), h(i + vec3(1,0,1)), f.x), mix(h(i + vec3(0,1,1)), h(i + 1.0), f.x), f.y), f.z); }
      float fbm(vec3 p){ float a = 0.5, r = 0.0; for (int i = 0; i < 6; i++) { r += a * n(p); p = p * 2.03 + 7.1; a *= 0.5; } return r; }
      void main(){
        vec3 e = normalize(d); float y = max(e.y, 0.0);
        vec3 c = mix(low, mid, smoothstep(0.0, 0.16, y)); c = mix(c, top, smoothstep(0.1, 0.75, y));
        float k = max(dot(e, s), 0.0);
        c += sc * (pow(k, 8.0) * 0.18 + pow(k, 60.0) * 0.35 + smoothstep(0.9994, 0.9998, k) * 6.0);
        vec3 p = vec3(e.x, e.y * 2.6, e.z) * 3.2 + 3.7 + vec3(drift, 0.0, drift * 0.4);
        float f = fbm(p), g = fbm(p + s * 0.35);
        float m = smoothstep(1.0 - cover, 1.0 - cover + 0.2, f + 0.06) * smoothstep(0.0, 0.07, e.y);
        vec3 cc = mix(cl, sh, smoothstep(0.35, 0.7, g)) + sc * pow(k, 10.0) * 0.3;
        c = mix(c, cc, m * 0.94);
        if (e.y < 0.0) c = mix(low, below, smoothstep(0.0, 0.08, -e.y));
        gl_FragColor = vec4(c, 1.0);
      }`,
  });
}

export type SkyProps = {
  mood?: StraitsMood;
  /** the sun's direction (pass the same as the DayStage `sun`); default MK_SUN[mood] */
  sun?: V3;
  /** 0..1 cloud cover (default the mood's) */
  cover?: number;
  /** seconds: the clouds drift */
  t?: number;
  /** 0..1 rain (default 1 in a storm, else 0) */
  rain?: number;
  /** the camera's far plane (m); the stage's default stops at 600 */
  far?: number;
  /** the near plane (default 0.3 m; 1-2 for wide shots: the ambient occlusion reads depth, and a tiny near plane over
   * 30 km of depth turns distant water blotchy) */
  near?: number;
  /** light the scene from this sky (reflections in the water and steel) */
  env?: boolean;
  /** scene fog in this mood's colour; leave out to keep the stage's */
  haze?: { near: number; far: number };
};

/** A big sky with lit clouds that goes with the camera (it stands in for the stage's 300 m dome, which would hide a bridge
 * kilometres long), its reflections, the camera's far plane, and in a storm a `Rain` of streaks round the camera. */
export const StraitsSky: React.FC<SkyProps> = ({ mood = "day", sun, cover, t = 0, rain, far = 30000, near = 0.3, env = true, haze }) => {
  const spec = MK_MOOD[mood];
  const mat = useMemo(skyMaterial, []);
  const sd = sun ?? MK_SUN[mood];
  const U = mat.uniforms;
  (U.top!.value as THREE.Color).set(spec.top); (U.mid!.value as THREE.Color).set(spec.mid); (U.low!.value as THREE.Color).set(spec.low);
  (U.cl!.value as THREE.Color).set(spec.cloud); (U.sh!.value as THREE.Color).set(spec.shade); (U.sc!.value as THREE.Color).set(spec.sun);
  (U.below!.value as THREE.Color).set(spec.below);
  (U.s!.value as THREE.Vector3).set(...sd).normalize();
  U.cover!.value = cover ?? spec.cover;
  U.drift!.value = t * 0.004;
  const scene = useThree((s) => s.scene);
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  useLayoutEffect(() => {
    scene.traverse((o) => { if (o.userData?.sky) o.visible = false; });
    if (haze) scene.fog = new THREE.Fog(spec.fog, haze.near, haze.far);
    if (camera.far !== far || camera.near !== near) {
      camera.far = far;
      camera.near = near;
      camera.updateProjectionMatrix();
    }
  });
  const k = rain ?? (mood === "storm" ? 1 : 0);
  return (
    <>
      <mesh material={mat} scale={100} renderOrder={-10} frustumCulled={false} userData={{ noFail: true, noFade: true }}>
        <sphereGeometry args={[1, 48, 32]} />
      </mesh>
      {env && (
        <Environment resolution={256} frames={1} environmentIntensity={mood === "storm" ? 0.7 : 0.95}>
          <mesh material={mat} scale={100}>
            <sphereGeometry args={[1, 48, 32]} />
          </mesh>
        </Environment>
      )}
      {k > 0.001 && <Rain t={t} k={k} />}
    </>
  );
};

/** Rain: streaks falling past the camera wherever it is (a box round the eye), slanting with `wind` (m/s along x, z). */
export const Rain: React.FC<{ t: number; k?: number; count?: number; wind?: [number, number]; box?: number; seed?: number }> = ({ t, k = 1, count = 2600, wind = [9, -3], box = 70, seed = 1 }) => {
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const p = new Float32Array(count * 6), e = new Float32Array(count * 2), sd = new Float32Array(count * 6);
    for (let i = 0; i < count; i++) {
      const a = rnd(`rain${seed}`, i * 4), b = rnd(`rain${seed}`, i * 4 + 1), c = rnd(`rain${seed}`, i * 4 + 2), w = rnd(`rain${seed}`, i * 4 + 3);
      for (let j = 0; j < 2; j++) { sd.set([a, b, c], i * 6 + j * 3); e[i * 2 + j] = j + w * 0.001; }
    }
    g.setAttribute("position", new THREE.BufferAttribute(p, 3));
    g.setAttribute("aSeed", new THREE.BufferAttribute(sd, 3));
    g.setAttribute("aEnd", new THREE.BufferAttribute(e, 1));
    return g;
  }, [count, seed]);
  const mat = useMemo(() => new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, fog: false,
    uniforms: { uT: { value: 0 }, uK: { value: 1 }, uBox: { value: new THREE.Vector3() }, uVel: { value: new THREE.Vector3() } },
    vertexShader: `attribute vec3 aSeed; attribute float aEnd; uniform float uT; uniform vec3 uBox, uVel; varying float vA;
      void main(){
        vec3 q = aSeed * uBox + uVel * uT;
        vec3 rel = mod(q - cameraPosition + uBox * 0.5, uBox) - uBox * 0.5;
        float len = 0.7 + 1.1 * fract(aSeed.x * 91.7);
        vec3 w = cameraPosition + rel - normalize(uVel) * len * floor(aEnd + 0.5);
        vA = (0.3 + 0.7 * fract(aSeed.z * 53.1)) * (1.0 - smoothstep(0.25, 0.5, length(rel / uBox)));
        gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0);
      }`,
    fragmentShader: "uniform float uK; varying float vA; void main(){ gl_FragColor = vec4(vec3(0.86, 0.9, 0.93), vA * uK * 0.42); }",
  }), []);
  mat.uniforms.uT!.value = t;
  mat.uniforms.uK!.value = cl(k);
  (mat.uniforms.uBox!.value as THREE.Vector3).set(box, box * 0.7, box);
  (mat.uniforms.uVel!.value as THREE.Vector3).set(wind[0], -11, wind[1]);
  return <lineSegments geometry={geo} material={mat} frustumCulled={false} renderOrder={5} />;
};

// ---- ships ---------------------------------------------------------------------------------------------------------

/** a foam wake texture: brightest at the stern (v = 0), spreading and fading behind */
function wakeTex(key: string, spreadK: number): THREE.CanvasTexture {
  return canvasTex(`mk-wake-${key}`, 256, 1024, (g) => {
    g.clearRect(0, 0, 256, 1024);
    for (let i = 0; i < 7000; i++) {
      const t = rnd(`wk${key}`, i * 5) ** 1.25, side = rnd(`wk${key}`, i * 5 + 1) < 0.5 ? -1 : 1, mid = rnd(`wk${key}`, i * 5 + 2) < 0.42;
      const off = mid ? (rnd(`wk${key}`, i * 5 + 3) - 0.5) * 0.12 * (1 + t * 2) : side * (0.06 + t * spreadK) + (rnd(`wk${key}`, i * 5 + 3) - 0.5) * 0.08 * (1 + t);
      g.fillStyle = `rgba(242,250,252,${0.55 * (1 - t) * (0.4 + 0.6 * rnd(`wk${key}`, i * 5 + 4))})`;
      g.beginPath();
      g.ellipse(128 + off * 256, t * 1024, 1 + rnd(`wk${key}`, i) * 4, 1 + rnd(`wk${key}`, i + 9) * 3, 0, 0, TAU);
      g.fill();
    }
  });
}
const wakeMat = (key: string, spread: number) => new THREE.MeshBasicMaterial({ map: wakeTex(key, spread), transparent: true, depthWrite: false, fog: true, polygonOffset: true, polygonOffsetFactor: -2 });

type ShipProps = { x: number; z: number; t: number; /** radians; 0 = bow toward -z */ yaw?: number; /** m/s */ speed?: number; scale?: number };
const heading = (yaw: number): [number, number] => [-Math.sin(yaw), -Math.cos(yaw)];

/** A red Great Lakes freighter (about 200 m): pilothouse forward, engine house and stack aft, hatches, a self-unloader
 * boom, a foam wake; it sails along its heading with `t`. */
export const Freighter: React.FC<ShipProps> = ({ x, z, t, yaw = 0.5, speed = 6, scale = 1 }) => {
  const M = useMemo(() => ({
    red: std("#9c2f26", 0.55, 0.15), black: std("#1d2024", 0.6), deck: std("#6d4a3a", 0.8), hatch: std("#7f5a48", 0.75, 0.1),
    white: std("#f1eee4", 0.55), glass: std("#1a2a33", 0.15, 0.4), grey: std("#8d9296", 0.6, 0.3), wake: wakeMat("ship", 0.34), bow: wakeMat("bow", 0.18),
  }), []);
  const hull = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-11.5, 96); s.lineTo(11.5, 96); s.lineTo(11.5, -78); s.quadraticCurveTo(11, -96, 0, -104); s.quadraticCurveTo(-11, -96, -11.5, -78); s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: 13, bevelEnabled: true, bevelThickness: 0.4, bevelSize: 0.4, bevelSegments: 2, curveSegments: 16 });
    g.rotateX(Math.PI / 2); g.translate(0, 7.5, 0);   // shape y -> -z... after rotateX(+90): y -> z, extrude z -> -y
    return g;
  }, []);
  const hatches = useMemo(() => Array.from({ length: 16 }, (_, i) => { o3.position.set(0, 7.9, -70 + i * 9.4); o3.rotation.set(0, 0, 0); o3.scale.set(16, 0.9, 6.2); o3.updateMatrix(); return o3.matrix.clone(); }), []);
  const [fx, fz] = heading(yaw);
  const d = speed * t;
  const bob = Math.sin(t * 0.7) * 0.15, roll = Math.sin(t * 0.55 + 1) * 0.008;
  return (
    <group position={[x + fx * d, 0, z + fz * d]} rotation-y={yaw} scale={scale}>
      <group position-y={bob} rotation-z={roll}>
        <mesh geometry={hull} material={M.red} castShadow receiveShadow />
        {/* black boot top at the waterline */}
        <mesh position={[0, 0.2, -4]} material={M.black}><boxGeometry args={[23.6, 1.2, 188]} /></mesh>
        <mesh position={[0, 7.75, -4]} material={M.deck} receiveShadow><boxGeometry args={[22.2, 0.5, 184]} /></mesh>
        <Inst geo={BOX} mat={M.hatch} mats={hatches} />
        {/* pilothouse forward */}
        <mesh position={[0, 11.5, -88]} material={M.white} castShadow><boxGeometry args={[19, 7, 10]} /></mesh>
        <mesh position={[0, 16.5, -88]} material={M.white} castShadow><boxGeometry args={[14, 3.4, 8]} /></mesh>
        <mesh position={[0, 16.8, -92.1]} material={M.glass}><boxGeometry args={[13.4, 1.5, 0.2]} /></mesh>
        <mesh position={[0, 13.2, -93.1]} material={M.glass}><boxGeometry args={[17, 1.0, 0.2]} /></mesh>
        <mesh position={[0, 20, -88]} material={M.grey}><cylinderGeometry args={[0.2, 0.2, 4, 6]} /></mesh>
        {/* engine house and stack aft */}
        <mesh position={[0, 12, 84]} material={M.white} castShadow><boxGeometry args={[21, 8, 16]} /></mesh>
        <mesh position={[0, 17.5, 86]} material={M.white} castShadow><boxGeometry args={[15, 3.4, 10]} /></mesh>
        <mesh position={[0, 17.8, 80.9]} material={M.glass}><boxGeometry args={[14, 1.4, 0.2]} /></mesh>
        <mesh position={[0, 22, 90]} material={M.black} castShadow><boxGeometry args={[4.6, 8, 6]} /></mesh>
        <mesh position={[0, 20.6, 90]} material={M.red}><boxGeometry args={[4.7, 1.2, 6.1]} /></mesh>
        {/* self-unloader boom lying along the deck */}
        <mesh position={[2, 10.2, 20]} rotation-x={0.02} material={M.grey} castShadow><boxGeometry args={[2.2, 2.2, 90]} /></mesh>
        <mesh position={[2, 9.4, 66]} material={M.grey}><boxGeometry args={[4, 3, 4]} /></mesh>
      </group>
      {/* wake and bow wave */}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.25, 96 + 190]} material={M.wake}><planeGeometry args={[80, 380]} /></mesh>
      <mesh rotation-x={-Math.PI / 2} rotation-z={Math.PI} position={[0, 0.3, -96]} material={M.bow}><planeGeometry args={[34, 30]} /></mesh>
    </group>
  );
};

/** A small cabin boat (about 12 m) with three tiny people aboard and a foam wake. */
export const SmallBoat: React.FC<ShipProps & { people?: [string, string, string] }> = ({ x, z, t, yaw = 0.8, speed = 7, scale = 1, people = ["#ffcf2e", "#2f6fd6", "#e5412d"] }) => {
  const M = useMemo(() => ({
    white: std("#ffffff", 0.42), teak: std("#b9854f", 0.7), red: std("#e5412d", 0.5), glass: std("#14232c", 0.2, 0.3), blue: std("#14506b", 0.4),
    skin: std("#e0aa86", 0.7), wake: wakeMat("boat", 0.42),
  }), []);
  const hull = useMemo(() => {
    const h = new THREE.Shape();
    h.moveTo(-2.1, 6); h.lineTo(2.1, 6); h.lineTo(2.1, -2); h.quadraticCurveTo(1.8, -5, 0, -6.6); h.quadraticCurveTo(-1.8, -5, -2.1, -2); h.closePath();
    const g = new THREE.ExtrudeGeometry(h, { depth: 1.6, bevelEnabled: true, bevelThickness: 0.15, bevelSize: 0.15, bevelSegments: 2, curveSegments: 12 });
    g.rotateX(Math.PI / 2); g.translate(0, 1.2, 0);
    return g;
  }, []);
  const [fx, fz] = heading(yaw);
  const d = speed * t, bob = Math.sin(t * 1.9) * 0.08, pitch = Math.sin(t * 1.5 + 0.5) * 0.02;
  const pm = people.map((c) => std(c, 0.7));
  return (
    <group position={[x + fx * d, 0, z + fz * d]} rotation-y={yaw} scale={scale}>
      <group position-y={bob} rotation-x={pitch}>
        <mesh geometry={hull} material={M.white} castShadow receiveShadow />
        <mesh position={[0, 1.3, 0.6]} material={M.teak} receiveShadow><boxGeometry args={[3.7, 0.15, 10]} /></mesh>
        <mesh position={[0, 2.2, -0.6]} material={M.white} castShadow><boxGeometry args={[3.0, 1.6, 4.2]} /></mesh>
        <mesh position={[0, 3.05, -0.5]} material={M.red} castShadow><boxGeometry args={[2.6, 0.22, 3.0]} /></mesh>
        <mesh position={[0, 2.5, -2.72]} material={M.glass}><boxGeometry args={[2.8, 0.7, 0.1]} /></mesh>
        {[-1, 1].map((s) => <mesh key={s} position={[s * 1.95, 1.55, 0]} material={M.blue}><boxGeometry args={[0.18, 0.35, 11]} /></mesh>)}
        {([[-0.9, 3.6], [1.0, 4.4], [0, -4.0]] as [number, number][]).map(([px, pz], i) => (
          <group key={i} position={[px, 1.4, pz]}>
            <mesh position-y={0.55} material={pm[i]!} castShadow><capsuleGeometry args={[0.3, 0.6, 4, 10]} /></mesh>
            <mesh position-y={1.25} material={M.skin} castShadow><sphereGeometry args={[0.24, 12, 10]} /></mesh>
          </group>
        ))}
      </group>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.2, 6 + 30]} material={M.wake}><planeGeometry args={[24, 64]} /></mesh>
    </group>
  );
};

// ---- gulls ---------------------------------------------------------------------------------------------------------

let gullGeo: { inner: THREE.BufferGeometry; outer: THREE.BufferGeometry; tip: THREE.BufferGeometry; tail: THREE.BufferGeometry } | null = null;
function gullGeometry() {
  if (gullGeo) return gullGeo;
  const shape = (pts: [number, number][]) => { const s = new THREE.Shape(); s.moveTo(...pts[0]!); for (const p of pts.slice(1)) s.lineTo(...p); s.closePath(); return new THREE.ShapeGeometry(s).rotateX(Math.PI / 2); };
  // span along +x, chord along z (leading edge at -z); a gull's arm wing is broad, its hand wing long, swept and pointed
  gullGeo = {
    inner: shape([[0, -0.1], [0.12, -0.118], [0.3, -0.112], [0.31, 0.06], [0.16, 0.115], [0, 0.135]]),
    outer: shape([[0, -0.112], [0.14, -0.094], [0.27, -0.055], [0.41, 0.02], [0.33, 0.055], [0.18, 0.07], [0, 0.06]]),
    tip: shape([[0.25, -0.058], [0.41, 0.02], [0.33, 0.055], [0.25, 0.062]]).translate(0, 0.003, 0),
    tail: shape([[-0.07, 0.2], [0.07, 0.2], [0.08, 0.33], [-0.08, 0.33]]),
  };
  return gullGeo;
}

/** Gulls circling round `at`: real gull wings (arm and hand, black tips) that flap, then glide with bent wings. `size`
 * scales them (keep it under 2). */
export const Gulls: React.FC<{ at: V3; t: number; count?: number; radius?: number; size?: number; seed?: number; spread?: number }> = ({ at, t, count = 5, radius = 30, size = 1, seed = 1, spread = 14 }) => {
  const G = useMemo(gullGeometry, []);
  const M = useMemo(() => ({
    white: std("#f6f6f2", 0.75, 0, { side: THREE.DoubleSide }), wing: std("#c3ccd2", 0.7, 0, { side: THREE.DoubleSide }), black: std("#1c1d20", 0.7, 0, { side: THREE.DoubleSide }),
    beak: std("#f2c230", 0.5),
  }), []);
  return (
    <group position={at}>
      {Array.from({ length: count }, (_, i) => {
        const r = (k: number) => rnd(`gull${seed}`, i * 9 + k);
        const R = radius * (0.5 + r(0)), w = (0.12 + 0.12 * r(1)) * (r(2) < 0.5 ? 1 : -1), a = r(3) * TAU + w * t;
        const y = (r(4) - 0.5) * spread + Math.sin(t * 0.6 + i) * 1.2;
        const px = Math.cos(a) * R, pz = Math.sin(a) * R;
        const yaw = Math.atan2(-(-Math.sin(a) * w), -(Math.cos(a) * w)) ; // heading along the circle (gull faces -z)
        // flap for a while, then glide
        const cyc = 3.2 + 2 * r(5), ph = ((t + r(6) * cyc) % cyc) / cyc, flapping = ph < 0.42;
        const beat = Math.sin((t + r(7)) * TAU * 2.6);
        const inner = flapping ? 0.15 + 0.55 * beat : 0.14;
        const outer = flapping ? -0.2 + 0.5 * Math.sin((t + r(7)) * TAU * 2.6 - 0.9) : -0.2;
        const bank = -Math.sign(w) * 0.35;
        return (
          <group key={i} position={[px, y, pz]} rotation={[0, yaw, bank, "YXZ"]} scale={size}>
            <mesh material={M.white} scale={[0.075, 0.07, 0.24]} castShadow><sphereGeometry args={[1, 12, 10]} /></mesh>
            <mesh material={M.white} position={[0, 0.045, -0.22]} castShadow><sphereGeometry args={[0.052, 12, 10]} /></mesh>
            <mesh material={M.beak} position={[0, 0.04, -0.29]} rotation-x={-Math.PI / 2}><coneGeometry args={[0.014, 0.06, 6]} /></mesh>
            <mesh geometry={G.tail} material={M.white} />
            {[-1, 1].map((s) => (
              <group key={s} scale={[s, 1, 1]} position={[0, 0.03, -0.03]}>
                <group position={[0.05, 0, 0]} rotation-z={inner}>
                  <mesh geometry={G.inner} material={M.wing} castShadow />
                  <group position={[0.3, 0, 0]} rotation-z={outer}>
                    <mesh geometry={G.outer} material={M.wing} castShadow />
                    <mesh geometry={G.tip} material={M.black} />
                  </group>
                </group>
              </group>
            ))}
          </group>
        );
      })}
    </group>
  );
};

// ---- traffic -------------------------------------------------------------------------------------------------------

let carGeo: { body: THREE.BufferGeometry; glass: THREE.BufferGeometry; roof: THREE.BufferGeometry; wheel: THREE.BufferGeometry; lamp: THREE.BufferGeometry } | null = null;
function carGeometry() {
  if (carGeo) return carGeo;
  const side = (pts: [number, number][], w: number) => {
    const s = new THREE.Shape(); s.moveTo(...pts[0]!); for (const p of pts.slice(1)) s.lineTo(...p); s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: w, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.05, bevelSegments: 2 });
    g.translate(0, 0, -w / 2); g.rotateY(-Math.PI / 2);   // shape x (front at -) -> z
    return g;
  };
  carGeo = {
    body: side([[-2.2, 0.3], [2.2, 0.3], [2.25, 0.62], [2.15, 0.95], [1.7, 1.02], [-0.7, 1.02], [-2.0, 0.86], [-2.27, 0.66]], 1.72),
    glass: side([[-0.66, 1.0], [1.68, 1.0], [1.08, 1.4], [-0.14, 1.4]], 1.58),
    roof: side([[-0.12, 1.38], [1.06, 1.38], [1.02, 1.46], [-0.08, 1.46]], 1.56),
    wheel: new THREE.CylinderGeometry(0.33, 0.33, 0.24, 16).rotateZ(Math.PI / 2),
    lamp: new THREE.BoxGeometry(0.34, 0.14, 0.05),
  };
  return carGeo;
}
const CAR_COLOURS = ["#c9c9c4", "#20252d", "#8c2f2a", "#33415a", "#e8e6e0", "#5f6a70", "#2f5d46", "#b7782f"];

export type CarPose = { x: number; y: number; z: number; yaw: number; pitch?: number; color: string };
/** draws cars at poses, instanced (one draw per part) */
const Cars: React.FC<{ poses: CarPose[]; lights?: number }> = ({ poses, lights = 0 }) => {
  const G = useMemo(carGeometry, []);
  const M = useMemo(() => ({
    paint: std("#ffffff", 0.32, 0.35), glass: std("#141b21", 0.12, 0.5), tyre: std("#151517", 0.85),
    head: new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 2.1, 1.8), toneMapped: false }), tail: new THREE.MeshBasicMaterial({ color: new THREE.Color(1.8, 0.12, 0.08), toneMapped: false }),
  }), []);
  M.head.color.setRGB(0.9 + 1.5 * lights, 0.88 + 1.4 * lights, 0.78 + 1.1 * lights);
  M.tail.color.setRGB(0.5 + 1.6 * lights, 0.05, 0.04);
  const m = useMemo(() => {
    const body: THREE.Matrix4[] = [], wheel: THREE.Matrix4[] = [], head: THREE.Matrix4[] = [], tail: THREE.Matrix4[] = [], cols: THREE.Color[] = [];
    const base = new THREE.Matrix4(), loc = new THREE.Matrix4();
    for (const p of poses) {
      base.compose(new THREE.Vector3(p.x, p.y, p.z), new THREE.Quaternion().setFromEuler(new THREE.Euler(p.pitch ?? 0, p.yaw, 0, "YXZ")), new THREE.Vector3(1, 1, 1));
      body.push(base.clone()); cols.push(new THREE.Color(p.color));
      for (const [wx, wz] of [[-0.82, -1.38], [0.82, -1.38], [-0.82, 1.38], [0.82, 1.38]] as [number, number][]) wheel.push(base.clone().multiply(loc.makeTranslation(wx, 0.33, wz)));
      for (const lx of [-0.62, 0.62]) { head.push(base.clone().multiply(loc.makeTranslation(lx, 0.74, -2.27))); tail.push(base.clone().multiply(loc.makeTranslation(lx, 0.78, 2.27))); }
    }
    return { body, wheel, head, tail, cols };
  }, [poses]);
  return (
    <>
      <Inst geo={G.body} mat={M.paint} mats={m.body} colors={m.cols} />
      <Inst geo={G.roof} mat={M.paint} mats={m.body} colors={m.cols} />
      <Inst geo={G.glass} mat={M.glass} mats={m.body} />
      <Inst geo={G.wheel} mat={M.tyre} mats={m.wheel} />
      <Inst geo={G.lamp} mat={M.head} mats={m.head} shadow={false} />
      <Inst geo={G.lamp} mat={M.tail} mats={m.tail} shadow={false} />
    </>
  );
};

/** A small simple car (about 4.5 m) for distant traffic, facing -z (its heading turned by `yaw`). */
export const TrafficCar: React.FC<{ at: V3; yaw?: number; color?: string; lights?: number; pitch?: number }> = ({ at, yaw = 0, color = "#c9c9c4", lights = 0, pitch = 0 }) => {
  const poses = useMemo(() => [{ x: at[0], y: at[1], z: at[2], yaw, pitch, color }], [at[0], at[1], at[2], yaw, pitch, color]); // eslint-disable-line react-hooks/exhaustive-deps
  return <Cars poses={poses} lights={lights} />;
};

/** Traffic along a lane of the bridge: `count` cars spread (seeded) over [z0, z1], driving at `speed` m/s the lane's way
 * (x > 0 drives -z) with `t`, wrapping round; they ride the deck's sway. */
export const Traffic: React.FC<{ lane: number; t: number; count?: number; speed?: number; z0?: number; z1?: number; seed?: number; sway?: number; colors?: string[]; lights?: number; skip?: [number, number] }> = ({
  lane, t, count = 6, speed = 20, z0 = -MK.shore, z1 = MK.shore, seed = 1, sway = 0, colors = CAR_COLOURS, lights = 0, skip,
}) => {
  const dir = lane > 0 ? -1 : 1, L = z1 - z0;
  const poses: CarPose[] = [];
  for (let i = 0; i < count; i++) {
    const off = (i + 0.7 * rnd(`tr${seed}`, i)) / count;
    const s = ((off * L + dir * speed * t) % L + L) % L, z = z0 + s;
    if (skip && z > skip[0] && z < skip[1]) continue;
    const slope = (deckY(z + 1) - deckY(z - 1)) / 2;
    poses.push({ x: lane + swayAt(z, sway), y: deckY(z) + 0.02, z, yaw: dir > 0 ? Math.PI : 0, pitch: dir > 0 ? -Math.atan(slope) : Math.atan(slope), color: colors[Math.floor(rnd(`trc${seed}`, i) * colors.length)]! });
  }
  return <Cars poses={poses} lights={lights} />;
};

// ---- a flag and the wind -------------------------------------------------------------------------------------------

const flagTex = () => canvasTex("mk-flag", 380, 200, (g) => {
  for (let i = 0; i < 13; i++) { g.fillStyle = i % 2 ? "#ffffff" : "#b22234"; g.fillRect(0, (i * 200) / 13, 380, 200 / 13 + 1); }
  g.fillStyle = "#3c3b6e"; g.fillRect(0, 0, 152, (200 * 7) / 13);
  g.fillStyle = "#ffffff";
  for (let r = 0; r < 9; r++) for (let c = 0; c < (r % 2 ? 5 : 6); c++) { g.beginPath(); g.arc(13 + c * 25 + (r % 2 ? 12.5 : 0), 9 + r * 11.8, 3.2, 0, TAU); g.fill(); }
});

/** A flag on a short pole on the rail, snapping in the wind (`wind` 0 hangs, 1 flies straight out and snaps). The wind
 * blows toward `toward` (radians round y; 0 = +x, across the deck). */
export const RailFlag: React.FC<{ z: number; side?: 1 | -1; t: number; wind?: number; sway?: number; toward?: number; size?: [number, number] }> = ({ z, side = 1, t, wind = 0.6, sway = 0, toward = 0, size = [1.5, 0.95] }) => {
  const [w, h] = size;
  const geo = useMemo(() => new THREE.PlaneGeometry(w, h, 24, 12), [w, h]);
  const mat = useMemo(() => std("#ffffff", 0.8, 0, { map: flagTex(), side: THREE.DoubleSide }), []);
  const rest = useMemo(() => Float32Array.from(geo.attributes.position!.array as ArrayLike<number>), [geo]);
  const p = geo.attributes.position as THREE.BufferAttribute;
  const k = cl(wind), droop = (1 - k) * 1.25;
  for (let i = 0; i < p.count; i++) {
    const u = (rest[i * 3]! + w / 2) / w, v = rest[i * 3 + 1]!;
    const a = droop * u * (0.6 + 0.4 * u);                       // the fly end hangs lower in a light wind
    const wave = (0.05 + 0.2 * k) * u * Math.sin(u * 7.5 - t * (6 + 16 * k) + v * 1.2) + 0.04 * k * u * Math.sin(u * 19 - t * 31);
    const L = u * w * (1 - 0.06 * k * Math.abs(Math.sin(u * 7.5 - t * 14)));
    p.setXYZ(i, Math.cos(a) * L, v - Math.sin(a) * L, wave);
  }
  p.needsUpdate = true;
  geo.computeVertexNormals();
  const poleTop = 2.8, at = deckPoint(side * MK.rail, z, sway);
  return (
    <group position={at}>
      <mesh position={[0, poleTop / 2 + 0.2, 0]} material={POLE_MAT()} castShadow><cylinderGeometry args={[0.025, 0.03, poleTop, 8]} /></mesh>
      <group position={[0, poleTop + 0.15 - h / 2, 0]} rotation-y={-toward}>
        <mesh geometry={geo} material={mat} castShadow />
      </group>
    </group>
  );
};
let poleM: THREE.MeshStandardMaterial | null = null;
const POLE_MAT = () => (poleM ??= std("#d8d8d2", 0.35, 0.8));

/** A path through the deck crossways at z (the wind rising through the open grating): pass to WindStreaks. */
export function throughDeck(z: number, sway = 0): V3[] {
  const y = deckY(z), s = swayAt(z, sway);
  return [[-60 + s, y - 22, z], [-20 + s, y - 8, z], [s, y + 0.1, z], [18 + s, y + 5, z], [60 + s, y + 11, z]];
}

/** White streaks of wind flowing along a path (`k` 0..1 how much, `t` seconds): thin trails that thicken toward the
 * camera, spread `width` metres round the path. */
export const WindStreaks: React.FC<{ path: V3[]; t: number; k?: number; count?: number; width?: number; speed?: number; len?: number; thick?: number; seed?: number }> = ({
  path, t, k = 1, count = 70, width = 24, speed = 22, len = 9, thick = 0.06, seed = 1,
}) => {
  const N = 10;
  const curve = useMemo(() => new THREE.CatmullRomCurve3(path.map((p) => new THREE.Vector3(...p))), [JSON.stringify(path)]); // eslint-disable-line react-hooks/exhaustive-deps
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const n = count * N * 2;
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    g.setAttribute("aTan", new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    g.setAttribute("aSide", new THREE.BufferAttribute(new Float32Array(n), 1));
    g.setAttribute("aA", new THREE.BufferAttribute(new Float32Array(n), 1));
    const ix: number[] = [];
    for (let i = 0; i < count; i++) for (let j = 0; j < N - 1; j++) { const a = (i * N + j) * 2; ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    g.setIndex(ix);
    return g;
  }, [count]);
  const mat = useMemo(() => new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false,
    uniforms: { uW: { value: 0.06 } },
    vertexShader: `attribute vec3 aTan; attribute float aSide; attribute float aA; uniform float uW; varying float vA; varying float vS;
      void main(){ vec3 wp = (modelMatrix * vec4(position, 1.0)).xyz; vec3 toC = normalize(cameraPosition - wp);
        vec3 w = normalize(cross(aTan, toC)); float d = length(cameraPosition - wp);
        wp += w * aSide * (uW + d * 0.0012); vA = aA; vS = aSide; gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0); }`,
    fragmentShader: "varying float vA; varying float vS; void main(){ float e = 1.0 - smoothstep(0.4, 1.0, abs(vS)); gl_FragColor = vec4(vec3(0.97, 0.99, 1.0), vA * e * 0.75); }",
  }), []);
  mat.uniforms.uW!.value = thick;
  const P = geo.attributes.position as THREE.BufferAttribute, T = geo.attributes.aTan as THREE.BufferAttribute, S = geo.attributes.aSide as THREE.BufferAttribute, A = geo.attributes.aA as THREE.BufferAttribute;
  const total = curve.getLength(), up = new THREE.Vector3(0, 1, 0);
  const v = new THREE.Vector3(), tg = new THREE.Vector3(), sd = new THREE.Vector3(), nv = new THREE.Vector3();
  for (let i = 0; i < count; i++) {
    const r = (q: number) => rnd(`ws${seed}`, i * 5 + q);
    const sp = speed * (0.75 + 0.5 * r(0)), head = ((r(1) + (sp * t) / total) % 1 + 1) % 1, l = (len * (0.6 + 0.8 * r(2))) / total;
    const ox = (r(3) - 0.5) * width, oy = (r(4) - 0.5) * width * 0.35;
    for (let j = 0; j < N; j++) {
      const s = head - l * (1 - j / (N - 1));
      const sc = cl(s, 0, 1);
      curve.getPointAt(sc, v); curve.getTangentAt(sc, tg);
      sd.crossVectors(tg, up).normalize(); nv.crossVectors(sd, tg).normalize();
      v.addScaledVector(sd, ox).addScaledVector(nv, oy);
      const a = cl(k) * Math.sin((Math.PI * j) / (N - 1)) ** 0.8 * (s < 0 || s > 1 ? 0 : 1) * Math.min(1, sc * 8, (1 - sc) * 8) * (0.5 + 0.5 * r(2));
      for (let e = 0; e < 2; e++) {
        const q = (i * N + j) * 2 + e;
        P.setXYZ(q, v.x, v.y, v.z); T.setXYZ(q, tg.x, tg.y, tg.z); S.setX(q, e ? 1 : -1); A.setX(q, a);
      }
    }
  }
  P.needsUpdate = T.needsUpdate = S.needsUpdate = A.needsUpdate = true;
  return <mesh geometry={geo} material={mat} frustumCulled={false} renderOrder={4} />;
};

// ---- land: the shores and the toll plaza ---------------------------------------------------------------------------

/** grass that leans in the wind (instanced blades, moved in the vertex shader) */
function grassMaterial(u: { uT: { value: number }; uWind: { value: number } }): THREE.MeshStandardMaterial {
  const m = std("#7fa048", 0.9);
  m.onBeforeCompile = (sh: Shader) => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = after(after(sh.vertexShader, "common", "uniform float uT, uWind;"), "begin_vertex", `
      #ifdef USE_INSTANCING
      { vec3 gp = instanceMatrix[3].xyz; float hk = clamp(position.y / 0.16 + 0.5, 0.0, 1.0);
        float sw = (0.25 + 0.75 * uWind) * (0.5 + 0.5 * sin(uT * 2.3 + gp.x * 0.35 + gp.z * 0.2)) + 0.15 * sin(uT * 7.0 + gp.x * 3.0);
        transformed.x += hk * hk * 0.06 * sw; transformed.z += hk * hk * 0.02 * sw; }
      #endif`);
  };
  m.customProgramCacheKey = () => "mk-grass";
  return m;
}

const landColour = (d: number, forest: number): [number, number, number] => {
  const sand: [number, number, number] = [0.72, 0.66, 0.52], grass: [number, number, number] = [0.42, 0.52, 0.27], wood: [number, number, number] = [0.2, 0.3, 0.17];
  const k = cl((d - 8) / 14), f = cl(forest);
  return [0, 1, 2].map((i) => lerp(sand[i]!, lerp(grass[i]!, wood[i]!, f), k)) as [number, number, number];
};
/** ground height d metres inland from the water's edge */
const landH = (d: number) => (d < 0 ? d * 0.08 : d < 18 ? d * 0.05 : Math.min(MK.landY, 0.9 + (d - 18) * 0.09));

export type ShoreProps = {
  /** -1 Mackinaw City (south, -z), 1 St. Ignace (north, +z) */
  side?: 1 | -1;
  /** seconds (grass in the wind) */
  t?: number;
  wind?: number;
  /** an overlook with a lawn and a split-rail fence at the water's edge, at this x (null: none) */
  overlook?: number | null;
  /** conifers on the land */
  trees?: number;
  /** grass blades on the overlook's lawn */
  grass?: number;
  seed?: number;
};

/** A shore of the Straits: the land behind a beach, forest, the bridge's road coming off the structure, a shore road
 * along the water, and (on `overlook`) a lawn with a wooden fence where you stand to see the whole bridge. */
export const Shore: React.FC<ShoreProps> = ({ side = -1, t = 0, wind = 0.4, overlook = -900, trees = 4200, grass = 14000, seed = 2 }) => {
  const s = side;
  const land = useMemo(() => {
    const NX = 160, ND = 40, W = 14000, D = 7000;
    const p: number[] = [], c: number[] = [], ix: number[] = [];
    for (let j = 0; j <= ND; j++) for (let i = 0; i <= NX; i++) {
      const x = -W / 2 + (W * i) / NX, u = j / ND, d = -60 + (D + 60) * u ** 2.2;
      const z = shoreZ(x, s) + s * d;
      const forest = d > 90 ? 0.6 + 0.4 * random(`ld${seed}${i}-${j}`) : 0;
      p.push(x, landH(d) + (d > 40 ? 1.2 * Math.sin(x / 140 + j) : 0), z);
      c.push(...landColour(d, forest));
    }
    for (let j = 0; j < ND; j++) for (let i = 0; i < NX; i++) {
      const a = j * (NX + 1) + i, b = a + 1, cc = a + NX + 1, dd = cc + 1;
      s > 0 ? ix.push(a, cc, b, b, cc, dd) : ix.push(a, b, cc, b, dd, cc);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3));
    g.setAttribute("color", new THREE.Float32BufferAttribute(c, 3));
    g.setIndex(ix);
    g.computeVertexNormals();
    return g;
  }, [s, seed]);
  const M = useMemo(() => ({
    land: std("#ffffff", 0.95, 0, { vertexColors: true, side: THREE.DoubleSide }), pine: std("#2f5236", 0.9), pine2: std("#3c6340", 0.9), trunk: std("#5a4330", 0.9),
    road: std("#55585c", 0.9, 0, { side: THREE.DoubleSide }), wood: std("#8a6a48", 0.88), rock: std("#8d8a84", 0.9), white: std("#eeeadc", 0.7),
  }), []);
  const gu = useMemo(() => ({ uT: { value: 0 }, uWind: { value: 0 } }), []);
  const grassM = useMemo(() => grassMaterial(gu), [gu]);
  gu.uT.value = t; gu.uWind.value = cl(wind);

  const inst = useMemo(() => {
    const pine: THREE.Matrix4[] = [], pine2: THREE.Matrix4[] = [], trunk: THREE.Matrix4[] = [], rock: THREE.Matrix4[] = [];
    for (let i = 0; i < trees; i++) {
      const r = (q: number) => rnd(`sh${seed}`, i * 5 + q);
      let x = (r(0) - 0.5) * 12000;
      if (Math.abs(x) < 60) x += 120 * Math.sign(x || 1);
      const d = 110 + r(1) * r(1) * 4200;
      if (overlook != null && Math.abs(x - overlook) < 90 && d < 200) continue;
      if (Math.abs(d - 80) < 14) continue;   // the shore road
      const z = shoreZ(x, s) + s * d, y = landH(d), k = 0.7 + r(2) * 0.9;
      o3.rotation.set(0, r(3) * TAU, 0); o3.quaternion.setFromEuler(o3.rotation);
      o3.position.set(x, y + 9 * k, z); o3.scale.set(k * 1.1, k, k * 1.1); o3.updateMatrix();
      (r(4) < 0.5 ? pine : pine2).push(o3.matrix.clone());
      o3.position.set(x, y + 1.5 * k, z); o3.scale.set(k, k, k); o3.updateMatrix(); trunk.push(o3.matrix.clone());
    }
    for (let i = 0; i < 260; i++) {
      const r = (q: number) => rnd(`rk${seed}`, i * 4 + q);
      const x = (r(0) - 0.5) * 5000, d = -3 + r(1) * 10, k = 0.5 + r(2) * r(2) * 2.5;
      o3.position.set(x, landH(d) - 0.2 * k, shoreZ(x, s) + s * d); o3.rotation.set(r(3) * 3, r(2) * 3, r(1) * 3); o3.quaternion.setFromEuler(o3.rotation); o3.scale.set(k, k * 0.6, k * 0.8); o3.updateMatrix();
      rock.push(o3.matrix.clone());
    }
    return { pine, pine2, trunk, rock };
  }, [s, seed, trees, overlook]);

  // the roads: the bridge's road from the shore inland, a shore road along the water
  const roads = useMemo(() => {
    const geos: THREE.BufferGeometry[] = [];
    const main = new THREE.PlaneGeometry(17, 2600, 1, 60).rotateX(-Math.PI / 2);
    const mp = main.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < mp.count; i++) { const z = s * (MK.shore - 20 + 1300 + mp.getZ(i)); mp.setY(i, deckY(z) + 0.05); mp.setZ(i, z); }
    geos.push(main);
    const along = new THREE.PlaneGeometry(9000, 8, 200, 1).rotateX(-Math.PI / 2);
    const ap = along.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < ap.count; i++) { const x = ap.getX(i), d = 80 + ap.getZ(i) * s; ap.setY(i, landH(d) + 0.12); ap.setZ(i, shoreZ(x, s) + s * d); }
    geos.push(along);
    for (const g of geos) { if (s < 0) { const idx = g.index!; for (let i = 0; i < idx.count; i += 3) { const a = idx.getX(i + 1); idx.setX(i + 1, idx.getX(i + 2)); idx.setX(i + 2, a); } } g.computeVertexNormals(); }
    return mergeGeometries(geos);
  }, [s]);

  // the overlook: lawn, blades of grass, a split-rail fence along the water
  const look = useMemo(() => {
    if (overlook == null) return null;
    const x0 = overlook, dl = 26;
    const at = (x: number, d: number): V3 => [x, landH(d), shoreZ(x, s) + s * d];
    const blades: THREE.Matrix4[] = [], posts: THREE.Matrix4[] = [], rails: THREE.Matrix4[] = [];
    for (let i = 0; i < grass; i++) {
      const r = (q: number) => rnd(`gr${seed}`, i * 4 + q);
      const p = at(x0 + (r(0) - 0.5) * 30, dl - 10 + r(1) * 26);
      o3.position.set(p[0], p[1] + 0.06, p[2]); o3.rotation.set((r(2) - 0.5) * 0.5, r(3) * 6, (r(1) - 0.5) * 0.5); o3.quaternion.setFromEuler(o3.rotation);
      o3.scale.setScalar(0.6 + r(2)); o3.updateMatrix(); blades.push(o3.matrix.clone());
    }
    const fd = dl - 11;
    for (let i = -7; i <= 7; i++) {
      const p = at(x0 + i * 2.4, fd);
      posts.push(beamMatrix([[p[0], p[1] - 0.2, p[2]], [p[0], p[1] + 1.1, p[2]], 0.15, 0.15]));
      if (i < 7) { const q = at(x0 + (i + 1) * 2.4, fd); for (const y of [0.5, 0.92]) rails.push(beamMatrix([[p[0], p[1] + y, p[2]], [q[0], q[1] + y, q[2]], 0.08, 0.11])); }
    }
    // the lawn: a patch of green ground just above the land
    const lawn = new THREE.PlaneGeometry(36, 30, 18, 15).rotateX(-Math.PI / 2);
    const lp = lawn.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < lp.count; i++) { const x = x0 + lp.getX(i), d = dl + 2 + lp.getZ(i) * s * -1; const p = at(x, d); lp.setXYZ(i, p[0], p[1] + 0.03, p[2]); }
    if (s < 0) { const idx = lawn.index!; for (let i = 0; i < idx.count; i += 3) { const a = idx.getX(i + 1); idx.setX(i + 1, idx.getX(i + 2)); idx.setX(i + 2, a); } }
    lawn.computeVertexNormals();
    return { blades, posts, rails, lawn, centre: at(x0, dl) };
  }, [overlook, s, seed, grass]);

  return (
    <group>
      <mesh geometry={land} material={M.land} receiveShadow frustumCulled={false} />
      <mesh geometry={roads} material={M.road} receiveShadow frustumCulled={false} />
      <Inst geo={PINE} mat={M.pine} mats={inst.pine} />
      <Inst geo={PINE} mat={M.pine2} mats={inst.pine2} />
      <Inst geo={TRUNK} mat={M.trunk} mats={inst.trunk} shadow={false} />
      <Inst geo={ROCK} mat={M.rock} mats={inst.rock} />
      {look && (
        <>
          <mesh geometry={look.lawn} material={GRASS_GROUND()} receiveShadow />
          <Inst geo={BLADE} mat={grassM} mats={look.blades} receive={false} />
          <Inst geo={BOX} mat={M.wood} mats={look.posts} />
          <Inst geo={BOX} mat={M.wood} mats={look.rails} />
        </>
      )}
    </group>
  );
};
/** Where the overlook's lawn is (to stand people and a camera): its centre, d metres inland at x. */
export function overlookPoint(x: number, side: 1 | -1, d = 26): V3 {
  return [x, landH(d), shoreZ(x, side) + side * d];
}
const PINE = new THREE.ConeGeometry(4.2, 18, 7);
const TRUNK = new THREE.CylinderGeometry(0.35, 0.45, 3, 5);
const ROCK = new THREE.DodecahedronGeometry(1, 0);
const BLADE = new THREE.ConeGeometry(0.008, 0.16, 3);
let grassG: THREE.MeshStandardMaterial | null = null;
const GRASS_GROUND = () => (grassG ??= std("#6f8f42", 0.95, 0, { side: THREE.DoubleSide }));

/** text on a sign face (white on green by default), fitted to the canvas */
function signTex(text: string, w: number, h: number, fg = "#ffffff", bg = "#1f6a45"): THREE.CanvasTexture {
  return canvasTex(`mk-sign|${text}|${w}|${h}|${fg}|${bg}`, w, h, (g) => {
    g.fillStyle = bg; g.fillRect(0, 0, w, h);
    g.strokeStyle = fg; g.lineWidth = Math.max(4, h * 0.04); g.strokeRect(h * 0.05, h * 0.05, w - h * 0.1, h - h * 0.1);
    const lines = text.split("\n");
    let px = Math.floor((h * 0.72) / lines.length);
    const font = () => `800 ${px}px Poppins, "Helvetica Neue", Arial, sans-serif`;
    g.font = font();
    while (px > 10 && lines.some((l) => g.measureText(l).width > w * 0.88)) { px -= 2; g.font = font(); }
    g.fillStyle = fg; g.textAlign = "center"; g.textBaseline = "middle";
    lines.forEach((l, i) => g.fillText(l, w / 2, h / 2 + (i - (lines.length - 1) / 2) * px * 1.12));
  });
}

export type TollProps = {
  /** the canopy's sign face */
  sign?: string;
  /** a big road sign beside the plaza ("\n" for lines); empty: none */
  board?: string;
  /** 0..1 the lane gates up (one number for all, or one per lane) */
  gate?: number | number[];
  /** lanes through the plaza */
  lanesN?: number;
  /** the plaza's centre on the road (default the St. Ignace plaza) */
  z?: number;
  t?: number;
  /** draw the north shore round it */
  shore?: boolean;
};

/** The St. Ignace toll plaza on land at the north end, the bridge ahead (toward -z): booths on islands under a canopy with
 * a sign face, lane gates, lane signals, a road sign `board`, the asphalt pad, and the north shore with its forest. */
export const TollPlaza: React.FC<TollProps> = ({ sign = "MACKINAC BRIDGE", board = "", gate = 0, lanesN = 8, z = MK.tollZ, t = 0, shore = true }) => {
  const LW = 3.7, W = lanesN * LW + (lanesN + 1) * 2.2, y = MK.landY;
  const M = useMemo(() => ({
    booth: std("#2f6b57", 0.6, 0.1), glass: new THREE.MeshPhysicalMaterial({ color: "#9cc4d2", roughness: 0.08, metalness: 0.2, transparent: true, opacity: 0.55 }),
    ivory: std("#e9e2cf", 0.6), concrete: std("#bdb8ac", 0.9, 0, { map: concreteMap([4, 4], "#c2bdb1") }), road: std("#5a5d61", 0.9), white: std("#f1eee2", 0.7),
    yellow: std("#f0c22a", 0.55), steel: std("#c9cdd0", 0.35, 0.7), green: std("#27714b", 0.55, 0.2), arm: std("#ffffff", 0.5),
    armRed: std("#d52b1e", 0.5), sigG: new THREE.MeshBasicMaterial({ color: new THREE.Color(0.2, 2.2, 0.5), toneMapped: false }), sigR: new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 0.2, 0.1), toneMapped: false }),
  }), []);
  const signM = useMemo(() => new THREE.MeshBasicMaterial({ map: signTex(sign, 2048, 160), toneMapped: true }), [sign]);
  const boardM = useMemo(() => (board ? std("#ffffff", 0.5, 0, { map: signTex(board, 1024, 512), emissive: new THREE.Color("#ffffff"), emissiveIntensity: 0.15, emissiveMap: signTex(board, 1024, 512) }) : null), [board]);
  const gates = Array.from({ length: lanesN }, (_, i) => cl(Array.isArray(gate) ? gate[i] ?? 0 : gate));
  const laneX = (i: number) => -W / 2 + 2.2 + LW / 2 + i * (LW + 2.2);
  const islandX = (i: number) => -W / 2 + 1.1 + i * (LW + 2.2);
  return (
    <group>
      {shore && <Shore side={1} t={t} overlook={null} grass={0} />}
      <group position={[0, y, z]}>
        {/* the pad, lane lines and the stop bars */}
        <mesh position={[0, 0.06, 0]} rotation-x={-Math.PI / 2} material={M.road} receiveShadow><planeGeometry args={[W + 16, 180]} /></mesh>
        {Array.from({ length: lanesN + 1 }, (_, i) => (
          <mesh key={`l${i}`} position={[islandX(i), 0.08, -40]} rotation-x={-Math.PI / 2} material={M.white} receiveShadow><planeGeometry args={[0.14, 60]} /></mesh>
        ))}
        {Array.from({ length: lanesN + 1 }, (_, i) => (
          <group key={`i${i}`} position={[islandX(i), 0, 0]}>
            {/* the island and its nose */}
            <mesh position={[0, 0.15, 0]} material={M.concrete} castShadow receiveShadow><boxGeometry args={[1.8, 0.3, 24]} /></mesh>
            <mesh position={[0, 0.5, -12.6]} material={M.yellow} castShadow><cylinderGeometry args={[0.35, 0.35, 1, 14]} /></mesh>
            {i < lanesN && (
              <group position={[0, 0.3, 1]}>
                <mesh position={[0, 0.6, 0]} material={M.booth} castShadow receiveShadow><boxGeometry args={[1.5, 1.2, 2.6]} /></mesh>
                <mesh position={[0, 1.75, 0]} material={M.glass}><boxGeometry args={[1.42, 1.1, 2.5]} /></mesh>
                {[-0.7, 0.7].map((px) => [-1.25, 1.25].map((pz) => <mesh key={`${px}${pz}`} position={[px, 1.75, pz]} material={M.ivory}><boxGeometry args={[0.08, 1.1, 0.08]} /></mesh>))}
                <mesh position={[0, 2.42, 0]} material={M.ivory} castShadow><boxGeometry args={[2.0, 0.24, 3.1]} /></mesh>
                {/* the gate arm, hinged on the booth's side, lifting on `gate` */}
                <group position={[0.85, 0.9, -1.6]} rotation-z={gates[i]! * 1.35}>
                  <mesh position={[LW / 2, 0, 0]} material={M.arm} castShadow><boxGeometry args={[LW - 0.2, 0.1, 0.1]} /></mesh>
                  {[0.6, 1.6, 2.6].map((q) => <mesh key={q} position={[q, 0, 0]} material={M.armRed}><boxGeometry args={[0.35, 0.11, 0.11]} /></mesh>)}
                </group>
                <mesh position={[0.85, 0.5, -1.6]} material={M.steel}><boxGeometry args={[0.3, 1, 0.3]} /></mesh>
              </group>
            )}
          </group>
        ))}
        {/* the canopy on columns, its fascia with the sign face and a signal over each lane */}
        {Array.from({ length: lanesN + 1 }, (_, i) => (
          <mesh key={`c${i}`} position={[islandX(i), 3.2, -4.5]} material={M.ivory} castShadow><boxGeometry args={[0.5, 6.4, 0.5]} /></mesh>
        ))}
        <mesh position={[0, 6.6, 0]} material={M.ivory} castShadow receiveShadow><boxGeometry args={[W + 4, 0.5, 16]} /></mesh>
        <mesh position={[0, 7.4, -8.05]} material={M.green} castShadow><boxGeometry args={[W + 4, 1.6, 0.3]} /></mesh>
        <mesh position={[0, 7.4, -8.22]} rotation-y={Math.PI} material={signM}><planeGeometry args={[W + 3.4, 1.35]} /></mesh>
        <mesh position={[0, 7.4, 8.05]} material={M.green} castShadow><boxGeometry args={[W + 4, 1.6, 0.3]} /></mesh>
        <mesh position={[0, 7.4, 8.22]} material={signM}><planeGeometry args={[W + 3.4, 1.35]} /></mesh>
        {Array.from({ length: lanesN }, (_, i) => (
          <mesh key={`s${i}`} position={[laneX(i), 6.1, -8.1]} material={gates[i]! > 0.5 ? M.sigG : M.sigR}><boxGeometry args={[0.5, 0.4, 0.1]} /></mesh>
        ))}
        {boardM && (
          <group position={[W / 2 + 7, 0, -30]} rotation-y={0.12}>
            {[-3, 3].map((px) => <mesh key={px} position={[px, 2.6, 0]} material={M.steel} castShadow><boxGeometry args={[0.25, 5.2, 0.25]} /></mesh>)}
            <mesh position={[0, 5.6, -0.15]} material={boardM} castShadow><boxGeometry args={[8, 4, 0.12]} /></mesh>
          </group>
        )}
      </group>
    </group>
  );
};

export default {};
