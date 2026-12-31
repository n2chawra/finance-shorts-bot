// Mumbai High under the sea (first made for v-20261231-72, how an offshore platform stands and draws oil): a block of
// the Arabian Sea and the ground under it, cut open on the plane z = 0 like a museum section. Not to scale in depth:
// 75 m of water, then the seabed drawn compressed down to the oil-bearing limestone.
//
// In the water (clear blue-green, darker with depth, light rays fading out): the platform's own jacket (offshore.tsx:
// eight battered legs in two rows of four, its brace levels and its six conductors) reaching the seabed, the front row
// on the cut, each leg halved along its axis so the steel pile inside shows with its grout annulus; the braces as the
// platform has them (row horizontals, cross frames, plan diagonals, X-braces, node cans, conductor guides);
// marine growth and barnacles on everything under water, yellow paint above it; sacrificial anodes on standoffs; the
// conductor guides; mud mats with stiffeners at every leg foot and grout collars where the pile leaves the leg; the
// export riser clamped down leg 6 (inside the jacket) and the concrete-coated pipeline lying on the seabed toward the shore
// (+x), its field joints and bracelet anodes, cut where it leaves the block.
//
// Above the water: offshore.tsx's own topsides (wellbay, cellar and main decks) cut just above the main deck.
//
// In the ground (the cut face in calm layers rising into an anticline under the platform, two faults dropping its
// flanks: seabed sand, marine clay, siltstone and sandstone beds, the dark shale cap rock, the porous limestone
// reservoir, tight limestone below): the piles driven deep with their soil plugs, and the wells of the front conductor row (laid on the cut;
// the back row stands whole behind them) going straight down and then bending away (deviated wells) left and right to
// the reservoir far below and away. Each
// well in section: the steel casing (red cut edges, coupling rings, a smaller string below each casing shoe), the cement
// sheath round it, perforation tunnels into the limestone where each well ends inside it. The limestone's pores hold the
// fluids sorted by the flat contacts of the trap: gas in the crest, oil below it (under the platform and far round it),
// water at the bottom of the flanks.
//
// Props: `t` seconds (water, rays, fluid); `flow` 0..1 fills the wells with beads of oil, gas and water rising from the
// reservoir to the platform and pulls the nearby pore fluid into the perforations; `drill` 0..1 grows the fifth well
// (E, the long one to the right, index 2) along its plan, straight first and then through its bends, with the drill string, the
// bent motor and the bit at its end (1 = finished and cased, flowing like the others); `pile` 0..1 drives the eight
// piles from the seabed to their full depth.
//
// Units: metres, y = 0 the sea surface, seabed y = -75, x as in offshore.tsx and z shifted so its front leg row's feet
// are on the cut (MHB.fromPlatform maps a platform point here), the
// block from x = -W to W and z = 0 back to z = -D. `MumbaiHighBed` scales itself to stage units (MHB.S); `mb()` turns
// metres into stage units for cameras. Pure functions of their props; seeded random only; no figure drawn as text.
import React, { useLayoutEffect, useMemo, useRef } from "react";
import { random } from "remotion";
import * as THREE from "three";
import { canvasTexture } from "../textures";
import { BevelGeometry } from "../Bevel";
import { earthMaterial, rockMaterial, RiverSurface } from "./nature";
import type { V3 } from "./stage";
import { CD, MD, legAt, MH, Topsides } from "./offshore";

const TAU = Math.PI * 2;
const R = (k: string) => random(`mhb:${k}`);
const cl = (x: number) => Math.min(1, Math.max(0, x));
const smooth = (a: number, b: number, x: number) => { const k = cl((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const deg = (d: number) => (d * Math.PI) / 180;

// ---- the block's numbers (metres) -------------------------------------------------------------------------------------

const S = 0.1;
const W = 115, D = 70, BED = -75, BOTTOM = -240;
/** the jacket legs' tops under the cellar deck (offshore.tsx), and the cut through the topsides just above the main deck */
const TOP = CD - 0.9, STRIP = MD + 0.05;
/** the trap: the layers rise into an anticline under the platform (x = 0); two faults drop the flanks below -112 m */
const fold = (x: number) => 16 * (Math.exp(-((x / 85) ** 2)) - 1);
const fault1 = (y: number) => -58 + 0.22 * (y + 150), fault2 = (y: number) => 64 - 0.22 * (y + 150);
const throwAt = (x: number, y: number) => ((x < fault1(y) ? -5 : 0) + (x > fault2(y) ? -4 : 0)) * smooth(-112, -132, y);
/** the horizons under each layer, at the crest, and how much each follows the fold: sand, clay, siltstone, shale cap,
 * the limestone reservoir (Mumbai High's L-III at about 1,355 m, drawn compressed), then tight limestone */
const HZ = [{ base: -82, f: 0.1 }, { base: -104, f: 0.3 }, { base: -146, f: 0.7 }, { base: -170, f: 1 }, { base: -200, f: 1 }];
const horizon = (k: number, x: number, y: number) => HZ[k]!.base + HZ[k]!.f * (fold(x) + throwAt(x, y));
/** the flat fluid contacts in the trap: gas above GOC, oil down to OWC, water below */
const GOC = -176, OWC = -205;
/** the platform's jacket (offshore.tsx): eight legs in two rows of four, x and y as there; z shifted so its front row's
 * feet (legs 4..7) stand on the cut, where they are halved; the rows lean in as they rise, as on the platform */
const ZF = legAt(4, BED)[2];
const legP = (i: number, y: number): V3 => { const p = legAt(i, y); return [p[0], y, p[2] - ZF]; };
const frontZ = (y: number) => -0.1 * (y - BED);
/** the front row's lean (z = -0.1 per metre up from the seabed), for pieces built flat on the cut */
const LEAN = new THREE.Matrix4().set(1, 0, 0, 0, 0, 1, 0, 0, 0, -0.1, 1, 0.1 * BED, 0, 0, 0, 1);
const FRONT = [4, 5, 6, 7], BACK = [0, 1, 2, 3];
const LEG_R = 1.1, LEG_WALL = 0.1, PILE_R = 0.78, PILE_WALL = 0.09;
const PILE_PEN = 58;
/** the platform's brace levels, top to the mudline (the mudline braces sit clear of the sand and the pipeline) */
const LEVELS = [12, -6, -26, -48, -75].map((y) => (y <= BED ? BED + 2.4 : y));
const LEG_END = BED + 1.6; // the leg's lower end, on its grout collar above the mud mat
/** the platform's six conductors where they really are; the wells below them run in the cut face under them */
const COND = MH.conductors.map(([x, z]) => ({ x, z: z - ZF }));
const CR0 = 1.05, CW = 0.4;
export const MHB = {
  /** stage units per metre */
  S,
  W, D, sea: 0, bed: BED, bottom: BOTTOM, top: TOP, strip: STRIP,
  /** the reservoir at the crest: top of the limestone, gas-oil and oil-water contacts (world y, metres) */
  reservoir: { top: HZ[3]!.base, bottom: HZ[4]!.base, goc: GOC, owc: OWC },
  /** stage units: length (x), height (y, the seabed block up to the cut above the main deck), depth (z) */
  size: [2 * W * S, (STRIP - BOTTOM) * S, D * S] as V3,
  /** stage units: the block's base centre (for ModelTurntable `at`) */
  centre: [0, BOTTOM * S, (-D / 2) * S] as V3,
  /** metres: the eight leg feet in the platform's order (0..3 the back row, 4..7 the front row on the cut) */
  feet: Array.from({ length: 8 }, (_, i) => legP(i, BED)),
  /** metres: a point of the platform model (offshore.tsx, same metres and sea level) in this block */
  fromPlatform: (p: V3): V3 => [p[0], p[1], p[2] - ZF],
};
/** metres to stage units */
export const mb = (p: V3): V3 => [p[0] * S, p[1] * S, p[2] * S];

// ---- the wells ----------------------------------------------------------------------------------------------------------

type P2 = [number, number];
type WellSpec = { key: string; x0: number; s: 1 | -1; kick: number; R1: number; a1: number; hold: number; R2?: number; a2?: number; Lh?: number };
const WELLS: WellSpec[] = [
  { key: "A", x0: -3, s: -1, kick: -95, R1: 60, a1: deg(45), hold: -178, R2: 40, a2: deg(88), Lh: 18 },
  { key: "B", x0: 0, s: -1, kick: -130, R1: 100, a1: deg(20), hold: -192 },
  { key: "E", x0: 3, s: 1, kick: -88, R1: 55, a1: deg(48), hold: -182, R2: 38, a2: deg(88), Lh: 6 },
];
const DRILLED = 2; // WELLS[2] is the one `drill` grows

/** the well's plan, one point a metre from the conductor top down */
function wellPts(w: WellSpec): P2[] {
  const pts: P2[] = [[w.x0, TOP]];
  let x = w.x0, y = TOP, a = 0;
  const step = () => { x += w.s * Math.sin(a); y -= Math.cos(a); pts.push([x, y]); };
  while (y > w.kick) step();
  if (w.R1 > 0) { const n = Math.round(w.R1 * w.a1); for (let i = 0; i < n; i++) { a += w.a1 / n; step(); } }
  while (y > w.hold) step();
  if (w.R2 && w.a2 !== undefined) {
    const da = w.a2 - a, n = Math.round(w.R2 * da);
    for (let i = 0; i < n; i++) { a += da / n; step(); }
    for (let i = 0; i < (w.Lh ?? 0); i++) step();
  }
  return pts;
}
const PATHS = WELLS.map(wellPts);
/** casing radius by measured length: the conductor, the intermediate string, then the production string */
const casingR = (s: number) => CR0 - 0.15 * smooth(138, 142, s) - 0.15 * smooth(178, 182, s);
const shoes = [140, 180];
const couple = (s: number) => { const m = ((s % 12) + 12) % 12; return m < 0.8 ? 0.14 : 0; };
const OPEN_R = 0.85;

/** the point `frac` (0..1 of its measured length) down well `i` (A, B, E = 0..2), in stage units on the cut plane */
export function mhbWellAt(i: number, frac: number): V3 {
  const p = PATHS[Math.max(0, Math.min(PATHS.length - 1, i))]!;
  const q = p[Math.round(cl(frac) * (p.length - 1))]!;
  return [q[0] * S, q[1] * S, 0];
}

// ---- geometry helpers ---------------------------------------------------------------------------------------------------

function frames(pts: P2[]) {
  const n = pts.length, N: P2[] = [], T: P2[] = [], s: number[] = [];
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)]!, b = pts[Math.min(n - 1, i + 1)]!;
    let tx = b[0] - a[0], ty = b[1] - a[1];
    const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l;
    T.push([tx, ty]); N.push([-ty, tx]);
    s.push(i === 0 ? 0 : s[i - 1]! + Math.hypot(pts[i]![0] - pts[i - 1]![0], pts[i]![1] - pts[i - 1]![1]));
  }
  return { N, T, s };
}

/** a tube along a path in the plane z = z0, `arc` of its round (π: the half behind the plane, open toward +z) */
function tubeGeo(pts: P2[], r: (i: number) => number, arc = Math.PI, seg = 14, z0 = 0, tile = 6): THREE.BufferGeometry {
  const { N, s } = frames(pts);
  const n = pts.length, m = seg + 1;
  const pos = new Float32Array(n * m * 3), nor = new Float32Array(n * m * 3), uv = new Float32Array(n * m * 2);
  for (let i = 0; i < n; i++) {
    const rr = r(i), [px, py] = pts[i]!, [nx, ny] = N[i]!;
    for (let j = 0; j < m; j++) {
      const th = (j / seg) * arc, c = Math.cos(th), sn = Math.sin(th);
      const ox = nx * c, oy = ny * c, oz = -sn, k = i * m + j;
      pos.set([px + ox * rr, py + oy * rr, z0 + oz * rr], k * 3);
      nor.set([ox, oy, oz], k * 3);
      uv.set([(th * rr) / tile, s[i]! / tile], k * 2);
    }
  }
  const idx: number[] = [];
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < seg; j++) {
    const a = i * m + j, b = a + m;
    idx.push(a, b, a + 1, b, b + 1, a + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  g.setAttribute("normal", new THREE.BufferAttribute(nor, 3));
  g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  g.setIndex(idx);
  return g;
}

/** the two flat cut faces of a halved tube's wall, from radius rIn to rOut on both sides of the path, facing +z */
function lipsGeo(pts: P2[], rIn: (i: number) => number, rOut: (i: number) => number, z = 0.03): THREE.BufferGeometry {
  const { N } = frames(pts);
  const n = pts.length;
  const pos = new Float32Array(n * 4 * 3);
  for (let i = 0; i < n; i++) {
    const [px, py] = pts[i]!, [nx, ny] = N[i]!, a = rIn(i), b = rOut(i);
    pos.set([px + nx * a, py + ny * a, z, px + nx * b, py + ny * b, z, px - nx * a, py - ny * a, z, px - nx * b, py - ny * b, z], i * 12);
  }
  const idx: number[] = [];
  for (let i = 0; i < n - 1; i++) {
    const q = i * 4, r = q + 4;
    // side +N: (in, in', out), (out, in', out'); side -N: (in, out, in'), (out, out', in')
    idx.push(q, r, q + 1, q + 1, r, r + 1);
    idx.push(q + 2, q + 3, r + 2, q + 3, r + 3, r + 2);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const nor = new Float32Array(n * 4 * 3);
  for (let i = 0; i < n * 4; i++) nor[i * 3 + 2] = 1;
  g.setAttribute("normal", new THREE.BufferAttribute(nor, 3));
  g.setIndex(idx);
  return g;
}

/** a straight piece of path from a to b, a point every `step` metres */
const line = (a: P2, b: P2, step = 2): P2[] => {
  const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / step));
  return Array.from({ length: n + 1 }, (_, i) => [a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n] as P2);
};

/** a geometry built in a memo and disposed with it */
function useGeo<T extends THREE.BufferGeometry | THREE.BufferGeometry[]>(make: () => T, deps: React.DependencyList): T {
  const g = useMemo(make, deps); // eslint-disable-line react-hooks/exhaustive-deps
  useLayoutEffect(() => () => { (Array.isArray(g) ? g : [g]).forEach((x) => x.dispose()); }, [g]);
  return g;
}

const Y = new THREE.Vector3(0, 1, 0);
/** a round member from a to b (metres), its UVs in metres so the growth keeps its size */
const strutCache = new Map<string, THREE.BufferGeometry>();
function strutGeo(len: number, r: number): THREE.BufferGeometry {
  const k = `${len.toFixed(1)}|${r}`;
  const hit = strutCache.get(k);
  if (hit) return hit;
  const g = new THREE.CylinderGeometry(r, r, len, 22, Math.max(1, Math.round(len / 8)), true);
  const uv = g.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) * TAU * r) / 6, (uv.getY(i) * len) / 6);
  strutCache.set(k, g);
  return g;
}
const Strut: React.FC<{ a: V3; b: V3; r: number; mat: THREE.Material; shadow?: boolean }> = ({ a, b, r, mat, shadow = true }) => {
  const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b);
  const d = vb.clone().sub(va), len = d.length();
  const q = new THREE.Quaternion().setFromUnitVectors(Y, d.normalize());
  const mid = va.add(vb).multiplyScalar(0.5);
  return <mesh geometry={strutGeo(len, r)} material={mat} position={mid} quaternion={q} castShadow={shadow} receiveShadow />;
};

/** an instanced part whose matrices may change every frame */
const Inst: React.FC<{ geo: THREE.BufferGeometry; mat: THREE.Material; mats: THREE.Matrix4[]; colors?: THREE.Color[]; shadow?: boolean }> = ({ geo, mat, mats: ms, colors, shadow = true }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const m = ref.current;
    if (!m) return;
    ms.forEach((x, i) => m.setMatrixAt(i, x));
    if (colors) colors.forEach((c, i) => m.setColorAt(i, c));
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
    m.computeBoundingSphere();
  });
  if (!ms.length) return null;
  return <instancedMesh key={ms.length} ref={ref} args={[geo, mat, ms.length]} castShadow={shadow} receiveShadow frustumCulled={false} />;
};
const v3 = (p: V3) => new THREE.Vector3(...p);
const mat4 = (p: V3, q = new THREE.Quaternion(), s: V3 = [1, 1, 1]) => new THREE.Matrix4().compose(v3(p), q, v3(s));

// ---- textures and materials ---------------------------------------------------------------------------------------------

function blobs(g: CanvasRenderingContext2D, seed: string, n: number, cols: string[], r0: number, r1: number, size = 1024) {
  for (let i = 0; i < n; i++) {
    const x = R(`${seed}x${i}`) * size, y = R(`${seed}y${i}`) * size, r = r0 + R(`${seed}r${i}`) * (r1 - r0);
    const c = cols[Math.floor(R(`${seed}c${i}`) * cols.length)]!;
    for (const dx of [-size, 0, size]) for (const dy of [-size, 0, size]) {
      if (x + dx < -r || x + dx > size + r || y + dy < -r || y + dy > size + r) continue;
      const grd = g.createRadialGradient(x + dx, y + dy, r * 0.15, x + dx, y + dy, r);
      grd.addColorStop(0, c); grd.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = grd; g.fillRect(x + dx - r, y + dy - r, 2 * r, 2 * r);
    }
  }
}
function dots(g: CanvasRenderingContext2D, seed: string, n: number, cols: string[], r0: number, r1: number, size = 1024, keep?: (x: number, y: number) => boolean) {
  for (let i = 0; i < n; i++) {
    const x = R(`${seed}x${i}`) * size, y = R(`${seed}y${i}`) * size;
    if (keep && !keep(x, y)) continue;
    g.fillStyle = cols[Math.floor(R(`${seed}c${i}`) * cols.length)]!;
    g.beginPath(); g.arc(x, y, r0 + R(`${seed}r${i}`) * (r1 - r0), 0, TAU); g.fill();
  }
}
/** how much growth covers a texel (the same field for colour and bump) */
const growthAt = (x: number, y: number) => 0.5 + 0.5 * Math.sin(x * 0.011 + Math.sin(y * 0.007) * 2.2) * Math.cos(y * 0.013 + Math.sin(x * 0.006) * 1.7);

/** steel under the sea: grey-brown, crusted with soft coral, weed and barnacles in patches (6 m a tile) */
function subseaTex() {
  return canvasTexture("mhbSubsea", 1024, 1024, (g) => {
    g.fillStyle = "#6c675c"; g.fillRect(0, 0, 1024, 1024);
    blobs(g, "sa", 90, ["rgba(80,70,52,0.5)", "rgba(120,112,96,0.4)", "rgba(96,80,58,0.45)"], 60, 200);
    blobs(g, "sg", 260, ["rgba(86,104,58,0.65)", "rgba(110,118,70,0.55)", "rgba(74,86,50,0.6)", "rgba(128,104,74,0.5)", "rgba(150,120,96,0.45)"], 14, 70);
    dots(g, "sb", 7000, ["#cfc6ae", "#b5ac94", "#e0d8c2", "#9c937c"], 1.2, 4.2, 1024, (x, y) => growthAt(x, y) > 0.45);
    dots(g, "sd", 2600, ["rgba(40,36,28,0.7)", "rgba(58,50,36,0.6)"], 0.6, 1.6, 1024, (x, y) => growthAt(x, y) > 0.4);
    blobs(g, "sr", 24, ["rgba(140,74,34,0.35)"], 20, 60);
  });
}
function subseaBump() {
  return canvasTexture("mhbSubseaBump", 1024, 1024, (g) => {
    g.fillStyle = "#6a6a6a"; g.fillRect(0, 0, 1024, 1024);
    blobs(g, "sg", 260, ["rgba(170,170,170,0.6)", "rgba(150,150,150,0.5)"], 14, 70);
    dots(g, "sb", 7000, ["#e8e8e8", "#d0d0d0"], 1.2, 4.2, 1024, (x, y) => growthAt(x, y) > 0.45);
  }, false);
}
/** the splash zone's yellow paint, chipped and rust-streaked */
function paintTex() {
  return canvasTexture("mhbPaint", 1024, 1024, (g) => {
    g.fillStyle = "#d4a023"; g.fillRect(0, 0, 1024, 1024);
    blobs(g, "pa", 60, ["rgba(255,230,150,0.25)", "rgba(120,80,10,0.2)"], 80, 240);
    for (let i = 0; i < 46; i++) {
      const x = R(`ps${i}`) * 1024, y = R(`pt${i}`) * 1024, len = 80 + R(`pl${i}`) * 260;
      const grd = g.createLinearGradient(0, y, 0, y + len);
      grd.addColorStop(0, "rgba(118,60,24,0.55)"); grd.addColorStop(1, "rgba(118,60,24,0)");
      g.fillStyle = grd; g.fillRect(x, y, 2 + R(`pw${i}`) * 4, len);
    }
    dots(g, "pc", 160, ["#5a3a22", "#7a4a26", "#3c3028"], 1.5, 6);
    // the waterline band: weed and salt
    const w = g.createLinearGradient(0, 860, 0, 1024);
    w.addColorStop(0, "rgba(70,90,50,0)"); w.addColorStop(1, "rgba(70,90,50,0.55)");
    g.fillStyle = w; g.fillRect(0, 860, 1024, 164);
  });
}
/** the pipeline's concrete weight coat with a little growth */
function coatTex() {
  return canvasTexture("mhbCoat", 1024, 1024, (g) => {
    g.fillStyle = "#a2a497"; g.fillRect(0, 0, 1024, 1024);
    blobs(g, "ca", 120, ["rgba(60,66,58,0.35)", "rgba(150,150,140,0.3)", "rgba(92,104,70,0.4)"], 30, 140);
    dots(g, "cd", 9000, ["rgba(50,50,46,0.5)", "rgba(190,190,180,0.4)"], 0.6, 1.8);
  });
}

let _m: ReturnType<typeof makeMats> | null = null;
function makeMats() {
  const sub = subseaTex(), subB = subseaBump();
  sub.wrapS = sub.wrapT = subB.wrapS = subB.wrapT = THREE.RepeatWrapping;
  const paint = paintTex(); paint.wrapS = paint.wrapT = THREE.RepeatWrapping;
  const coat = coatTex(); coat.wrapS = coat.wrapT = THREE.RepeatWrapping;
  const std = (o: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial(o);
  return {
    subsea: std({ map: sub, bumpMap: subB, bumpScale: 2.2, roughness: 0.92, metalness: 0.05 }),
    subseaIn: std({ map: sub, bumpMap: subB, bumpScale: 2.2, roughness: 0.92, metalness: 0.05, side: THREE.DoubleSide }),
    paint: std({ map: paint, roughness: 0.55, metalness: 0.15 }),
    inner: std({ color: "#4a4743", roughness: 0.62, metalness: 0.45, side: THREE.DoubleSide }),
    casing: std({ color: "#8b8e90", roughness: 0.36, metalness: 0.78, side: THREE.DoubleSide }),
    pileSteel: std({ color: "#55524d", roughness: 0.5, metalness: 0.65 }),
    red: std({ color: "#c64630", roughness: 0.55 }),
    grout: std({ color: "#b7b2a6", roughness: 0.92 }),
    groutD: std({ color: "#b7b2a6", roughness: 0.92, side: THREE.DoubleSide }),
    cement: std({ color: "#a39f95", roughness: 0.9 }),
    anode: std({ color: "#b8bcbd", roughness: 0.5, metalness: 0.55 }),
    coat: std({ map: coat, roughness: 0.9 }),
    joint: std({ color: "#3b3a36", roughness: 0.6 }),
    clamp: std({ color: "#5d5f60", roughness: 0.55, metalness: 0.6 }),
    drillPipe: std({ color: "#6f7376", roughness: 0.32, metalness: 0.85 }),
    bit: std({ color: "#3d4044", roughness: 0.38, metalness: 0.8 }),
    cutter: std({ color: "#1c1c1e", roughness: 0.22, metalness: 0.3 }),
    perf: std({ color: "#1c1611", roughness: 0.95 }),
    tunnel: std({ color: "#5a3a1c", roughness: 0.9 }),
    bead: std({ color: "#ffffff", roughness: 0.28, metalness: 0 }),
    speck: std({ color: "#ffffff", roughness: 0.5, metalness: 0 }),
  };
}
const mats = () => (_m ??= makeMats());

/** the ground in calm layers (world units are stage units: metres × S) */
const COL = {
  sand: new THREE.Color("#ad9e7e"), clay: new THREE.Color("#7f7362"), silt: new THREE.Color("#978c7b"), silt2: new THREE.Color("#7a7062"),
  shale: new THREE.Color("#3f3b38"), lime: new THREE.Color("#d4c8a8"), limeDeep: new THREE.Color("#9d937f"),
  gas: new THREE.Color("#ece2c6"), oil: new THREE.Color("#8a6238"), water: new THREE.Color("#8aa3b0"),
};
/** smooth value noise 0..1 from sines (no cells, so no squares) */
const hash2 = (x: number, y: number) => 0.5 + 0.25 * Math.sin(x * 1.7 + Math.sin(y * 2.3) * 1.9) + 0.25 * Math.sin(y * 2.9 + Math.sin(x * 1.3 + 0.7) * 2.1);
/** the rock's colour at (x, y) on any cut face: the layer, its bedding, the contacts, the faults, the fluids in the limestone */
function rockAt(x: number, y: number, out: THREE.Color): THREE.Color {
  const h = [0, 1, 2, 3, 4].map((k) => horizon(k, x, y));
  let k = 0;
  while (k < 5 && y < h[k]!) k++;
  const d = (k === 0 ? BED : h[k - 1]!) - y;
  if (k === 0) out.copy(COL.sand).multiplyScalar(0.95 + 0.05 * Math.sin(d * 4.2 + x * 0.05));
  else if (k === 1) out.copy(COL.clay).multiplyScalar(0.93 + 0.07 * Math.sin(d * 2.4 + 0.4 * Math.sin(x * 0.03)));
  else if (k === 2) {
    const b = Math.sin((d + 0.8 * Math.sin(x * 0.021)) * 1.05);   // siltstone and sandstone beds, a few metres each
    out.copy(b > 0.35 ? COL.silt2 : COL.silt).multiplyScalar(0.95 + 0.05 * Math.sin(d * 7));
  } else if (k === 3) out.copy(COL.shale).multiplyScalar(0.9 + 0.12 * (0.5 + 0.5 * Math.sin(d * 5.5 + x * 0.01)));
  else if (k === 4) {
    out.copy(COL.lime).lerp(y > GOC ? COL.gas : y > OWC ? COL.oil : COL.water, y > GOC ? 0.4 : 0.6);
    out.multiplyScalar(0.9 + 0.16 * hash2(Math.floor(x / 1.6), Math.floor(y / 1.1)));   // nodular, vuggy
    if (Math.abs(y - GOC) < 0.16 || Math.abs(y - OWC) < 0.16) out.multiplyScalar(0.8);
  } else out.copy(COL.limeDeep).multiplyScalar(0.92 + 0.1 * hash2(Math.floor(x / 3), Math.floor(y / 2)));
  for (let i = 0; i < 5; i++) if (Math.abs(y - h[i]!) < 0.22) out.multiplyScalar(0.7);
  if (y < -112 && (Math.abs(x - fault1(y)) < 0.4 || Math.abs(x - fault2(y)) < 0.4)) out.multiplyScalar(0.5);
  return out.multiplyScalar(1 - 0.16 * cl((BED - y) / (BED - BOTTOM)));
}
const inLime = (x: number, y: number) => y < horizon(3, x, y) && y > horizon(4, x, y);
/** the cut rock: grain and joints from the shader, layers from the vertex colours */
const rock = () => rockMaterial({ tint: "#ffffff", scale: 0.45, cracks: 0.04, dust: 0, bump: 0.5, vertexColors: true, seed: 11 });
const paintRock = (g: THREE.BufferGeometry) => {
  const p = g.attributes.position as THREE.BufferAttribute, col = new Float32Array(p.count * 3), c = new THREE.Color();
  for (let i = 0; i < p.count; i++) { rockAt(p.getX(i), p.getY(i), c); col.set([c.r, c.g, c.b], i * 3); }
  g.setAttribute("color", new THREE.BufferAttribute(col, 3));
  return g;
};
const seabedMat = () => earthMaterial({ layers: [{ color: "#a99a7a", depth: 0.08 }, { color: "#9c8e72", depth: 1 }], top: BED * S, depth: 1, wave: 0.02, stones: 0.4, stone: 0.05, seed: 4 });

const FLUID = { gas: new THREE.Color("#e2d9b8"), oil: new THREE.Color("#3a2410"), amber: new THREE.Color("#b0661e"), water: new THREE.Color("#3f86cf") };

// ---- the cut face of the ground, with the wells' bores carved into it --------------------------------------------------

const GRID = 0.45;
/** where each well is drawn to (measured length) and how far it is cased */
type WellState = { pts: P2[]; n: number; cased: number; done: boolean };
/** `grow`: how far each well (A, B, E) is drawn along its plan, 0..1 (0 = not there, 1 = finished, cased, flowing) */
function wellStates(grow: number[]): WellState[] {
  return PATHS.map((pts, i) => {
    const g = cl(grow[i] ?? 1);
    if (g >= 1) return { pts, n: pts.length, cased: 1e9, done: true };
    const n = g <= 0 ? 0 : Math.max(2, Math.round(g * (pts.length - 1)) + 1);
    return { pts, n, cased: Math.max(0, Math.min(n - 30, 200)), done: false };
  });
}
/** the wells' growth quantised (so the carved face is rebuilt only when it shows), as a memo key */
const growKey = (g: number[]) => g.map((x) => Math.round(cl(x) * 400) / 400).join(",");
const BED_I = PATHS.map((p) => p.findIndex((q) => q[1] <= BED));

function faceGeo(wells: WellState[]): THREE.BufferGeometry {
  const w = 2 * W, h = BED - BOTTOM, nx = Math.round(w / GRID), ny = Math.round(h / GRID);
  const g = new THREE.PlaneGeometry(w, h, nx, ny);
  g.translate(0, (BED + BOTTOM) / 2, 0);
  const dep = new Float32Array((nx + 1) * (ny + 1));
  const carve = (x: number, y: number, rOut: number, prof: (d: number) => number) => {
    const i0 = Math.max(0, Math.floor((x - rOut + W) / GRID)), i1 = Math.min(nx, Math.ceil((x + rOut + W) / GRID));
    const j0 = Math.max(0, Math.floor((BED - (y + rOut)) / GRID)), j1 = Math.min(ny, Math.ceil((BED - (y - rOut)) / GRID));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const d = Math.hypot(-W + i * GRID - x, BED - j * GRID - y);
      if (d >= rOut) continue;
      const k = j * (nx + 1) + i;
      dep[k] = Math.max(dep[k]!, prof(d));
    }
  };
  for (const ws of wells) {
    const { pts, n, cased } = ws;
    for (let i = 0; i < n - 1; i++) {
      const a = pts[i]!, b = pts[i + 1]!;
      if (a[1] > BED + 1) continue;
      for (let k = 0; k < 4; k++) {
        const x = a[0] + ((b[0] - a[0]) * k) / 4, y = a[1] + ((b[1] - a[1]) * k) / 4;
        if (i < cased) {
          const rc = casingR(i);
          carve(x, y, rc + CW + 0.3, (d) => (rc + 0.4) * (1 - smooth(rc + CW - 0.05, rc + CW + 0.3, d)));
        } else carve(x, y, OPEN_R + 0.12, (d) => 1.0 * Math.sqrt(Math.max(0, 1 - (d / (OPEN_R + 0.15)) ** 2)));
      }
    }
  }
  const pos = g.attributes.position as THREE.BufferAttribute;
  paintRock(g);
  for (let k = 0; k < pos.count; k++) if (dep[k]) pos.setZ(k, -dep[k]!);
  g.computeVertexNormals();
  return g;
}
const wallGeo = (w: number, rotY: number, at: V3) => {
  const H = BED - BOTTOM, g = new THREE.PlaneGeometry(w, H, Math.round(w / 1.2), Math.round(H / 0.6));
  g.rotateY(rotY); g.translate(at[0], at[1], at[2]);
  return paintRock(g);
};

const Ground: React.FC<{ grow: string }> = ({ grow }) => {
  const face = useGeo(() => faceGeo(wellStates(grow.split(",").map(Number))), [grow]);
  const walls = useGeo(() => {
    const cy = (BED + BOTTOM) / 2;
    return [wallGeo(D, -Math.PI / 2, [-W, cy, -D / 2]), wallGeo(D, Math.PI / 2, [W, cy, -D / 2]), wallGeo(2 * W, Math.PI, [0, cy, -D])];
  }, []);
  const m = useMemo(rock, []);
  return (
    <group>
      <mesh geometry={face} material={m} castShadow receiveShadow />
      {walls.map((g, i) => <mesh key={i} geometry={g} material={m} castShadow receiveShadow />)}
    </group>
  );
};

// ---- the seabed's top: rippled sand, scour round the feet, stones ----------------------------------------------------

const seabedY = (x: number, z: number) => {
  const edge = smooth(0, 6, -z) * smooth(0, 6, z + D) * smooth(0, 6, W - Math.abs(x));
  let y = 0.22 * Math.sin(x * 0.9 + 1.4 * Math.sin(z * 0.11) + 0.6 * Math.sin(x * 0.05)) + 0.35 * Math.sin(x * 0.04 + z * 0.07) * Math.sin(z * 0.05);
  for (const f of MHB.feet) {
    const d = Math.hypot(x - f[0], z - f[2]);
    y += -0.5 * Math.exp(-((d - 3.8) ** 2) / 2) + 0.3 * Math.exp(-((d - 5.8) ** 2) / 3);
  }
  // the export pipeline's trench, with the spoil on both sides
  const dz = Math.abs(z - PIPE_Z), on = smooth(PIPE_X0 + 6, PIPE_X0 + 12, x);
  y += on * (-0.6 * Math.exp(-(dz ** 2) / 2.2) + 0.3 * Math.exp(-((dz - 2.7) ** 2) / 0.8));
  return y * edge;
};
const Seabed: React.FC = () => {
  const geo = useGeo(() => {
    const g = new THREE.PlaneGeometry(2 * W, D, 360, 90).rotateX(-Math.PI / 2);
    g.translate(0, 0, -D / 2);
    const p = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) p.setY(i, BED + seabedY(p.getX(i), p.getZ(i)));
    g.computeVertexNormals();
    return g;
  }, []);
  const m = useMemo(seabedMat, []);
  const stone = useGeo(() => new THREE.IcosahedronGeometry(1, 1), []);
  const sm = useMemo(() => rockMaterial({ tint: "#77736b", scale: 0.12, cracks: 0.3, dust: 0.2, wet: 0.6, seed: 8 }), []);
  const stones = useMemo(() => Array.from({ length: 70 }, (_, i) => {
    const x = (R(`stx${i}`) - 0.5) * 2 * (W - 8), z = -4 - R(`stz${i}`) * (D - 8), s = 0.3 + R(`sts${i}`) ** 2 * 1.3;
    return mat4([x, BED + seabedY(x, z) + s * 0.25, z], new THREE.Quaternion().setFromEuler(new THREE.Euler(R(`sa${i}`) * 3, R(`sb${i}`) * 3, 0)), [s * 1.4, s * 0.6, s]);
  }), []);
  return (
    <group>
      <mesh geometry={geo} material={m} receiveShadow />
      <Inst geo={stone} mat={sm} mats={stones} />
    </group>
  );
};

// ---- the sea: the water in section, the surface, light rays ----------------------------------------------------------

const WATER_TOP = new THREE.Color("#6fc4ba"), WATER_DEEP = new THREE.Color("#07303f");
function waterWall(w: number): THREE.BufferGeometry {
  const g = new THREE.PlaneGeometry(w, -BED, 1, 30);
  g.translate(0, BED / 2, 0);
  const p = g.attributes.position as THREE.BufferAttribute;
  const col = new Float32Array(p.count * 4);
  const c = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    const k = cl(-p.getY(i) / -BED);
    c.copy(WATER_TOP).lerp(WATER_DEEP, Math.pow(k, 0.8));
    col.set([c.r, c.g, c.b, 0.13 + 0.47 * Math.pow(k, 1.05)], i * 4);
  }
  g.setAttribute("color", new THREE.BufferAttribute(col, 4));
  return g;
}
const Sea: React.FC<{ t: number }> = ({ t }) => {
  const front = useGeo(() => waterWall(2 * W), []), side = useGeo(() => waterWall(D), []);
  const wm = useMemo(() => new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide }), []);
  const ray = useGeo(() => {
    const g = new THREE.PlaneGeometry(1, 1, 2, 12);
    g.translate(0, -0.5, 0);
    const p = g.attributes.position as THREE.BufferAttribute;
    const col = new Float32Array(p.count * 4);
    for (let i = 0; i < p.count; i++) {
      const k = -p.getY(i), edge = Math.abs(p.getX(i)) > 0.1 ? 0 : 1;
      p.setX(i, p.getX(i) * (1 + 0.9 * k));
      col.set([0.85, 1, 0.95, edge * 0.2 * Math.pow(1 - k, 1.6)], i * 4);
    }
    g.setAttribute("color", new THREE.BufferAttribute(col, 4));
    return g;
  }, []);
  const rm = useMemo(() => new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, toneMapped: false }), []);
  const rays = useMemo(() => Array.from({ length: 11 }, (_, i) => ({
    x: -W + 20 + R(`rx${i}`) * (2 * W - 40), z: -6 - R(`rz${i}`) * (D - 14), w: 5 + R(`rw${i}`) * 10, h: 48 + R(`rh${i}`) * 26, tilt: 0.22 + R(`rt${i}`) * 0.1, ph: R(`rp${i}`) * TAU,
  })), []);
  return (
    <group>
      <mesh geometry={front} material={wm} position={[0, 0, 0.15]} renderOrder={5} />
      <mesh geometry={front} material={wm} position={[0, 0, -D]} renderOrder={4} />
      <mesh geometry={side} material={wm} position={[-W, 0, -D / 2]} rotation-y={Math.PI / 2} renderOrder={4} />
      <mesh geometry={side} material={wm} position={[W, 0, -D / 2]} rotation-y={Math.PI / 2} renderOrder={4} />
      {rays.map((r, i) => (
        <mesh key={i} geometry={ray} material={rm} position={[r.x + 2 * Math.sin(t * 0.3 + r.ph), -0.5, r.z]} rotation-z={r.tilt + 0.03 * Math.sin(t * 0.45 + r.ph)}
          scale={[r.w * (0.8 + 0.2 * Math.sin(t * 0.7 + r.ph)), r.h, 1]} renderOrder={6} />
      ))}
    </group>
  );
};

// ---- the jacket ---------------------------------------------------------------------------------------------------------

const COLLAR: [number, number][] = [[PILE_R + 0.02, 0], [1.25, 0], [1.45, 0.25], [1.52, 0.62], [1.38, 0.98], [LEG_R + 0.04, 1.2], [PILE_R + 0.02, 1.2]];

/** a front-row leg, cut in half on the plane z = 0: steel wall, grout annulus, the pile inside; caps at the top cut */
const FrontLeg: React.FC<{ leg: number; pileTip: number; pileTop: number }> = ({ leg, pileTip, pileTop }) => {
  const M = mats();
  const ax = (y: number): P2 => { const p = legP(leg, y); return [p[0], y]; };
  const geos = useGeo(() => {
    const sub = line(ax(LEG_END), ax(-2), 3), up = line(ax(-2), ax(TOP), 2), all = line(ax(LEG_END), ax(TOP), 3);
    return [
      tubeGeo(sub, () => LEG_R, Math.PI, 24), tubeGeo(up, () => LEG_R, Math.PI, 24),
      lipsGeo(all, () => LEG_R - LEG_WALL, () => LEG_R, 0.03),
      lipsGeo(all, () => PILE_R, () => LEG_R - LEG_WALL, 0.02),
    ];
  }, [leg]);
  const pile = useGeo(() => {
    const all = line(ax(Math.max(pileTip, BED)), ax(pileTop), 2);
    const below = line(ax(pileTip), ax(BED), 2);
    const tip = line(ax(pileTip), ax(pileTip + 2), 0.5);
    const top = pileTop > TOP + 0.05 ? line(ax(TOP), ax(pileTop), 1) : line(ax(TOP - 0.1), ax(TOP), 1);
    const wet = line(ax(Math.max(pileTip, BED)), ax(pileTop), 2);
    return [
      lipsGeo(all, () => PILE_R - PILE_WALL - 0.06, () => PILE_R, 0.035),
      lipsGeo(below, () => PILE_R - PILE_WALL - 0.06, () => PILE_R, 0.035),
      lipsGeo(below, () => PILE_R, () => PILE_R + 0.08, 0.033),
      lipsGeo(below, () => PILE_R - PILE_WALL - 0.14, () => PILE_R - PILE_WALL - 0.06, 0.033),
      lipsGeo(tip, () => PILE_R - PILE_WALL - 0.12, () => PILE_R + 0.06, 0.04), // the driving shoe
      tubeGeo(wet, () => PILE_R - PILE_WALL, Math.PI, 18),
      tubeGeo(top, () => PILE_R, Math.PI, 18),
    ];
  }, [leg, pileTip, pileTop]);
  const foot = legP(leg, BED), topP = legP(leg, TOP);
  const tilt = Math.atan2(-(topP[0] - foot[0]), TOP - BED);
  const collar = useGeo(() => {
    const prof = COLLAR.map(([r, y]) => new THREE.Vector2(r, y));
    const cut = new THREE.ShapeGeometry(new THREE.Shape(prof));
    return [new THREE.LatheGeometry(prof, 36, Math.PI / 2, Math.PI), cut, cut.clone().scale(-1, 1, 1)];
  }, []);
  const cap = useGeo(() => [
    new THREE.RingGeometry(LEG_R - LEG_WALL, LEG_R, 32, 1, 0, Math.PI).rotateX(-Math.PI / 2),
    new THREE.RingGeometry(PILE_R, LEG_R - LEG_WALL, 32, 1, 0, Math.PI).rotateX(-Math.PI / 2),
    new THREE.RingGeometry(PILE_R - PILE_WALL, PILE_R, 32, 1, 0, Math.PI).rotateX(-Math.PI / 2),
  ], []);
  return (
    <group>
      {/* in the ground: the pile's cut wall, its dark skin, the soil plug between */}
      <mesh geometry={pile[1]!} material={M.red} />
      <mesh geometry={pile[2]!} material={M.perf} />
      <mesh geometry={pile[3]!} material={M.perf} />
      <mesh geometry={pile[4]!} material={M.red} />
      <group matrix={LEAN} matrixAutoUpdate={false}>
      <mesh geometry={geos[0]!} material={M.subseaIn} castShadow receiveShadow />
      <mesh geometry={geos[1]!} material={M.paint} castShadow receiveShadow />
      <mesh geometry={geos[2]!} material={M.red} />
      <mesh geometry={geos[3]!} material={M.grout} receiveShadow />
      <mesh geometry={pile[0]!} material={M.red} />
      <mesh geometry={pile[5]!} material={M.inner} receiveShadow />
      <mesh geometry={pile[6]!} material={M.pileSteel} castShadow />
      <group position={[topP[0], TOP + 0.01, 0]}>
        <mesh geometry={cap[0]!} material={M.red} />
        <mesh geometry={cap[1]!} material={M.grout} />
        {pileTop <= TOP + 0.05 && <mesh geometry={cap[2]!} material={M.red} />}
      </group>
      {pileTop > TOP + 0.05 && <mesh geometry={cap[2]!} material={M.red} position={[legP(leg, pileTop)[0], pileTop + 0.01, 0]} />}
      <group position={[legP(leg, BED + 0.4)[0], BED + 0.4 + 0.02, 0]} rotation-z={tilt}>
        <mesh geometry={collar[0]!} material={M.groutD} castShadow receiveShadow />
        <mesh geometry={collar[1]!} material={M.grout} position={[0, 0, 0.03]} />
        <mesh geometry={collar[2]!} material={M.grout} position={[0, 0, 0.03]} />
      </group>
      </group>
    </group>
  );
};

/** a back-row leg, whole, with its pile head showing above the top cut and its node cans at the brace levels */
const BackLeg: React.FC<{ leg: number; pileTop: number }> = ({ leg, pileTop }) => {
  const M = mats();
  const at = (y: number): V3 => legP(leg, y);
  const capR = useGeo(() => [new THREE.RingGeometry(PILE_R - PILE_WALL, PILE_R, 32).rotateX(-Math.PI / 2), new THREE.RingGeometry(PILE_R, LEG_R, 32).rotateX(-Math.PI / 2)], []);
  const collar = useGeo(() => new THREE.LatheGeometry(COLLAR.slice(0, -1).map(([r, y]) => new THREE.Vector2(r, y)), 36), []);
  const top = Math.max(pileTop, TOP + 0.4);
  const foot = at(BED), up = at(TOP);
  const q = new THREE.Quaternion().setFromUnitVectors(Y, v3(up).sub(v3(foot)).normalize());
  return (
    <group>
      <Strut a={at(LEG_END)} b={at(-2)} r={LEG_R} mat={M.subsea} />
      <Strut a={at(-2)} b={at(TOP)} r={LEG_R} mat={M.paint} />
      <Strut a={at(TOP)} b={at(top)} r={PILE_R} mat={M.pileSteel} />
      {LEVELS.filter((y) => y < TOP - 2).map((y) => <Strut key={y} a={at(y - 1.7)} b={at(y + 1.7)} r={LEG_R * 1.09} mat={y > -2 ? M.paint : M.subsea} />)}
      <mesh geometry={capR[1]!} material={M.grout} position={at(TOP + 0.01)} />
      <mesh geometry={capR[0]!} material={M.red} position={at(top + 0.01)} />
      <mesh geometry={collar} material={M.grout} position={at(BED + 0.42)} quaternion={q} castShadow receiveShadow />
      <Strut a={at(BED - 2)} b={at(BED + 0.5)} r={PILE_R} mat={M.pileSteel} />
    </group>
  );
};

/** the platform's bracing below the top cut: row horizontals, cross frames, plan diagonals and X-braces between the
 * levels, as offshore.tsx has them; members on the cut face run just behind it, behind the conductors */
type Member = { a: V3; b: V3; r: number };
function braces(): Member[] {
  const out: Member[] = [];
  const rb = (y: number, base: number) => 1.1 * base * (1 + 0.004 * Math.max(0, -y));
  const P = (i: number, y: number, zFront: number): V3 => { const p = legP(i, y); return i >= 4 ? [p[0], y, frontZ(y) + zFront] : p; };
  const add = (a: V3, b: V3, r: number) => {
    if (a[1] > TOP && b[1] > TOP) return;
    if (a[1] > TOP || b[1] > TOP) {
      const [lo, hi] = a[1] < b[1] ? [a, b] : [b, a];
      const k = (TOP + 0.6 - lo[1]) / (hi[1] - lo[1]);
      out.push({ a: lo, b: [lo[0] + (hi[0] - lo[0]) * k, TOP + 0.6, lo[2] + (hi[2] - lo[2]) * k], r });
    } else out.push({ a, b, r });
  };
  const face = (iz: number) => (iz === 1 ? -1.3 : 0);
  for (let k = 0; k < LEVELS.length; k++) {
    const y = LEVELS[k]!;
    for (let iz = 0; iz < 2; iz++) for (let ix = 0; ix < 3; ix++) add(P(iz * 4 + ix, y, face(iz)), P(iz * 4 + ix + 1, y, face(iz)), rb(y, 0.5));
    for (let ix = 0; ix < 4; ix++) add(P(ix, y, 0), P(4 + ix, y, -1.0), rb(y, 0.5));
    add(P(1, y, 0), P(4, y, -1.0), rb(y, 0.36));
    add(P(2, y, 0), P(7, y, -1.0), rb(y, 0.36));
    if (k === LEVELS.length - 1) continue;
    const y2 = LEVELS[k + 1]!;
    for (let iz = 0; iz < 2; iz++) for (let ix = 0; ix < 3; ix++) {
      const a = iz * 4 + ix, b = a + 1;
      add(P(a, y, face(iz)), P(b, y2, face(iz)), rb(y2, 0.44));
      add(P(b, y, face(iz)), P(a, y2, face(iz)), rb(y2, 0.44));
    }
    for (let ix = 0; ix < 4; ix++) {
      add(P(ix, y, 0), P(4 + ix, y2, -1.0), rb(y2, 0.42));
      add(P(4 + ix, y, -1.0), P(ix, y2, 0), rb(y2, 0.42));
    }
  }
  // conductor guide frames at each level above the mudline, as on the platform
  const zs = [...new Set(COND.map((c) => c.z))], xs = [...new Set(COND.map((c) => c.x))];
  for (const y of LEVELS.slice(0, -1)) {
    for (const z of zs) out.push({ a: [-6, y, z], b: [6, y, z], r: 0.32 });
    for (const x of xs) out.push({ a: [x, y, Math.min(...zs)], b: [x, y, Math.max(...zs)], r: 0.26 });
  }
  return out;
}
const BRACES = braces();

/** sacrificial anodes on standoffs under the water, on the side away from the cut */
function anodeMats(): THREE.Matrix4[] {
  const out: THREE.Matrix4[] = [];
  const put = (a: V3, b: V3, r: number, every: number, seed: string) => {
    if (Math.max(a[1], b[1]) > -4) return;
    const A = v3(a), B = v3(b), d = B.clone().sub(A), len = d.length(); d.normalize();
    const q = new THREE.Quaternion().setFromUnitVectors(Y, d);
    let side = new THREE.Vector3(0, 1, 0).cross(d);
    if (side.lengthSq() < 0.01) side = new THREE.Vector3(1, 0, 0);
    side.normalize();
    for (let s = every * 0.5; s < len - 2; s += every) {
      const ang = (R(`${seed}${s.toFixed(0)}`) - 0.5) * 1.6;
      const off = side.clone().applyAxisAngle(d, ang).multiplyScalar(r + 0.32);
      const p = A.clone().addScaledVector(d, s).add(off);
      if (p.z > frontZ(p.y) - 0.5) continue;
      out.push(new THREE.Matrix4().compose(p, q, new THREE.Vector3(0.7, 0.75, 0.7)));
    }
  };
  BRACES.forEach((b, i) => { if (b.r > 0.3) put(b.a, b.b, b.r, 11, `an${i}`); });
  for (const i of BACK) put(legP(i, LEG_END), legP(i, -6), LEG_R, 10, `al${i}`);
  return out;
}

/** a mud mat: steel plate with a grid of stiffeners on top, `cut` keeps only the half behind z = 0 (red cut face).
 * The inner legs' mats sit off-centre, outward, clear of the conductors. */
const MAT = 2.9;
const MudMat: React.FC<{ at: V3; cut: boolean }> = ({ at, cut }) => {
  const M = mats();
  const dx = Math.abs(at[0]) < 10 ? Math.sign(at[0]) * 1.3 : 0;
  const dz = cut ? MAT : 2 * MAT, z0 = cut ? -MAT / 2 : 0;
  const faces = cut ? [M.subsea, M.subsea, M.subsea, M.subsea, M.red, M.subsea] : M.subsea;
  const ribs = [-1, -0.5, 0, 0.5, 1];
  return (
    <group position={[at[0], BED + seabedY(at[0], at[2]) * 0.2, at[2]]}>
      <mesh position={[dx, 0.14, z0]} material={faces} castShadow receiveShadow><BevelGeometry args={[2 * MAT, 0.28, dz]} radius={0.05} /></mesh>
      {ribs.map((u, i) => (
        <mesh key={`x${i}`} position={[dx + u * (MAT - 0.1), 0.28 + 0.22, z0]} material={faces} castShadow receiveShadow><boxGeometry args={[0.18, 0.44, dz]} /></mesh>
      ))}
      {ribs.filter((u) => !cut || u <= 0).map((u, i) => (
        <mesh key={`z${i}`} position={[dx, 0.28 + 0.17, cut ? u * (MAT - 0.1) * 0.5 - MAT / 2 : u * (MAT - 0.1)]} material={M.subsea} castShadow receiveShadow><boxGeometry args={[2 * MAT, 0.34, 0.16]} /></mesh>
      ))}
      <mesh position={[0, 0.65, 0]} material={cut ? M.subseaIn : M.subsea} castShadow>
        <cylinderGeometry args={[1.5, 1.6, 0.8, 32, 1, true, cut ? Math.PI / 2 : 0, cut ? Math.PI : TAU]} />
      </mesh>
    </group>
  );
};

/** the six conductors where the platform has them: from the wellbay down through the guides into the seabed (the wells
 * under them are drawn in the cut face below) */
const Conductors: React.FC = () => {
  const M = mats();
  return (
    <group>
      {COND.map((c, i) => (
        <group key={i}>
          <Strut a={[c.x, BED - 1, c.z]} b={[c.x, -2, c.z]} r={CR0 * 0.62} mat={M.subsea} />
          <Strut a={[c.x, -2, c.z]} b={[c.x, CD + 0.6, c.z]} r={CR0 * 0.62} mat={M.paint} />
          {LEVELS.slice(0, -1).map((y) => <Strut key={y} a={[c.x, y - 0.5, c.z]} b={[c.x, y + 0.5, c.z]} r={CR0 * 0.62 + 0.18} mat={y > -2 ? M.paint : M.subsea} />)}
        </group>
      ))}
    </group>
  );
};

const Jacket: React.FC<{ pile: number }> = ({ pile }) => {
  const M = mats();
  const p = cl(pile);
  const tip = BED - PILE_PEN * p;
  const top = TOP + 1.2 + Math.min(12, PILE_PEN * (1 - p));
  const anode = useGeo(() => new THREE.BoxGeometry(0.42, 2.6, 0.42), []);
  const an = useMemo(anodeMats, []);
  return (
    <group>
      {FRONT.map((i) => <FrontLeg key={i} leg={i} pileTip={tip} pileTop={top} />)}
      {BACK.map((i) => <BackLeg key={i} leg={i} pileTop={top} />)}
      {BRACES.map((b, i) => <Strut key={i} a={b.a} b={b.b} r={b.r} mat={b.a[1] > -2 && b.b[1] > -2 ? M.paint : M.subsea} />)}
      <Conductors />
      <Inst geo={anode} mat={M.anode} mats={an} />
      {MHB.feet.map((f, i) => <MudMat key={i} at={f} cut={i >= 4} />)}
    </group>
  );
};

// ---- the wells: conductors in the water, casing and cement in the ground, the drill, the fluid -----------------------

const half = new THREE.Vector3(0, 0, -1);
/** a ring's matrix on a path point: the half torus behind the cut plane, at radius r */
function ringAt(p: P2, n: P2, tng: P2, r: number, z = 0): THREE.Matrix4 {
  const N = new THREE.Vector3(n[0], n[1], 0), T = new THREE.Vector3(-tng[0], -tng[1], 0);
  const m = new THREE.Matrix4().makeBasis(N, half, T);
  m.scale(new THREE.Vector3(r, r, r));
  m.setPosition(p[0], p[1], z);
  return m;
}

const Well: React.FC<{ ws: WellState; idx: number }> = ({ ws, idx }) => {
  const M = mats();
  const { pts, n, cased, done } = ws;
  const geos = useGeo(() => {
    const drawn = pts.slice(0, n);
    const bedI = drawn.findIndex((p) => p[1] <= BED);
    const wet = drawn.slice(0, bedI + 1);
    const ground = drawn.slice(bedI);
    const off = bedI;
    const caseEnd = Math.min(ground.length, Math.max(0, cased - off + 1));
    const cg = ground.slice(0, Math.max(2, caseEnd));
    const rc = (i: number) => casingR(i + off);
    void wet;
    const out: THREE.BufferGeometry[] = [
      tubeGeo(cg, (i) => rc(i) - 0.1, Math.PI, 18),                          // 3 casing inside, in the ground
      lipsGeo(cg, (i) => rc(i) - 0.1, (i) => rc(i) + couple(i + off), 0.035), // 4 casing cut wall with couplings
      lipsGeo(cg, (i) => rc(i), (i) => rc(i) + CW, 0.02),                   // 5 cement sheath
    ];
    return out;
  }, [pts, n, cased]);
  const torus = useGeo(() => new THREE.TorusGeometry(1, 0.11, 8, 28, Math.PI), []);
  const rings = useMemo(() => {
    const { N, T } = frames(pts);
    const outer: THREE.Matrix4[] = [], inner: THREE.Matrix4[] = [];
    for (let i = 4; i < n - 2; i += 12) {
      const p = pts[i]!;
      if (p[1] < BED - 1 && i < cased) inner.push(ringAt(p, N[i]!, T[i]!, casingR(i) - 0.13));
    }
    for (const s of shoes) if (s + 3 < Math.min(n, cased)) { inner.push(ringAt(pts[s]!, N[s]!, T[s]!, casingR(s - 3) - 0.12)); inner.push(ringAt(pts[s + 2]!, N[s + 2]!, T[s + 2]!, casingR(s + 3) - 0.1)); }
    return { outer, inner };
  }, [pts, n, cased]);
  // perforations into the reservoir rock, both sides, every 2.5 m
  const perf = useGeo(() => new THREE.ConeGeometry(0.13, 1, 10), []);
  const perfs = useMemo(() => {
    if (!done) return [];
    const { N } = frames(pts);
    const out: THREE.Matrix4[] = [];
    for (let i = 0; i < n; i += 2) {
      const p = pts[i]!;
      if (!inLime(p[0], p[1])) continue;
      const sd = (i / 2) % 2 ? 1 : -1, nn = N[i]!, rc = casingR(i) + CW - 0.05, len = 0.6 + R(`pf${idx}${i}`) * 0.4;
      const q = new THREE.Quaternion().setFromUnitVectors(Y, new THREE.Vector3(nn[0] * sd, nn[1] * sd, 0));
      out.push(mat4([p[0] + nn[0] * sd * (rc + len / 2), p[1] + nn[1] * sd * (rc + len / 2), 0.035], q, [1, len, 0.15]));
    }
    return out;
  }, [pts, n, done, idx]);
  return (
    <group>
      <mesh geometry={geos[0]!} material={M.casing} receiveShadow />
      <mesh geometry={geos[1]!} material={M.red} />
      <mesh geometry={geos[2]!} material={M.cement} receiveShadow />
      <Inst geo={torus} mat={M.casing} mats={rings.inner} shadow={false} />
      <Inst geo={perf} mat={M.tunnel} mats={perfs} shadow={false} />
    </group>
  );
};

/** the drill string down the growing well, the bent motor and the bit turning at the bottom */
const Drill: React.FC<{ ws: WellState; t: number }> = ({ ws, t }) => {
  const M = mats();
  const { pts, n } = ws;
  const pipe = useGeo(() => { const b = pts.findIndex((q) => q[1] <= BED); return tubeGeo(pts.slice(b, Math.max(b + 2, n - 6)), () => 0.2, TAU, 10, -0.35); }, [pts, n]);
  const bitGeo = useGeo(() => {
    const prof: [number, number][] = [[0, -1.7], [0.45, -1.65], [0.95, -1.4], [1.25, -1.0], [1.3, -0.4], [1.3, 0.2], [0.95, 0.5], [0.7, 0.8]];
    return [new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(r, y)), 32), new THREE.CylinderGeometry(0.5, 0.5, 5.5, 24), new THREE.CylinderGeometry(0.95, 0.95, 0.9, 24)];
  }, []);
  const { N, T } = useMemo(() => frames(pts), [pts]);
  const i = n - 1, p = pts[i]!, tg = T[i]!;
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, -1, 0), new THREE.Vector3(tg[0], tg[1], 0));
  const spin = t * 9;
  // the motor sits behind the bit with a slight bend (the bent housing steers the bit)
  const back = pts[Math.max(0, i - 4)]!;
  const qm = new THREE.Quaternion().setFromUnitVectors(Y, new THREE.Vector3(p[0] - back[0], p[1] - back[1], 0).normalize());
  void N;
  return (
    <group>
      <mesh geometry={pipe} material={M.drillPipe} castShadow />
      <mesh geometry={bitGeo[1]!} material={M.paint} position={[(p[0] + back[0]) / 2 - tg[0] * 0.6, (p[1] + back[1]) / 2 - tg[1] * 0.6, -0.3]} quaternion={qm} castShadow />
      <group position={[p[0], p[1], -0.3]} quaternion={q} scale={0.62}>
        <mesh geometry={bitGeo[2]!} material={M.drillPipe} position={[0, 1.1, 0]} />
        <group rotation-y={spin}>
          <mesh geometry={bitGeo[0]!} material={M.bit} castShadow />
          {Array.from({ length: 6 }, (_, k) => (
            <group key={k} rotation-y={(k / 6) * TAU}>
              <mesh position={[1.0, -0.5, 0]} material={M.bit} castShadow><boxGeometry args={[0.55, 1.9, 0.34]} /></mesh>
              {[-1.25, -0.8, -0.35, 0.1].map((y, j) => (
                <mesh key={j} position={[1.25 - Math.max(0, -y - 0.9) * 0.6, y, 0.2]} rotation-x={Math.PI / 2} material={M.cutter}><cylinderGeometry args={[0.17, 0.17, 0.14, 14]} /></mesh>
              ))}
            </group>
          ))}
        </group>
      </group>
    </group>
  );
};

/** beads of oil, gas and water rising up every finished well; `flow` fills each well from the bottom up */
const Fluid: React.FC<{ wells: WellState[]; flow: number; t: number }> = ({ wells, flow, t }) => {
  const M = mats();
  const geo = useGeo(() => new THREE.IcosahedronGeometry(1, 2), []);
  const tracks = useMemo(() => wells.map((ws, w) => {
    if (!ws.done) return null;
    const { N, s } = frames(ws.pts);
    const L = s[s.length - 1]!;
    const beads = Array.from({ length: Math.floor(L / 2.2) }, (_, k) => {
      const u = R(`bk${w}${k}`);
      const kind = u < 0.56 ? "oil" : u < 0.8 ? "gas" : "water";
      return { k, kind, off: k * 2.2 + R(`bo${w}${k}`) * 0.8, wob: R(`bw${w}${k}`) * TAU, col: kind === "oil" ? FLUID.oil.clone().lerp(FLUID.amber, R(`ba${w}${k}`)) : FLUID[kind] };
    });
    const bi = ws.pts.findIndex((q) => q[1] <= BED - 0.5);
    return { pts: ws.pts, N, s, L, beads, bed: s[Math.max(0, bi)]! };
  }), [wells]);
  const f = cl(flow);
  const out = useMemo(() => {
    const ms: THREE.Matrix4[] = [], cs: THREE.Color[] = [];
    const zero = new THREE.Matrix4().makeScale(0, 0, 0);
    for (const tr of tracks) {
      if (!tr) continue;
      for (const b of tr.beads) {
        const v = b.kind === "gas" ? 13 : 10;
        const up = (((b.off + v * t) % tr.L) + tr.L) % tr.L; // metres risen from the bottom
        const sAt = tr.L - up;
        const visible = f > 0 && up <= f * tr.L && sAt > tr.bed;
        let i = 0;
        // find the point (s is close to one a metre)
        i = Math.min(tr.pts.length - 1, Math.max(0, Math.round(sAt)));
        while (i > 0 && tr.s[i]! > sAt) i--;
        while (i < tr.pts.length - 1 && tr.s[i + 1]! < sAt) i++;
        const p = tr.pts[i]!, nn = tr.N[i]!;
        const ri = (p[1] > BED ? CR0 - 0.1 : casingR(i) - 0.1);
        const lat = 0.42 * ri * Math.sin(t * 2.1 + b.wob + sAt * 0.3);
        const r = b.kind === "gas" ? 0.22 : b.kind === "oil" ? 0.28 : 0.25;
        ms.push(visible ? mat4([p[0] + nn[0] * lat, p[1] + nn[1] * lat, -0.55 * ri], undefined, [r, r * (b.kind === "gas" ? 1 : 1.15), r]) : zero);
        cs.push(b.col);
      }
    }
    return { ms, cs };
  }, [tracks, f, t]);
  return <Inst geo={geo} mat={M.bead} mats={out.ms} colors={out.cs} shadow={false} />;
};

/** the reservoir's pores: gas, oil and water specks in the limestone; near the wells they drift into the perforations */
const Pores: React.FC<{ wells: WellState[]; flow: number; t: number }> = ({ wells, flow, t }) => {
  const M = mats();
  const geo = useGeo(() => new THREE.IcosahedronGeometry(1, 1), []);
  // the pores of the limestone only, the fluid in each sorted by height: gas in the crest, oil, water at the bottom
  const specks = useMemo(() => {
    const prod: { p: P2; r: number }[] = [], done: { p: P2; r: number }[] = [];
    wells.forEach((ws) => { for (let i = 0; i < ws.n; i += 1) { const q = ws.pts[i]!; if (q[1] < BED - 60) { prod.push({ p: q, r: casingR(i) + CW }); if (ws.done && inLime(q[0], q[1])) done.push({ p: q, r: casingR(i) + CW }); } } });
    const out: { p: P2; to: P2 | null; r: number; col: THREE.Color; ph: number }[] = [];
    for (let i = 0; i < 9000; i++) {
      const x = -W + 1 + R(`px${i}`) * (2 * W - 2);
      const top = horizon(3, x, -185), bot = horizon(4, x, -185);
      const y = top - 0.4 - R(`py${i}`) * (top - bot - 0.8);
      if (!inLime(x, y)) continue;
      let nearAll = 1e9, near = 1e9, to: P2 | null = null;
      for (const q of prod) { const d = Math.hypot(q.p[0] - x, q.p[1] - y) - q.r; if (d < nearAll) nearAll = d; }
      if (nearAll < 0.5) continue;
      for (const q of done) {
        const d = Math.hypot(q.p[0] - x, q.p[1] - y);
        if (d < near) { near = d; const k = q.r / Math.max(d, 1e-3); to = [q.p[0] + (x - q.p[0]) * k, q.p[1] + (y - q.p[1]) * k]; }
      }
      const kind = y > GOC ? "gas" : y > OWC ? "oil" : "water";
      const col = kind === "oil" ? FLUID.oil.clone().lerp(FLUID.amber, R(`pa${i}`) * 0.8) : FLUID[kind].clone().multiplyScalar(0.85 + 0.3 * R(`pc${i}`));
      out.push({ p: [x, y], to: near < 14 ? to : null, r: 0.14 + R(`pr${i}`) ** 2 * 0.26, col, ph: R(`pp${i}`) });
    }
    return out;
  }, [wells]);
  const f = cl(flow);
  const ms = useMemo(() => specks.map((s) => {
    let [x, y] = s.p;
    let k = 1;
    if (s.to && f > 0) {
      const u = (((t * 0.09 * f + s.ph) % 1) + 1) % 1, e = Math.pow(u, 2.2);
      x += (s.to[0] - x) * e; y += (s.to[1] - y) * e;
      k = 1 - smooth(0.8, 1, u);
    }
    return mat4([x, y, 0.05], undefined, [s.r * k, s.r * 0.8 * k, s.r * 0.25]);
  }), [specks, f, t]);
  const cs = useMemo(() => specks.map((s) => s.col), [specks]);
  return <Inst geo={geo} mat={M.speck} mats={ms} colors={cs} shadow={false} />;
};

// ---- the export riser and pipeline --------------------------------------------------------------------------------------

const PIPE_R = 0.85, PIPE_Y = BED - 0.35 + PIPE_R, PIPE_Z = -8;
const RISER_LEG = 6;
const PIPE_X0 = legAt(RISER_LEG, BED)[0] + 0.6;
const Pipeline: React.FC = () => {
  const M = mats();
  const riser = useMemo(() => {
    const at = (y: number, dz = -2.6) => { const p = legP(RISER_LEG, y); return new THREE.Vector3(p[0] + 0.4, y, frontZ(y) + dz); };
    return [at(TOP), at(-30), at(BED + 5), at(BED + 1.8, -3.6), new THREE.Vector3(PIPE_X0, PIPE_Y, -5.2)];
  }, []);
  const riserCurve = useMemo(() => new THREE.CatmullRomCurve3(riser.slice(1), false, "centripetal"), [riser]);
  const geos = useGeo(() => {
    // the expansion spool: a dog-leg on the seabed, then straight toward the shore
    const x0 = PIPE_X0;
    const spoolPts = [
      new THREE.Vector3(x0, PIPE_Y, -5.2), new THREE.Vector3(x0 + 1.2, PIPE_Y, PIPE_Z + 0.5), new THREE.Vector3(x0 + 4, PIPE_Y, PIPE_Z),
      new THREE.Vector3(x0 + 9, PIPE_Y, PIPE_Z), new THREE.Vector3(x0 + 12, PIPE_Y, PIPE_Z - 3), new THREE.Vector3(x0 + 16, PIPE_Y, PIPE_Z - 3),
      new THREE.Vector3(x0 + 19, PIPE_Y, PIPE_Z), new THREE.Vector3(x0 + 22, PIPE_Y, PIPE_Z),
    ];
    const spool = new THREE.CatmullRomCurve3(spoolPts, false, "centripetal", 0.2);
    const run = new THREE.LineCurve3(new THREE.Vector3(x0 + 22, PIPE_Y, PIPE_Z), new THREE.Vector3(W, PIPE_Y, PIPE_Z));
    const splash = new THREE.Vector3(legP(RISER_LEG, -2)[0] + 0.4, -2, frontZ(-2) - 2.6);
    const uvm = (g: THREE.BufferGeometry, len: number, r: number) => {
      const uv = g.attributes.uv as THREE.BufferAttribute;
      for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getY(i) * TAU * r) / 6, (uv.getX(i) * len) / 6);
      return g;
    };
    return [
      uvm(new THREE.TubeGeometry(riserCurve, 120, 0.45, 16), riserCurve.getLength(), 0.45),
      uvm(new THREE.TubeGeometry(new THREE.LineCurve3(riser[0]!, splash), 8, 0.45, 16), 8, 0.45),
      uvm(new THREE.TubeGeometry(new THREE.LineCurve3(splash, riser[1]!), 8, 0.45, 16), 28, 0.45),
      uvm(new THREE.TubeGeometry(spool, 120, PIPE_R, 18), spool.getLength(), PIPE_R),
      uvm(new THREE.TubeGeometry(run, 60, PIPE_R, 18), W - x0 - 22, PIPE_R),
    ];
  }, [riser, riserCurve]);
  const band = useGeo(() => new THREE.CylinderGeometry(1, 1, 1, 20, 1, true), []);
  const items = useMemo(() => {
    const x0 = PIPE_X0;
    const joints: THREE.Matrix4[] = [], anodes: THREE.Matrix4[] = [], clamps: THREE.Matrix4[] = [];
    const qx = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), Math.PI / 2);
    for (let x = x0 + 26; x < W - 2; x += 12.2) {
      joints.push(mat4([x, PIPE_Y, PIPE_Z], qx, [PIPE_R + 0.03, 0.6, PIPE_R + 0.03]));
      if (Math.round((x - x0) / 12.2) % 4 === 0) anodes.push(mat4([x + 3, PIPE_Y, PIPE_Z], qx, [PIPE_R + 0.06, 0.45, PIPE_R + 0.06]));
    }
    for (let k = 0; k < 6; k++) {
      const u = 0.06 + k * 0.13, p = riserCurve.getPointAt(u), tg = riserCurve.getTangentAt(u);
      clamps.push(mat4([p.x, p.y, p.z], new THREE.Quaternion().setFromUnitVectors(Y, tg), [0.58, 0.7, 0.58]));
    }
    return { joints, anodes, clamps };
  }, [riserCurve]);
  const clampArm = useMemo(() => Array.from({ length: 6 }, (_, k) => {
    const u = 0.06 + k * 0.13, p = riserCurve.getPointAt(u);
    return { a: [p.x, p.y, p.z + 0.4] as V3, b: [legP(RISER_LEG, p.y)[0], p.y, frontZ(p.y) - LEG_R * 0.7] as V3 };
  }), [riserCurve]);
  return (
    <group>
      <mesh geometry={geos[0]!} material={M.subsea} castShadow receiveShadow />
      <mesh geometry={geos[1]!} material={M.paint} castShadow />
      <mesh geometry={geos[2]!} material={M.subsea} castShadow />
      <mesh geometry={geos[3]!} material={M.coat} castShadow receiveShadow />
      <mesh geometry={geos[4]!} material={M.coat} castShadow receiveShadow />
      <Inst geo={band} mat={M.joint} mats={items.joints} />
      <Inst geo={band} mat={M.anode} mats={items.anodes} />
      <Inst geo={band} mat={M.clamp} mats={items.clamps} />
      {clampArm.map((c, i) => <Strut key={i} a={c.a} b={c.b} r={0.18} mat={M.clamp} />)}
      {/* where the pipeline leaves the block: concrete coat, steel wall, the oil inside */}
      <group position={[W + 0.03, PIPE_Y, PIPE_Z]} rotation-y={Math.PI / 2}>
        <mesh material={M.grout}><ringGeometry args={[0.56, PIPE_R, 32]} /></mesh>
        <mesh material={M.red} position={[0, 0, 0.01]}><ringGeometry args={[0.47, 0.56, 32]} /></mesh>
        <mesh material={M.perf} position={[0, 0, 0.005]}><circleGeometry args={[0.47, 32]} /></mesh>
      </group>
    </group>
  );
};

// ---- above the water: the platform's own topsides, cut just above the main deck ------------------------------------

const clipped = new Map<THREE.Material, THREE.Material>();
const STRIP_PLANE = new THREE.Plane();
/** offshore.tsx's Topsides where the platform has them, every material swapped for a copy clipped above the main deck */
const PlatformStrip: React.FC<{ t: number }> = ({ t }) => {
  const ref = useRef<THREE.Group>(null);
  useLayoutEffect(() => {
    const g = ref.current;
    if (!g) return;
    g.updateWorldMatrix(true, false);
    STRIP_PLANE.set(new THREE.Vector3(0, -1, 0), STRIP).applyMatrix4(g.matrixWorld);
    const swap = (m: THREE.Material) => {
      if (clipped.has(m) || [...clipped.values()].includes(m)) return clipped.get(m) ?? m;
      const c = m.clone();
      c.onBeforeCompile = m.onBeforeCompile;
      c.customProgramCacheKey = m.customProgramCacheKey;
      c.clippingPlanes = [STRIP_PLANE];
      c.clipShadows = true;
      clipped.set(m, c);
      return c;
    };
    g.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (!(mesh as { isMesh?: boolean }).isMesh && !(o as { isSprite?: boolean }).isSprite) return;
      mesh.material = Array.isArray(mesh.material) ? mesh.material.map(swap) : swap(mesh.material);
    });
  });
  return <group ref={ref} position={[0, 0, -ZF]}><Topsides t={t} /></group>;
};

// ---- the whole block ----------------------------------------------------------------------------------------------------

export type MumbaiHighBedProps = {
  /** seconds */
  t: number;
  /** 0..1: oil, gas and water rising up the finished wells (fills from the bottom up) */
  flow?: number;
  /** 0..1: well E (the long one to the right) drilled along its plan (1 = finished, cased and flowing) */
  drill?: number;
  /** 0..1 each: how far wells A, B and E are drawn along their plans (0 = not there; under 1 = being drilled, with the
   * string and bit; 1 = finished, cased and flowing). `drill` also limits E. Default all 1. */
  wells?: [number, number, number];
  /** 0..1: the piles driven from the seabed to full depth */
  pile?: number;
};

/** the foundation and wells cut open, in stage units (it scales its metres itself) */
export const MumbaiHighBed: React.FC<MumbaiHighBedProps> = ({ t, flow = 1, drill = 1, pile = 1, wells: grow = [1, 1, 1] }) => {
  const key = growKey(grow.map((g, i) => (i === DRILLED ? Math.min(g, drill) : g)));
  const wells = useMemo(() => wellStates(key.split(",").map(Number)), [key]);
  const W2 = 2 * W * S;
  return (
    <group>
      <group scale={S}>
        <Ground grow={key} />
        <Seabed />
        <Jacket pile={pile} />
        {wells.map((ws, i) => ws.n > BED_I[i]! + 2 && <Well key={i} ws={ws} idx={i} />)}
        {wells.map((ws, i) => !ws.done && ws.n > BED_I[i]! + 2 && <Drill key={i} ws={ws} t={t} />)}
        <Fluid wells={wells} flow={flow} t={t} />
        <Pores wells={wells} flow={flow} t={t} />
        <Pipeline />
        <PlatformStrip t={t} />
        <Sea t={t} />
      </group>
      <RiverSurface size={[W2, D * S]} at={[0, 0, (-D / 2) * S]} t={t} flow={[0.6, 0.2]} wave={0.07} scale={4.2} foam={0.1}
        deep="#0f5560" shallow="#3f9e98" opacity={0.62}
        foamAt={[0, 1, 2, 4, 5, 7].map((i) => { const p = legP(i, 0); return [p[0] * S, p[2] * S, 0.2] as [number, number, number]; })} />
    </group>
  );
};

export default {};
