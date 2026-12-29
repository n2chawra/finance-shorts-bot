// A heavy Indian Railways freight diesel working as a banker on a ghat (first made for v-20261229-72, the Braganza
// Ghat banker behind a freight train past Dudhsagar): a single-cab Co-Co road-switcher of the long-hood kind, about
// 21.4 m over the couplers, 3.1 m wide, 4.2 m tall on 1,676 mm broad gauge, in red with cream lining and a grey
// roof; no class name is painted on it. Parts: a lofted long hood with rounded roof edges and hinged doors (seams,
// latches, louvred engine-room panels), the wider radiator section at the No. 2 end with mesh intake grilles and two
// big roof fans, the exhaust stack with soot, the dynamic-brake housing, the cab (framed windscreens with rubber
// gaskets and wipers, sliding side windows, twin headlights, horns, sun visors, a dark desk inside), the low short hood
// with marker lights and a number board, chequer-plate walkways with handrail stanchions, hanging steps at every
// corner, sloped pilots with hazard stripes, side buffers, centre buffer couplers (knuckle, shank, uncoupling lever),
// brake hoses with angle cocks, the fuel tank with filler, gauge and weld seams, main air reservoirs, and two
// three-axle bogies (fabricated side frames, axle boxes with coil springs, dampers, secondary spring nests, traction
// motors, gear cases, a tread brake block at every wheel with its cylinder and hangers, sandboxes with pipes to the
// rail, life guards). Wagons: `Rake` of open BOXN-style wagons (stanchioned steel sides, iron-ore heaps) or covered
// BCN-style vans (curved roof, sliding doors), on three-piece bogies with spring nests, CBC couplers and hoses.
//
// Units: metres. x along the track (the cab end faces +x at heading 0), y up (rail top at y = 0.2, as `Rails` in
// vandebharat.tsx), z across. Pure function of its props and the frame; no figure is typed here (the running number
// is a prop, empty by default).
import React, { useLayoutEffect, useMemo, useRef } from "react";
import { random, useCurrentFrame } from "remotion";
import * as THREE from "three";
import { dirtMap, paintedIron } from "./materials";
import type { V3 } from "./stage";
import { ceramic, chrome, finish, rubber, steel } from "../materials";
import { BevelGeometry, bevelExtrude } from "../Bevel";

const TAU = Math.PI * 2;
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const q = (x: number, n = 10) => Math.round(clamp01(x) * n) / n;

/** the banker's proportions */
export const BK = {
  railTop: 0.2,
  gauge: 1.676,
  wheelR: 0.546,
  axleY: 0.746,
  /** the headstock (end beam) faces, the buffer heads, the coupler's pulling face */
  end: 10.25,
  buffer: 10.62,
  coupler: 10.7,
  /** the coupler and buffer centre height (1,105 mm above rail) */
  couplerY: 1.305,
  width: 3.1,
  /** the walkway (deck) top and the underside of the sole bar */
  deck: 1.74,
  sillLo: 1.38,
  bogieX: 6.45,
  axles: [-2.0, 0, 2.0] as const,
  /** the roof's top over the cab */
  top: 4.22,
  /** the exhaust stack's mouth */
  stack: [-1.15, 4.24, 0] as V3,
};
/** the length of the banker over its couplers */
export const BANKER_LEN = 2 * BK.coupler;

type Box = { x0: number; x1: number; hw: number; y0: number; y1: number; rc: number };
const HOOD: Box = { x0: -5.95, x1: 5.35, hw: 1.14, y0: BK.deck, y1: 3.98, rc: 0.22 };
const RAD: Box = { x0: -9.55, x1: -5.95, hw: 1.42, y0: BK.deck, y1: 4.16, rc: 0.2 };
const CAB: Box = { x0: 5.35, x1: 7.95, hw: 1.52, y0: BK.deck, y1: BK.top, rc: 0.34 };
const NOSE = { x0: 7.95, x1: 9.75, hw: 1.0, y1: 3.05 };
const FANS_X = [-8.55, -6.95];
const RED = "#a3281d";
const CREAM = "#e9dcb6";
const ROOFGREY = "#5e6062";
const FRAMEC = "#2a2a2b";
const BAND = { y0: 2.3, y1: 2.56, l0: 2.64, l1: 2.68 };
/** the hood doors along each side: [x start, x end] */
const DOORS: [number, number][] = [[-5.75, -4.9], [-4.8, -3.95], [-3.25, -2.4], [-2.3, -1.45], [-0.62, 0.23], [0.33, 1.18], [1.9, 2.75], [2.85, 3.7], [4.3, 5.15]];
const LOUVRE_DOORS = [0, 1, 4, 5, 8];

// ---- shared helpers --------------------------------------------------------------------------------------------

const texCache = new Map<string, THREE.CanvasTexture>();
function canvasTex(key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, srgb = true): THREE.CanvasTexture {
  const hit = texCache.get(key);
  if (hit) return hit;
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.flipY = false;
  t.anisotropy = 8;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  texCache.set(key, t);
  return t;
}
function dots(g: CanvasRenderingContext2D, seed: string, x0: number, y0: number, w: number, h: number, n: number, cols: string[], r0: number, r1: number, alpha: number) {
  for (let i = 0; i < n; i++) {
    g.globalAlpha = alpha * (0.4 + random(`${seed}a${i}`) * 0.6);
    g.fillStyle = cols[Math.floor(random(`${seed}c${i}`) * cols.length)]!;
    const r = r0 + random(`${seed}r${i}`) * (r1 - r0);
    g.beginPath();
    g.ellipse(x0 + random(`${seed}x${i}`) * w, y0 + random(`${seed}y${i}`) * h, r, r * (0.5 + random(`${seed}e${i}`) * 0.7), random(`${seed}o${i}`) * 3, 0, TAU);
    g.fill();
  }
  g.globalAlpha = 1;
}
/** soft downward streaks from a line */
function streaks(g: CanvasRenderingContext2D, seed: string, x0: number, w: number, y: number, len: number, n: number, color: string) {
  for (let i = 0; i < n; i++) {
    const sx = x0 + random(`${seed}x${i}`) * w;
    const l = len * (0.3 + random(`${seed}l${i}`) * 0.7);
    const grd = g.createLinearGradient(0, y, 0, y + l * Math.sign(len || 1));
    grd.addColorStop(0, color); grd.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = grd;
    g.fillRect(sx, Math.min(y, y + l), 1.5 + random(`${seed}w${i}`) * 4, Math.abs(l));
  }
}

const matCache = new Map<string, THREE.Material>();
function mat(key: string, make: () => THREE.Material): THREE.Material {
  const hit = matCache.get(key);
  if (hit) return hit;
  const m = make();
  matCache.set(key, m);
  return m;
}
const std = (color: string, rough = 0.5, metal = 0.1, hint?: Parameters<typeof finish>[1]) => () =>
  finish(new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal }), hint);
const ironM = (paint: string, seed: string, rough = 0.6, metal = 0.35) => () =>
  finish(new THREE.MeshStandardMaterial({ map: paintedIron(paint, seed), roughness: rough, metalness: metal }), "paint");
const basic = (color: string, opacity = 1, additive = false) =>
  mat(`basic${color}${q(opacity, 20)}${additive}`, () => {
    const m = new THREE.MeshBasicMaterial({ color, toneMapped: false });
    if (opacity < 1) { m.transparent = true; m.opacity = opacity; m.depthWrite = false; }
    if (additive) m.blending = THREE.AdditiveBlending;
    return m;
  });
function glowMat(key: string, base: string, color: string, k: number, rough = 0.5, metal = 0.2): THREE.Material {
  const s = q(k, 8);
  return mat(`glow${key}${s}`, () => new THREE.MeshStandardMaterial({ color: base, roughness: rough, metalness: metal, emissive: color, emissiveIntensity: s * 2.6 }));
}
const glassM = () => mat("bglass", () => finish(new THREE.MeshPhysicalMaterial({ color: "#1b2731", roughness: 0.04, metalness: 0.3, clearcoat: 1, clearcoatRoughness: 0.03, transparent: true, opacity: 0.86 }), "glass"));

const UNIT_BOX = new THREE.BoxGeometry(1, 1, 1);
const UNIT_CYL = new THREE.CylinderGeometry(0.5, 0.5, 1, 14);
const BOLT = new THREE.CylinderGeometry(0.5, 0.5, 1, 6);
const PUFF = new THREE.IcosahedronGeometry(0.5, 2);

class Helix extends THREE.Curve<THREE.Vector3> {
  constructor(private turns: number) { super(); }
  override getPoint(t: number, target = new THREE.Vector3()) {
    const a = t * this.turns * TAU;
    return target.set(Math.cos(a) * 0.5, t - 0.5, Math.sin(a) * 0.5);
  }
}
/** a unit coil spring (diameter 1, height 1, axis y) */
const SPRING = new THREE.TubeGeometry(new Helix(5.5), 140, 0.075, 6, false);
const SPRING_FAT = new THREE.TubeGeometry(new Helix(3.5), 90, 0.11, 6, false);

function lathe(pts: [number, number][], seg = 32, axis: "x" | "y" | "z" = "y"): THREE.BufferGeometry {
  const g = new THREE.LatheGeometry(pts.map(([r, a]) => new THREE.Vector2(r, a)), seg);
  if (axis === "z") g.rotateX(Math.PI / 2);
  if (axis === "x") g.rotateZ(-Math.PI / 2);
  g.computeVertexNormals();
  return g;
}
/** a wheel (axis z, flange toward -z): hub, dished web, rim, tread, flange; radius 0.546 */
const WHEEL = lathe([[0.1, -0.1], [0.17, -0.1], [0.2, -0.06], [0.42, -0.035], [0.47, -0.075], [0.552, -0.075], [0.585, -0.062], [0.588, -0.048], [0.555, -0.034], [0.546, 0], [0.538, 0.066], [0.47, 0.066], [0.42, 0.03], [0.2, 0.05], [0.17, 0.1], [0.1, 0.1]], 48, "z");
/** a buffer: casing, collar, plunger, head (axis x, mounted at 0, 0.39 long) */
const BUFFER = lathe([[0, 0], [0.16, 0], [0.16, 0.03], [0.12, 0.04], [0.11, 0.2], [0.13, 0.21], [0.13, 0.23], [0.08, 0.24], [0.08, 0.32], [0.2, 0.33], [0.22, 0.35], [0.22, 0.37], [0.18, 0.385], [0, 0.39]], 28, "x");
/** an air horn: a flared trumpet (axis x, mouth at +x) */
const HORN = lathe([[0, -0.2], [0.035, -0.2], [0.035, -0.05], [0.045, 0.05], [0.07, 0.14], [0.11, 0.2], [0.1, 0.205], [0.06, 0.15], [0, 0.12]], 20, "x");
/** a traction motor with ribs (axis z, unit length, radius 1) */
const MOTOR = lathe((() => {
  const p: [number, number][] = [[0, -0.5], [0.85, -0.5], [0.95, -0.45]];
  for (let i = 0; i < 8; i++) { const a = -0.4 + i * 0.1; p.push([0.95, a], [1.05, a + 0.02], [1.05, a + 0.05], [0.95, a + 0.07]); }
  p.push([0.95, 0.45], [0.85, 0.5], [0, 0.5]);
  return p;
})(), 28, "z");
/** an air reservoir with dished ends (axis x, unit length, radius 1) */
const RESERVOIR = lathe([[0, -0.5], [0.45, -0.49], [0.8, -0.46], [0.97, -0.42], [1, -0.38], [1, 0.38], [0.97, 0.42], [0.8, 0.46], [0.45, 0.49], [0, 0.5]], 28, "x");
/** a headlight cup: drum with a lip (axis x, mouth at +x) */
const LAMPCUP = lathe([[0, -0.09], [0.11, -0.09], [0.125, -0.06], [0.125, 0.04], [0.14, 0.05], [0.14, 0.07], [0.105, 0.075], [0, 0.07]], 28, "x");
/** a filler cap: a short domed cylinder (axis y) */
const CAP = lathe([[0, 0], [0.09, 0], [0.09, 0.05], [0.11, 0.055], [0.11, 0.08], [0.07, 0.1], [0, 0.105]], 20);
/** an angle cock body (axis x) */
const COCK = lathe([[0, -0.08], [0.035, -0.08], [0.035, -0.03], [0.05, -0.02], [0.05, 0.03], [0.035, 0.04], [0.035, 0.08], [0, 0.08]], 14, "x");
/** a brake block: an arc shoe round a wheel (axis z), centred on +x */
function blockGeo(R: number, w = 0.06): THREE.BufferGeometry {
  const g = new THREE.LatheGeometry([[R, -w], [R + 0.07, -w], [R + 0.07, w], [R, w], [R, -w]].map(([a, b]) => new THREE.Vector2(a, b)), 10, Math.PI / 2 - 0.38, 0.76);
  g.rotateX(Math.PI / 2); g.computeVertexNormals();
  return g;
}
const BLOCK = blockGeo(BK.wheelR + 0.004);
const HOT = (() => {
  const g = new THREE.LatheGeometry([[BK.wheelR - 0.002, -0.035], [BK.wheelR + 0.006, -0.035], [BK.wheelR + 0.006, 0.035], [BK.wheelR - 0.002, 0.035]].map(([a, b]) => new THREE.Vector2(a, b)), 16, Math.PI / 2 - 0.7, 1.4);
  g.rotateX(Math.PI / 2); g.computeVertexNormals();
  return g;
})();

type Tf = { p: V3; r?: V3; s?: V3 };
const m4 = (t: Tf) => new THREE.Matrix4().compose(new THREE.Vector3(...t.p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...(t.r ?? [0, 0, 0]))), new THREE.Vector3(...(t.s ?? [1, 1, 1])));
/** many copies of one geometry in one draw */
const Inst: React.FC<{ geo: THREE.BufferGeometry; mat: THREE.Material; list: Tf[]; shadow?: boolean }> = ({ geo, mat: material, list, shadow = true }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const im = ref.current;
    if (!im) return;
    list.forEach((t, i) => im.setMatrixAt(i, m4(t)));
    im.instanceMatrix.needsUpdate = true;
    im.computeBoundingSphere();
  });
  if (!list.length) return null;
  return <instancedMesh key={list.length} ref={ref} args={[geo, material, list.length]} castShadow={shadow} receiveShadow frustumCulled={false} />;
};
/** a tube between two points */
function rod(a: V3, b: V3, r: number): Tf {
  const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const len = d.length();
  const qn = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  const e = new THREE.Euler().setFromQuaternion(qn);
  return { p: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], r: [e.x, e.y, e.z], s: [r * 2, len, r * 2] };
}
/** a rounded rectangle shape centred on 0 */
function roundRect(w: number, h: number, r: number, cx = 0, cy = 0): THREE.Shape {
  const s = new THREE.Shape();
  const x0 = cx - w / 2, y0 = cy - h / 2, x1 = cx + w / 2, y1 = cy + h / 2;
  s.moveTo(x0 + r, y0); s.lineTo(x1 - r, y0); s.quadraticCurveTo(x1, y0, x1, y0 + r); s.lineTo(x1, y1 - r); s.quadraticCurveTo(x1, y1, x1 - r, y1);
  s.lineTo(x0 + r, y1); s.quadraticCurveTo(x0, y1, x0, y1 - r); s.lineTo(x0, y0 + r); s.quadraticCurveTo(x0, y0, x0 + r, y0);
  return s;
}
function rrPath(w: number, h: number, r: number, cx = 0, cy = 0): THREE.Path {
  return new THREE.Path(roundRect(w, h, r, cx, cy).getPoints(8));
}

// ---- lofted bodies ---------------------------------------------------------------------------------------------

/** a box section with rounded roof edges: left wall bottom → over the roof → right wall bottom */
function section(b: Box, n = 8): { z: number; y: number }[] {
  const pts: { z: number; y: number }[] = [{ z: -b.hw, y: b.y0 }, { z: -b.hw, y: b.y1 - b.rc }];
  for (let i = 1; i <= n; i++) { const a = Math.PI - (i / n) * (Math.PI / 2); pts.push({ z: -b.hw + b.rc + Math.cos(a) * b.rc, y: b.y1 - b.rc + Math.sin(a) * b.rc }); }
  for (let i = 0; i <= n; i++) { const a = Math.PI / 2 - (i / n) * (Math.PI / 2); pts.push({ z: b.hw - b.rc + Math.cos(a) * b.rc, y: b.y1 - b.rc + Math.sin(a) * b.rc }); }
  pts.push({ z: b.hw, y: b.y0 });
  return pts;
}
const perim = (b: Box) => 2 * (b.y1 - b.rc - b.y0) + Math.PI * b.rc + 2 * (b.hw - b.rc);
const loftCache = new Map<string, THREE.BufferGeometry>();
/** the section carried along x from x0 to x1; u along x, v around the section */
function loftGeo(key: string, b: Box): THREE.BufferGeometry {
  const hit = loftCache.get(key);
  if (hit) return hit;
  const sec = section(b);
  const arc = [0];
  for (let i = 1; i < sec.length; i++) arc.push(arc[i - 1]! + Math.hypot(sec[i]!.z - sec[i - 1]!.z, sec[i]!.y - sec[i - 1]!.y));
  const P = arc[arc.length - 1]!;
  const xs = [b.x0, (b.x0 + b.x1) / 2, b.x1];
  const pos: number[] = [], uv: number[] = [], idx: number[] = [];
  xs.forEach((x) => sec.forEach((p, j) => { pos.push(x, p.y, p.z); uv.push((x - b.x0) / (b.x1 - b.x0), arc[j]! / P); }));
  const n = sec.length;
  for (let i = 0; i < xs.length - 1; i++) for (let j = 0; j < n - 1; j++) {
    const a = i * n + j, c = (i + 1) * n + j;
    idx.push(a, a + 1, c, c, a + 1, c + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  loftCache.set(key, g);
  return g;
}
/** the end face of a box section (in its own z-y plane; uv 0..1 across and up), with optional holes */
function capGeo(key: string, b: Box, holes: THREE.Path[] = []): THREE.BufferGeometry {
  const hit = loftCache.get(key);
  if (hit) return hit;
  const s = new THREE.Shape();
  section(b).forEach((p, i) => (i ? s.lineTo(p.z, p.y) : s.moveTo(p.z, p.y)));
  s.closePath();
  holes.forEach((h) => s.holes.push(h));
  const g = new THREE.ShapeGeometry(s, 12);
  const pa = g.getAttribute("position");
  const uv: number[] = [];
  for (let i = 0; i < pa.count; i++) uv.push((pa.getX(i) + b.hw) / (2 * b.hw), (pa.getY(i) - b.y0) / (b.y1 - b.y0));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  loftCache.set(key, g);
  return g;
}

/** the railway's round emblem in outline: a blue disc in a cream ring, a little engine on rails, a row of stars */
function emblem(g: CanvasRenderingContext2D, cx: number, cy: number, r: number, flip = false) {
  g.save(); g.translate(cx, cy); if (flip) g.rotate(Math.PI);
  g.fillStyle = CREAM; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill();
  g.fillStyle = "#1d3c78"; g.beginPath(); g.arc(0, 0, r * 0.86, 0, TAU); g.fill();
  g.fillStyle = CREAM;
  g.fillRect(-r * 0.5, -r * 0.05, r * 0.95, r * 0.32); g.fillRect(-r * 0.5, -r * 0.3, r * 0.3, r * 0.3); g.fillRect(r * 0.22, -r * 0.24, r * 0.1, r * 0.2);
  [-0.35, 0.0, 0.3].forEach((x) => { g.beginPath(); g.arc(r * x, r * 0.36, r * 0.11, 0, TAU); g.fill(); });
  g.fillRect(-r * 0.66, r * 0.5, r * 1.32, r * 0.05);
  for (let i = 0; i < 5; i++) { const a = Math.PI * 1.15 + (i / 4) * Math.PI * 0.7; g.beginPath(); g.arc(Math.cos(a) * r * 0.62, Math.sin(a) * r * 0.62, r * 0.05, 0, TAU); g.fill(); }
  g.restore();
}
/** a white stencilled line of text (the shed code, the next-maintenance boxes) */
function stencil(g: CanvasRenderingContext2D, text: string, cx: number, cy: number, px: number, flip: boolean, color = "#efe9da") {
  g.save(); g.translate(cx, cy); if (flip) g.rotate(Math.PI);
  g.fillStyle = color; g.font = `bold ${px}px monospace`; g.textAlign = "center"; g.textBaseline = "middle"; g.scale(0.75, 1); g.fillText(text, 0, 0);
  g.restore();
}

/** the livery of a lofted body: u along x, v round the section; `extra` paints details in metres */
function liveryTex(key: string, b: Box, extra?: (g: CanvasRenderingContext2D, col: (x: number) => number, row: (y: number, right: boolean) => number, CW: number, CH: number) => void): THREE.CanvasTexture {
  const len = b.x1 - b.x0;
  const CW = len > 6 ? 4096 : 2048, CH = 1024;
  return canvasTex(`bkliv|${key}`, CW, CH, (g) => {
    const P = perim(b), wall = b.y1 - b.rc - b.y0;
    const col = (x: number) => ((x - b.x0) / len) * CW;
    const row = (y: number, right: boolean) => (right ? 1 - (y - b.y0) / P : (y - b.y0) / P) * CH;
    const band = (y0: number, y1: number, fill: string | CanvasGradient, right: boolean) => {
      const a = row(y0, right), c = row(y1, right);
      g.fillStyle = fill; g.fillRect(0, Math.min(a, c), CW, Math.abs(c - a));
    };
    g.fillStyle = RED; g.fillRect(0, 0, CW, CH);
    dots(g, `${key}l1`, 0, 0, CW, CH, 90, ["rgba(0,0,0,0.6)", "rgba(255,255,255,0.5)"], 60, 220, 0.05);
    dots(g, `${key}l2`, 0, 0, CW, CH, 14000, ["rgba(0,0,0,0.6)", "rgba(255,255,255,0.5)"], 0.6, 1.5, 0.12);
    // the roof (and the rounded edges): weathered grey
    const r0 = ((wall + b.rc * 0.6) / P) * CH, r1 = CH - r0;
    g.fillStyle = ROOFGREY; g.fillRect(0, r0, CW, r1 - r0);
    dots(g, `${key}rf0`, 0, r0, CW, r1 - r0, 60, ["rgba(40,32,26,0.9)", "rgba(110,80,50,0.8)", "rgba(20,20,20,0.9)"], 30, 140, 0.18);
    dots(g, `${key}rf`, 0, r0, CW, r1 - r0, 5000, ["#4c4e50", "#7a7d80", "#3f3a35", "#6b4a30"], 1, 5, 0.45);
    // roof hatch seams, rows of rivets, rain-washed dirt along the gutters
    for (let x = 0.8; x < len; x += 1.6) {
      g.fillStyle = "rgba(18,18,18,0.6)"; g.fillRect(col(b.x0 + x) - 2, r0, 4, r1 - r0);
      g.fillStyle = "rgba(255,255,255,0.12)"; g.fillRect(col(b.x0 + x) + 3, r0, 2, r1 - r0);
      for (let k = 0; k < 18; k++) { g.fillStyle = "rgba(25,25,25,0.6)"; g.fillRect(col(b.x0 + x) - 10, r0 + ((k + 0.5) / 18) * (r1 - r0), 3, 3); }
    }
    [r0, r1].forEach((rr, i) => {
      const grd = g.createLinearGradient(0, rr, 0, rr + (i ? -60 : 60));
      grd.addColorStop(0, "rgba(45,35,25,0.55)"); grd.addColorStop(1, "rgba(45,35,25,0)");
      g.fillStyle = grd; g.fillRect(0, Math.min(rr, rr + (i ? -60 : 60)), CW, 60);
    });
    dots(g, `${key}rr`, 0, r0, CW, r1 - r0, 220, ["#6e3c1e", "#8a4e26"], 2, 7, 0.55);
    g.fillStyle = "rgba(15,15,15,0.5)"; g.fillRect(0, r0 - 2, CW, 4); g.fillRect(0, r1 - 2, CW, 4);
    [false, true].forEach((right) => {
      band(BAND.y0, BAND.y1, CREAM, right);
      band(BAND.l0, BAND.l1, CREAM, right);
      // grime low down, fading upward
      const a = row(b.y0, right), c = row(b.y0 + 0.55, right);
      const grd = g.createLinearGradient(0, a, 0, c);
      grd.addColorStop(0, "rgba(40,30,22,0.72)"); grd.addColorStop(1, "rgba(40,30,22,0)");
      band(b.y0, b.y0 + 0.55, grd, right);
      dots(g, `${key}ch${right}`, 0, Math.min(row(b.y0, right), row(2.4, right)), CW, Math.abs(row(2.4, right) - row(b.y0, right)), Math.round(len * 25), ["#3d2a22", "#6b6560", "#2a2420"], 1, 3.5, 0.7);
    });
    extra?.(g, col, row, CW, CH);
  });
}
const hoodTex = (number: string) => liveryTex(`hood${number}`, HOOD, (g, col, row) => {
  [false, true].forEach((right) => {
    DOORS.forEach(([xa, xb], di) => {
      const ya = row(1.84, right), yb = row(3.74, right);
      const top = Math.min(ya, yb), h = Math.abs(yb - ya);
      g.strokeStyle = "rgba(25,8,6,0.65)"; g.lineWidth = 4; g.strokeRect(col(xa), top, col(xb) - col(xa), h);
      g.strokeStyle = "rgba(255,220,200,0.18)"; g.lineWidth = 2; g.strokeRect(col(xa) + 4, top + 4, col(xb) - col(xa), h);
      // hinge lines, and handling grime round each latch
      [2.0, 3.55].forEach((y) => { g.fillStyle = "rgba(20,10,8,0.6)"; g.fillRect(col(xa) + 4, row(y, right) - 6, 10, 12); });
      const lx = col(xb) - 26, ly = row(2.95, right);
      const gg = g.createRadialGradient(lx, ly, 2, lx, ly, 40);
      gg.addColorStop(0, "rgba(30,22,18,0.5)"); gg.addColorStop(1, "rgba(30,22,18,0)");
      g.fillStyle = gg; g.fillRect(lx - 40, ly - 40, 80, 80);
      if (LOUVRE_DOORS.includes(di)) streaks(g, `hs${di}${right}`, col(xa), col(xb) - col(xa), row(3.05, right), right ? -110 : 110, 8, "rgba(45,30,20,0.4)");
    });
    // soot from the stack running down over the roof edge and the doors
    streaks(g, `hsoot${right}`, col(BK.stack[0] - 2.2), col(BK.stack[0] + 2.4) - col(BK.stack[0] - 2.2), row(3.95, right), right ? -320 : 320, 70, "rgba(15,12,10,0.55)");
    streaks(g, `hoil${right}`, col(-5.9), col(5.3) - col(-5.9), row(1.8, right), right ? 60 : -60, 90, "rgba(30,22,16,0.5)");
    emblem(g, col(-2.85 + 0.42), row(3.05, right), 56, !right);
    stencil(g, "ELEC  FUEL  WATER", col(-0.2), row(2.1, right), 22, !right);
    // the running number board panel near the cab
    if (number) {
      g.save(); g.translate(col(4.7), row(3.1, right)); if (!right) g.rotate(Math.PI);
      g.fillStyle = CREAM; g.font = "bold 44px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.scale(0.7, 1); g.fillText(number, 0, 0);
      g.restore();
    }
  });
  // soot round the exhaust stack and over the dynamic brake
  const rc = (row(HOOD.y1, false) + row(HOOD.y1, true)) / 2;
  const grd = g.createRadialGradient(col(BK.stack[0]), rc, 10, col(BK.stack[0]), rc, 420);
  grd.addColorStop(0, "rgba(12,10,9,0.92)"); grd.addColorStop(1, "rgba(12,10,9,0)");
  g.fillStyle = grd; g.fillRect(col(BK.stack[0]) - 440, rc - 440, 880, 880);
  dots(g, "hsoot", col(-3.5), rc - 160, col(1.5) - col(-3.5), 320, 900, ["#1a1816", "#2a2622"], 2, 9, 0.35);
});
const radTex = () => liveryTex("rad", RAD, (g, col, row) => {
  [false, true].forEach((right) => {
    // dark wet streaks under the radiator grilles
    streaks(g, `rs${right}`, col(-9.3), col(-6.2) - col(-9.3), row(2.85, right), right ? -170 : 170, 30, "rgba(35,25,18,0.5)");
    [-9.45, -6.05].forEach((x) => { g.fillStyle = "rgba(20,8,6,0.5)"; g.fillRect(col(x) - 2, Math.min(row(1.8, right), row(4, right)), 4, Math.abs(row(4, right) - row(1.8, right))); });
  });
  const rc = (row(RAD.y1, false) + row(RAD.y1, true)) / 2;
  FANS_X.forEach((x) => {
    const grd = g.createRadialGradient(col(x), rc, 30, col(x), rc, 340);
    grd.addColorStop(0, "rgba(20,18,16,0.6)"); grd.addColorStop(1, "rgba(20,18,16,0)");
    g.fillStyle = grd; g.fillRect(col(x) - 360, rc - 360, 720, 720);
  });
});
const cabTex = (number: string) => liveryTex(`cab${number}`, CAB, (g, col, row) => {
  [false, true].forEach((right) => {
    // the side window opening, dark, and the cab door outline behind it
    const ya = row(2.92, right), yb = row(3.66, right);
    g.fillStyle = "#121416"; g.fillRect(col(6.2), Math.min(ya, yb), col(7.7) - col(6.2), Math.abs(yb - ya));
    const da = row(1.84, right), db = row(3.8, right);
    g.strokeStyle = "rgba(25,8,6,0.7)"; g.lineWidth = 4; g.strokeRect(col(5.5), Math.min(da, db), col(6.08) - col(5.5), Math.abs(db - da));
    streaks(g, `cs${right}`, col(6.2), col(7.7) - col(6.2), Math.max(ya, yb) * (right ? 0 : 1) + Math.min(ya, yb) * (right ? 1 : 0), right ? -90 : 90, 10, "rgba(40,28,20,0.4)");
    stencil(g, "UBL", col(5.8), row(2.85, right), 34, !right);
    stencil(g, "SWR", col(5.8), row(2.08, right), 22, !right);
    if (number) {
      g.save(); g.translate(col(6.95), row(2.75, right)); if (!right) g.rotate(Math.PI);
      g.fillStyle = CREAM; g.font = "bold 40px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.scale(0.65, 1); g.fillText(number, 0, 0);
      g.restore();
    }
  });
});
/** an end face: red, the cream band carried across, grime low, a visor shadow */
function faceTex(key: string, b: Box, extra?: (g: CanvasRenderingContext2D, col: (z: number) => number, row: (y: number) => number) => void): THREE.CanvasTexture {
  return canvasTex(`bkface|${key}`, 1024, 1024, (g) => {
    const col = (z: number) => ((z + b.hw) / (2 * b.hw)) * 1024;
    const row = (y: number) => ((y - b.y0) / (b.y1 - b.y0)) * 1024;
    g.fillStyle = RED; g.fillRect(0, 0, 1024, 1024);
    dots(g, `${key}f`, 0, 0, 1024, 1024, 5000, ["rgba(0,0,0,0.6)", "rgba(255,255,255,0.5)"], 0.6, 1.5, 0.12);
    g.fillStyle = CREAM; g.fillRect(0, row(BAND.y0), 1024, row(BAND.y1) - row(BAND.y0)); g.fillRect(0, row(BAND.l0), 1024, row(BAND.l1) - row(BAND.l0));
    g.fillStyle = ROOFGREY; g.fillRect(0, row(b.y1 - b.rc * 0.4), 1024, 1024);
    const grd = g.createLinearGradient(0, 0, 0, row(b.y0 + 0.6));
    grd.addColorStop(0, "rgba(40,30,22,0.75)"); grd.addColorStop(1, "rgba(40,30,22,0)");
    g.fillStyle = grd; g.fillRect(0, 0, 1024, row(b.y0 + 0.6));
    dots(g, `${key}c`, 0, 0, 1024, row(2.4), 160, ["#3d2a22", "#6b6560"], 1, 3, 0.7);
    extra?.(g, col, row);
  });
}
/** yellow-and-black hazard stripes (headstock and pilot) */
function hazardTex(): THREE.CanvasTexture {
  return canvasTex("bkhaz", 1024, 256, (g) => {
    g.fillStyle = "#e3b322"; g.fillRect(0, 0, 1024, 256);
    g.fillStyle = "#141414";
    for (let i = -4; i < 20; i++) { g.beginPath(); g.moveTo(i * 80, 256); g.lineTo(i * 80 + 40, 256); g.lineTo(i * 80 + 140, 0); g.lineTo(i * 80 + 100, 0); g.closePath(); g.fill(); }
    dots(g, "hz", 0, 0, 1024, 256, 900, ["#4a3a2a", "#2a2018", "#8a7a5a"], 1, 4, 0.6);
    const grd = g.createLinearGradient(0, 256, 0, 0);
    grd.addColorStop(0, "rgba(50,36,24,0.7)"); grd.addColorStop(1, "rgba(50,36,24,0)");
    g.fillStyle = grd; g.fillRect(0, 0, 1024, 256);
  });
}
/** chequer (tread) plate for the walkways */
function chequerTex(): THREE.CanvasTexture {
  const t = canvasTex("bkcheq", 512, 512, (g) => {
    g.fillStyle = "#3b3a39"; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 16; i++) for (let j = 0; j < 16; j++) {
      g.save(); g.translate(i * 32 + 16, j * 32 + 16); g.rotate(((i + j) % 2 ? 1 : -1) * Math.PI / 4);
      g.fillStyle = "#5a5856"; g.fillRect(-11, -3, 22, 6); g.fillStyle = "#222"; g.fillRect(-11, 2, 22, 2);
      g.restore();
    }
    dots(g, "cq", 0, 0, 512, 512, 400, ["#6b4a30", "#1e1c1a", "#8c8780"], 2, 12, 0.35);
  });
  t.repeat.set(14, 1);
  return t;
}

// ---- the bogie -------------------------------------------------------------------------------------------------

const FRAME_Z = 1.1;
const WHEEL_Z = 0.88;
const sideFrameGeo = (() => {
  const s = new THREE.Shape();
  const P: [number, number][] = [[-2.95, 1.0], [-2.7, 0.93], [-2.3, 0.93], [-2.22, 0.88], [-1.78, 0.88], [-1.7, 0.93], [-0.32, 0.93], [-0.24, 0.88], [0.24, 0.88], [0.32, 0.93], [1.7, 0.93], [1.78, 0.88], [2.22, 0.88], [2.3, 0.93], [2.7, 0.93], [2.95, 1.0], [2.95, 1.1], [2.72, 1.2], [1.0, 1.2], [0.85, 1.26], [-0.85, 1.26], [-1.0, 1.2], [-2.72, 1.2], [-2.95, 1.1]];
  P.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
  s.closePath();
  [-1.0, 1.0].forEach((x) => { const h = new THREE.Path(); h.absellipse(x, 1.06, 0.26, 0.06, 0, TAU, true); s.holes.push(h); });
  return bevelExtrude(s, 0.2, 0.015, 2);
})();

const Bogie: React.FC<{ bx: number; rot: number; brake: number; lead: number }> = ({ bx, rot, brake, lead }) => {
  const frame = mat("bkbframe", ironM("#3a3c3f", "bkbogie", 0.72, 0.4));
  const wheelM = mat("bkwheel", std("#47484a", 0.5, 0.75, "metal"));
  const tread = mat("bktread", () => steel("#c4c7ca"));
  const boxM = mat("bkabox", ironM("#302d29", "bkabox", 0.7, 0.4));
  const springM = mat("bkspring", std("#7c848c", 0.42, 0.7, "metal"));
  const motorM = mat("bkmotor", ironM("#35373a", "bkmotor", 0.65, 0.45));
  const blockM = glowMat("bkblock", "#6e6258", "#ff5a14", brake, 0.85, 0.2);
  const yellow = mat("bksand", ironM("#c99a1f", "bksandb", 0.6, 0.2));
  const dirty = mat("bkdirty", std("#8a8478", 0.6, 0.5));
  const k = clamp01(brake);
  const gap = 0.07 * (1 - k);
  const springs: Tf[] = [], bolts: Tf[] = [], hangers: Tf[] = [], nests: Tf[] = [], levers: Tf[] = [];
  BK.axles.forEach((dx) => {
    [-1, 1].forEach((s) => {
      [-0.3, 0.3].forEach((o) => springs.push({ p: [bx + dx + o, 0.77, s * FRAME_Z], s: [0.21, 0.3, 0.21] }));
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * TAU;
        bolts.push({ p: [bx + dx + Math.cos(a) * 0.1, BK.axleY + Math.sin(a) * 0.1, s * (FRAME_Z + 0.13)], r: [Math.PI / 2, 0, 0], s: [0.025, 0.03, 0.025] });
      }
      hangers.push(rod([bx + dx + BK.wheelR + 0.1 + gap, BK.axleY + 0.05, s * WHEEL_Z], [bx + dx + BK.wheelR + 0.16, 0.98, s * (WHEEL_Z + 0.1)], 0.022));
      hangers.push(rod([bx + dx + BK.wheelR + 0.1 + gap, BK.axleY - 0.1, s * WHEEL_Z], [bx + dx + BK.wheelR + 0.3, BK.axleY - 0.14, s * (WHEEL_Z + 0.02)], 0.018));
      // the push rod from the brake cylinder outside the frame down to the block's lever
      const cx = bx + dx + (dx < 1 ? 0.78 : -0.78);
      levers.push(rod([cx + (dx < 1 ? 0.2 : -0.2), 1.04, s * 1.36], [bx + dx + BK.wheelR + 0.14 + gap, BK.axleY + 0.08, s * 1.0], 0.026));
      levers.push(rod([bx + dx + BK.wheelR + 0.14 + gap, BK.axleY + 0.08, s * 1.0], [bx + dx + BK.wheelR + 0.12 + gap, BK.axleY, s * WHEEL_Z], 0.024));
    });
  });
  [-0.55, 0.55].forEach((dx) => [-1, 1].forEach((s) => nests.push({ p: [bx + dx, 1.32, s * FRAME_Z], s: [0.3, 0.13, 0.3] })));
  // the brake pull rods running along each side, one cylinder to the next
  [-1, 1].forEach((s) => hangers.push(rod([bx - 2.25, 0.98, s * (WHEEL_Z + 0.12)], [bx + 2.6, 0.98, s * (WHEEL_Z + 0.12)], 0.018)));
  return (
    <group>
      {[-1, 1].map((s) => <mesh key={s} geometry={sideFrameGeo} position={[bx, 0, s * FRAME_Z]} material={frame} castShadow receiveShadow />)}
      {[-0.55, 0.55].map((dx) => <mesh key={dx} position={[bx + dx, 1.1, 0]} material={frame} castShadow><BevelGeometry args={[0.34, 0.18, 2.0]} /></mesh>)}
      {[-1, 1].map((e) => <mesh key={e} position={[bx + e * 2.86, 1.04, 0]} material={frame} castShadow><BevelGeometry args={[0.16, 0.18, 2.4]} /></mesh>)}
      {/* secondary spring seats on the frame, and the pads under the body */}
      {[-0.55, 0.55].map((dx) => [-1, 1].map((s) => (
        <group key={`${dx}${s}`}>
          <mesh position={[bx + dx, 1.255, s * FRAME_Z]} material={boxM} castShadow><cylinderGeometry args={[0.2, 0.2, 0.03, 20]} /></mesh>
          <mesh position={[bx + dx, 1.375, s * FRAME_Z]} material={boxM} castShadow><cylinderGeometry args={[0.2, 0.2, 0.03, 20]} /></mesh>
        </group>
      )))}
      {/* the life guards ahead of the outer wheels */}
      {[-1, 1].map((s) => <mesh key={s} position={[bx + lead * 2.98, 0.62, s * WHEEL_Z]} material={frame} castShadow><BevelGeometry args={[0.05, 0.62, 0.22]} /></mesh>)}
      {BK.axles.map((dx) => (
        <group key={dx}>
          <mesh position={[bx + dx, BK.axleY, 0]} rotation-x={Math.PI / 2} material={tread} castShadow><cylinderGeometry args={[0.09, 0.09, 2.08, 16]} /></mesh>
          {[-1, 1].map((s) => (
            <group key={s} position={[bx + dx, BK.axleY, s * WHEEL_Z]} scale={[1, 1, s]} rotation-z={rot}>
              <mesh geometry={WHEEL} material={wheelM} castShadow receiveShadow />
              <mesh position={[0.3, 0, 0.055]} material={mat("bkwmark", std("#e8e3d4", 0.6))}><BevelGeometry args={[0.24, 0.035, 0.01]} /></mesh>
            </group>
          ))}
          {/* the hot arc where the blocks rub */}
          {k > 0.15 && [-1, 1].map((s) => <mesh key={s} geometry={HOT} position={[bx + dx, BK.axleY, s * WHEEL_Z + s * 0.015]} material={basic("#ff7a2a", 0.85 * k, true)} />)}
          {[-1, 1].map((s) => (
            <group key={s}>
              {/* axle box with its spring wings and bolted cover */}
              <mesh position={[bx + dx, BK.axleY + 0.02, s * FRAME_Z]} material={boxM} castShadow><BevelGeometry args={[0.36, 0.34, 0.24]} /></mesh>
              <mesh position={[bx + dx, 0.61, s * FRAME_Z]} material={boxM} castShadow><BevelGeometry args={[0.9, 0.06, 0.26]} /></mesh>
              <mesh position={[bx + dx, BK.axleY, s * (FRAME_Z + 0.125)]} rotation-x={Math.PI / 2} material={mat("bkabcover", std("#565a5d", 0.45, 0.7, "metal"))} castShadow><cylinderGeometry args={[0.13, 0.14, 0.05, 24]} /></mesh>
              <mesh position={[bx + dx - 0.22, 0.92, s * (FRAME_Z + 0.17)]} material={mat("bkdamper", std("#1f1f20", 0.4, 0.6))} castShadow><cylinderGeometry args={[0.045, 0.045, 0.4, 12]} /></mesh>
              {/* the brake block, its head and the cylinder above */}
              <mesh geometry={BLOCK} position={[bx + dx + gap, BK.axleY, s * WHEEL_Z]} material={blockM} castShadow />
              <mesh position={[bx + dx + BK.wheelR + 0.1 + gap, BK.axleY, s * WHEEL_Z]} material={mat("bkbhead", std("#8a9096", 0.5, 0.6, "metal"))} castShadow><BevelGeometry args={[0.07, 0.3, 0.2]} /></mesh>
              {/* the brake cylinder on a bracket outside the side frame, its pressure pipe and the piston end */}
              <group position={[bx + dx + (dx < 1 ? 0.78 : -0.78), 1.04, s * 1.36]}>
                <mesh rotation-z={Math.PI / 2} material={mat("bkbcyl2", std("#9aa0a6", 0.42, 0.7, "metal"))} castShadow><cylinderGeometry args={[0.13, 0.13, 0.34, 20]} /></mesh>
                {[-1, 1].map((e) => <mesh key={e} position={[e * 0.17, 0, 0]} rotation-z={Math.PI / 2} material={mat("bkbcylcap", std("#6d7378", 0.45, 0.7, "metal"))}><cylinderGeometry args={[0.145, 0.145, 0.03, 20]} /></mesh>)}
                <mesh position={[0, 0.0, -s * 0.13]} material={frame} castShadow><BevelGeometry args={[0.3, 0.2, 0.08]} /></mesh>
                <mesh position={[0, 0.17, 0]} material={mat("bkbpipe", std("#2b2b2b", 0.6, 0.5))}><cylinderGeometry args={[0.018, 0.018, 0.22, 8]} /></mesh>
              </group>
            </group>
          ))}
          <mesh geometry={MOTOR} position={[bx + dx - 0.62, 0.74, 0]} scale={[0.28, 0.28, 1.25]} material={motorM} castShadow />
          <mesh position={[bx + dx - 0.3, 0.72, 0.66]} material={mat("bkgcase", ironM("#2c2d2f", "bkgcase", 0.6, 0.4))} castShadow><BevelGeometry args={[0.95, 0.5, 0.14]} radius={0.06} /></mesh>
        </group>
      ))}
      <Inst geo={SPRING} mat={springM} list={springs} />
      <Inst geo={SPRING_FAT} mat={springM} list={nests} />
      <Inst geo={BOLT} mat={mat("bkbolt", () => steel("#8a8d90"))} list={bolts} shadow={false} />
      <Inst geo={UNIT_CYL} mat={mat("bkhanger", std("#5f646a", 0.55, 0.6))} list={hangers} />
      <Inst geo={UNIT_CYL} mat={mat("bklevers", std("#b0b5ba", 0.45, 0.7, "metal"))} list={levers} />
      {/* sandboxes on the frame ends, their filler lids and the pipes down to the rail ahead of the wheels */}
      {[-1, 1].map((e) => [-1, 1].map((s) => (
        <group key={`${e}${s}`}>
          <mesh position={[bx + e * 2.6, 1.12, s * 1.3]} material={yellow} castShadow><BevelGeometry args={[0.42, 0.36, 0.24]} /></mesh>
          <mesh geometry={CAP} position={[bx + e * 2.6, 1.28, s * 1.3]} scale={[0.7, 0.6, 0.7]} material={mat("bkcap", std("#222", 0.5, 0.5))} />
          <mesh position={[bx + e * 2.55, 0.66, s * 0.98]} rotation-x={s * 0.55} rotation-z={-e * 0.25} material={dirty}><cylinderGeometry args={[0.032, 0.032, 0.72, 10]} /></mesh>
          <mesh position={[bx + e * 2.47, 0.33, s * 0.86]} material={mat("bkrubber", () => rubber("#151515"))}><cylinderGeometry args={[0.03, 0.03, 0.12, 8]} /></mesh>
        </group>
      )))}
    </group>
  );
};

// ---- the ends --------------------------------------------------------------------------------------------------

const pilotGeo = (() => {
  const s = new THREE.Shape();
  const P: [number, number][] = [[-0.55, BK.sillLo], [0.03, BK.sillLo], [0.03, 1.08], [0.32, 0.36], [-0.18, 0.36], [-0.55, 0.9]];
  P.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
  s.closePath();
  return bevelExtrude(s, 2.9, 0.03, 2);
})();
const knuckleGeo = (() => {
  const s = new THREE.Shape();
  s.moveTo(0, -0.14); s.lineTo(0.12, -0.14); s.quadraticCurveTo(0.25, -0.12, 0.25, 0); s.quadraticCurveTo(0.25, 0.15, 0.1, 0.17); s.lineTo(0.06, 0.06); s.lineTo(0.13, 0.03); s.lineTo(0.13, -0.05); s.lineTo(0, -0.06); s.closePath();
  return bevelExtrude(s, 0.27, 0.02, 2);
})();
const hoseGeos = (() => [-0.5, -0.32, 0.32, 0.5].map((z) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
  new THREE.Vector3(0.03, 1.16, z), new THREE.Vector3(0.2, 1.04, z * 1.05), new THREE.Vector3(0.27, 0.84, z * 1.1), new THREE.Vector3(0.22, 0.64, z * 1.12),
]), 16, 0.032, 8)))();

/** a coupler on its draft gear at x = 0 facing +x (knuckle, shank, yoke, uncoupling lever) */
const Coupler: React.FC<{ y: number; open?: boolean; lever?: number }> = ({ y, lever = 1.1 }) => {
  const cast = mat("bkcbc", ironM("#2b2826", "bkcbc", 0.7, 0.45));
  return (
    <group position={[0, y, 0]}>
      <mesh position={[0.1, 0, 0]} material={cast} castShadow><BevelGeometry args={[0.24, 0.2, 0.2]} /></mesh>
      <mesh position={[-0.12, 0, 0]} rotation-z={Math.PI / 2} material={cast} castShadow><cylinderGeometry args={[0.1, 0.12, 0.2, 16]} /></mesh>
      <mesh geometry={knuckleGeo} position={[0.2, 0, 0]} rotation-x={Math.PI / 2} material={cast} castShadow />
      <mesh position={[0.32, 0.17, -0.02]} material={cast}><cylinderGeometry args={[0.035, 0.035, 0.08, 12]} /></mesh>
      {/* the uncoupling lever: from the knuckle lock across to the side */}
      <mesh position={[0.06, 0.2, -lever / 2]} rotation-x={Math.PI / 2} material={mat("bklever", std("#e0b52a", 0.45, 0.4))} castShadow><cylinderGeometry args={[0.024, 0.024, lever, 10]} /></mesh>
      <mesh position={[0.06, 0.06, -lever]} material={mat("bklever", std("#e0b52a", 0.45, 0.4))} castShadow><cylinderGeometry args={[0.024, 0.024, 0.3, 10]} /></mesh>
      <mesh position={[0.06, -0.09, -lever]} rotation-x={Math.PI / 2} material={mat("bklever", std("#e0b52a", 0.45, 0.4))}><cylinderGeometry args={[0.024, 0.024, 0.16, 10]} /></mesh>
      {/* the lever's brackets and the lock lifter on the knuckle head */}
      {[0.3, 0.75].map((f) => <mesh key={f} position={[-0.02, 0.2, -lever * f]} material={cast}><BevelGeometry args={[0.1, 0.08, 0.05]} /></mesh>)}
      <mesh position={[0.12, 0.16, 0]} material={cast} castShadow><BevelGeometry args={[0.1, 0.1, 0.1]} /></mesh>
      {/* the yoke and draft gear housing behind the shank */}
      <mesh position={[-0.32, 0, 0]} material={cast} castShadow><BevelGeometry args={[0.24, 0.3, 0.36]} /></mesh>
    </group>
  );
};

/** hoses, angle cocks and their brackets at x = 0 (the headstock face), hanging forward */
const Hoses: React.FC = () => {
  const hose = mat("bkhose", () => rubber("#141414"));
  const metal = mat("bkgladhand", () => steel("#8b8f92"));
  const handles = [mat("bkcockR", std("#b8241c", 0.5, 0.3)), mat("bkcockY", std("#d6a91c", 0.5, 0.3))];
  return (
    <group>
      {hoseGeos.map((g, i) => (
        <group key={i}>
          <mesh geometry={g} material={hose} castShadow />
          <mesh geometry={COCK} position={[0.04, 1.18, [-0.5, -0.32, 0.32, 0.5][i]!]} material={metal} castShadow />
          <mesh position={[0.05, 1.26, [-0.5, -0.32, 0.32, 0.5][i]!]} rotation-x={0.4} material={handles[i % 2]!}><BevelGeometry args={[0.03, 0.14, 0.03]} /></mesh>
          <mesh position={[0.22, 0.62, [-0.5, -0.32, 0.32, 0.5][i]! * 1.12]} material={metal} castShadow><BevelGeometry args={[0.09, 0.06, 0.12]} /></mesh>
        </group>
      ))}
    </group>
  );
};

/** buffers, coupler, hoses, headstock with hazard stripes and the sloped pilot, built at +x (mirror for -x) */
/** the brake pipe and feed pipe hoses joined across the gap to the next vehicle (x = 0 the headstock, gap ahead) */
const JoinedHoses: React.FC<{ gap: number }> = ({ gap }) => {
  const hose = mat("bkhose", () => rubber("#141414"));
  const metal = mat("bkgladhand", () => steel("#8b8f92"));
  const geos = useMemo(() => [-0.5, 0.5].map((z) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.03, 1.16, z), new THREE.Vector3(0.2, 0.98, z), new THREE.Vector3(gap / 2, 0.86, z * 0.6), new THREE.Vector3(gap - 0.2, 0.98, z), new THREE.Vector3(gap - 0.03, 1.16, z),
  ]), 32, 0.034, 8)), [gap]);
  return (
    <group>
      {geos.map((g, i) => <mesh key={i} geometry={g} material={hose} castShadow />)}
      {[-0.5, 0.5].map((z) => <mesh key={z} position={[gap / 2, 0.86, z * 0.6]} material={metal} castShadow><BevelGeometry args={[0.16, 0.07, 0.1]} /></mesh>)}
    </group>
  );
};

const EndGear: React.FC<{ e: number; joined?: number }> = ({ e, joined = 0 }) => {
  const hs = mat("bkhs", () => finish(new THREE.MeshStandardMaterial({ map: hazardTex(), roughness: 0.6, metalness: 0.2 }), "paint"));
  const frame = mat("bkframe", ironM(FRAMEC, "bkframe", 0.7, 0.35));
  const bufM = mat("bkbuf", ironM("#1f1f20", "bkbuf", 0.55, 0.5));
  const bufHead = mat("bkbufhead", () => steel("#9a9c9e"));
  return (
    <group rotation-y={e > 0 ? 0 : Math.PI}>
      <mesh geometry={pilotGeo} position={[BK.end - 0.03, 0, 0]} material={frame} castShadow receiveShadow />
      {/* the headstock face with stripes and the pilot's sloped face */}
      <mesh position={[BK.end + 0.005, 1.22, 0]} rotation-y={Math.PI / 2} material={hs}><planeGeometry args={[2.88, 0.3]} /></mesh>
      <mesh position={[BK.end + 0.15, 0.72, 0]} rotation-y={Math.PI / 2} rotation-x={-Math.atan2(0.29, 0.72)} material={hs}><planeGeometry args={[2.88, 0.75]} /></mesh>
      {[-0.98, 0.98].map((z) => (
        <group key={z} position={[BK.end, BK.couplerY, z]}>
          <mesh geometry={BUFFER} material={bufM} castShadow />
          <mesh position={[0.372, 0, 0]} rotation-z={Math.PI / 2} material={bufHead}><cylinderGeometry args={[0.205, 0.205, 0.012, 28]} /></mesh>
          <mesh position={[0.01, 0, 0]} material={bufM} castShadow><BevelGeometry args={[0.04, 0.42, 0.42]} /></mesh>
        </group>
      ))}
      <group position={[BK.end + 0.18, 0, 0]}><Coupler y={BK.couplerY} /></group>
      <group position={[BK.end, 0, 0]}><Hoses /></group>
      {joined > 0 && <group position={[BK.end, 0, 0]}><JoinedHoses gap={joined} /></group>}
    </group>
  );
};

/** hanging steps (two stringers, three treads) at (x, side s) */
const Steps: React.FC<{ x: number; s: number }> = ({ x, s }) => {
  const m = mat("bkstep", ironM("#d9c27a", "bkstep", 0.6, 0.4));
  const tr = mat("bktread2", ironM("#3a3a3a", "bktr", 0.8, 0.5));
  const z = s * 1.47;
  return (
    <group>
      {[-0.28, 0.28].map((o) => <mesh key={o} position={[x + o, 0.92, z]} material={m} castShadow><BevelGeometry args={[0.05, 0.92, 0.07]} /></mesh>)}
      {[0.5, 0.86, 1.2].map((y) => <mesh key={y} position={[x, y, z - s * 0.03]} material={tr} castShadow><BevelGeometry args={[0.56, 0.035, 0.2]} /></mesh>)}
      {[0.5, 0.86, 1.2].map((y) => <mesh key={`e${y}`} position={[x, y + 0.025, z + s * 0.065]} material={m}><BevelGeometry args={[0.56, 0.02, 0.025]} /></mesh>)}
    </group>
  );
};

// ---- the locomotive's parts ------------------------------------------------------------------------------------

/** a louvre panel on a side wall at (x, y), facing s (+z or -z) */
function louvreList(x: number, y: number, s: number, w: number, h: number, n: number): Tf[] {
  const out: Tf[] = [];
  for (let i = 0; i < n; i++) out.push({ p: [x, y - h / 2 + (i + 0.5) * (h / n), s * (HOOD.hw + 0.022)], r: [s * 0.55, 0, 0], s: [w - 0.04, 0.018, h / n * 0.95] });
  return out;
}

const SideGear: React.FC = () => {
  const frameM = mat("bkpanel", ironM(RED, "bkpanel", 0.5, 0.3));
  const dark = mat("bkrecess", std("#0f0f10", 0.9, 0.2));
  const slat = mat("bkslat", ironM("#8f241a", "bkslat", 0.55, 0.35));
  const mesh = mat("bkmesh", std("#3a3c3e", 0.5, 0.7, "metal"));
  const latch = mat("bklatch", () => chrome("#c9cdd0"));
  const louv: Tf[] = [], latches: Tf[] = [], meshBars: Tf[] = [], frames: Tf[] = [];
  [-1, 1].forEach((s) => {
    DOORS.forEach(([xa, xb], di) => {
      latches.push({ p: [xb - 0.1, 2.95, s * (HOOD.hw + 0.03)], r: [Math.PI / 2, 0, 0], s: [0.04, 0.05, 0.04] });
      latches.push({ p: [xb - 0.1, 2.95, s * (HOOD.hw + 0.06)], s: [0.025, 0.16, 0.02] });
      if ([2, 3, 6, 7].includes(di)) {
        const x = (xa + xb) / 2;
        louv.push(...louvreList(x, 2.02, s, xb - xa - 0.2, 0.32, 6));
        frames.push({ p: [x, 2.02, s * (HOOD.hw + 0.006)], s: [xb - xa - 0.14, 0.38, 0.012] });
      }
      if (LOUVRE_DOORS.includes(di)) {
        const x = (xa + xb) / 2;
        louv.push(...louvreList(x, 3.32, s, xb - xa - 0.16, 0.5, 9));
        frames.push({ p: [x, 3.32, s * (HOOD.hw + 0.006)], s: [xb - xa - 0.1, 0.56, 0.012] });
      }
    });
    // the radiator intake grilles: a mesh of bars in front of a dark core
    for (let i = 0; i <= 40; i++) meshBars.push({ p: [-9.3 + i * 0.077, 3.42, s * (RAD.hw + 0.035)], s: [0.012, 1.08, 0.012] });
    for (let j = 0; j <= 14; j++) meshBars.push({ p: [-7.76, 2.88 + j * 0.077, s * (RAD.hw + 0.04)], s: [3.08, 0.012, 0.012] });
  });
  return (
    <group>
      <Inst geo={UNIT_BOX} mat={dark} list={frames} shadow={false} />
      <Inst geo={UNIT_BOX} mat={slat} list={louv} />
      <Inst geo={UNIT_CYL} mat={latch} list={latches} shadow={false} />
      <Inst geo={UNIT_BOX} mat={mesh} list={meshBars} shadow={false} />
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh position={[-7.76, 3.42, s * (RAD.hw + 0.01)]} material={dark}><boxGeometry args={[3.12, 1.12, 0.02]} /></mesh>
          {/* the grille frame */}
          {[[-7.76, 3.99, 3.3, 0.07], [-7.76, 2.85, 3.3, 0.07]].map(([x, y, w, h], i) => <mesh key={i} position={[x!, y!, s * (RAD.hw + 0.04)]} material={frameM} castShadow><BevelGeometry args={[w!, h!, 0.07]} /></mesh>)}
          {[-9.37, -6.15].map((x) => <mesh key={x} position={[x, 3.42, s * (RAD.hw + 0.04)]} material={frameM} castShadow><BevelGeometry args={[0.07, 1.2, 0.07]} /></mesh>)}
          {/* the engine air intake behind the cab */}
          <mesh position={[4.72, 3.55, s * (HOOD.hw + 0.02)]} material={dark}><boxGeometry args={[0.8, 0.5, 0.02]} /></mesh>
          <Inst geo={UNIT_BOX} mat={mesh} list={Array.from({ length: 12 }, (_, i) => ({ p: [4.37 + i * 0.064, 3.55, s * (HOOD.hw + 0.035)] as V3, s: [0.012, 0.48, 0.012] as V3 }))} shadow={false} />
        </group>
      ))}
    </group>
  );
};

/** a radiator fan on the roof: housing ring, guard rings and spokes, the blades seen through it */
const Fan: React.FC<{ x: number; spin: number }> = ({ x, spin }) => {
  const y = RAD.y1;
  const ring = useMemo(() => lathe([[0.7, 0], [0.78, 0], [0.8, 0.04], [0.8, 0.12], [0.74, 0.13], [0.72, 0.03], [0.7, 0.03]], 48), []);
  const guardM = mat("bkguard", std("#2b2d2f", 0.5, 0.7, "metal"));
  const blade = mat("bkblade", std("#4a4d50", 0.45, 0.6, "metal"));
  const guards: Tf[] = [];
  [0.2, 0.36, 0.52, 0.68].forEach((r) => { for (let i = 0; i < 1; i++) guards.push({ p: [0, 0, 0], s: [r, r, r] }); });
  const spokes: Tf[] = Array.from({ length: 8 }, (_, i) => ({ p: [Math.cos((i / 8) * TAU) * 0.36, 0.12, Math.sin((i / 8) * TAU) * 0.36] as V3, r: [0, -(i / 8) * TAU, 0] as V3, s: [0.72, 0.014, 0.014] as V3 }));
  const blades: Tf[] = Array.from({ length: 6 }, (_, i) => {
    const a = (i / 6) * TAU + spin;
    return { p: [Math.cos(a) * 0.36, 0.0, Math.sin(a) * 0.36] as V3, r: [0.35, -a, 0] as V3, s: [0.58, 0.012, 0.2] as V3 };
  });
  const torus = useMemo(() => new THREE.TorusGeometry(1, 0.012, 6, 48).rotateX(Math.PI / 2), []);
  return (
    <group position={[x, y - 0.04, 0]}>
      <mesh geometry={ring} material={mat("bkfanring", ironM(ROOFGREY, "bkfr", 0.6, 0.4))} castShadow receiveShadow />
      <mesh position={[0, 0.01, 0]} material={mat("bkfanwell", std("#0c0c0c", 1, 0))}><cylinderGeometry args={[0.71, 0.71, 0.02, 40]} /></mesh>
      <mesh position={[0, 0.04, 0]} material={mat("bkhub", std("#1c1c1c", 0.5, 0.5))}><cylinderGeometry args={[0.1, 0.12, 0.08, 20]} /></mesh>
      <Inst geo={UNIT_BOX} mat={blade} list={blades} />
      {guards.map((g, i) => <mesh key={i} geometry={torus} position={[0, 0.125, 0]} scale={g.s} material={guardM} />)}
      <Inst geo={UNIT_BOX} mat={guardM} list={spokes} shadow={false} />
    </group>
  );
};

const stackGeo = (() => { const g = bevelExtrude(roundRect(0.9, 0.34, 0.16), 0.24, 0.02, 2); g.rotateX(-Math.PI / 2); return g; })();
const stackHole = (() => { const g = new THREE.ShapeGeometry(roundRect(0.8, 0.25, 0.11)); g.rotateX(-Math.PI / 2); return g; })();

const RoofGear: React.FC<{ fanSpin: number }> = ({ fanSpin }) => {
  const grey = mat("bkroofm", ironM(ROOFGREY, "bkroof", 0.6, 0.35));
  const black = mat("bkstack", ironM("#1b1a19", "bkstack", 0.7, 0.4));
  const slat = mat("bkdbslat", std("#2f3133", 0.6, 0.6));
  const hornM = mat("bkhorn", () => chrome("#b5b9bd"));
  const dbSlats: Tf[] = [];
  for (let i = 0; i < 26; i++) dbSlats.push({ p: [2.45 + i * 0.085, HOOD.y1 + 0.2, 0], r: [0, 0, 0.5], s: [0.015, 0.09, 1.3] });
  const lifts: Tf[] = [];
  [-4.4, -2.0, 0.6, 3.3].forEach((x) => [-0.55, 0.55].forEach((z) => lifts.push({ p: [x, HOOD.y1 + 0.03, z], r: [0, 0, Math.PI / 2], s: [0.03, 0.18, 0.03] })));
  return (
    <group>
      {/* the exhaust stack with its silencer base */}
      <mesh geometry={stackGeo} position={[BK.stack[0], HOOD.y1 - 0.02, 0]} material={black} castShadow />
      <mesh geometry={stackHole} position={[BK.stack[0], HOOD.y1 + 0.225, 0]} material={mat("bkhole", std("#050505", 1, 0))} />
      <mesh position={[BK.stack[0], HOOD.y1 - 0.01, 0]} material={grey} castShadow><BevelGeometry args={[1.4, 0.08, 0.8]} radius={0.03} /></mesh>
      {/* the dynamic brake housing: a raised hatch with angled slats and a dark well */}
      <mesh position={[3.55, HOOD.y1 + 0.06, 0]} material={grey} castShadow><BevelGeometry args={[2.5, 0.16, 1.6]} radius={0.04} /></mesh>
      <mesh position={[3.55, HOOD.y1 + 0.145, 0]} material={mat("bkhole2", std("#0b0b0b", 1, 0))}><boxGeometry args={[2.25, 0.01, 1.35]} /></mesh>
      <Inst geo={UNIT_BOX} mat={slat} list={dbSlats} />
      {/* roof hatch seams and lifting eyes */}
      {[-4.0, -2.6, 1.0, 2.2].map((x) => <mesh key={x} position={[x, HOOD.y1 + 0.004, 0]} material={mat("bkseam", std("#1a1a1a", 0.8, 0.2))}><boxGeometry args={[0.025, 0.01, 1.8]} /></mesh>)}
      <Inst geo={UNIT_CYL} mat={grey} list={lifts} />
      {FANS_X.map((x) => <Fan key={x} x={x} spin={fanSpin} />)}
      {/* the radiator roof's intake grilles beside the fans: a dark core behind a mesh of bars */}
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh position={[-7.75, RAD.y1 + 0.004, s * 1.03]} rotation-x={-Math.PI / 2} material={mat("bkrecess", std("#0f0f10", 0.9, 0.2))}><planeGeometry args={[3.1, 0.34]} /></mesh>
          <mesh position={[-7.75, RAD.y1 + 0.02, s * 1.21]} material={grey} castShadow><BevelGeometry args={[3.2, 0.05, 0.05]} /></mesh>
          <mesh position={[-7.75, RAD.y1 + 0.02, s * 0.85]} material={grey} castShadow><BevelGeometry args={[3.2, 0.05, 0.05]} /></mesh>
          <Inst geo={UNIT_BOX} mat={mat("bkmesh", std("#3a3c3e", 0.5, 0.7, "metal"))} list={Array.from({ length: 44 }, (_, i) => ({ p: [-9.28 + i * 0.071, RAD.y1 + 0.02, s * 1.03] as V3, s: [0.014, 0.02, 0.36] as V3 }))} shadow={false} />
        </group>
      ))}
      {/* horns on the cab roof */}
      {[[6.4, -0.45, 0], [6.55, -0.25, Math.PI], [6.4, 0.45, 0]].map(([x, z, r], i) => (
        <group key={i} position={[x!, CAB.y1 + 0.05, z!]} rotation-y={r!}>
          <mesh geometry={HORN} material={hornM} castShadow />
          <mesh position={[-0.12, -0.04, 0]} material={grey}><BevelGeometry args={[0.1, 0.06, 0.08]} /></mesh>
        </group>
      ))}
      {/* the radio aerial and the cab roof AC */}
      <mesh position={[6.0, CAB.y1 + 0.08, 0.2]} material={mat("bkaerial", () => ceramic("#e8e6df"))} castShadow><cylinderGeometry args={[0.05, 0.08, 0.16, 16]} /></mesh>
      <mesh position={[5.95, CAB.y1 + 0.05, -0.55]} material={grey} castShadow><BevelGeometry args={[0.7, 0.14, 0.6]} radius={0.04} /></mesh>
    </group>
  );
};

/** the cab front at x = CAB.x1: framed windscreens, wipers, visors, twin headlights, grab rails */
const CabFront: React.FC<{ headlight: number }> = ({ headlight }) => {
  const WS = { w: 0.98, h: 0.8, z: 0.62, y: 3.32 };
  const holes = [-1, 1].map((s) => rrPath(WS.w, WS.h, 0.09, s * WS.z, WS.y));
  const face = mat("bkcabface", () => finish(new THREE.MeshStandardMaterial({ map: faceTex("cabf", CAB, (g, col, row) => {
    g.fillStyle = "#17191b"; g.fillRect(col(-1.2), row(2.86), col(1.2) - col(-1.2), row(3.82) - row(2.86));
    dots(g, "bug", col(-1.2), row(3.7), col(1.2) - col(-1.2), row(3.85) - row(3.7), 90, ["#2a2420", "#4b3b2c"], 0.8, 2.2, 0.6);
  }), roughness: 0.45, metalness: 0.15, side: THREE.DoubleSide }), "paint"));
  const gasket = mat("bkgasket", () => rubber("#16171a"));
  const glass = glassM();
  const geos = useMemo(() => {
    const frame = roundRect(WS.w + 0.1, WS.h + 0.1, 0.12);
    frame.holes.push(rrPath(WS.w, WS.h, 0.09));
    return { pane: new THREE.ShapeGeometry(roundRect(WS.w, WS.h, 0.09), 8), frame: bevelExtrude(frame, 0.05, 0.012, 2) };
  }, []);
  const hl = clamp01(headlight);
  const lens = glowMat("bklens", "#f4f1e8", "#fff2cf", hl, 0.05, 0.1);
  const rail = mat("bkgrab", ironM(CREAM, "bkgrab", 0.5, 0.4));
  const wiper = mat("bkwiper", std("#121212", 0.5, 0.6));
  const x = CAB.x1;
  return (
    <group>
      <mesh geometry={capGeo("cabfront", CAB, holes)} position={[x, 0, 0]} rotation-y={Math.PI / 2} material={face} castShadow receiveShadow />
      {/* the dark cab inside: back wall, the driver's desk and seat */}
      <mesh position={[x - 1.3, 2.9, 0]} material={mat("bkinside", std("#2a2d30", 0.9, 0.1))}><boxGeometry args={[0.04, 2.2, 2.9]} /></mesh>
      <mesh position={[x - 0.45, 2.55, 0]} material={mat("bkdesk", std("#3a3e42", 0.7, 0.2))}><BevelGeometry args={[0.6, 0.5, 2.6]} /></mesh>
      <mesh position={[x - 0.95, 2.35, 0.6]} material={mat("bkseat", std("#1e2b3a", 0.85, 0))}><BevelGeometry args={[0.45, 0.6, 0.45]} radius={0.05} /></mesh>
      {[-1, 1].map((s) => (
        <group key={s} position={[x + 0.004, WS.y, s * WS.z]} rotation-y={Math.PI / 2}>
          <mesh geometry={geos.pane} position={[0, 0, -0.03]} material={glass} />
          <mesh geometry={geos.frame} material={gasket} castShadow />
          {/* the wiper, parked at the bottom, and its arm */}
          <group position={[s * 0.32, -WS.h / 2 + 0.05, 0.03]} rotation-z={s * 1.35}>
            <mesh position={[0, 0.33, 0]} material={wiper}><BevelGeometry args={[0.018, 0.66, 0.02]} /></mesh>
            <mesh position={[0, 0.3, 0.012]} material={wiper}><BevelGeometry args={[0.03, 0.56, 0.014]} /></mesh>
          </group>
          {/* the sun visor over each screen */}
          <mesh position={[0, WS.h / 2 + 0.1, 0.12]} rotation-x={0.5} material={mat("bkvisor", ironM(RED, "bkvis", 0.5, 0.3))} castShadow><BevelGeometry args={[WS.w + 0.1, 0.02, 0.26]} /></mesh>
        </group>
      ))}
      {/* the twin headlights in a housing over the screens */}
      <mesh position={[x + 0.08, 3.98, 0]} material={mat("bkhlhouse", ironM("#1b1c1d", "bkhl", 0.5, 0.4))} castShadow><BevelGeometry args={[0.16, 0.3, 0.72]} radius={0.04} /></mesh>
      {[-0.19, 0.19].map((z) => (
        <group key={z} position={[x + 0.12, 3.98, z]}>
          <mesh geometry={LAMPCUP} material={mat("bkcup", () => chrome("#c9cdd1"))} castShadow />
          <mesh position={[0.07, 0, 0]} rotation-z={Math.PI / 2} material={lens}><cylinderGeometry args={[0.105, 0.105, 0.012, 28]} /></mesh>
        </group>
      ))}
      {hl > 0.05 && <pointLight position={[x + 0.6, 3.98, 0]} intensity={hl * 4} distance={10} color="#fff2d8" />}
      {/* grab rails each side of the screens and over the walkway door */}
      <Inst geo={UNIT_CYL} mat={rail} list={[
        ...[-1, 1].map((s) => rod([x + 0.07, 2.4, s * 1.34], [x + 0.07, 3.7, s * 1.34], 0.018)),
        ...[-1, 1].flatMap((s) => [rod([x, 2.4, s * 1.34], [x + 0.07, 2.4, s * 1.34], 0.015), rod([x, 3.7, s * 1.34], [x + 0.07, 3.7, s * 1.34], 0.015)]),
      ]} />
    </group>
  );
};

const noseGeo = (() => {
  const s = new THREE.Shape();
  const P: [number, number][] = [[NOSE.x0 - 0.02, BK.deck], [NOSE.x1, BK.deck], [NOSE.x1, 2.78], [NOSE.x1 - 0.28, NOSE.y1], [NOSE.x0 - 0.02, NOSE.y1 + 0.1]];
  P.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
  s.closePath();
  return bevelExtrude(s, NOSE.hw * 2, 0.06, 4);
})();

/** the low short hood ahead of the cab: marker lights, number board, toilet vent, door, sand fillers */
const ShortHood: React.FC<{ headlight: number; number: string }> = ({ headlight, number }) => {
  const paint = mat("bknose", ironM(RED, "bknose", 0.5, 0.3));
  const cream = mat("bkcream", ironM(CREAM, "bkcream", 0.5, 0.25));
  const board = mat(`bkboard${number}`, () => new THREE.MeshStandardMaterial({ map: canvasTex(`bkboard|${number}`, 512, 128, (g) => {
    g.fillStyle = "#121314"; g.fillRect(0, 0, 512, 128); g.strokeStyle = CREAM; g.lineWidth = 6; g.strokeRect(6, 6, 500, 116);
    if (number) { g.fillStyle = CREAM; g.font = "bold 84px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(number, 256, 68); }
  }), roughness: 0.5, metalness: 0.2 }));
  const marker = glowMat("bkmarker", "#e9e4d6", "#fff6dc", headlight * 0.6, 0.1, 0.1);
  const red = mat("bkmarkred", std("#6a0d0a", 0.15, 0.1));
  return (
    <group>
      <mesh geometry={noseGeo} material={paint} castShadow receiveShadow />
      {/* the cream band round the nose: two side strips and the front */}
      {[-1, 1].map((s) => <mesh key={s} position={[(NOSE.x0 + NOSE.x1) / 2, (BAND.y0 + BAND.y1) / 2, s * (NOSE.hw + 0.002)]} material={cream}><boxGeometry args={[NOSE.x1 - NOSE.x0, BAND.y1 - BAND.y0, 0.006]} /></mesh>)}
      <mesh position={[NOSE.x1 + 0.002, (BAND.y0 + BAND.y1) / 2, 0]} material={cream}><boxGeometry args={[0.006, BAND.y1 - BAND.y0, NOSE.hw * 2]} /></mesh>
      {/* the nose door, its seam and handle */}
      <mesh position={[NOSE.x1 + 0.006, 2.4, 0.45]} material={mat("bkseam", std("#1a1a1a", 0.8, 0.2))}><boxGeometry args={[0.006, 0.7, 0.62]} /></mesh>
      <mesh position={[NOSE.x1 + 0.01, 2.4, 0.45]} material={paint}><boxGeometry args={[0.008, 0.68, 0.6]} /></mesh>
      {/* hazard chevrons across the foot of the nose, the emblem beside the door */}
      <mesh position={[NOSE.x1 + 0.016, 1.9, 0]} rotation-y={Math.PI / 2} material={mat("bkhaznose", () => finish(new THREE.MeshStandardMaterial({ map: hazardTex(), roughness: 0.6, metalness: 0.2 }), "paint"))}><planeGeometry args={[NOSE.hw * 2, 0.3]} /></mesh>
      <mesh position={[NOSE.x1 + 0.014, 2.32, -0.45]} rotation-y={Math.PI / 2} material={mat("bkemblem", () => { const m = new THREE.MeshStandardMaterial({ map: canvasTex("bkemb", 256, 256, (g) => { g.fillStyle = RED; g.fillRect(0, 0, 256, 256); emblem(g, 128, 128, 120); }), roughness: 0.5, metalness: 0.15 }); return m; })}><planeGeometry args={[0.36, 0.36]} /></mesh>
      <mesh position={[NOSE.x1 + 0.03, 2.4, 0.2]} material={mat("bklatch", () => chrome("#c9cdd0"))}><BevelGeometry args={[0.03, 0.14, 0.03]} /></mesh>
      {/* the number board on the nose front, in a thin frame */}
      <mesh position={[NOSE.x1 + 0.012, 2.7, -0.4]} rotation-y={Math.PI / 2} material={board}><planeGeometry args={[0.6, 0.13]} /></mesh>
      <mesh position={[NOSE.x1 + 0.006, 2.7, -0.4]} material={mat("bkhlhouse", ironM("#1b1c1d", "bkhl", 0.5, 0.4))}><boxGeometry args={[0.012, 0.16, 0.64]} /></mesh>
      {/* marker lights at the nose corners: a white and a red lens in a cup */}
      {[-1, 1].map((s) => (
        <group key={s} position={[NOSE.x1 + 0.02, 2.55, s * 0.78]}>
          <mesh geometry={LAMPCUP} scale={[0.6, 0.55, 0.55]} material={mat("bkcup2", ironM("#1b1c1d", "bkmk", 0.5, 0.4))} castShadow />
          <mesh position={[0.045, 0, 0]} rotation-z={Math.PI / 2} material={s > 0 ? red : marker}><cylinderGeometry args={[0.06, 0.06, 0.01, 20]} /></mesh>
        </group>
      ))}
      {/* the sand filler caps on the deck */}
      {[-1, 1].map((s) => <mesh key={s} geometry={CAP} position={[NOSE.x1 + 0.22, BK.deck, s * 1.2]} material={mat("bkcap", std("#222", 0.5, 0.5))} />)}
    </group>
  );
};

/** the long hood's No. 2 end: twin headlights, marker lights, grab rails, number board */
const RearEnd: React.FC<{ headlight: number }> = ({ headlight }) => {
  const face = mat("bkradface", () => finish(new THREE.MeshStandardMaterial({ map: faceTex("radf", RAD, (g, col, row) => {
    // the end door with its seam
    g.strokeStyle = "rgba(20,8,6,0.7)"; g.lineWidth = 5; g.strokeRect(col(-0.38), row(1.85), col(0.38) - col(-0.38), row(3.55) - row(1.85));
    streaks(g, "rfs", col(-1.2), col(1.2) - col(-1.2), row(4.0), -260, 22, "rgba(30,22,16,0.45)");
    // yellow-and-black chevrons across the end, low down
    g.save(); g.beginPath(); g.rect(0, row(1.76), 1024, row(2.12) - row(1.76)); g.clip();
    g.fillStyle = "#e3b322"; g.fillRect(0, row(1.76), 1024, row(2.12) - row(1.76));
    g.fillStyle = "#141414";
    for (let i = -6; i < 16; i++) { const x = 512 + i * 70; g.beginPath(); g.moveTo(x, row(1.76)); g.lineTo(x + 35, row(1.76)); g.lineTo(x + (i < 0 ? -45 : 115) , row(2.12)); g.lineTo(x + (i < 0 ? -80 : 80), row(2.12)); g.closePath(); g.fill(); }
    g.restore();
    emblem(g, col(-0.85), row(3.0), 46);
  }), roughness: 0.45, metalness: 0.15, side: THREE.DoubleSide }), "paint"));
  const lens = glowMat("bklens", "#f4f1e8", "#fff2cf", headlight, 0.05, 0.1);
  const rail = mat("bkgrab", ironM(CREAM, "bkgrab", 0.5, 0.4));
  const x = RAD.x0;
  return (
    <group>
      <mesh geometry={capGeo("radback", RAD)} position={[x, 0, 0]} rotation-y={-Math.PI / 2} material={face} castShadow receiveShadow />
      <mesh geometry={capGeo("radfront", RAD)} position={[RAD.x1, 0, 0]} rotation-y={Math.PI / 2} material={face} />
      <mesh position={[x - 0.08, 3.85, 0]} material={mat("bkhlhouse", ironM("#1b1c1d", "bkhl", 0.5, 0.4))} castShadow><BevelGeometry args={[0.16, 0.3, 0.72]} radius={0.04} /></mesh>
      {[-0.19, 0.19].map((z) => (
        <group key={z} position={[x - 0.12, 3.85, z]} rotation-y={Math.PI}>
          <mesh geometry={LAMPCUP} material={mat("bkcup", () => chrome("#c9cdd1"))} castShadow />
          <mesh position={[0.07, 0, 0]} rotation-z={Math.PI / 2} material={lens}><cylinderGeometry args={[0.105, 0.105, 0.012, 28]} /></mesh>
        </group>
      ))}
      {[-1, 1].map((s) => (
        <group key={s} position={[x - 0.02, 2.6, s * 1.05]} rotation-y={Math.PI}>
          <mesh geometry={LAMPCUP} scale={[0.6, 0.55, 0.55]} material={mat("bkcup2", ironM("#1b1c1d", "bkmk", 0.5, 0.4))} castShadow />
          <mesh position={[0.045, 0, 0]} rotation-z={Math.PI / 2} material={s > 0 ? mat("bkmarkred", std("#6a0d0a", 0.15, 0.1)) : glowMat("bkmarker", "#e9e4d6", "#fff6dc", 0, 0.1, 0.1)}><cylinderGeometry args={[0.06, 0.06, 0.01, 20]} /></mesh>
        </group>
      ))}
      <Inst geo={UNIT_CYL} mat={rail} list={[
        ...[-0.55, 0.55].map((z) => rod([x - 0.07, 2.0, z], [x - 0.07, 3.4, z], 0.018)),
        ...[-0.55, 0.55].flatMap((z) => [rod([x, 2.0, z], [x - 0.07, 2.0, z], 0.015), rod([x, 3.4, z], [x - 0.07, 3.4, z], 0.015)]),
      ]} />
    </group>
  );
};

/** the walkway deck, its edge, the sole bars and the handrails all round */
const Deck: React.FC = () => {
  const cheq = mat("bkcheqm", () => finish(new THREE.MeshStandardMaterial({ map: chequerTex(), roughness: 0.7, metalness: 0.5 }), "metal"));
  const frame = mat("bkframe", ironM(FRAMEC, "bkframe", 0.7, 0.35));
  const edge = mat("bkedge", ironM("#d3b54a", "bkedge", 0.55, 0.3));
  const rail = mat("bkrail", ironM(CREAM, "bkrailp", 0.5, 0.4));
  const posts: Tf[] = [], rails: Tf[] = [];
  const top = BK.deck + 1.02, mid = BK.deck + 0.52;
  [-1, 1].forEach((s) => {
    const z = s * 1.49;
    const xsA = [-10.12, -9.0, -7.7, -6.4, -5.1, -3.8, -2.5, -1.2, 0.1, 1.4, 2.7, 4.0, 5.25];
    const xsB = [8.05, 9.1, 10.12];
    [xsA, xsB].forEach((xs) => {
      xs.forEach((x) => posts.push(rod([x, BK.deck, z], [x, top, z], 0.02)));
      rails.push(rod([xs[0]!, top, z], [xs[xs.length - 1]!, top, z], 0.021));
      rails.push(rod([xs[0]!, mid, z], [xs[xs.length - 1]!, mid, z], 0.017));
    });
    // the end railings across, open in the middle
    [-10.12, 10.12].forEach((x) => {
      posts.push(rod([x, BK.deck, s * 0.55], [x, top, s * 0.55], 0.02));
      rails.push(rod([x, top, z], [x, top, s * 0.55], 0.021));
      rails.push(rod([x, mid, z], [x, mid, s * 0.55], 0.017));
    });
  });
  const L = 2 * BK.end;
  return (
    <group>
      <mesh position={[0, BK.deck - 0.012, 0]} material={cheq} receiveShadow castShadow><boxGeometry args={[L - 0.02, 0.024, BK.width]} /></mesh>
      {/* the sole bars: deep channels along each side, and the walkway's yellow edge */}
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh position={[0, (BK.sillLo + BK.deck) / 2 - 0.012, s * (BK.width / 2 - 0.06)]} material={frame} castShadow receiveShadow><BevelGeometry args={[L, BK.deck - BK.sillLo - 0.024, 0.12]} radius={0.015} /></mesh>
          <mesh position={[0, BK.deck - 0.03, s * (BK.width / 2 + 0.002)]} material={edge}><boxGeometry args={[L, 0.06, 0.006]} /></mesh>
        </group>
      ))}
      <mesh position={[0, (BK.sillLo + BK.deck) / 2, 0]} material={frame} castShadow><boxGeometry args={[L - 0.1, BK.deck - BK.sillLo - 0.05, BK.width - 0.3]} /></mesh>
      <Inst geo={UNIT_CYL} mat={rail} list={posts} />
      <Inst geo={UNIT_CYL} mat={rail} list={rails} />
    </group>
  );
};

const tankGeo = (() => {
  const s = new THREE.Shape();
  const hw = 1.22, y0 = 0.58, y1 = BK.sillLo, c = 0.32;
  s.moveTo(-hw + c, y0); s.lineTo(hw - c, y0); s.quadraticCurveTo(hw, y0, hw, y0 + c); s.lineTo(hw, y1 - 0.05); s.lineTo(hw - 0.05, y1); s.lineTo(-hw + 0.05, y1); s.lineTo(-hw, y1 - 0.05); s.lineTo(-hw, y0 + c); s.quadraticCurveTo(-hw, y0, -hw + c, y0);
  const g = bevelExtrude(s, 6.6, 0.05, 3);
  g.rotateY(Math.PI / 2);
  return { g, shape: s };
})();
const tankRib = (() => { const g = bevelExtrude(tankGeo.shape, 0.05, 0.01, 1); g.rotateY(Math.PI / 2); g.scale(1, 1.0, 1.012); return g; })();

/** the fuel tank between the bogies, the main reservoirs and the battery box */
const Underframe: React.FC = () => {
  const tankM = mat("bktank", () => finish(new THREE.MeshStandardMaterial({ map: canvasTex("bktanktex", 1024, 512, (g) => {
    g.fillStyle = "#2c2c2d"; g.fillRect(0, 0, 1024, 512);
    dots(g, "tk", 0, 0, 1024, 512, 6000, ["rgba(0,0,0,0.6)", "rgba(255,255,255,0.3)"], 0.6, 1.6, 0.15);
    streaks(g, "tkf", 0, 1024, 0, 380, 60, "rgba(20,16,12,0.55)");
    dots(g, "tkd", 0, 300, 1024, 212, 400, ["#4a3a2c", "#2a2218", "#6a5a48"], 2, 8, 0.45);
  }), roughness: 0.55, metalness: 0.35 }), "paint"));
  const rib = mat("bkrib", ironM("#262626", "bkrib", 0.6, 0.4));
  const res = mat("bkres", ironM("#3a3c3e", "bkres", 0.55, 0.4));
  const strap = mat("bkstrap", std("#1c1c1c", 0.6, 0.5));
  const metal = mat("bkgaugem", () => steel("#9a9ea2"));
  return (
    <group>
      <mesh geometry={tankGeo.g} material={tankM} castShadow receiveShadow />
      {[-3.0, -1.5, 0, 1.5, 3.0].map((x) => <mesh key={x} geometry={tankRib} position={[x, 0, 0]} material={rib} castShadow />)}
      {/* filler caps and the gauge on each side, the drain plug underneath */}
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh geometry={CAP} position={[-2.2, 1.16, s * 1.2]} rotation-x={s * Math.PI / 2} material={metal} castShadow />
          <mesh position={[-2.2, 1.16, s * 1.23]} rotation-x={Math.PI / 2} material={mat("bkcapring", std("#c9a320", 0.5, 0.4))}><torusGeometry args={[0.13, 0.015, 8, 24]} /></mesh>
          <mesh position={[2.1, 1.0, s * 1.23]} rotation-x={Math.PI / 2} material={metal}><cylinderGeometry args={[0.1, 0.1, 0.04, 24]} /></mesh>
          <mesh position={[2.1, 1.0, s * 1.255]} rotation-x={Math.PI / 2} material={mat("bkdial", std("#efeadc", 0.3, 0))}><cylinderGeometry args={[0.08, 0.08, 0.01, 24]} /></mesh>
        </group>
      ))}
      <mesh position={[0, 0.56, 0]} material={metal}><cylinderGeometry args={[0.05, 0.05, 0.05, 6]} /></mesh>
      {/* the main reservoirs along the tank top, with straps */}
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh geometry={RESERVOIR} position={[0, 1.18, s * 1.38]} scale={[5.4, 0.15, 0.15]} material={res} castShadow />
          {[-2.0, 0, 2.0].map((x) => <mesh key={x} position={[x, 1.18, s * 1.38]} rotation-z={Math.PI / 2} material={strap}><torusGeometry args={[0.155, 0.012, 6, 20]} /></mesh>)}
        </group>
      ))}
      {/* the battery box under the cab */}
      <mesh position={[4.0, 1.18, -0.6]} material={rib} castShadow><BevelGeometry args={[0.5, 0.36, 1.1]} radius={0.03} /></mesh>
    </group>
  );
};

// ---- smoke, sand and sparks ------------------------------------------------------------------------------------

const smokeMat = (o: number, dark: boolean) => mat(`bksmoke${q(o, 20)}${dark}`, () => new THREE.MeshStandardMaterial({ color: dark ? "#2f2c2a" : "#6e6b68", roughness: 1, metalness: 0, transparent: true, opacity: q(o, 20), depthWrite: false }));
/** exhaust from the stack: puffs that rise, swell, drift back and fade; `k` 0..1 how much (notch) */
const Smoke: React.FC<{ k: number; t: number; drift: number }> = ({ k, t, drift }) => {
  if (k <= 0.01) return null;
  const n = 14;
  const out: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const cyc = t * (0.55 + k * 0.5) + i / n;
    const age = cyc % 1, gen = Math.floor(cyc);
    const seed = `bkpf${i}-${gen}`;
    const s = 0.35 + age * (1.5 + k * 1.3);
    const p: V3 = [BK.stack[0] - age * drift + (random(seed) - 0.5) * 0.4 * age, BK.stack[1] + 0.1 + age * (3.2 + k * 2) - age * age * 0.8, (random(`${seed}z`) - 0.5) * age * 1.2];
    const o = k * (1 - age) * (age < 0.1 ? age / 0.1 : 1) * 0.55;
    if (o < 0.02) continue;
    out.push(
      <group key={i} position={p}>
        <mesh geometry={PUFF} scale={[s, s * 0.85, s]} material={smokeMat(o, age < 0.4)} />
        <mesh geometry={PUFF} position={[s * 0.35, s * 0.15, s * 0.1]} scale={s * 0.7} material={smokeMat(o * 0.8, age < 0.4)} />
      </group>,
    );
  }
  return <group>{out}</group>;
};

/** wheelslip at the leading axle of each bogie: sand falling into the nip, sparks flung back along the rail */
const SlipFx: React.FC<{ k: number; t: number; dir: number }> = ({ k, t, dir }) => {
  if (k < 0.04) return null;
  const sparks: Tf[] = [], sand: Tf[] = [];
  let w = 0;
  [-BK.bogieX, BK.bogieX].forEach((bx) => [-1, 1].forEach((s) => {
    w++;
    const ax = bx + dir * BK.axles[2];
    const nip: V3 = [ax + dir * 0.06, BK.railTop + 0.01, s * 0.84];
    for (let i = 0; i < 12; i++) {
      const seed = `bksl${w}-${i}`;
      const cyc = t * 2.2 + random(seed);
      const age = cyc % 1;
      if (random(`${seed}on${Math.floor(cyc)}`) > k) continue;
      const v = 2 + random(`${seed}v`) * 3;
      const tt = age * 0.3;
      const vx = -dir * (0.7 + random(`${seed}x`) * 0.6), vy = 0.3 + random(`${seed}y`) * 0.9, vz = s * (random(`${seed}z`) - 0.3) * 0.6;
      const p: V3 = [nip[0] + vx * v * tt, Math.max(BK.railTop, nip[1] + vy * v * tt - 4.9 * tt * tt), nip[2] + vz * v * tt];
      const d = new THREE.Vector3(vx, vy - 9.8 * tt, vz).normalize();
      const e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d));
      const sz = 0.016 * (1 - age * 0.6);
      sparks.push({ p, r: [e.x, e.y, e.z], s: [sz, 0.07 + 0.1 * (1 - age), sz] });
    }
    // sand: grains from the pipe mouth to the rail
    const mouth: V3 = [bx + dir * 2.47, 0.28, s * 0.86];
    for (let i = 0; i < 26; i++) {
      const a = (t * 3 + i / 26) % 1;
      const j = random(`bksd${w}${i}`);
      sand.push({ p: [mouth[0] + (nip[0] - mouth[0]) * a + (j - 0.5) * 0.04, mouth[1] + (nip[1] - mouth[1]) * a, mouth[2] + (nip[2] - mouth[2]) * a + (random(`bksz${w}${i}`) - 0.5) * 0.05], s: [0.012, 0.012, 0.012] });
    }
  }));
  return (
    <group>
      <Inst geo={UNIT_BOX} mat={basic("#ffc35a", 1, true)} list={sparks} shadow={false} />
      <Inst geo={PUFF} mat={mat("bksandgrain", std("#c8aa72", 1, 0))} list={sand} shadow={false} />
      {[-BK.bogieX, BK.bogieX].map((bx) => [-1, 1].map((s) => (
        <mesh key={`${bx}${s}`} position={[bx + dir * BK.axles[2] + dir * 0.06, BK.railTop + 0.03, s * 0.84]} material={basic("#ffb347", 0.5 * k, true)}><sphereGeometry args={[0.05 + 0.04 * k, 10, 8]} /></mesh>
      )))}
    </group>
  );
};

// ---- the locomotive --------------------------------------------------------------------------------------------

/** from the banker's headstock to a coupled wagon's end beam */
const JOIN_GAP = BK.coupler - BK.end + 5.36 - 4.92;

export type BankerProps = {
  /** the engine's centre along the track, and across it */
  x?: number;
  z?: number;
  /** 0: the cab faces +x; Math.PI: it faces -x */
  heading?: number;
  /** metres rolled (turns the wheels; default: `x`) */
  dist?: number;
  /** wheelslip 0..1: the wheels spin faster than the train moves, sand falls, sparks fly at the rail */
  slip?: number;
  /** which way the train is being pushed along the engine's own x (+1 toward the cab, -1 toward the long hood) */
  push?: number;
  /** 0 released .. 1 the blocks clamped, glowing hot */
  brake?: number;
  /** exhaust from the stack, 0..1 (idle haze .. full notch) */
  smoke?: number;
  headlight?: number;
  /** the running number on the sides and the number board (a prop; empty leaves them blank) */
  number?: string;
  /** seconds for the smoke, fans and slip (default the composition's frame / 30) */
  t?: number;
  /** a wagon coupled at the cab end (+1), the long-hood end (-1) or both (2): its brake hoses are joined across */
  coupled?: number;
};

export const Banker: React.FC<BankerProps> = ({ x = 0, z = 0, heading = 0, dist, slip = 0, push = 1, brake = 0, smoke = 0.3, headlight = 1, number = "70427", t, coupled = 0 }) => {
  const frame = useCurrentFrame();
  const tt = t ?? frame / 30;
  const d = dist ?? x;
  const sl = clamp01(slip);
  const rot = -d / BK.wheelR - push * sl * tt * 14;
  const hood = mat(`bkhoodm|${number}`, () => finish(new THREE.MeshStandardMaterial({ map: hoodTex(number), roughness: 0.45, metalness: 0.15, side: THREE.DoubleSide }), "paint"));
  const rad = mat("bkradm", () => finish(new THREE.MeshStandardMaterial({ map: radTex(), roughness: 0.45, metalness: 0.15, side: THREE.DoubleSide }), "paint"));
  const cab = mat(`bkcabm|${number}`, () => finish(new THREE.MeshStandardMaterial({ map: cabTex(number), roughness: 0.45, metalness: 0.15, side: THREE.DoubleSide }), "paint"));
  const cabBack = mat("bkcabback", () => finish(new THREE.MeshStandardMaterial({ map: faceTex("cabb", CAB), roughness: 0.45, metalness: 0.15, side: THREE.DoubleSide }), "paint"));
  const glass = glassM();
  const gasket = mat("bkgasket", () => rubber("#16171a"));
  return (
    <group position={[x, 0, z]} rotation-y={heading}>
      <mesh geometry={loftGeo("hood", HOOD)} material={hood} castShadow receiveShadow />
      <mesh geometry={loftGeo("rad", RAD)} material={rad} castShadow receiveShadow />
      <mesh geometry={loftGeo("cab", CAB)} material={cab} castShadow receiveShadow />
      <mesh geometry={capGeo("cabback", CAB)} position={[CAB.x0, 0, 0]} rotation-y={-Math.PI / 2} material={cabBack} castShadow />
      {/* the cab side windows: glass, rubber frame, the sliding sash's centre bar */}
      {[-1, 1].map((s) => (
        <group key={s} position={[6.95, 3.29, s * (CAB.hw + 0.004)]}>
          <mesh material={glass}><boxGeometry args={[1.46, 0.7, 0.01]} /></mesh>
          {[[0, 0.37, 1.56, 0.05], [0, -0.37, 1.56, 0.05], [-0.755, 0, 0.05, 0.78], [0.755, 0, 0.05, 0.78], [0.05, 0, 0.04, 0.7]].map(([cx, cy, w, h], i) => (
            <mesh key={i} position={[cx!, cy!, s * 0.015]} material={gasket} castShadow><BevelGeometry args={[w!, h!, 0.035]} /></mesh>
          ))}
          {/* the grab rail beside the cab door */}
          <mesh position={[-1.25, -0.55, s * 0.06]} material={mat("bkgrab", ironM(CREAM, "bkgrab", 0.5, 0.4))}><cylinderGeometry args={[0.018, 0.018, 1.2, 10]} /></mesh>
        </group>
      ))}
      <CabFront headlight={headlight} />
      <ShortHood headlight={headlight} number={number} />
      <RearEnd headlight={headlight * 0.4} />
      <SideGear />
      <RoofGear fanSpin={tt * 9} />
      <Deck />
      <Underframe />
      <EndGear e={1} joined={coupled === 1 || coupled === 2 ? JOIN_GAP : 0} />
      <EndGear e={-1} joined={coupled === -1 || coupled === 2 ? JOIN_GAP : 0} />
      {[9.85, -9.85].map((sx) => [-1, 1].map((s) => <Steps key={`${sx}${s}`} x={sx} s={s} />))}
      {[BK.bogieX, -BK.bogieX].map((bx) => <Bogie key={bx} bx={bx} rot={rot} brake={brake} lead={Math.sign(bx)} />)}
      <Smoke k={clamp01(smoke)} t={tt} drift={1.5 + push * 1.5} />
      <SlipFx k={sl} t={tt} dir={push} />
    </group>
  );
};
/** the banker's coupler face toward +x (cab end) or -x (long-hood end) for an engine at x with heading 0 */
export const bankerCoupler = (x: number, side: 1 | -1) => x + side * BK.coupler;

// ---- the wagons ------------------------------------------------------------------------------------------------

export type WagonKind = "boxn" | "bcn";
/** the wagons' proportions: half length over couplers, body half length and height, bogie centres */
export const WAGON: Record<WagonKind, { half: number; body: number; top: number; bogie: number; hw: number }> = {
  boxn: { half: 5.36, body: 4.9, top: 3.43, bogie: 3.26, hw: 1.6 },
  bcn: { half: 7.53, body: 7.05, top: 4.2, bogie: 5.0, hw: 1.6 },
};
const W_FLOOR = 1.28;
const LUMP = new THREE.DodecahedronGeometry(1, 0);
const W_WR = 0.5;
const W_AXLE = BK.railTop + W_WR;

const casnubGeo = (() => {
  const s = new THREE.Shape();
  const P: [number, number][] = [[-1.22, 0.78], [-1.0, 0.86], [-0.72, 0.62], [-0.45, 0.58], [0.45, 0.58], [0.72, 0.62], [1.0, 0.86], [1.22, 0.78], [1.22, 0.92], [0.95, 1.02], [0.5, 1.12], [-0.5, 1.12], [-0.95, 1.02], [-1.22, 0.92]];
  P.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
  s.closePath();
  const h = new THREE.Path(); h.moveTo(-0.33, 0.66); h.lineTo(0.33, 0.66); h.lineTo(0.33, 1.02); h.lineTo(-0.33, 1.02); h.closePath(); s.holes.push(h);
  return bevelExtrude(s, 0.16, 0.015, 2);
})();

/** a three-piece freight bogie: cast side frames, spring nests, bolster, two axles */
const Casnub: React.FC<{ bx: number; rot: number }> = ({ bx, rot }) => {
  const cast = mat("bkcasnub", ironM("#2c2a27", "bkcas", 0.75, 0.4));
  const wheelM = mat("bkwheel", std("#47484a", 0.5, 0.75, "metal"));
  const tread = mat("bktread", () => steel("#c4c7ca"));
  const springM = mat("bkspring", std("#7c848c", 0.42, 0.7, "metal"));
  const springs: Tf[] = [];
  [-1, 1].forEach((s) => [-0.2, 0, 0.2].forEach((o) => [-0.07, 0.07].forEach((oz) => springs.push({ p: [bx + o, 0.775, s * 1.0 + oz], s: [0.12, 0.2, 0.12] }))));
  return (
    <group>
      {[-1, 1].map((s) => <mesh key={s} geometry={casnubGeo} position={[bx, 0, s * 1.0]} material={cast} castShadow receiveShadow />)}
      <mesh position={[bx, 0.98, 0]} material={cast} castShadow><BevelGeometry args={[0.42, 0.22, 2.3]} radius={0.04} /></mesh>
      <mesh position={[bx, 1.12, 0]} material={cast}><cylinderGeometry args={[0.26, 0.26, 0.06, 24]} /></mesh>
      {[-0.95, 0.95].map((dx) => (
        <group key={dx}>
          <mesh position={[bx + dx, W_AXLE, 0]} rotation-x={Math.PI / 2} material={tread} castShadow><cylinderGeometry args={[0.08, 0.08, 2.1, 14]} /></mesh>
          {[-1, 1].map((s) => (
            <group key={s} position={[bx + dx, W_AXLE, s * WHEEL_Z]} scale={[W_WR / BK.wheelR, W_WR / BK.wheelR, s]} rotation-z={rot}>
              <mesh geometry={WHEEL} material={wheelM} castShadow receiveShadow />
            </group>
          ))}
          {[-1, 1].map((s) => (
            <group key={s}>
              <mesh position={[bx + dx, W_AXLE + 0.04, s * 1.0]} material={cast} castShadow><BevelGeometry args={[0.28, 0.24, 0.2]} /></mesh>
              <mesh position={[bx + dx, W_AXLE, s * 1.1]} rotation-x={Math.PI / 2} material={mat("bkabcover", std("#565a5d", 0.45, 0.7, "metal"))}><cylinderGeometry args={[0.1, 0.1, 0.04, 20]} /></mesh>
            </group>
          ))}
        </group>
      ))}
      {/* brake beams with their shoes, between the axles */}
      {[-1, 1].map((e) => (
        <group key={e}>
          <mesh position={[bx + e * 0.36, W_AXLE - 0.05, 0]} rotation-x={Math.PI / 2} material={mat("bkbeam", std("#2a2a2a", 0.6, 0.5))} castShadow><cylinderGeometry args={[0.035, 0.035, 1.9, 10]} /></mesh>
          {[-1, 1].map((s) => <mesh key={s} geometry={blockGeo(W_WR + 0.004, 0.05)} position={[bx + e * 0.95, W_AXLE, s * WHEEL_Z]} rotation-y={e > 0 ? Math.PI : 0} material={mat("bkwblock", () => rubber("#1d1b19"))} />)}
        </group>
      ))}
      <Inst geo={SPRING} mat={springM} list={springs} />
    </group>
  );
};

function wagonSideTex(kind: WagonKind, seed: string): THREE.CanvasTexture {
  return canvasTex(`bkwag|${kind}|${seed}`, 2048, 512, (g) => {
    const base = kind === "boxn" ? "#6a3322" : "#5a3a2a";
    g.fillStyle = base; g.fillRect(0, 0, 2048, 512);
    dots(g, `${seed}a`, 0, 0, 2048, 512, 120, ["#7c4430", "#4f2618", "#8a5a3a", "#3a2016"], 20, 90, 0.28);
    dots(g, `${seed}b`, 0, 0, 2048, 512, 9000, ["rgba(0,0,0,0.5)", "rgba(255,220,190,0.3)"], 0.6, 1.5, 0.18);
    // rust runs from the top edge, ore dust low down, scuffs
    streaks(g, `${seed}r`, 0, 2048, 0, 380, 140, "rgba(130,62,24,0.6)");
    dots(g, `${seed}rp`, 0, 0, 2048, 512, 160, ["#8a4a22", "#a35a28", "#5a2a16"], 8, 36, 0.55);
    // weld seams between the side sheets
    for (let x = 0; x < 2048; x += 205) { g.fillStyle = "rgba(30,14,8,0.6)"; g.fillRect(x, 0, 3, 512); g.fillStyle = "rgba(255,200,160,0.15)"; g.fillRect(x + 4, 0, 2, 512); }
    const grd = g.createLinearGradient(0, 512, 0, 300);
    grd.addColorStop(0, "rgba(80,40,26,0.7)"); grd.addColorStop(1, "rgba(80,40,26,0)");
    g.fillStyle = grd; g.fillRect(0, 300, 2048, 212);
    dots(g, `${seed}s`, 0, 0, 2048, 512, 260, ["#9a8a7a", "#2a1a10"], 1, 4, 0.6);
    // the blank stencil panels and the white end band
    g.fillStyle = "rgba(236,232,220,0.85)"; g.fillRect(220, 320, 220, 110); g.fillRect(1600, 320, 220, 110);
    g.fillStyle = base; g.fillRect(232, 332, 196, 86); g.fillRect(1612, 332, 196, 86);
    g.fillStyle = "rgba(236,232,220,0.85)"; g.fillRect(0, 470, 2048, 10);
  });
}

/** one wagon centred at x */
const Wagon: React.FC<{ x: number; kind: WagonKind; rot: number; load: number; seed: string }> = ({ x, kind, rot, load, seed }) => {
  const W = WAGON[kind];
  const side = mat(`bkwside|${kind}|${seed}`, () => finish(new THREE.MeshStandardMaterial({ map: wagonSideTex(kind, seed), roughness: 0.75, metalness: 0.25, side: THREE.DoubleSide }), "paint"));
  const steelM = mat(`bkwsteel|${kind}`, ironM(kind === "boxn" ? "#7a3d26" : "#6a4430", `bkws${kind}`, 0.7, 0.35));
  const inner = mat("bkwinner", std("#3a2218", 0.95, 0.2));
  const frame = mat("bkframe", ironM(FRAMEC, "bkframe", 0.7, 0.35));
  const stan: Tf[] = [];
  const hatGeo = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-0.09, 0); s.lineTo(-0.05, 0.07); s.lineTo(0.05, 0.07); s.lineTo(0.09, 0); s.closePath();
    const g = bevelExtrude(s, 1, 0.006, 1); g.rotateX(Math.PI / 2); return g;
  }, []);
  const bodyH = W.top - W_FLOOR;
  const nS = kind === "boxn" ? 9 : 13;
  [-1, 1].forEach((s) => {
    for (let i = 0; i <= nS; i++) {
      const sx = -W.body + 0.15 + (i * (2 * W.body - 0.3)) / nS;
      if (kind === "bcn" && [3, 4, 9, 10].includes(i)) continue;
      stan.push({ p: [sx, W_FLOOR + bodyH / 2 - (kind === "bcn" ? 0.2 : 0), s * W.hw], r: [0, s > 0 ? 0 : Math.PI, 0], s: [1, kind === "bcn" ? bodyH - 0.5 : bodyH, 1] });
    }
  });
  [-1, 1].forEach((e) => [-0.9, -0.3, 0.3, 0.9].forEach((zz) => stan.push({ p: [e * W.body, W_FLOOR + bodyH / 2 - (kind === "bcn" ? 0.2 : 0), zz * W.hw * 0.95], r: [0, e > 0 ? Math.PI / 2 : -Math.PI / 2, 0], s: [1, kind === "bcn" ? bodyH - 0.5 : bodyH, 1] })));
  const box: Box = { x0: -W.body, x1: W.body, hw: W.hw, y0: W_FLOOR, y1: W.top, rc: 0.45 };
  const ore = useMemo(() => {
    if (kind !== "boxn") return null;
    const g = new THREE.PlaneGeometry(2 * W.body - 0.12, 2 * W.hw - 0.12, 60, 16);
    g.rotateX(-Math.PI / 2);
    const p = g.getAttribute("position");
    for (let i = 0; i < p.count; i++) {
      const px = p.getX(i), pz = p.getZ(i);
      const u = px / W.body, v = pz / W.hw;
      const heaps = Math.max(0, 1 - Math.abs(Math.sin(u * Math.PI * 1.5)) * 0.4);
      const h = (1 - v * v) * 0.55 * heaps + (random(`${seed}o${i}`) - 0.5) * 0.06;
      p.setY(i, W.top - 0.6 - (1 - clamp01(load)) * 1.4 + h * clamp01(load + 0.2));
    }
    g.computeVertexNormals();
    return g;
  }, [kind, seed, W.body, W.hw, W.top, load]);
  const lumps = useMemo(() => {
    if (kind !== "boxn" || load < 0.1) return [] as Tf[];
    const out: Tf[] = [];
    const pa = ore!.getAttribute("position");
    for (let i = 0; i < 520; i++) {
      const j = Math.floor(random(`${seed}lp${i}`) * pa.count);
      const sz = 0.05 + random(`${seed}ls${i}`) ** 2 * 0.16;
      out.push({ p: [pa.getX(j), pa.getY(j) + sz * 0.3, pa.getZ(j)], r: [random(`${seed}r1${i}`) * 3, random(`${seed}r2${i}`) * 3, 0], s: [sz, sz * 0.7, sz * 0.9] });
    }
    return out;
  }, [ore, kind, seed, load]);
  const oreM = mat("bkore", () => finish(new THREE.MeshStandardMaterial({ map: canvasTex("bkoretex", 512, 512, (g) => {
    g.fillStyle = "#5a2e22"; g.fillRect(0, 0, 512, 512);
    dots(g, "or", 0, 0, 512, 512, 4000, ["#3a1c14", "#7a4434", "#2a2420", "#8a5a48"], 1, 5, 0.7);
  }), roughness: 1, metalness: 0.1 }), "clay"));
  return (
    <group position={[x, 0, 0]}>
      {kind === "boxn" ? (
        <group>
          {/* the open box: side and end plates, inside faces, the top chord all round */}
          {[-1, 1].map((s) => (
            <group key={s}>
              <mesh position={[0, W_FLOOR + bodyH / 2, s * (W.hw - 0.01)]} rotation-y={s > 0 ? 0 : Math.PI} material={side} castShadow receiveShadow><planeGeometry args={[2 * W.body, bodyH]} /></mesh>
              <mesh position={[0, W_FLOOR + bodyH / 2, s * (W.hw - 0.03)]} rotation-y={s > 0 ? Math.PI : 0} material={inner}><planeGeometry args={[2 * W.body, bodyH]} /></mesh>
              <mesh position={[0, W.top, s * W.hw]} rotation-z={Math.PI / 2} material={steelM} castShadow><cylinderGeometry args={[0.055, 0.055, 2 * W.body + 0.1, 12]} /></mesh>
              <mesh position={[0, W_FLOOR + 0.04, s * (W.hw + 0.02)]} material={steelM} castShadow><BevelGeometry args={[2 * W.body, 0.14, 0.08]} /></mesh>
            </group>
          ))}
          {[-1, 1].map((e) => (
            <group key={e}>
              <mesh position={[e * W.body, W_FLOOR + bodyH / 2, 0]} rotation-y={e > 0 ? Math.PI / 2 : -Math.PI / 2} material={side} castShadow><planeGeometry args={[2 * W.hw, bodyH]} /></mesh>
              <mesh position={[e * W.body, W.top, 0]} rotation-x={Math.PI / 2} material={steelM} castShadow><cylinderGeometry args={[0.055, 0.055, 2 * W.hw + 0.1, 12]} /></mesh>
            </group>
          ))}
          {ore && <mesh geometry={ore} material={oreM} castShadow receiveShadow />}
          <Inst geo={LUMP} mat={mat("bklump", () => finish(new THREE.MeshStandardMaterial({ color: "#6a3527", roughness: 0.95, metalness: 0.15, flatShading: true }), "clay"))} list={lumps} />
          {/* spilled ore dust on the top chords and a dent or two in the sides */}
          {[-1, 1].map((s) => <mesh key={`d${s}`} position={[0, W.top + 0.05, s * W.hw]} material={oreM}><boxGeometry args={[2 * W.body - 0.3, 0.02, 0.1]} /></mesh>)}
          {/* the tippler's grab rail round each top corner */}
          {[-1, 1].map((e) => [-1, 1].map((s) => <mesh key={`${e}${s}`} position={[e * (W.body - 0.25), W.top - 0.4, s * (W.hw + 0.1)]} material={steelM}><torusGeometry args={[0.12, 0.015, 6, 14, Math.PI]} /></mesh>))}
        </group>
      ) : (
        <group>
          {/* the covered van: a lofted body with a curved roof, end walls, sliding doors on their tracks */}
          <mesh geometry={loftGeo(`bcn|${seed}`, box)} material={side} castShadow receiveShadow />
          {[-1, 1].map((e) => <mesh key={e} geometry={capGeo("bcncap", box)} position={[e * W.body, 0, 0]} rotation-y={e > 0 ? Math.PI / 2 : -Math.PI / 2} material={steelM} castShadow />)}
          {[-1, 1].map((s) => [-3.1, 3.1].map((dx) => (
            <group key={`${s}${dx}`}>
              <mesh position={[dx, W_FLOOR + 1.3, s * (W.hw + 0.06)]} material={steelM} castShadow><BevelGeometry args={[1.95, 2.35, 0.06]} radius={0.02} /></mesh>
              {[0.4, 1.3, 2.2].map((y) => <mesh key={y} position={[dx, W_FLOOR + y, s * (W.hw + 0.1)]} material={steelM}><BevelGeometry args={[1.9, 0.07, 0.04]} /></mesh>)}
              <mesh position={[dx, W_FLOOR + 1.3, s * (W.hw + 0.12)]} material={mat("bkdoorh", std("#1e1e1e", 0.6, 0.6))}><BevelGeometry args={[0.05, 0.4, 0.05]} /></mesh>
              <mesh position={[dx, W_FLOOR + 2.55, s * (W.hw + 0.07)]} material={frame}><BevelGeometry args={[4.2, 0.08, 0.07]} /></mesh>
            </group>
          )))}
          <mesh position={[0, W.top + 0.01, 0]} material={mat("bkrwalk", std("#3b2a22", 0.9, 0.2))}><boxGeometry args={[2 * W.body - 0.4, 0.02, 0.4]} /></mesh>
        </group>
      )}
      <Inst geo={hatGeo} mat={steelM} list={stan} />
      {/* the underframe: centre sill, the floor's edge, the brake cylinder and reservoir, the hand brake wheel */}
      <mesh position={[0, W_FLOOR - 0.12, 0]} material={frame} castShadow><BevelGeometry args={[2 * W.half - 0.5, 0.3, 0.5]} radius={0.03} /></mesh>
      <mesh position={[0, W_FLOOR - 0.02, 0]} material={frame} castShadow><boxGeometry args={[2 * W.body, 0.08, 2 * W.hw - 0.05]} /></mesh>
      <mesh geometry={RESERVOIR} position={[0.6, W_FLOOR - 0.45, 0.55]} scale={[1.1, 0.2, 0.2]} material={mat("bkres", ironM("#3a3c3e", "bkres", 0.55, 0.4))} castShadow />
      <mesh position={[-0.7, W_FLOOR - 0.38, -0.5]} rotation-z={Math.PI / 2} material={mat("bkbcyl", std("#45484c", 0.5, 0.6, "metal"))} castShadow><cylinderGeometry args={[0.15, 0.15, 0.4, 16]} /></mesh>
      <group position={[W.body + 0.04, W_FLOOR + 1.2, 1.0]} rotation-y={Math.PI / 2}>
        <mesh material={mat("bkhbw", std("#b8a03a", 0.5, 0.4))}><torusGeometry args={[0.22, 0.02, 8, 24]} /></mesh>
        {[0, 1, 2].map((i) => <mesh key={i} rotation-z={(i * Math.PI) / 3} material={mat("bkhbw", std("#b8a03a", 0.5, 0.4))}><boxGeometry args={[0.44, 0.02, 0.02]} /></mesh>)}
      </group>
      {[-1, 1].map((e) => (
        <group key={e} rotation-y={e > 0 ? 0 : Math.PI}>
          <mesh position={[W.body + 0.02, W_FLOOR - 0.1, 0]} material={frame} castShadow><BevelGeometry args={[0.1, 0.42, 2 * W.hw]} /></mesh>
          <group position={[W.half - 0.32, 0, 0]}><Coupler y={BK.couplerY} lever={1.3} /></group>
          <group position={[W.body + 0.06, 0, 0]} scale={[1, 0.95, 0.9]}><Hoses /></group>
        </group>
      ))}
      {[-W.bogie, W.bogie].map((bx) => <Casnub key={bx} bx={bx} rot={rot} />)}
    </group>
  );
};

/** where wagon i of a rake starts from the coupler face `from` and runs in `dir` (+1 or -1) */
export function rakeWagonX(from: number, i: number, kinds: WagonKind[], dir = 1): number {
  let off = 0;
  for (let k = 0; k < i; k++) off += 2 * WAGON[kinds[k % kinds.length]!].half;
  return from + dir * (off + WAGON[kinds[i % kinds.length]!].half);
}
/** the length of a rake over its couplers */
export function rakeLength(n: number, kinds: WagonKind[]): number {
  let off = 0;
  for (let k = 0; k < n; k++) off += 2 * WAGON[kinds[k % kinds.length]!].half;
  return off;
}

/** a rake of wagons coupled together, starting at the coupler face `from` and running in `dir` */
export const Rake: React.FC<{ from: number; dir?: number; n?: number; kind?: WagonKind | WagonKind[]; dist?: number; load?: number; z?: number }> = ({
  from, dir = 1, n = 4, kind = "boxn", dist = 0, load = 1, z = 0,
}) => {
  const kinds = Array.isArray(kind) ? kind : [kind];
  const rot = -dist / W_WR;
  return (
    <group position={[0, 0, z]}>
      {Array.from({ length: n }, (_, i) => (
        <Wagon key={i} x={rakeWagonX(from, i, kinds, dir)} kind={kinds[i % kinds.length]!} rot={rot} load={load} seed={`w${i % 3}`} />
      ))}
    </group>
  );
};

// ---- the line

/** a ballast bed for the ghat line (lay `Rails` on it): a trapezoid section (3.8 m top, slopes down to 6.4 m) carried along the line, deep enough to sit in the ground */
export const GhatBed: React.FC<{ x0?: number; x1?: number; seed?: string }> = ({ x0: X0 = -30, x1: X1 = 30, seed = "gb" }) => {
  const geo = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-3.6, -1.6); s.lineTo(3.6, -1.6); s.lineTo(3.2, -0.5); s.lineTo(1.9, 0.04); s.lineTo(-1.9, 0.04); s.lineTo(-3.2, -0.5); s.closePath();
    const g = bevelExtrude(s, X1 - X0, 0.04, 2);
    g.rotateY(Math.PI / 2);
    return g;
  }, [X0, X1]);
  const m = useMemo(() => new THREE.MeshStandardMaterial({ map: dirtMap([60, 4]), color: "#8f8a84", roughness: 1 }), []);
  const stoneM = useMemo(() => new THREE.MeshStandardMaterial({ color: "#7b7670", roughness: 0.95, flatShading: true }), []);
  const stone = useMemo(() => new THREE.DodecahedronGeometry(1, 0), []);
  const ref = useRef<THREE.InstancedMesh>(null);
  const N = 2600;
  useLayoutEffect(() => {
    const im = ref.current;
    if (!im) return;
    const o = new THREE.Object3D();
    for (let i = 0; i < N; i++) {
      const x = X0 + random(`${seed}bs${i}`) * (X1 - X0);
      const side = random(`bss${i}`) > 0.5 ? 1 : -1;
      const u = random(`bsu${i}`);
      const z = side * (1.3 + u * 1.9);
      const y = Math.abs(z) < 1.9 ? 0.05 : 0.04 - (Math.abs(z) - 1.9) * (0.54 / 1.3);
      const k = 0.03 + random(`bsk${i}`) * 0.04;
      o.position.set(x, y + k * 0.3, z);
      o.rotation.set(random(`r1${i}`) * 3, random(`r2${i}`) * 3, 0);
      o.scale.set(k, k * 0.7, k);
      o.updateMatrix();
      im.setMatrixAt(i, o.matrix);
      im.setColorAt(i, new THREE.Color().setHSL(0.08, 0.05, 0.38 + random(`c${i}`) * 0.25));
    }
    im.instanceMatrix.needsUpdate = true;
    if (im.instanceColor) im.instanceColor.needsUpdate = true;
  }, [X0, X1, seed]);
  return (
    <group>
      <mesh geometry={geo} position={[(X0 + X1) / 2, 0, 0]} material={m} receiveShadow castShadow />
      <instancedMesh ref={ref} args={[stone, stoneM, N]} receiveShadow castShadow frustumCulled={false} />
    </group>
  );
};


export default {};
