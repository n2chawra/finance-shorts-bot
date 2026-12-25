// Broad-gauge track for the Kavach Short (first made for v-20261226-71), in metres. Built from Indian Railways track
// photos (Commons: Railway tracks / signals in India) and the PIB Kavach backgrounder: 1,676 mm gauge, 60 kg rails
// (172 mm tall, 150 mm foot, 72 mm head) on pre-stressed concrete sleepers at 600 mm, each rail seat with a grooved
// rubber pad, two glass-filled nylon liners and two elastic rail clips driven into cast-iron inserts; a ballast bed
// 350 mm deep with shoulders and 1.5:1 slopes; Kavach RFID tags bolted on the sleeper top between the rails, in pairs on
// two sleepers; a colour-light signal (tubular post, ladder with a cage, a platform, a black target with a white rim,
// three hooded lamps, the number plate, a cable box); a 1 in 8.5 turnout (stock rails, two switch blades on slide
// chairs with stretcher bars, closure rails, the crossing nose with wing and check rails, long turnout sleepers, the
// electric point machine with its drive and detection rods); the cable trough and a kilometre post.
//
// Coordinates: the track runs along +x, its centre line at z = 0, y up from the formation (ground) at y = 0; the ballast
// top is at `KT.bedTop`, the rail top at `KT.railTop`. `Points` has its toe at x = 0 and turns toward -z. `SignalMast`
// stands at its own origin and shows its lamps toward +x (rotate it to face the trains).
// Pure functions of their props (no clocks, no Math.random: seeded `random` only); no figure is typed here (the
// number plate, the tag label and the kilometre text come in as string props).
import React, { useLayoutEffect, useMemo, useRef } from "react";
import { random } from "remotion";
import * as THREE from "three";
import { BevelGeometry, bevelExtrude } from "../Bevel";
import { finish } from "../materials";
import { galvanised, paintedIron } from "./materials";
import type { V3 } from "./stage";

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const q = (x: number, n = 10) => Math.round(clamp01(x) * n) / n;
const smooth = (a: number, b: number, x: number) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };
type P2 = [number, number];

// ---- the numbers -------------------------------------------------------------------------------------------------------

const BED_H = 0.35;
export const KT = {
  /** rail centre to rail centre (the 1,676 mm gauge, measured here between centre lines) */
  gauge: 1.676,
  bedTop: BED_H,
  /** half the width of the ballast top (sleeper end 1.375 + a 350 mm shoulder) and the slope run */
  bedHalf: 1.725,
  slopeRun: BED_H * 1.5,
  sleeper: { len: 2.75, h: 0.21, bot: 0.25, top: 0.16, every: 0.6, sunk: 0.15 },
  sleeperTop: BED_H - 0.15 + 0.21,
  railBase: BED_H - 0.15 + 0.21 + 0.008,
  railH: 0.172,
  railTop: BED_H - 0.15 + 0.21 + 0.008 + 0.172,
};

/** the 1 in 8.5 turnout: lead curve radius, switch blade length, the throw at the toe */
const R = 190, THETA = Math.atan(1 / 8.5), LB = 6.4, THROW = 0.115;
const LC = R * Math.sin(THETA);
/** how far the diverging route's centre line has moved toward -z at x (toe at 0) */
function off(x: number): number {
  if (x <= 0) return 0;
  if (x <= LC) return R - Math.sqrt(R * R - x * x);
  return R * (1 - Math.cos(THETA)) + (x - LC) * Math.tan(THETA);
}
const G2 = KT.gauge / 2;
/** the crossing nose: where the diverging route's outer rail meets the main line's -z rail */
const FROG_X = (() => { let a = 0, b = 60; for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (off(m) < KT.gauge) a = m; else b = m; } return (a + b) / 2; })();
export const POINTS = {
  lead: LC, theta: THETA, blade: LB, throw: THROW, frogX: FROG_X, len: FROG_X + 3.6,
  /** centre line of the diverging route (z) at x */
  divZ: (x: number) => -off(x),
};

// ---- caches, materials, textures ------------------------------------------------------------------------------------------

const texCache = new Map<string, THREE.CanvasTexture>();
function canvasTex(key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, srgb = true): THREE.CanvasTexture {
  const hit = texCache.get(key);
  if (hit) return hit;
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  texCache.set(key, t);
  return t;
}
const rr = (seed: string, i: number) => random(`${seed}:${i}`);

/** packed grey granite ballast seen from above: angular stones, dark gaps, a little rust dust */
function ballastTex() {
  return canvasTex("kt-ballast", 512, 512, (g) => {
    g.fillStyle = "#4e4b47"; g.fillRect(0, 0, 512, 512);
    const cols = ["#8d8881", "#a29d95", "#77736d", "#b5b0a7", "#6a6661", "#968b7e"];
    for (let i = 0; i < 1500; i++) {
      const x = rr("bt", i * 4) * 512, y = rr("bt", i * 4 + 1) * 512, s = 5 + rr("bt", i * 4 + 2) * 9;
      g.fillStyle = cols[Math.floor(rr("bt", i * 4 + 3) * cols.length)]!;
      g.beginPath();
      const n = 5 + Math.floor(rr("bn", i) * 3);
      for (let k = 0; k < n; k++) {
        const a = (k / n) * Math.PI * 2 + rr("ba", i) * 2;
        const d = s * (0.6 + rr("bd", i * 9 + k) * 0.5);
        const px = x + Math.cos(a) * d, py = y + Math.sin(a) * d;
        if (k === 0) g.moveTo(px, py); else g.lineTo(px, py);
      }
      g.closePath(); g.fill();
    }
    // rust-brown brake dust in patches
    for (let i = 0; i < 40; i++) {
      const x = rr("bdust", i) * 512, y = rr("bdust", i + 99) * 512;
      const grd = g.createRadialGradient(x, y, 2, x, y, 60);
      grd.addColorStop(0, "rgba(96,60,36,0.28)"); grd.addColorStop(1, "rgba(96,60,36,0)");
      g.fillStyle = grd; g.fillRect(x - 60, y - 60, 120, 120);
    }
  });
}
/** a soft rust stain (alpha) for the rail seats and the rail-side dirt */
function stainTex() {
  return canvasTex("kt-stain", 128, 128, (g) => {
    const grd = g.createRadialGradient(64, 64, 4, 64, 64, 62);
    grd.addColorStop(0, "rgba(92,52,28,0.75)"); grd.addColorStop(0.6, "rgba(92,52,28,0.35)"); grd.addColorStop(1, "rgba(92,52,28,0)");
    g.fillStyle = grd; g.fillRect(0, 0, 128, 128);
  });
}
/** a printed plate: background, a border, centred text (any text comes in as a prop) */
function plateTex(key: string, text: string, bg: string, fg: string, border: string, w = 256, h = 160, font = 0.55) {
  return canvasTex(`kt-plate|${key}|${text}|${bg}|${fg}`, w, h, (g) => {
    g.fillStyle = bg; g.fillRect(0, 0, w, h);
    g.strokeStyle = border; g.lineWidth = h * 0.07; g.strokeRect(h * 0.06, h * 0.06, w - h * 0.12, h - h * 0.12);
    // a little dirt toward the bottom edge and a few chips
    const grd = g.createLinearGradient(0, h * 0.6, 0, h);
    grd.addColorStop(0, "rgba(70,55,40,0)"); grd.addColorStop(1, "rgba(70,55,40,0.35)");
    g.fillStyle = grd; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 12; i++) { g.fillStyle = "rgba(60,50,45,0.6)"; g.fillRect(rr(key, i) * w, rr(key, i + 40) * h, 2 + rr(key, i + 80) * 4, 1 + rr(key, i + 90) * 3); }
    if (text) {
      g.fillStyle = fg; g.textAlign = "center"; g.textBaseline = "middle";
      g.font = `bold ${Math.round(h * font)}px Poppins, Arial, sans-serif`;
      g.fillText(text, w / 2, h / 2 + h * 0.03, w * 0.84);
    }
  });
}
/** a steel grating for the signal platform */
function gratingTex() {
  return canvasTex("kt-grating", 256, 256, (g) => {
    g.fillStyle = "#2a2b2c"; g.fillRect(0, 0, 256, 256);
    g.fillStyle = "#a7aaa8";
    for (let i = 0; i < 256; i += 16) { g.fillRect(i, 0, 4, 256); }
    for (let j = 0; j < 256; j += 32) { g.fillRect(0, j, 256, 3); }
  });
}
/** the tag's moulded lid: yellow, dark grime at the edges, a recessed label strip */
function lidTex(label: string) {
  return canvasTex(`kt-lid|${label}`, 512, 200, (g) => {
    g.fillStyle = "#e2b21e"; g.fillRect(0, 0, 512, 200);
    for (let i = 0; i < 26; i++) { g.fillStyle = "rgba(255,255,255,0.08)"; g.fillRect(30 + i * 17.5, 18, 5, 40); g.fillRect(30 + i * 17.5, 142, 5, 40); }
    g.fillStyle = "#272728"; g.fillRect(70, 72, 372, 56);
    if (label) { g.fillStyle = "#f2efe6"; g.font = "bold 38px Poppins, Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(label, 256, 101, 350); }
    const edge = (x0: number, y0: number, x1: number, y1: number) => { const grd = g.createLinearGradient(x0, y0, x1, y1); grd.addColorStop(0, "rgba(60,45,30,0.55)"); grd.addColorStop(1, "rgba(60,45,30,0)"); g.fillStyle = grd; g.fillRect(0, 0, 512, 200); };
    edge(0, 0, 0, 40); edge(0, 200, 0, 160); edge(0, 0, 50, 0); edge(512, 0, 462, 0);
    for (let i = 0; i < 30; i++) { g.strokeStyle = "rgba(255,255,255,0.25)"; g.lineWidth = 1; g.beginPath(); const x = rr("ls", i) * 512, y = rr("ls", i + 50) * 200; g.moveTo(x, y); g.lineTo(x + 10 + rr("ls", i + 9) * 30, y + (rr("ls", i + 7) - 0.5) * 8); g.stroke(); }
  });
}

const matCache = new Map<string, THREE.Material>();
function cmat<M extends THREE.Material>(key: string, make: () => M): M {
  const hit = matCache.get(key);
  if (hit) return hit as M;
  const m = make();
  matCache.set(key, m);
  return m;
}
const std = (key: string, p: THREE.MeshStandardMaterialParameters, hint?: Parameters<typeof finish>[1]) =>
  cmat(key, () => finish(new THREE.MeshStandardMaterial(p), hint));
/** a cached material that turns see-through on `see` (quantised) */
function seeMat(key: string, p: THREE.MeshStandardMaterialParameters, see: number, hint?: Parameters<typeof finish>[1]) {
  const s = q(see);
  return cmat(`${key}|see${s}`, () => {
    const m = finish(new THREE.MeshStandardMaterial(p), hint);
    if (s > 0) { m.transparent = true; m.opacity = 1 - 0.88 * s; m.depthWrite = s < 0.5; }
    return m;
  });
}

const M = {
  rail: () => std("rail", { map: paintedIron("#5e4433", "kt-rail"), color: "#a98f7c", metalness: 0.55, roughness: 0.78 }, "metal"),
  railTop: () => std("railTop", { color: "#d4d6d8", metalness: 1, roughness: 0.2 }, "metal"),
  sleeper: () => std("sleeper", { map: canvasTex("kt-conc", 256, 256, (g) => {
    g.fillStyle = "#c4beb2"; g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 2600; i++) { g.fillStyle = rr("cc", i) > 0.5 ? "rgba(80,74,66,0.35)" : "rgba(255,255,255,0.3)"; g.fillRect(rr("cx", i) * 256, rr("cy", i) * 256, 1 + rr("cs", i) * 2, 1 + rr("ct", i) * 2); }
    for (let i = 0; i < 40; i++) { g.fillStyle = "rgba(70,62,54,0.18)"; g.beginPath(); g.arc(rr("cb", i) * 256, rr("cd", i) * 256, 3 + rr("ce", i) * 10, 0, 7); g.fill(); }
  }), roughness: 0.95, metalness: 0 }, "concrete"),
  ballast: () => cmat("ballast", () => new THREE.MeshStandardMaterial({ map: ballastTex(), color: "#cfcac2", roughness: 1, metalness: 0 })),
  stone: () => cmat("stone", () => new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.92, metalness: 0, flatShading: true })),
  clip: () => std("clip", { color: "#3f3a35", metalness: 0.7, roughness: 0.55 }, "metal"),
  insert: () => std("insert", { color: "#4b4643", metalness: 0.5, roughness: 0.8 }, "metal"),
  liner: () => std("liner", { color: "#2f3133", metalness: 0, roughness: 0.6 }, "plastic"),
  pad: () => std("pad", { color: "#1e1f21", metalness: 0, roughness: 0.92 }, "rubber"),
  stain: () => cmat("stain", () => new THREE.MeshStandardMaterial({ map: stainTex(), transparent: true, depthWrite: false, roughness: 1, polygonOffset: true, polygonOffsetFactor: -2 })),
  plate: () => std("plate", { color: "#6d6964", metalness: 0.8, roughness: 0.6 }, "metal"),
  bolt: () => std("bolt", { color: "#b8bbbe", metalness: 1, roughness: 0.35 }, "metal"),
  blackPaint: () => std("blackPaint", { color: "#141516", metalness: 0.3, roughness: 0.62 }, "paint"),
  whitePaint: () => std("whitePaint", { color: "#ecebe6", metalness: 0.2, roughness: 0.5 }, "paint"),
  galv: () => std("galv", { map: galvanised(), color: "#d8dcdf", metalness: 0.85, roughness: 0.45 }, "metal"),
  machine: () => std("machine", { map: paintedIron("#3f5446", "kt-pm"), color: "#ffffff", metalness: 0.45, roughness: 0.6 }, "paint"),
  troughConc: () => std("troughConc", { color: "#a9a397", roughness: 0.95, metalness: 0 }, "concrete"),
  cable: () => std("cable", { color: "#151515", metalness: 0, roughness: 0.7 }, "rubber"),
  copper: () => std("copper", { color: "#c7783f", metalness: 1, roughness: 0.3 }, "metal"),
  pcb: () => std("pcb", { color: "#1d6b3c", metalness: 0.1, roughness: 0.4 }, "plastic"),
  chip: () => std("chip", { color: "#121214", metalness: 0.1, roughness: 0.35 }, "plastic"),
  gold: () => std("gold", { color: "#d8b25a", metalness: 1, roughness: 0.25 }, "metal"),
};

// ---- small helpers -------------------------------------------------------------------------------------------------------

const UP = new THREE.Vector3(0, 1, 0);
function mtx(p: V3, rotY = 0, s: V3 = [1, 1, 1], rotX = 0, rotZ = 0): THREE.Matrix4 {
  const qt = new THREE.Quaternion().setFromEuler(new THREE.Euler(rotX, rotY, rotZ, "YXZ"));
  return new THREE.Matrix4().compose(new THREE.Vector3(...p), qt, new THREE.Vector3(...s));
}
/** an instanced mesh from a list of matrices (and optional colours) */
const Inst: React.FC<{ geo: THREE.BufferGeometry; mat: THREE.Material; list: THREE.Matrix4[]; colors?: THREE.Color[]; shadow?: boolean }> = ({ geo, mat, list, colors, shadow = true }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const m = ref.current;
    if (!m) return;
    list.forEach((x, i) => m.setMatrixAt(i, x));
    if (colors) {
      const fresh = !m.instanceColor;
      colors.forEach((c, i) => m.setColorAt(i, c));
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
      // the shader was built before the colours existed: rebuild it once
      if (fresh) (m.material as THREE.Material).needsUpdate = true;
    }
    m.instanceMatrix.needsUpdate = true;
    m.computeBoundingSphere();
  });
  if (!list.length) return null;
  return <instancedMesh key={list.length} ref={ref} args={[geo, mat, list.length]} castShadow={shadow} receiveShadow frustumCulled={false} />;
};
function useGeo<T extends THREE.BufferGeometry>(make: () => T, deps: React.DependencyList): T {
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const g = useMemo(make, deps);
  useLayoutEffect(() => () => g.dispose(), [g]);
  return g;
}

/** a bevelled box mesh (casts and receives shadows) */
type BBoxProps = { args: V3; radius?: number; material: THREE.Material; position?: V3; rotation?: V3; "rotation-y"?: number; "rotation-x"?: number; "rotation-z"?: number };
const BBox: React.FC<BBoxProps> = ({ args, radius, material, ...rest }) => (
  <mesh castShadow receiveShadow material={material} {...rest}>
    <BevelGeometry args={args} radius={radius} />
  </mesh>
);

// ---- the rail: a 60 kg profile swept along a path ------------------------------------------------------------------------

/** half of the rail section (s lateral, y up from the foot), mirrored into a closed counter-clockwise outline */
const HALF: P2[] = [[0.075, 0], [0.075, 0.011], [0.03, 0.026], [0.0085, 0.04], [0.0085, 0.112], [0.028, 0.123], [0.036, 0.133], [0.036, 0.16], [0.033, 0.167], [0.024, 0.171], [0.009, 0.1725]];
const RAIL: P2[] = [[-0.075, 0], ...HALF, ...HALF.slice().reverse().map(([s, y]) => [-s, y] as P2).slice(0, -1)];
const BAND: P2[] = [[0.025, 0.1729], [0.008, 0.1732], [-0.008, 0.1732], [-0.025, 0.1729]];

/** sweep a section along a path in the xz plane. `scale(x)` narrows/lowers the section (a planed switch blade) */
function sweep(path: P2[], prof: P2[], y0: number, closed: boolean, scale?: (x: number) => [number, number]): THREE.BufferGeometry {
  const pos: number[] = [], nor: number[] = [], uv: number[] = [];
  const n = path.length;
  const T: P2[] = [], L: number[] = [0];
  for (let i = 0; i < n; i++) {
    const a = path[Math.max(0, i - 1)]!, b = path[Math.min(n - 1, i + 1)]!;
    const dx = b[0] - a[0], dz = b[1] - a[1], d = Math.hypot(dx, dz) || 1;
    T.push([dx / d, dz / d]);
    if (i > 0) L.push(L[i - 1]! + Math.hypot(path[i]![0] - path[i - 1]![0], path[i]![1] - path[i - 1]![1]));
  }
  const at = (i: number, p: P2): THREE.Vector3 => {
    const [sx, sy] = scale ? scale(path[i]![0]) : [1, 1];
    const t = T[i]!;
    return new THREE.Vector3(path[i]![0] - t[1] * p[0] * sx, y0 + p[1] * sy, path[i]![1] + t[0] * p[0] * sx);
  };
  const edges = closed ? prof.length : prof.length - 1;
  let per = 0;
  const push = (v: THREE.Vector3, nn: THREE.Vector3, u: number, w: number) => { pos.push(v.x, v.y, v.z); nor.push(nn.x, nn.y, nn.z); uv.push(u, w); };
  const tri = (a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3, na: THREE.Vector3, nb: THREE.Vector3, nc: THREE.Vector3, ua: P2, ub: P2, uc: P2) => {
    const face = b.clone().sub(a).cross(c.clone().sub(a));
    if (face.dot(na.clone().add(nb).add(nc)) >= 0) { push(a, na, ...ua); push(b, nb, ...ub); push(c, nc, ...uc); }
    else { push(a, na, ...ua); push(c, nc, ...uc); push(b, nb, ...ub); }
  };
  for (let j = 0; j < edges; j++) {
    const p0 = prof[j]!, p1 = prof[(j + 1) % prof.length]!;
    const es = p1[0] - p0[0], ey = p1[1] - p0[1], el = Math.hypot(es, ey) || 1;
    const ns = ey / el, ny = -es / el;
    for (let i = 0; i < n - 1; i++) {
      const nrm = (k: number) => new THREE.Vector3(-T[k]![1] * ns, ny, T[k]![0] * ns).normalize();
      const a = at(i, p0), b = at(i, p1), c = at(i + 1, p0), d = at(i + 1, p1);
      const na = nrm(i), nc = nrm(i + 1);
      const u0 = L[i]!, u1 = L[i + 1]!, v0 = per * 4, v1 = (per + el) * 4;
      tri(a, b, c, na, na, nc, [u0, v0], [u0, v1], [u1, v0]);
      tri(b, d, c, na, nc, nc, [u0, v1], [u1, v1], [u1, v0]);
    }
    per += el;
  }
  if (closed) {
    const contour = prof.map(([s, y]) => new THREE.Vector2(s, y));
    const faces = THREE.ShapeUtils.triangulateShape(contour, []);
    for (const [i, sgn] of [[0, -1], [n - 1, 1]] as const) {
      const nn = new THREE.Vector3(T[i]![0] * sgn, 0, T[i]![1] * sgn);
      for (const f of faces) tri(at(i, prof[f[0]!]!), at(i, prof[f[1]!]!), at(i, prof[f[2]!]!), nn, nn, nn, [0, 0], [0, 0], [0, 0]);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.computeBoundingSphere();
  return g;
}
/** points of z = f(x) from x0 to x1 */
function line(x0: number, x1: number, f: (x: number) => number, step = 0.5): P2[] {
  const n = Math.max(1, Math.ceil((x1 - x0) / step));
  return Array.from({ length: n + 1 }, (_, i) => { const x = x0 + ((x1 - x0) * i) / n; return [x, f(x)] as P2; });
}

/** one rail along a path: rusty sides, a bright running band on the head */
export const Rail: React.FC<{ path: P2[]; scale?: (x: number) => [number, number]; lift?: number; band?: boolean }> = ({ path, scale, lift = 0, band = true }) => {
  const key = path.map((p) => `${p[0].toFixed(3)},${p[1].toFixed(4)}`).join(";") + `|${lift}`;
  const body = useGeo(() => sweep(path, RAIL, KT.railBase + lift, true, scale), [key, scale]);
  const top = useGeo(() => sweep(path, BAND, KT.railBase + lift, false, scale), [key, scale]);
  return (
    <group>
      <mesh geometry={body} material={M.rail()} castShadow receiveShadow />
      {band && <mesh geometry={top} material={M.railTop()} receiveShadow />}
    </group>
  );
};

// ---- ballast bed (a lofted section) and its stones -------------------------------------------------------------------------

/** the bed from x0 to x1: `edge(x)` gives the top's two edges [zLow, zHigh] */
const Bed: React.FC<{ x0: number; x1: number; edge: (x: number) => P2; seed: string; sleeperX0: number; sleeperZ: (x: number) => P2; density?: number }> = ({
  x0, x1, edge, seed, sleeperX0, sleeperZ, density = 26,
}) => {
  const run = KT.slopeRun, top = KT.bedTop;
  const key = `${x0}|${x1}|${seed}`;
  const geo = useGeo(() => {
    const st = line(x0, x1, (x) => x, 0.5).map((p) => p[0]);
    const pos: number[] = [], uv: number[] = [], idx: number[] = [];
    st.forEach((x) => {
      const [zl, zh] = edge(x);
      for (const [z, y] of [[zl - run, 0], [zl, top], [zh, top], [zh + run, 0]] as P2[]) { pos.push(x, y, z); uv.push(x / 1.6, z / 1.6); }
    });
    for (let i = 0; i < st.length - 1; i++) for (let k = 0; k < 3; k++) {
      const a = i * 4 + k, b = a + 1, c = a + 4, d = a + 5;
      idx.push(a, b, c, b, d, c);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  }, [key]);
  const stoneGeo = useGeo(() => new THREE.IcosahedronGeometry(1, 0), []);
  const { list, colors } = useMemo(() => {
    const list: THREE.Matrix4[] = [], colors: THREE.Color[] = [];
    const greys = ["#8e8a84", "#a6a198", "#76726c", "#b9b3a9", "#65615c", "#9a8f82"].map((c) => new THREE.Color(c));
    const width = edge((x0 + x1) / 2)[1] - edge((x0 + x1) / 2)[0] + 2 * run;
    const n = Math.round((x1 - x0) * width * density);
    for (let i = 0; i < n; i++) {
      const x = x0 + rr(seed, i * 7) * (x1 - x0);
      const [zl, zh] = edge(x);
      const z = zl - run + rr(seed, i * 7 + 1) * (zh - zl + 2 * run);
      let y = top;
      if (z < zl) y = top * (1 - (zl - z) / run);
      else if (z > zh) y = top * (1 - (z - zh) / run);
      const [sl, sh] = sleeperZ(x);
      const ph = ((((x - sleeperX0) % KT.sleeper.every) + KT.sleeper.every) % KT.sleeper.every);
      const onSleeper = (ph < 0.14 || ph > KT.sleeper.every - 0.14) && z > sl && z < sh;
      if (onSleeper) continue;
      const s = 0.022 + rr(seed, i * 7 + 2) * 0.03;
      list.push(mtx([x, y + s * 0.2, z], rr(seed, i * 7 + 3) * 6, [s * (0.8 + rr(seed, i * 7 + 4) * 0.6), s * 0.7, s], rr(seed, i * 7 + 5) * 3, rr(seed, i * 7 + 6) * 3));
      colors.push(greys[Math.floor(rr(seed, i * 11) * greys.length)]!);
    }
    return { list, colors };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, density]);
  return (
    <group>
      <mesh geometry={geo} material={M.ballast()} receiveShadow />
      <Inst geo={stoneGeo} mat={M.stone()} list={list} colors={colors} shadow={false} />
    </group>
  );
};

// ---- sleepers and fastenings ---------------------------------------------------------------------------------------------

function sleeperGeometry() {
  const S = KT.sleeper;
  const sh = new THREE.Shape();
  sh.moveTo(-S.bot / 2, 0); sh.lineTo(S.bot / 2, 0); sh.lineTo(S.top / 2 + 0.01, S.h * 0.85); sh.lineTo(S.top / 2, S.h); sh.lineTo(-S.top / 2, S.h); sh.lineTo(-S.top / 2 - 0.01, S.h * 0.85); sh.closePath();
  const g = bevelExtrude(sh, S.len, 0.01, 2, 4);
  return g;
}
/** the elastic rail clip: a bent spring-steel bar, its leg in the insert, its toe on the liner (local z outward) */
function clipGeometry() {
  const pts = [[-0.055, 0.022, 0.104], [0.0, 0.022, 0.104], [0.035, 0.024, 0.102], [0.06, 0.036, 0.092], [0.062, 0.055, 0.07], [0.04, 0.062, 0.058], [0.005, 0.052, 0.066], [-0.02, 0.04, 0.078]].map(([x, y, z]) => new THREE.Vector3(x, y, z));
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.0095, 8, false);
}

type Seat = { x: number; z: number; yaw?: number; sides?: (1 | -1)[] };
/** fastenings at each rail seat: rubber pad, liners, inserts, clips, a rust stain round the seat */
const Fastenings: React.FC<{ seats: Seat[] }> = ({ seats }) => {
  const clip = useGeo(clipGeometry, []);
  const box = useGeo(() => new THREE.BoxGeometry(1, 1, 1), []);
  const insert = useGeo(() => { const g = new THREE.CylinderGeometry(0.028, 0.034, 0.05, 10); return g; }, []);
  const plane = useGeo(() => { const g = new THREE.PlaneGeometry(1, 1); g.rotateX(-Math.PI / 2); return g; }, []);
  const lists = useMemo(() => {
    const pads: THREE.Matrix4[] = [], liners: THREE.Matrix4[] = [], ins: THREE.Matrix4[] = [], clips: THREE.Matrix4[] = [], stains: THREE.Matrix4[] = [];
    const yT = KT.sleeperTop;
    seats.forEach((st, i) => {
      const yaw = st.yaw ?? 0;
      const c = Math.cos(yaw), s = Math.sin(yaw);
      const P = (dx: number, y: number, dz: number): V3 => [st.x + dx * c + dz * s, y, st.z - dx * s + dz * c];
      pads.push(mtx(P(0, yT + 0.004, 0), yaw, [0.17, 0.008, 0.19]));
      stains.push(mtx(P(0, yT + 0.0015, 0), yaw + rr("stn", i) * 0.4, [0.2, 1, 0.46 + rr("stn", i + 3) * 0.1]));
      for (const side of st.sides ?? [1, -1]) {
        liners.push(mtx(P(0, KT.railBase + 0.018, side * 0.085), yaw, [0.07, 0.016, 0.022]));
        ins.push(mtx(P(-0.02, yT + 0.022, side * 0.104), yaw, [1, 1, 1], 0, Math.PI / 2));
        clips.push(mtx(P(0, yT, 0), yaw + (side === 1 ? 0 : Math.PI)));
      }
    });
    return { pads, liners, ins, clips, stains };
  }, [seats]);
  return (
    <group>
      <Inst geo={box} mat={M.pad()} list={lists.pads} />
      <Inst geo={plane} mat={M.stain()} list={lists.stains} shadow={false} />
      <Inst geo={box} mat={M.liner()} list={lists.liners} />
      <Inst geo={insert} mat={M.insert()} list={lists.ins} />
      <Inst geo={clip} mat={M.clip()} list={lists.clips} />
    </group>
  );
};

// ---- the Kavach RFID tag ---------------------------------------------------------------------------------------------------

/** a rounded rectangle path in the xz plane (for the coil) */
function rectLoop(w: number, d: number, r: number, y: number): THREE.CurvePath<THREE.Vector3> {
  const cp = new THREE.CurvePath<THREE.Vector3>();
  const V = (x: number, z: number) => new THREE.Vector3(x, y, z);
  const hw = w / 2, hd = d / 2;
  const corners: [number, number, number][] = [[hw - r, hd - r, 0], [-hw + r, hd - r, Math.PI / 2], [-hw + r, -hd + r, Math.PI], [hw - r, -hd + r, Math.PI * 1.5]];
  corners.forEach(([cx, cz, a0], i) => {
    const pts = Array.from({ length: 7 }, (_, k) => { const a = a0 + (k / 6) * (Math.PI / 2); return V(cx + Math.cos(a) * r, cz + Math.sin(a) * r); });
    for (let k = 0; k < 6; k++) cp.add(new THREE.LineCurve3(pts[k]!, pts[k + 1]!));
    const [nx, nz, na] = corners[(i + 1) % 4]!;
    cp.add(new THREE.LineCurve3(pts[6]!, V(nx + Math.cos(na) * r, nz + Math.sin(na) * r)));
  });
  return cp;
}

/** The track-side RFID tag of Kavach: a moulded yellow case on a steel base plate, bolted to the sleeper top between the
 * rails. Long side along the sleeper (local z), origin on the sleeper top. `see` 0..1 turns the case see-through to show
 * the coil and the chip inside; `label` is the text in the lid's strip (a prop, may be empty). */
export const RfidTag: React.FC<{ see?: number; label?: string; yaw?: number; position?: V3 }> = ({ see = 0, label = "", yaw = 0, position = [0, 0, 0] }) => {
  const W = 0.13, Lz = 0.36, H = 0.045;
  const s = q(see);
  const coil = useGeo(() => {
    const geos = [0, 1, 2, 3].map((k) => new THREE.TubeGeometry(rectLoop(Lz - 0.07 - k * 0.012, W - 0.04 - k * 0.012, 0.012, 0), 80, 0.0022, 5, true));
    const merged = new THREE.BufferGeometry();
    // merge by hand (positions/normals/uvs/index)
    const pos: number[] = [], nor: number[] = [], uv: number[] = [], idx: number[] = [];
    let base = 0;
    for (const g of geos) {
      const p = g.getAttribute("position")!, n = g.getAttribute("normal")!, u = g.getAttribute("uv")!;
      for (let i = 0; i < p.count; i++) { pos.push(p.getX(i), p.getY(i), p.getZ(i)); nor.push(n.getX(i), n.getY(i), n.getZ(i)); uv.push(u.getX(i), u.getY(i)); }
      const ix = g.index!;
      for (let i = 0; i < ix.count; i++) idx.push(ix.getX(i) + base);
      base += p.count;
      g.dispose();
    }
    merged.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    merged.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
    merged.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    merged.setIndex(idx);
    return merged;
  }, []);
  const box = useGeo(() => new THREE.BoxGeometry(1, 1, 1), []);
  const legs = useMemo(() => {
    const o: THREE.Matrix4[] = [];
    for (let k = 0; k < 6; k++) for (const side of [-1, 1]) o.push(mtx([-0.0125 + k * 0.005, 0, side * 0.019], 0, [0.0022, 0.002, 0.008]));
    return o;
  }, []);
  const bolts = useMemo(() => [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => [a! * (W / 2 + 0.015), b! * (Lz / 2 + 0.006)] as P2), []);
  const caseMat = seeMat("tagCase", { color: "#e0ad1a", roughness: 0.5, metalness: 0 }, s, "plastic");
  const lidMat = seeMat(`tagLid|${label}`, { map: lidTex(label), roughness: 0.55, metalness: 0 }, s, "plastic");
  const hexGeo = useGeo(() => new THREE.CylinderGeometry(0.011, 0.011, 0.01, 6), []);
  const washerGeo = useGeo(() => new THREE.CylinderGeometry(0.016, 0.016, 0.003, 16), []);
  return (
    <group position={position} rotation-y={yaw}>
      {/* the galvanised base plate with its four bolts and washers */}
      <BBox args={[W + 0.05, 0.006, Lz + 0.03]} position={[0, 0.003, 0]} material={M.galv()} />
      {bolts.map(([x, z], i) => (
        <group key={i} position={[x, 0.006, z]}>
          <mesh geometry={washerGeo} material={M.bolt()} position-y={0.0015} castShadow />
          <mesh geometry={hexGeo} material={M.bolt()} position-y={0.008} rotation-y={i * 0.4} castShadow />
        </group>
      ))}
      {/* the dark base tray and the case walls */}
      <BBox args={[W, 0.012, Lz]} position={[0, 0.012, 0]} material={M.blackPaint()} radius={0.004} />
      <BBox args={[W, H - 0.012, Lz]} position={[0, 0.018 + (H - 0.012) / 2, 0]} material={caseMat} radius={0.008} />
      {/* the lid's moulded face (a decal on the top), its edge rib */}
      <group position={[0, 0.018 + H - 0.012 + 0.0008, 0]} rotation-y={Math.PI / 2}>
        <mesh rotation-x={-Math.PI / 2} material={lidMat}><planeGeometry args={[Lz - 0.016, W - 0.016]} /></mesh>
      </group>
      {/* inside: the board, the coil round its edge, the chip with its legs, two capacitors */}
      {s > 0 && (
        <group position={[0, 0.026, 0]}>
          <mesh geometry={box} material={M.pcb()} scale={[W - 0.02, 0.0025, Lz - 0.03]} />
          <mesh geometry={coil} material={M.copper()} position-y={0.004} />
          <group position={[0, 0.004, 0]}>
            <mesh geometry={box} material={M.chip()} scale={[0.032, 0.004, 0.032]} />
            <Inst geo={box} mat={M.gold()} list={legs} shadow={false} />
          </group>
          {[-0.05, 0.05].map((z) => (
            <mesh key={z} position={[0.025, 0.007, z]} material={M.copper()}>
              <cylinderGeometry args={[0.005, 0.005, 0.01, 10]} />
            </mesh>
          ))}
        </group>
      )}
    </group>
  );
};

// ---- the plain track ------------------------------------------------------------------------------------------------------

export type Band = { from: number; to: number; k: number };
export type KavachTrackProps = {
  /** metres of track from `x0` along +x */
  length?: number;
  x0?: number;
  /** x of each tag spot (a pair on the sleeper nearest and the next one) */
  tags?: number[];
  pair?: boolean;
  /** 0..1: the first tag of spot `seeTag` turns see-through */
  tagSee?: number;
  seeTag?: number;
  tagLabel?: string;
  /** a green band painted along the rails from `from` toward `to`, `k` 0..1 how far it has run */
  band?: Band;
  bandColor?: string;
  seed?: string;
  /** stones per square metre on the bed (fewer for far shots) */
  stones?: number;
};

/** sleeper x positions from x0 every 0.6 m */
const sleeperXs = (x0: number, len: number) => Array.from({ length: Math.max(0, Math.floor(len / KT.sleeper.every)) }, (_, i) => x0 + KT.sleeper.every * (i + 0.5));

export const KavachTrack: React.FC<KavachTrackProps> = ({
  length = 40, x0 = -length / 2, tags = [], pair = true, tagSee = 0, seeTag = 0, tagLabel = "", band, bandColor = "#2fe07a", seed = "kt", stones = 26,
}) => {
  const x1 = x0 + length;
  const sleeperGeo = useGeo(sleeperGeometry, []);
  const xs = useMemo(() => sleeperXs(x0, length), [x0, length]);
  const { sleepers, tints } = useMemo(() => {
    const sleepers = xs.map((x, i) => mtx([x, KT.bedTop - KT.sleeper.sunk, 0], (rr(`${seed}sy`, i) - 0.5) * 0.012));
    const tints = xs.map((_, i) => new THREE.Color().setHSL(0.09, 0.06 + rr(`${seed}st`, i) * 0.05, 0.78 + rr(`${seed}sl`, i) * 0.14));
    return { sleepers, tints };
  }, [xs, seed]);
  const seats = useMemo(() => xs.flatMap((x) => [{ x, z: -G2 }, { x, z: G2 }]), [xs]);
  const rails = useMemo(() => [-G2, G2].map((z) => [[x0, z], [x1, z]] as P2[]), [x0, x1]);
  const tagSpots = useMemo(() => tags.flatMap((tx, spot) => {
    const i = Math.max(0, Math.min(xs.length - 1, Math.round((tx - x0) / KT.sleeper.every - 0.5)));
    const out = [{ x: xs[i]!, see: spot === seeTag ? tagSee : 0 }];
    if (pair && xs[i + 1] !== undefined) out.push({ x: xs[i + 1]!, see: 0 });
    return out;
  }), [tags, xs, x0, pair, seeTag, tagSee]);
  return (
    <group>
      <Bed x0={x0} x1={x1} edge={() => [-KT.bedHalf, KT.bedHalf]} seed={seed} sleeperX0={x0 + KT.sleeper.every * 0.5} sleeperZ={() => [-KT.sleeper.len / 2, KT.sleeper.len / 2]} density={stones} />
      <Inst geo={sleeperGeo} mat={M.sleeper()} list={sleepers} colors={tints} />
      <Fastenings seats={seats} />
      {rails.map((p, i) => <Rail key={i} path={p} />)}
      {tagSpots.map((t, i) => <RfidTag key={i} position={[t.x, KT.sleeperTop, 0]} see={t.see} label={tagLabel} />)}
      {band && <TrackBand band={band} color={bandColor} />}
    </group>
  );
};

/** the painted band: a glowing strip on each rail head and a wash between them, with a bright front edge */
export const TrackBand: React.FC<{ band: Band; color?: string; z?: (x: number) => number }> = ({ band, color = "#2fe07a", z = () => 0 }) => {
  const k = clamp01(band.k);
  if (k <= 0) return null;
  const a = band.from, b = band.from + (band.to - band.from) * k;
  const lo = Math.min(a, b), hi = Math.max(a, b), len = Math.max(0.01, hi - lo), mid = (lo + hi) / 2;
  const wash = cmat(`band|${color}`, () => new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.9, transparent: true, opacity: 0.45, depthWrite: false, roughness: 0.6 }));
  const strip = cmat(`bandS|${color}`, () => new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 1.8, roughness: 0.4, polygonOffset: true, polygonOffsetFactor: -2 }));
  const zc = z(mid);
  return (
    <group>
      <mesh position={[mid, KT.sleeperTop + 0.03, zc]} rotation-x={-Math.PI / 2} material={wash}><planeGeometry args={[len, KT.gauge - 0.16]} /></mesh>
      {[-G2, G2].map((dz) => (
        <mesh key={dz} position={[mid, KT.railTop + 0.0012, zc + dz]} rotation-x={-Math.PI / 2} material={strip}><planeGeometry args={[len, 0.05]} /></mesh>
      ))}
      <mesh position={[b, KT.sleeperTop + 0.035, zc]} rotation-x={-Math.PI / 2} material={strip}><planeGeometry args={[0.08, KT.gauge + 0.1]} /></mesh>
    </group>
  );
};

// ---- the colour-light signal ---------------------------------------------------------------------------------------------

export type Aspect = "red" | "yellow" | "green";
const LAMP: Record<Aspect, { on: string; off: string; dy: number }> = {
  green: { on: "#3dff8a", off: "#0d2a1a", dy: 0.42 },
  yellow: { on: "#ffc23a", off: "#33260a", dy: 0 },
  red: { on: "#ff2a1e", off: "#320b08", dy: -0.42 },
};

/** A colour-light signal: concrete foundation, base flange with anchor bolts, galvanised tubular post, a ladder with a
 * safety cage up to a gratinged platform with a handrail, the signal unit (black target with a white rim, three lamps
 * under hoods: green top, yellow, red bottom), the number plate (text from `plate`), a cable box at the foot. Lamps face
 * local +x. `aspect` lights one lamp; `fogDim` 0..1 dims the light and spreads its glow, as seen through fog. */
export const SignalMast: React.FC<{ aspect?: Aspect; fogDim?: number; plate?: string; position?: V3; yaw?: number }> = ({
  aspect = "red", fogDim = 0, plate = "", position = [0, 0, 0], yaw = 0,
}) => {
  const POST = 5.2, PLAT = 3.6, HEAD = 5.35;
  const post = useGeo(() => new THREE.LatheGeometry([[0.0, 0], [0.12, 0], [0.12, 0.03], [0.085, 0.05], [0.085, 0.4], [0.092, 0.42], [0.092, 0.46], [0.08, 0.48], [0.075, POST - 0.05], [0.085, POST - 0.03], [0.085, POST], [0, POST]].map(([r, y]) => new THREE.Vector2(r, y)), 24), []);
  const target = useGeo(() => {
    const w = 0.74, h = 1.5, r = w / 2;
    const sh = new THREE.Shape();
    sh.moveTo(-w / 2, -h / 2); sh.lineTo(w / 2, -h / 2); sh.lineTo(w / 2, h / 2 - r); sh.absarc(0, h / 2 - r, r, 0, Math.PI, false); sh.lineTo(-w / 2, -h / 2);
    const g = bevelExtrude(sh, 0.025, 0.004, 2, 32);
    g.rotateY(Math.PI / 2);
    return g;
  }, []);
  const rim = useGeo(() => {
    const w = 0.84, h = 1.6, r = w / 2;
    const sh = new THREE.Shape();
    sh.moveTo(-w / 2, -h / 2); sh.lineTo(w / 2, -h / 2); sh.lineTo(w / 2, h / 2 - r); sh.absarc(0, h / 2 - r, r, 0, Math.PI, false); sh.lineTo(-w / 2, -h / 2);
    const g = bevelExtrude(sh, 0.02, 0.003, 2, 32);
    g.rotateY(Math.PI / 2);
    return g;
  }, []);
  const hood = useGeo(() => { const g = new THREE.CylinderGeometry(0.135, 0.135, 0.34, 28, 1, true, Math.PI - 0.55, Math.PI + 1.1); g.rotateZ(-Math.PI / 2); return g; }, []);
  const lens = useGeo(() => { const g = new THREE.LatheGeometry([[0, 0.032], [0.04, 0.03], [0.075, 0.021], [0.1, 0.008], [0.106, 0]].map(([r, y]) => new THREE.Vector2(r, y)), 28); g.rotateZ(-Math.PI / 2); return g; }, []);
  const bezel = useGeo(() => { const g = new THREE.TorusGeometry(0.11, 0.012, 8, 28); g.rotateY(Math.PI / 2); return g; }, []);
  const halo = useGeo(() => new THREE.SphereGeometry(1, 20, 14), []);
  const rung = useGeo(() => new THREE.CylinderGeometry(0.011, 0.011, 0.4, 8), []);
  const hoop = useGeo(() => new THREE.TorusGeometry(0.2, 0.012, 6, 24, Math.PI), []);
  const rungs = useMemo(() => Array.from({ length: Math.floor((PLAT - 0.6) / 0.3) }, (_, i) => mtx([-0.32, 0.65 + i * 0.3, 0], 0, [1, 1, 1], Math.PI / 2)), []);
  const hoops = useMemo(() => Array.from({ length: 5 }, (_, i) => mtx([-0.32, 2.0 + i * 0.36, 0], Math.PI / 2, [1, 1.6, 1], -Math.PI / 2)), []);
  const fd = clamp01(fogDim);
  const lit = (a: Aspect) => a === aspect;
  const lampMat = (a: Aspect) => {
    const L = LAMP[a];
    const on = lit(a), k = on ? q(1 - 0.72 * fd, 20) : 0;
    return cmat(`lens|${a}|${on ? k : "off"}`, () => new THREE.MeshPhysicalMaterial({
      color: on ? L.on : L.off, emissive: on ? L.on : "#000000", emissiveIntensity: on ? 1 + 4 * k : 0, roughness: 0.08, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.05,
    }));
  };
  const haloMat = cmat(`halo|${aspect}|${q(fd, 20)}`, () => new THREE.MeshBasicMaterial({ color: LAMP[aspect].on, transparent: true, opacity: 0.16 + 0.12 * fd, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
  const plateMat = cmat(`signalPlate|${plate}`, () => finish(new THREE.MeshStandardMaterial({ map: plateTex("sig", plate, "#f1efe8", "#111111", "#111111"), roughness: 0.4, metalness: 0.1 }), "paint"));
  const box = useGeo(() => new THREE.BoxGeometry(1, 1, 1), []);
  const tube = (a: V3, b: V3, r: number, key: string) => {
    const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b), mid = va.clone().add(vb).multiplyScalar(0.5), d = vb.clone().sub(va);
    const qt = new THREE.Quaternion().setFromUnitVectors(UP, d.clone().normalize());
    return <mesh key={key} position={mid} quaternion={qt} material={M.galv()} castShadow><cylinderGeometry args={[r, r, d.length(), 8]} /></mesh>;
  };
  const rail = [[-0.25, -0.55], [0.85, -0.55], [0.85, 0.55], [-0.25, 0.55]] as P2[];
  return (
    <group position={position} rotation-y={yaw}>
      {/* foundation, flange, anchor bolts */}
      <BBox args={[0.8, 0.5, 0.8]} position={[0, 0.1, 0]} material={M.troughConc()} radius={0.03} />
      <BBox args={[0.34, 0.025, 0.34]} position={[0, 0.3625, 0]} material={M.galv()} radius={0.006} />
      {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b], i) => (
        <mesh key={i} position={[a! * 0.13, 0.385, b! * 0.13]} material={M.bolt()} castShadow><cylinderGeometry args={[0.018, 0.018, 0.03, 6]} /></mesh>
      ))}
      <mesh geometry={post} material={M.galv()} position-y={0.35} castShadow receiveShadow />
      {/* black-and-white bands at the post's foot (seen in the dark) */}
      {[0, 1, 2, 3].map((i) => (
        <mesh key={i} position={[0, 0.95 + i * 0.3, 0]} material={i % 2 ? M.whitePaint() : M.blackPaint()} castShadow><cylinderGeometry args={[0.083, 0.083, 0.3, 24]} /></mesh>
      ))}
      {/* the ladder: two stiles, rungs, a cage of hoops and three straps */}
      {[-0.2, 0.2].map((z) => <BBox key={z} args={[0.012, PLAT - 0.35, 0.05]} position={[-0.32, 0.35 + (PLAT - 0.35) / 2, z]} material={M.galv()} radius={0.004} />)}
      <Inst geo={rung} mat={M.galv()} list={rungs} />
      <Inst geo={hoop} mat={M.galv()} list={hoops} />
      {([[-0.64, 0], [-0.546, 0.141], [-0.546, -0.141]] as P2[]).map(([x, z], i) => (
        <BBox key={i} args={[0.04, PLAT - 2.0, 0.01]} position={[x, 2.0 + (PLAT - 2.0) / 2, z]} rotation-y={i === 0 ? Math.PI / 2 : (i === 1 ? -1 : 1) * Math.PI / 4 + Math.PI / 2} material={M.galv()} radius={0.003} />
      ))}
      {[1.4, 3.0].flatMap((y) => [-0.2, 0.2].map((z) => <BBox key={`st${y}${z}`} args={[0.24, 0.012, 0.04]} position={[-0.2, y, z]} material={M.galv()} radius={0.004} />))}
      {/* the platform: grating, kick plate, handrail on posts */}
      <mesh position={[0.3, PLAT, 0]} material={cmat("grate", () => finish(new THREE.MeshStandardMaterial({ map: gratingTex(), metalness: 0.7, roughness: 0.5 }), "metal"))} castShadow receiveShadow>
        <boxGeometry args={[1.1, 0.04, 1.1]} />
      </mesh>
      <BBox args={[0.08, 0.06, 0.4]} position={[0, PLAT - 0.06, 0]} material={M.galv()} radius={0.004} />
      {rail.map(([x, z], i) => tube([x, PLAT, z], [x, PLAT + 1.0, z], 0.017, `p${i}`))}
      {rail.map(([x, z], i) => { const [x2, z2] = rail[(i + 1) % 4]!; return i === 3 ? null : tube([x, PLAT + 1.0, z], [x2, PLAT + 1.0, z2], 0.017, `r${i}`); })}
      {rail.map(([x, z], i) => { const [x2, z2] = rail[(i + 1) % 4]!; return i === 3 ? null : tube([x, PLAT + 0.5, z], [x2, PLAT + 0.5, z2], 0.013, `m${i}`); })}
      {[-0.55, 0.55].map((z) => <mesh key={z} position={[0.3, PLAT + 0.06, z]} material={M.galv()} castShadow><boxGeometry args={[1.1, 0.1, 0.006]} /></mesh>)}
      {/* the signal unit: housing on a bracket, the target, the rim, three lamps with hoods and bezels */}
      <BBox args={[0.22, 0.14, 0.14]} position={[0.12, HEAD - 0.62, 0]} material={M.galv()} radius={0.01} />
      <BBox args={[0.3, 1.32, 0.38]} position={[0.2, HEAD, 0]} material={M.blackPaint()} radius={0.025} />
      <mesh geometry={rim} material={M.whitePaint()} position={[0.36, HEAD, 0]} castShadow />
      <mesh geometry={target} material={M.blackPaint()} position={[0.385, HEAD, 0]} castShadow />
      {(["green", "yellow", "red"] as Aspect[]).map((a) => (
        <group key={a} position={[0.4, HEAD + LAMP[a].dy, 0]}>
          <mesh geometry={hood} material={cmat("hoodMat", () => finish(new THREE.MeshStandardMaterial({ color: "#121314", roughness: 0.6, metalness: 0.3, side: THREE.DoubleSide }), "paint"))} position-x={0.17} castShadow />
          <mesh geometry={bezel} material={M.blackPaint()} position-x={0.012} />
          <mesh geometry={lens} material={lampMat(a)} position-x={0.012} />
          {lit(a) && <mesh geometry={halo} material={haloMat} position-x={0.06} scale={0.16 + 0.22 * fd} />}
        </group>
      ))}
      {lit(aspect) && <pointLight position={[0.7, HEAD + LAMP[aspect].dy, 0]} color={LAMP[aspect].on} intensity={1.2 * (1 - 0.7 * fd)} distance={3.5} decay={2} />}
      {/* the number plate on its bracket, four bolts */}
      <BBox args={[0.1, 0.05, 0.05]} position={[0.1, HEAD - 1.05, 0]} material={M.galv()} radius={0.006} />
      <mesh position={[0.16, HEAD - 1.05, 0]} rotation-y={Math.PI / 2} material={plateMat} castShadow><boxGeometry args={[0.42, 0.27, 0.008]} /></mesh>
      {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b], i) => (
        <mesh key={i} position={[0.166, HEAD - 1.05 + b! * 0.105, a! * 0.18]} rotation-z={Math.PI / 2} material={M.bolt()}><cylinderGeometry args={[0.009, 0.009, 0.006, 6]} /></mesh>
      ))}
      {/* the cable up the post in a conduit with straps, the cable box at the foot */}
      <mesh position={[0.068, 0.35 + POST / 2, 0.068]} material={M.cable()} castShadow><cylinderGeometry args={[0.013, 0.013, POST, 8]} /></mesh>
      {Array.from({ length: 8 }, (_, i) => (
        <mesh key={i} position={[0.0, 0.8 + i * 0.6, 0]} rotation-x={Math.PI / 2} material={M.galv()}><torusGeometry args={[0.1, 0.008, 6, 20]} /></mesh>
      ))}
      <BBox args={[0.22, 0.42, 0.34]} position={[0.3, 0.6, 0.25]} material={M.machine()} radius={0.012} />
      <mesh geometry={box} material={M.blackPaint()} position={[0.412, 0.6, 0.25]} scale={[0.004, 0.36, 0.006]} />
      <BBox args={[0.06, 0.08, 0.025]} position={[0.42, 0.66, 0.36]} material={M.bolt()} radius={0.004} />
      <mesh position={[0.3, 0.32, 0.25]} material={M.cable()}><cylinderGeometry args={[0.03, 0.03, 0.2, 10]} /></mesh>
    </group>
  );
};

// ---- the points (turnout) ---------------------------------------------------------------------------------------------------

/** the switch blade's planed tip: narrow and a little low at the toe, full section from 3 m */
const bladeScale = (x: number): [number, number] => { const k = smooth(0, 3.2, x); return [0.18 + 0.82 * k, 0.86 + 0.14 * k]; };
/** the crossing nose: the two legs narrow to a point at the nose */
const noseScale = (x: number): [number, number] => { const k = smooth(FROG_X, FROG_X + 0.9, x); return [0.25 + 0.75 * k, 0.9 + 0.1 * k]; };

/** A 1 in 8.5 turnout, toe at x = 0, turning toward -z: stock rails, two switch blades on slide chairs moved together by
 * stretcher bars (`throw` 0 = set for the straight road, 1 = set for the turn), the closure rails, the crossing (nose,
 * wing rails, check rails), long turnout sleepers on a widened bed, fastenings, and the electric point machine beside
 * the toe on the +z side with its drive and detection rods. */
export const Points: React.FC<{ throw?: number; seed?: string; stones?: number; machineLabel?: string }> = ({ throw: th = 0, seed = "pts", stones = 26, machineLabel = "" }) => {
  const tq = q(clamp01(th), 40);
  const len = POINTS.len, xN = FROG_X;
  const tan = Math.tan(THETA);
  /** the outer and inner rails of the diverging route, the main rails */
  const divOuter = (x: number) => G2 - off(x);
  const divInner = (x: number) => -G2 - off(x);
  const heel = (x: number) => clamp01(1 - x / LB);
  const straightBlade = (x: number) => -G2 + (0.036 + 0.036 * bladeScale(x)[0]) * heel(x) + THROW * tq * heel(x);
  const curvedBlade = (x: number) => divOuter(x) - (0.036 + 0.036 * bladeScale(x)[0]) * heel(x) - THROW * (1 - tq) * heel(x);
  // the crossing: throat a little before the nose, the wing rails run on outside the V with a 45 mm flangeway
  const FW = 0.072 + 0.045;
  const ROD_Y = KT.railBase - 0.03;
  const xT = xN - FW / tan;
  const paths = useMemo(() => {
    const p = {
      mainPlus: [[0, G2], [len, G2]] as P2[],
      stockMinus: line(0, len, divInner, 0.4),
      blades: [line(0, LB, straightBlade, 0.2), line(0, LB, curvedBlade, 0.2)],
      // main -z closure rail becomes the wing rail beside leg B; the diverging closure rail becomes the wing beside leg A
      wingB: [...line(LB, xT, () => -G2, 1), ...line(xT + 0.35, xN + 1.6, (x) => divOuter(x) - FW, 0.25), [xN + 2.3, divOuter(xN + 2.3) - FW - 0.08]] as P2[],
      wingA: [...line(LB, xT, divOuter, 0.4), ...line(xT + 0.35, xN + 1.6, () => -G2 + FW, 0.25), [xN + 2.3, -G2 + FW + 0.08]] as P2[],
      legA: [[xN + 0.02, -G2], [len, -G2]] as P2[],
      legB: line(xN + 0.02, len, divOuter, 0.4),
      checkPlus: [[xN - 2.6, G2 - FW + 0.05], [xN - 2.0, G2 - FW], [xN + 2.0, G2 - FW], [xN + 2.6, G2 - FW + 0.05]] as P2[],
      checkMinus: [[xN - 2.6, divInner(xN - 2.6) + FW - 0.05], ...line(xN - 2.0, xN + 2.0, (x) => divInner(x) + FW, 0.5), [xN + 2.6, divInner(xN + 2.6) + FW - 0.05]] as P2[],
    };
    return p;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [len, tq]);

  const sleeperGeo = useGeo(sleeperGeometry, []);
  const xs = useMemo(() => sleeperXs(0, len), [len]);
  const MACH_Z = G2 + 1.2;
  const { sleepers, tints, seats, plates } = useMemo(() => {
    const sleepers: THREE.Matrix4[] = [], tints: THREE.Color[] = [], seats: Seat[] = [], plates: THREE.Matrix4[] = [];
    xs.forEach((x, i) => {
      const o = off(x);
      let zl = -KT.sleeper.len / 2 - o, zh = KT.sleeper.len / 2;
      if (i < 2) zh = MACH_Z + 0.55;
      sleepers.push(mtx([x, KT.bedTop - KT.sleeper.sunk, (zl + zh) / 2], 0, [1, 1, (zh - zl) / KT.sleeper.len]));
      tints.push(new THREE.Color().setHSL(0.09, 0.06 + rr(`${seed}st`, i) * 0.05, 0.78 + rr(`${seed}sl`, i) * 0.14));
      // stock rails: clips outside only where a blade lies inside them
      seats.push({ x, z: G2, sides: x < LB ? [1] : [1, -1] });
      seats.push({ x, z: divInner(x), sides: x < LB ? [-1] : [1, -1] });
      if (x < LB) {
        // slide chairs under each blade and its stock rail
        plates.push(mtx([x, KT.railBase - 0.004, G2 - 0.12], 0, [0.17, 0.012, 0.36]));
        plates.push(mtx([x, KT.railBase - 0.004, divInner(x) + 0.12], 0, [0.17, 0.012, 0.36]));
      } else if (x < xT - 0.3) {
        seats.push({ x, z: -G2 }, { x, z: divOuter(x) });
      } else if (x < xN + 2.4) {
        // the crossing's base plates under the wing rails and the nose
        const zc = (-G2 + divOuter(x)) / 2;
        plates.push(mtx([x, KT.railBase - 0.004, zc], 0, [0.17, 0.012, Math.abs(divOuter(x) + G2) + 0.5]));
      } else {
        seats.push({ x, z: -G2 }, { x, z: divOuter(x) });
      }
    });
    return { sleepers, tints, seats, plates };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [xs, seed]);
  const box = useGeo(() => new THREE.BoxGeometry(1, 1, 1), []);
  const boltGeo = useGeo(() => { const g = new THREE.CylinderGeometry(0.014, 0.014, 0.03, 6); g.rotateX(Math.PI / 2); return g; }, []);
  // spacer blocks and bolts through the wing rails and the nose
  const crossingBolts = useMemo(() => {
    const o: THREE.Matrix4[] = [];
    for (let x = xN + 0.4; x < xN + 2.2; x += 0.35) {
      for (const z of [-G2 + FW + 0.022, divOuter(x) - FW - 0.022]) o.push(mtx([x, KT.railBase + 0.075, z]));
    }
    for (const x of [LB + 0.12, LB + 0.32, LB + 0.52]) for (const z of [-G2, divOuter(x)]) for (const s of [-1, 1]) o.push(mtx([x, KT.railBase + 0.075, z + s * 0.022]));
    return o;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [xN]);
  const fishplates = useMemo(() => [LB + 0.32].flatMap((x) => [-G2, divOuter(x)].flatMap((z) => [-1, 1].map((s) => mtx([x, KT.railBase + 0.075, z + s * 0.017], 0, [0.6, 0.09, 0.012])))), []);
  const leftBlade = straightBlade(0.6), rightBlade = curvedBlade(0.6);
  const plateMat = cmat(`pmPlate|${machineLabel}`, () => finish(new THREE.MeshStandardMaterial({ map: plateTex("pm", machineLabel, "#d9d4c4", "#222222", "#555555", 256, 128, 0.5), roughness: 0.5, metalness: 0.2 }), "paint"));
  return (
    <group>
      <Bed x0={-0.0} x1={len} edge={(x) => [-KT.bedHalf - off(x), KT.bedHalf + 0.8 * (1 - smooth(2.2, 4.2, x))]} seed={seed} sleeperX0={0.3} sleeperZ={(x) => [-KT.sleeper.len / 2 - off(x), KT.sleeper.len / 2]} density={stones} />
      <Inst geo={sleeperGeo} mat={M.sleeper()} list={sleepers} colors={tints} />
      <Inst geo={box} mat={M.plate()} list={plates} />
      <Fastenings seats={seats} />
      <Rail path={paths.mainPlus} />
      <Rail path={paths.stockMinus} />
      <Rail path={paths.blades[0]!} scale={bladeScale} lift={0.008} />
      <Rail path={paths.blades[1]!} scale={bladeScale} lift={0.008} />
      <Rail path={paths.wingA} />
      <Rail path={paths.wingB} />
      <Rail path={paths.legA} scale={noseScale} />
      <Rail path={paths.legB} scale={noseScale} />
      <Rail path={paths.checkPlus} band={false} />
      <Rail path={paths.checkMinus} band={false} />
      {/* the cast crossing block between the nose legs */}
      <mesh material={M.plate()} position={[xN + 1.55, KT.railBase + 0.07, (-G2 + divOuter(xN + 1.55)) / 2]} rotation-y={THETA / 2} castShadow>
        <boxGeometry args={[1.3, 0.06, 0.06]} />
      </mesh>
      <Inst geo={boltGeo} mat={M.bolt()} list={crossingBolts} />
      <Inst geo={box} mat={M.plate()} list={fishplates} />
      {/* stretcher bars between the blades (they move with the throw) */}
      {[0.6, 1.5].map((x) => {
        const a = straightBlade(x), b = curvedBlade(x);
        return <BBox key={x} args={[0.07, 0.022, b - a + 0.06]} position={[x, KT.railBase + 0.03, (a + b) / 2]} material={M.plate()} radius={0.004} />;
      })}
      {/* the point machine on its two long sleepers: body, motor hump, lid with bolts, a hand-crank cover, its plate */}
      <group position={[0.6, KT.sleeperTop, MACH_Z]}>
        <BBox args={[0.72, 0.06, 1.05]} position={[0, 0.03, 0]} material={M.plate()} radius={0.008} />
        <BBox args={[0.36, 0.3, 0.95]} position={[0, 0.21, 0]} material={M.machine()} radius={0.03} />
        <BBox args={[0.38, 0.03, 0.97]} position={[0, 0.375, 0]} material={M.machine()} radius={0.01} />
        <mesh position={[0, 0.44, 0.16]} rotation-x={Math.PI / 2} material={M.machine()} castShadow><cylinderGeometry args={[0.1, 0.1, 0.42, 24]} /></mesh>
        <mesh position={[0, 0.44, 0.375]} rotation-x={Math.PI / 2} material={M.machine()} castShadow><cylinderGeometry args={[0.104, 0.104, 0.02, 24]} /></mesh>
        <mesh position={[0.18, 0.22, -0.28]} rotation-z={Math.PI / 2} material={M.machine()} castShadow><cylinderGeometry args={[0.07, 0.07, 0.05, 20]} /></mesh>
        {Array.from({ length: 10 }, (_, i) => {
          const side = i < 5 ? -1 : 1, k = i % 5;
          return <mesh key={i} position={[side * 0.17, 0.395, -0.42 + k * 0.21]} material={M.bolt()}><cylinderGeometry args={[0.012, 0.012, 0.012, 6]} /></mesh>;
        })}
        <mesh position={[0.1806, 0.2, 0.12]} rotation-y={Math.PI / 2} material={plateMat}><planeGeometry args={[0.3, 0.14]} /></mesh>
        <mesh position={[0, 0.32, 0.5]} rotation-x={Math.PI / 2} material={M.cable()}><cylinderGeometry args={[0.025, 0.025, 0.14, 10]} /></mesh>
      </group>
      {/* the drive rod and the two detection rods across to the blades */}
      <mesh position={[0.6, ROD_Y, (leftBlade + MACH_Z - 0.48) / 2]} rotation-x={Math.PI / 2} material={M.bolt()} castShadow>
        <cylinderGeometry args={[0.018, 0.018, MACH_Z - 0.48 - leftBlade, 10]} />
      </mesh>
      {[0.48, 0.72].map((x, i) => {
        const b = i === 0 ? leftBlade : rightBlade;
        return <BBox key={x} args={[0.04, 0.012, MACH_Z - 0.48 - b]} position={[x, ROD_Y - 0.005, (b + MACH_Z - 0.48) / 2]} material={M.plate()} radius={0.003} />;
      })}
      {/* rod brackets clamped to the blades, reaching down to the rods */}
      {[[0.6, leftBlade], [0.48, leftBlade], [0.72, rightBlade]].map(([x, z], i) => (
        <BBox key={i} args={[0.06, 0.1, 0.045]} position={[x!, KT.railBase + 0.01, z! - 0.05]} material={M.plate()} radius={0.006} />
      ))}
    </group>
  );
};

// ---- lineside: the cable trough and the kilometre post ------------------------------------------------------------------

/** concrete cable troughs in 1 m lengths with lids along x at z; `open` leaves gaps where lids are off (the cables show) */
export const CableTrough: React.FC<{ x0: number; x1: number; z: number; open?: number[] }> = ({ x0, x1, z, open = [] }) => {
  const n = Math.floor(x1 - x0);
  const u = useGeo(() => {
    const sh = new THREE.Shape();
    sh.moveTo(-0.17, 0); sh.lineTo(0.17, 0); sh.lineTo(0.17, 0.22); sh.lineTo(0.12, 0.22); sh.lineTo(0.12, 0.05); sh.lineTo(-0.12, 0.05); sh.lineTo(-0.12, 0.22); sh.lineTo(-0.17, 0.22); sh.closePath();
    const g = bevelExtrude(sh, 0.98, 0.008, 2, 2);
    g.rotateY(Math.PI / 2);
    return g;
  }, []);
  const lid = useGeo(() => new THREE.BoxGeometry(0.97, 0.04, 0.33), []);
  const { troughs, lids, tints } = useMemo(() => {
    const troughs: THREE.Matrix4[] = [], lids: THREE.Matrix4[] = [], tints: THREE.Color[] = [];
    for (let i = 0; i < n; i++) {
      const x = x0 + i + 0.5;
      troughs.push(mtx([x, -0.12, z]));
      if (!open.includes(i)) { lids.push(mtx([x, 0.12, z], (rr("lid", i) - 0.5) * 0.03, [1, 1, 1], 0, (rr("lid", i + 7) - 0.5) * 0.02)); tints.push(new THREE.Color().setHSL(0.1, 0.05, 0.6 + rr("lidt", i) * 0.18)); }
    }
    return { troughs, lids, tints };
  }, [n, x0, z, open]);
  return (
    <group>
      <Inst geo={u} mat={M.troughConc()} list={troughs} />
      <Inst geo={lid} mat={M.troughConc()} list={lids} colors={tints} />
      {[-0.06, 0, 0.06].map((dz, i) => (
        <mesh key={i} position={[(x0 + x1) / 2, -0.03 + (i % 2) * 0.03, z + dz]} rotation-z={Math.PI / 2} material={M.cable()}><cylinderGeometry args={[0.022, 0.022, n, 8]} /></mesh>
      ))}
    </group>
  );
};

/** a lineside kilometre post: a painted concrete post with a pyramid cap, its two faces carry `text` (a prop) */
export const KmPost: React.FC<{ text?: string; position?: V3; yaw?: number }> = ({ text = "", position = [0, 0, 0], yaw = 0 }) => {
  const face = cmat(`kmFace|${text}`, () => finish(new THREE.MeshStandardMaterial({ map: plateTex("km", text, "#efece2", "#121212", "#e7b31f", 160, 256, 0.32), roughness: 0.7, metalness: 0 }), "paint"));
  const cap = useGeo(() => new THREE.ConeGeometry(0.2, 0.14, 4, 1), []);
  return (
    <group position={position} rotation-y={yaw}>
      <BBox args={[0.4, 0.2, 0.32]} position={[0, 0.1, 0]} material={M.troughConc()} radius={0.02} />
      <BBox args={[0.24, 1.0, 0.18]} position={[0, 0.7, 0]} material={M.whitePaint()} radius={0.015} />
      <mesh geometry={cap} position={[0, 1.27, 0]} rotation-y={Math.PI / 4} material={M.blackPaint()} castShadow />
      {[1, -1].map((s) => (
        <mesh key={s} position={[0, 0.78, s * 0.0905]} rotation-y={s === 1 ? 0 : Math.PI} material={face}><planeGeometry args={[0.2, 0.32]} /></mesh>
      ))}
    </group>
  );
};
