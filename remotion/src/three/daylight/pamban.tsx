// The new Pamban rail bridge's vertical lift section over the Palk Strait (Rameswaram, Tamil Nadu), first made for
// v-20270101-71. Everything in metres at scale 1, y up, mean sea level at y = 0, the bridge along x (mainland at −x,
// Rameswaram at +x), the lift span's centre at x = z = 0:
// - two lift towers at x = ±39 on stadium-shaped concrete pier caps in the sea: each a portal of two steel lattice
//   columns (four box legs, struts and X-braces on every face) either side of the track, joined at the top by a cross
//   frame that carries the machine room cabin (windows, door, AC units, roof railing, red aviation lights); on each
//   column top a grooved rope sheave in its frame (side plates, axle, bearings); a caged ladder up each column's outer
//   face; guide rails on the inner corner legs; the counterweight hanging inside each column, going down as the span
//   goes up;
// - the 72.5 m through-truss lift span (Pratt, eight panels, 9.5 m deep): box chords, verticals and diagonals with
//   gusset plates and bolt heads at every node, cross-girders, stringers, top and bottom lateral bracing, portal and
//   sway bracing, lifting girders at the four corners with the rope bundles (four ropes each) up over the sheaves,
//   guide rollers on the tower rails, walkways, hazard-striped end girders, green channel lights under the middle;
// - the approach spans (18.3 m, precast concrete I-girders under a deck slab, ballast, concrete sleepers, walkways,
//   cable troughs and railings) on pile caps with two round (lathe) columns and a cap beam, with bearings;
// - one broad-gauge track (1.676 m) with guard rails and clips over all of it, a gap at each span end;
// - grey anti-corrosion paint with salt bloom and rust streaks (world-space shader, so it never tiles or stretches),
//   concrete with formwork lifts, a wet tide band, algae and salt crust; the Palk Strait's turquoise sea (nature.tsx
//   `RiverSurface`) breaking white on the piers, with foam bands of its own around every pier.
// `PambanLift` is all of it (`lift` 0..1 of the 17 m rise, `t` seconds for the sea); `PB` its size, centre and anchors.
// Pure functions of their props: no clocks, no randomness, no figures or words.
import React, { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import type { V3 } from "./stage";
import { RiverSurface } from "./nature";
import { finish } from "../materials";
import { bevelBoxGeometry } from "../Bevel";
import { canvasTexture } from "../textures";

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

// ---- the numbers of the structure (metres) ----------------------------------------------------------------------

/** the lift: 17 m of travel */
export const RISE = 17;
/** lift span length and half length */
const SL = 72.5, HS = SL / 2;
/** truss centre lines at z = ±TW, chord centres (bottom, top) */
const TW = 3.4, BC = 5.0, TH = 9.5, TC = BC + TH;
const PANELS = 8, PX = Array.from({ length: PANELS + 1 }, (_, i) => -HS + (SL / PANELS) * i);
/** top of the sleepers (rails sit on it), rail top, rail gauge (centre of heads) */
const DECK = 6.6, RAIL_H = 0.172, RAIL_TOP = DECK + RAIL_H, GAUGE = 1.75;
/** top of every pier cap */
const PCT = 4.0;
/** the towers: centre x, column footprint (x half, z from..to), top of the columns */
const TX = 39, CXH = 2.4, CZ0 = 4.4, CZ1 = 7.6, CZ = (CZ0 + CZ1) / 2, TT = 34;
/** the tower pier caps (stadium in plan) */
const CAP = { x: TX, halfX: 4.5, halfZ: 10.5 };
/** sheave radius, where the rope drops to the span (x) and the sheave centre */
const RS = 1.6, ROPE_X = HS - 0.4, SHX = ROPE_X + RS, SHY = TT + 0.55 + RS + 0.1;
const ROPES = [-0.42, -0.14, 0.14, 0.42];
/** the lifting girder's top at each corner (lowered) */
const LIFT_Y = TC + 0.75;
/** counterweight (lowered: top just under the sheaves) */
const CW = { h: 5, top: TT - 2, x: SHX + RS, sx: 3.2, sz: 2.2 };
/** approach spans */
const AP = { len: 18.3, start: CAP.x + CAP.halfX - 1.0 };

/** where things are, for the director; `lift` heights are added with `spanY(lift)` */
export const PB = {
  size: [94, 40, 22] as V3,
  centre: [0, 0, 0] as V3,
  rise: RISE,
  span: { length: SL, halfLength: HS, trussZ: TW, bottomChord: BC, topChord: TC },
  deck: DECK, railTop: RAIL_TOP, gauge: GAUGE, pierCapTop: PCT,
  /** the four span corners at the top chord, lowered: add [0, spanY(lift), 0] */
  corners: [[-HS, TC, -TW], [HS, TC, -TW], [-HS, TC, TW], [HS, TC, TW]] as V3[],
  /** the span's underside (lowered) and the clear height over the sea at lift 0 and 1 */
  underside: 4.3, clearance: [4.3, 4.3 + RISE] as [number, number],
  towers: [[-TX, 0, 0], [TX, 0, 0]] as V3[],
  towerTop: TT,
  /** machine room cabins (centre) */
  cabins: [[-TX, TT + 1.8, 0], [TX, TT + 1.8, 0]] as V3[],
  /** sheave centres (four: each tower, each side) */
  sheaves: [[-SHX, SHY, -CZ], [-SHX, SHY, CZ], [SHX, SHY, -CZ], [SHX, SHY, CZ]] as V3[],
  sheaveRadius: RS,
  /** the track on the span's middle at rail top, lowered */
  track: [0, RAIL_TOP, 0] as V3,
  /** where a ship passes: the channel's centre, at the water */
  channel: [0, 0, 0] as V3,
  /** approach pier centres (+x side; mirror for −x) */
  approachPiers: [1, 2, 3].map((k) => AP.start + AP.len * k),
};
/** how far the span is raised, metres, for `lift` 0..1 */
export const spanY = (lift: number) => RISE * clamp01(lift);

// ---- helpers ----------------------------------------------------------------------------------------------------

const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const len3 = (a: V3) => Math.hypot(a[0], a[1], a[2]);
const norm = (a: V3): V3 => { const l = len3(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

/** a member from a to b (its local y), `w` along `side` (made square to it), `h` across both */
function memberM(a: V3, b: V3, w: number, h: number, side: V3 = [0, 0, 1]): THREE.Matrix4 {
  const d = sub(b, a), l = len3(d), y = norm(d);
  let s: V3 = sub(side, [y[0] * dot(side, y), y[1] * dot(side, y), y[2] * dot(side, y)]);
  if (len3(s) < 1e-3) s = Math.abs(y[0]) < 0.9 ? [1, 0, 0] : [0, 0, 1];
  const x = norm(s), z = cross(x, y);
  const m = new THREE.Matrix4().makeBasis(new THREE.Vector3(...x), new THREE.Vector3(...y), new THREE.Vector3(...z));
  m.scale(new THREE.Vector3(w, l, h));
  m.setPosition((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
  return m;
}
const at = (x: number, y: number, z: number, ry = 0, rx = 0, rz = 0) =>
  new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(1, 1, 1));
const atS = (x: number, y: number, z: number, sx: number, sy: number, sz: number) =>
  new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion(), new THREE.Vector3(sx, sy, sz));

/** one draw call for many copies of a shape */
const Inst: React.FC<{ geo: THREE.BufferGeometry; mat: THREE.Material; m: THREE.Matrix4[]; shadow?: boolean }> = ({ geo, mat, m, shadow = true }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const im = ref.current;
    if (!im) return;
    m.forEach((x, i) => im.setMatrixAt(i, x));
    im.count = m.length;
    im.instanceMatrix.needsUpdate = true;
  });
  return <instancedMesh key={m.length} ref={ref} args={[geo, mat, Math.max(1, m.length)]} castShadow={shadow} receiveShadow frustumCulled={false} />;
};

// ---- geometry made once ---------------------------------------------------------------------------------------------

const geos = new Map<string, THREE.BufferGeometry>();
const g1 = (k: string, make: () => THREE.BufferGeometry) => { const h = geos.get(k); if (h) return h; const x = make(); geos.set(k, x); return x; };
/** a shape in its x-y extruded `depth` along local y (shape y → −z) */
function alongY(s: THREE.Shape, depth = 1, bevel = 0): THREE.BufferGeometry {
  const g = new THREE.ExtrudeGeometry(s, { depth: depth - 2 * bevel, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 2, curveSegments: 10 });
  g.translate(0, 0, -depth / 2 + bevel);
  g.rotateX(-Math.PI / 2);
  return g;
}
function roundRect(w: number, h: number, r: number): THREE.Shape {
  const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  return s;
}
/** a stadium in plan: `hx` half width along x, `hz` half length along z (round ends at ±z) */
function stadium(hx: number, hz: number): THREE.Shape {
  const s = new THREE.Shape(), c = hz - hx;
  s.moveTo(-hx, -c); s.lineTo(-hx, c); s.absarc(0, c, hx, Math.PI, 0, true); s.lineTo(hx, -c); s.absarc(0, -c, hx, 0, Math.PI, true);
  return s;
}
const G = {
  /** a box-section member 1 × 1, 1 long along y, rounded corners */
  member: () => g1("member", () => alongY(roundRect(1, 1, 0.14))),
  /** an I-beam: flanges on local z = ±0.5, width along x */
  ibeam: () => g1("ibeam", () => {
    const s = new THREE.Shape(), f = 0.13, w = 0.07;
    s.moveTo(-0.5, -0.5); s.lineTo(0.5, -0.5); s.lineTo(0.5, -0.5 + f); s.lineTo(w, -0.5 + f); s.lineTo(w, 0.5 - f); s.lineTo(0.5, 0.5 - f);
    s.lineTo(0.5, 0.5); s.lineTo(-0.5, 0.5); s.lineTo(-0.5, 0.5 - f); s.lineTo(-w, 0.5 - f); s.lineTo(-w, -0.5 + f); s.lineTo(-0.5, -0.5 + f); s.closePath();
    return alongY(s);
  }),
  /** an angle (L) section 1 × 1 */
  angle: () => g1("angle", () => {
    const s = new THREE.Shape(), t = 0.22;
    s.moveTo(-0.5, -0.5); s.lineTo(0.5, -0.5); s.lineTo(0.5, -0.5 + t); s.lineTo(-0.5 + t, -0.5 + t); s.lineTo(-0.5 + t, 0.5); s.lineTo(-0.5, 0.5); s.closePath();
    return alongY(s);
  }),
  cyl: () => g1("cyl", () => new THREE.CylinderGeometry(1, 1, 1, 18, 1)),
  cyl6: () => g1("cyl6", () => new THREE.CylinderGeometry(1, 1, 1, 6, 1)),
  /** a bolt head with its washer, axis along z */
  bolt: () => g1("bolt", () => new THREE.CylinderGeometry(0.045, 0.05, 0.05, 6, 1).rotateX(Math.PI / 2)),
  box: (w: number, h: number, d: number, r?: number) => g1(`box${w}|${h}|${d}|${r ?? ""}`, () => bevelBoxGeometry([w, h, d], r)),
  /** a flat-bottom rail, 1 long along x: head, web, foot (52 kg profile, metres) */
  rail: () => g1("rail", () => {
    const s = new THREE.Shape(), H = RAIL_H;
    const p: [number, number][] = [[-0.075, 0], [0.075, 0], [0.075, 0.012], [0.012, 0.03], [0.008, 0.125], [0.034, 0.135], [0.036, H - 0.01], [0.028, H],
      [-0.028, H], [-0.036, H - 0.01], [-0.034, 0.135], [-0.008, 0.125], [-0.012, 0.03], [-0.075, 0.012]];
    s.moveTo(...p[0]!); p.slice(1).forEach((q) => s.lineTo(...q)); s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false });
    g.translate(0, 0, -0.5); g.rotateY(Math.PI / 2);
    return g;
  }),
  /** a precast I-girder 1.5 deep, 1 long along x */
  pscGirder: () => g1("psc", () => {
    const s = new THREE.Shape();
    const p: [number, number][] = [[-0.35, 0], [0.35, 0], [0.35, 0.24], [0.11, 0.42], [0.11, 1.2], [0.2, 1.3], [0.5, 1.33], [0.5, 1.5],
      [-0.5, 1.5], [-0.5, 1.33], [-0.2, 1.3], [-0.11, 1.2], [-0.11, 0.42], [-0.35, 0.24]];
    s.moveTo(...p[0]!); p.slice(1).forEach((q) => s.lineTo(...q)); s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false });
    g.translate(0, 0, -0.5); g.rotateY(Math.PI / 2);
    return g;
  }),
  /** the ballast bed's cross-section, 1 long along x */
  ballast: () => g1("ballast", () => {
    const s = new THREE.Shape();
    s.moveTo(-2.15, 0); s.lineTo(2.15, 0); s.lineTo(1.75, 0.3); s.lineTo(-1.75, 0.3); s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false });
    g.translate(0, 0, -0.5); g.rotateY(Math.PI / 2);
    return g;
  }),
  /** a round pier column: lathe, flaring into its cap (unit height) */
  column: () => g1("pcol", () => {
    const p: THREE.Vector2[] = [new THREE.Vector2(0.001, 0), new THREE.Vector2(1, 0)];
    for (let i = 0; i <= 10; i++) { const k = i / 10; p.push(new THREE.Vector2(1 + 0.22 * Math.pow(Math.max(0, (k - 0.72) / 0.28), 2), 0.02 + 0.98 * k)); }
    p.push(new THREE.Vector2(0.001, 1));
    return new THREE.LatheGeometry(p, 40);
  }),
  /** a navigation lamp housing: lathe, lens on top */
  lamp: () => g1("lamp", () => new THREE.LatheGeometry([
    new THREE.Vector2(0.001, 0), new THREE.Vector2(0.14, 0), new THREE.Vector2(0.15, 0.03), new THREE.Vector2(0.1, 0.06), new THREE.Vector2(0.1, 0.12),
    new THREE.Vector2(0.13, 0.14), new THREE.Vector2(0.001, 0.15)], 20)),
  lens: () => g1("lens", () => new THREE.SphereGeometry(0.11, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2)),
  /** the sheave: grooved rim (lathe, axis along z) */
  sheaveRim: () => g1("sheaveRim", () => {
    const p: THREE.Vector2[] = [], half = 0.62, gw = 0.28;
    p.push(new THREE.Vector2(RS - 0.22, -half));
    p.push(new THREE.Vector2(RS + 0.14, -half));
    for (let k = 0; k < 4; k++) {
      const c = -0.42 + k * gw;
      for (let i = 0; i <= 8; i++) { const a = Math.PI * (i / 8); p.push(new THREE.Vector2(RS + 0.14 - 0.1 * Math.sin(a), c - gw / 2 + gw * (i / 8))); }
    }
    p.push(new THREE.Vector2(RS + 0.14, half));
    p.push(new THREE.Vector2(RS - 0.22, half));
    p.push(new THREE.Vector2(RS - 0.22, -half));
    return new THREE.LatheGeometry(p, 64).rotateX(Math.PI / 2);
  }),
  hub: () => g1("hub", () => new THREE.LatheGeometry([
    new THREE.Vector2(0.001, -0.5), new THREE.Vector2(0.32, -0.5), new THREE.Vector2(0.36, -0.44), new THREE.Vector2(0.36, 0.44), new THREE.Vector2(0.32, 0.5),
    new THREE.Vector2(0.001, 0.5)], 28).rotateX(Math.PI / 2)),
  /** a rope over the top half of the sheave (XY plane) */
  ropeArc: () => g1("ropeArc", () => new THREE.TorusGeometry(RS + 0.08, 0.045, 6, 40, Math.PI)),
  /** a ladder cage hoop: half ring, opening toward −z */
  hoop: () => g1("hoop", () => new THREE.TorusGeometry(0.38, 0.02, 4, 16, Math.PI)),
  /** sheave frame side plate: a trapezoid with a round top, in x-y, thin along z */
  sidePlate: () => g1("sidePlate", () => {
    const s = new THREE.Shape(), b = RS + 0.9, top = SHY - TT - 0.5;
    s.moveTo(-b, 0); s.lineTo(b, 0); s.lineTo(0.75, top); s.absarc(0, top, 0.75, 0, Math.PI, false); s.lineTo(-b, 0);
    const hole = new THREE.Path(); hole.absarc(0, top, 0.22, 0, Math.PI * 2, true); s.holes.push(hole);
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.06, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.01, bevelSegments: 1, curveSegments: 20 });
    g.translate(0, 0, -0.03);
    return g;
  }),
  /** a pier cap's outline extruded upward (unit height) */
  stadium: (hx: number, hz: number) => g1(`stad${hx}|${hz}`, () => {
    const g = new THREE.ExtrudeGeometry(stadium(hx, hz), { depth: 1, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.08, bevelOffset: -0.08, bevelSegments: 2, curveSegments: 28 });
    g.translate(0, 0, 0);
    g.rotateX(-Math.PI / 2);   // depth along +y? rotateX(-90) sends +z to +y
    return g;
  }),
  /** a cap beam: trapezoid across z (wider on top), 1 thick along x */
  capBeam: () => g1("capBeam", () => {
    const s = new THREE.Shape();
    s.moveTo(-3.3, 0); s.lineTo(3.3, 0); s.lineTo(4.3, 0.55); s.lineTo(4.3, 1.1); s.lineTo(-4.3, 1.1); s.lineTo(-4.3, 0.55); s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: 1, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.05, bevelOffset: -0.05, bevelSegments: 2 });
    g.translate(0, 0, -0.5); g.rotateY(Math.PI / 2);
    return g;
  }),
  /** foam band round a stadium outline: uv.y 0 at the wall, 1 at the outer edge */
  foamBand: (hx: number, hz: number, w: number) => g1(`foam${hx}|${hz}|${w}`, () => {
    const pts = stadium(hx, hz).getSpacedPoints(120);
    pts.pop();
    const n = pts.length, pos: number[] = [], uv: number[] = [], idx: number[] = [];
    for (let i = 0; i < n; i++) {
      const a = pts[(i - 1 + n) % n]!, b = pts[(i + 1) % n]!, p = pts[i]!;
      let nx = b.y - a.y, ny = -(b.x - a.x); const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l;
      // shape is counter-clockwise or not: make the normal point away from the centre
      if (nx * p.x + ny * p.y < 0) { nx = -nx; ny = -ny; }
      pos.push(p.x + nx * 0.02, 0, -(p.y + ny * 0.02), p.x + nx * w, 0, -(p.y + ny * w));
      uv.push(i / n, 0, i / n, 1);
      const j = (i + 1) % n;
      idx.push(2 * i, 2 * j, 2 * i + 1, 2 * j, 2 * j + 1, 2 * i + 1);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx); g.computeVertexNormals();
    const nrm = g.getAttribute("normal") as THREE.BufferAttribute;
    for (let i = 0; i < nrm.count; i++) nrm.setXYZ(i, 0, 1, 0);
    return g;
  }),
};

// ---- materials ------------------------------------------------------------------------------------------------------

const mats = new Map<string, THREE.Material>();
const cached = <T extends THREE.Material>(k: string, make: () => T): T => { const h = mats.get(k); if (h) return h as T; const m = make(); mats.set(k, m); return m; };
const std = (o: THREE.MeshStandardMaterialParameters, kind?: Parameters<typeof finish>[1]) => finish(new THREE.MeshStandardMaterial(o), kind);

const NOISE = `
  float pbH(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
  float pbN(vec3 p) {
    vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(mix(pbH(i), pbH(i + vec3(1,0,0)), f.x), mix(pbH(i + vec3(0,1,0)), pbH(i + vec3(1,1,0)), f.x), f.y),
               mix(mix(pbH(i + vec3(0,0,1)), pbH(i + vec3(1,0,1)), f.x), mix(pbH(i + vec3(0,1,1)), pbH(i + vec3(1,1,1)), f.x), f.y), f.z);
  }`;
/** the span's own offset, so its wear moves with it (set every frame by PambanLift) */
const SPAN_OFF = { uPbOff: { value: new THREE.Vector3() } };
const ZERO_OFF = { uPbOff: { value: new THREE.Vector3() } };
const VERT_WORLD = `#include <project_vertex>
  { vec4 mp = vec4(transformed, 1.0);
  #ifdef USE_INSTANCING
    mp = instanceMatrix * mp;
  #endif
    vPbP = (modelMatrix * mp).xyz - uPbOff; }`;

/** grey anti-corrosion paint on steel: salt bloom, grime, rust streaks running down (more of them low, near the sea) */
function saltPaint(key: string, color: string, onSpan: boolean, rust = 1): THREE.MeshStandardMaterial {
  return cached(`pbPaint|${key}`, () => {
    const m = std({ color, roughness: 0.58, metalness: 0.28 }, "paint");
    const u = onSpan ? SPAN_OFF : ZERO_OFF;
    m.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, u);
      sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vPbP;\nuniform vec3 uPbOff;")
        .replace("#include <project_vertex>", VERT_WORLD);
      sh.fragmentShader = sh.fragmentShader.replace("#include <common>", `#include <common>\nvarying vec3 vPbP;\n${NOISE}`)
        .replace("#include <color_fragment>", `#include <color_fragment>
        {
          vec3 p = vPbP;
          float a = pbN(p * 0.45), b = pbN(p * 2.3 + 11.0), c = pbN(p * 9.0 + 3.0);
          float low = 1.0 - smoothstep(4.0, 16.0, p.y);
          diffuseColor.rgb *= 0.86 + 0.16 * a + 0.06 * c;
          float salt = smoothstep(0.55, 0.9, 0.6 * a + 0.4 * b) * (0.25 + 0.35 * low);
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.9, 0.9, 0.87), salt);
          float streak = pbN(vec3((p.x + p.z) * 3.1, p.y * 0.25, (p.z - p.x) * 2.3));
          float r = ${rust.toFixed(2)} * smoothstep(0.66, 0.92, streak) * (0.25 + 0.75 * low) * (0.6 + 0.6 * b);
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.42, 0.22, 0.1) * (0.7 + 0.5 * c), clamp(r, 0.0, 0.7));
          float chip = smoothstep(0.83, 0.9, pbN(p * 14.0 + 5.0)) * (0.3 + 0.7 * low);
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.3, 0.2, 0.14), chip * 0.75 * ${rust.toFixed(2)});
        }`);
    };
    m.customProgramCacheKey = () => `pamban|paint|${onSpan ? 1 : 0}|${rust}`;
    return m;
  });
}

/** sea-washed concrete: formwork lifts, a wet tide band, algae at the water, a salt crust above it */
function seaConcrete(key: string, color = "#b7b2a7"): THREE.MeshStandardMaterial {
  return cached(`pbConc|${key}`, () => {
    const m = std({ color, roughness: 0.92, metalness: 0 }, "concrete");
    m.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, ZERO_OFF);
      sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vPbP;\nuniform vec3 uPbOff;")
        .replace("#include <project_vertex>", VERT_WORLD);
      sh.fragmentShader = sh.fragmentShader.replace("#include <common>", `#include <common>\nvarying vec3 vPbP;\n${NOISE}`)
        .replace("#include <color_fragment>", `#include <color_fragment>
        {
          vec3 p = vPbP;
          float a = pbN(p * 0.6), b = pbN(p * 2.7 + 7.0), c = pbN(p * 11.0);
          diffuseColor.rgb *= 0.85 + 0.18 * a + 0.08 * c;
          float lift = fract((p.y + 10.0) / 1.5);
          diffuseColor.rgb *= 1.0 - 0.16 * (1.0 - smoothstep(0.0, 0.025, lift)) - 0.06 * (1.0 - smoothstep(0.0, 0.08, 1.0 - lift));
          float streak = pbN(vec3((p.x + p.z) * 2.0, p.y * 0.3, p.z - p.x));
          diffuseColor.rgb *= 1.0 - 0.18 * smoothstep(0.62, 0.9, streak) * (1.0 - smoothstep(1.0, 4.5, p.y));
          float wet = 1.0 - smoothstep(0.7 + 0.5 * a, 1.6 + 0.6 * a, p.y);
          diffuseColor.rgb *= mix(1.0, 0.55, wet);
          float algae = 1.0 - smoothstep(-0.3, 0.55 + 0.45 * b, p.y);
          diffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(0.16, 0.2, 0.1), vec3(0.3, 0.32, 0.2), c), algae * 0.85);
          float crust = smoothstep(1.4, 1.9, p.y) * (1.0 - smoothstep(2.1, 3.2 + a, p.y)) * smoothstep(0.35, 0.75, b);
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.9, 0.89, 0.85), crust * 0.5);
        }`)
        .replace("#include <roughnessmap_fragment>", `#include <roughnessmap_fragment>
          roughnessFactor = mix(roughnessFactor, 0.35, (1.0 - smoothstep(0.6, 1.5, vPbP.y)) * 0.8);`);
    };
    m.customProgramCacheKey = () => "pamban|concrete";
    return m;
  });
}

function hazardTex() {
  return canvasTexture("pbHazard", 256, 64, (g) => {
    g.fillStyle = "#e2b320"; g.fillRect(0, 0, 256, 64);
    g.fillStyle = "#1d1c1a";
    for (let x = -64; x < 320; x += 32) { g.beginPath(); g.moveTo(x, 64); g.lineTo(x + 16, 64); g.lineTo(x + 80, 0); g.lineTo(x + 64, 0); g.closePath(); g.fill(); }
    for (let i = 0; i < 160; i++) { g.fillStyle = `rgba(120,90,60,${0.05 + (i % 5) * 0.03})`; g.fillRect((i * 97) % 256, (i * 37) % 64, 3, 2); }
  });
}
function gratingTex() {
  return canvasTexture("pbGrating", 128, 128, (g) => {
    g.fillStyle = "#3c3f40"; g.fillRect(0, 0, 128, 128);
    g.fillStyle = "#8f9597";
    for (let x = 0; x < 128; x += 8) g.fillRect(x, 0, 3, 128);
    for (let y = 0; y < 128; y += 32) g.fillRect(0, y, 128, 2);
  });
}
function ballastTex() {
  return canvasTexture("pbBallast", 512, 512, (g) => {
    g.fillStyle = "#6f6a64"; g.fillRect(0, 0, 512, 512);
    const cols = ["#5a5550", "#8b857e", "#4a4642", "#9c968e", "#6a625a", "#7d776f"];
    for (let i = 0; i < 2600; i++) {
      const x = (i * 97.31) % 512, y = (i * 61.77 + (i % 13) * 17) % 512, r = 3 + ((i * 7) % 6);
      g.fillStyle = cols[i % cols.length]!; g.beginPath(); g.ellipse(x, y, r, r * 0.75, (i % 7) * 0.5, 0, Math.PI * 2); g.fill();
    }
  });
}
function cabinTex() {
  return canvasTexture("pbCabin", 512, 256, (g) => {
    g.fillStyle = "#dcdedb"; g.fillRect(0, 0, 512, 256);
    g.strokeStyle = "#b9bcb9"; g.lineWidth = 3;
    for (let x = 0; x <= 512; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 256); g.stroke(); }   // cladding seams
    g.fillStyle = "#7f8a90"; g.fillRect(0, 236, 512, 20);
    for (let i = 0; i < 40; i++) {
      const x = (i * 131) % 512, y = 150 + ((i * 53) % 80);
      const gr = g.createLinearGradient(0, y, 0, y + 70); gr.addColorStop(0, "rgba(110,80,50,0.22)"); gr.addColorStop(1, "rgba(110,80,50,0)");
      g.fillStyle = gr; g.fillRect(x, y, 2 + (i % 3), 70);
    }
  });
}
const rep = (t: THREE.Texture, x: number, y: number) => { const c = t.clone(); c.wrapS = c.wrapT = THREE.RepeatWrapping; c.repeat.set(x, y); c.needsUpdate = true; return c; };

const M = {
  tower: () => saltPaint("tower", "#8e979b", false),
  towerLight: () => saltPaint("towerL", "#a3abae", false, 0.6),
  span: () => saltPaint("span", "#8e979b", true),
  spanDark: () => saltPaint("spanD", "#6f777b", true, 1.3),
  rope: () => cached("pbRope", () => std({ color: "#3b3c3a", roughness: 0.45, metalness: 0.75 }, "metal")),
  rail: () => cached("pbRail", () => std({ color: "#7d766f", roughness: 0.38, metalness: 0.85 }, "metal")),
  clip: () => cached("pbClip", () => std({ color: "#3a3532", roughness: 0.6, metalness: 0.6 }, "metal")),
  steelSleeper: () => cached("pbSlpS", () => std({ color: "#4a4440", roughness: 0.7, metalness: 0.5 }, "metal")),
  sleeper: () => cached("pbSlpC", () => std({ color: "#aaa59b", roughness: 0.9 }, "concrete")),
  ballast: () => cached("pbBal", () => std({ color: "#ffffff", map: rep(ballastTex(), 0.8, 18), roughness: 0.95 }, "clay")),
  concrete: () => seaConcrete("main"),
  deckConcrete: () => seaConcrete("deck", "#c1bcb1"),
  rubber: () => cached("pbRub", () => std({ color: "#1d1d1c", roughness: 0.85 }, "rubber")),
  grating: () => cached("pbGrate", () => std({ color: "#ffffff", map: rep(gratingTex(), 24, 1), roughness: 0.6, metalness: 0.5 }, "metal")),
  gratingShort: () => cached("pbGrateS", () => std({ color: "#ffffff", map: rep(gratingTex(), 3, 3), roughness: 0.6, metalness: 0.5 }, "metal")),
  hazard: () => cached("pbHaz", () => std({ color: "#ffffff", map: rep(hazardTex(), 2, 1), roughness: 0.55, metalness: 0.2 }, "paint")),
  cabin: () => cached("pbCab", () => std({ color: "#ffffff", map: rep(cabinTex(), 1, 1), roughness: 0.55, metalness: 0.2 }, "paint")),
  trim: () => cached("pbTrim", () => std({ color: "#5f6a70", roughness: 0.5, metalness: 0.4 }, "paint")),
  glass: () => cached("pbGlass", () => std({ color: "#22363f", roughness: 0.06, metalness: 0.65, envMapIntensity: 1.5 }, "glass")),
  ac: () => cached("pbAC", () => std({ color: "#d9d9d2", roughness: 0.5, metalness: 0.2 }, "paint")),
  bright: () => cached("pbBright", () => std({ color: "#b9bdbd", roughness: 0.3, metalness: 0.9 }, "metal")),
  yellow: () => cached("pbYel", () => std({ color: "#d7a923", roughness: 0.5, metalness: 0.2 }, "paint")),
  lampBody: () => cached("pbLampB", () => std({ color: "#2a2c2d", roughness: 0.5, metalness: 0.5 }, "metal")),
  red: () => cached("pbRed", () => new THREE.MeshStandardMaterial({ color: "#ff3b2a", emissive: "#ff2a1a", emissiveIntensity: 2.2, roughness: 0.3 })),
  green: () => cached("pbGreen", () => new THREE.MeshStandardMaterial({ color: "#44ff7a", emissive: "#22ff66", emissiveIntensity: 2.0, roughness: 0.3 })),
  foam: () => cached("pbFoam", () => {
    const m = new THREE.MeshStandardMaterial({ color: "#f3f7f6", roughness: 0.85, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
    m.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, FOAM_U);
      sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vFoP;\nvarying float vFoV;")
        .replace("#include <project_vertex>", `#include <project_vertex>
          vFoP = (modelMatrix * vec4(transformed, 1.0)).xyz; vFoV = uv.y;`);
      sh.fragmentShader = sh.fragmentShader.replace("#include <common>", `#include <common>\nvarying vec3 vFoP;\nvarying float vFoV;\nuniform float uFoT;\n${NOISE}`)
        .replace("#include <color_fragment>", `#include <color_fragment>
          {
            vec2 q = vFoP.xz;
            float n = 0.55 * pbN(vec3(q * 0.9 + vec2(uFoT * 0.35, uFoT * 0.2), uFoT * 0.3)) + 0.3 * pbN(vec3(q * 2.7 - uFoT * 0.5, 4.0)) + 0.15 * pbN(vec3(q * 7.0, uFoT));
            float edge = pow(1.0 - vFoV, 1.3);
            float a = smoothstep(0.35, 0.62, n * 0.8 + 0.55 * edge) * (1.0 - smoothstep(0.75, 1.0, vFoV));
            diffuseColor.a *= a * 0.92;
            if (diffuseColor.a < 0.01) discard;
          }`);
    };
    m.customProgramCacheKey = () => "pamban|foam";
    return m;
  }),
};
const FOAM_U = { uFoT: { value: 0 } };

// ---- the track ------------------------------------------------------------------------------------------------------

/** rails, guard rails, sleepers and clips from x0 to x1 (in the caller's frame) */
const Track: React.FC<{ x0: number; x1: number; steel?: boolean; y?: number }> = ({ x0, x1, steel = false, y = DECK }) => {
  const d = useMemo(() => {
    const L = x1 - x0, n = Math.floor(L / 0.6);
    const sl: THREE.Matrix4[] = [], clips: THREE.Matrix4[] = [];
    for (let i = 0; i <= n; i++) {
      const x = x0 + (L - n * 0.6) / 2 + i * 0.6;
      sl.push(at(x, y - (steel ? 0.11 : 0.12), 0));
      for (const z of [-GAUGE / 2, GAUGE / 2]) for (const s of [-1, 1]) clips.push(at(x, y + 0.02, z + s * 0.085));
    }
    const rails = [-GAUGE / 2, GAUGE / 2].map((z) => atS((x0 + x1) / 2, y, z, L - 0.02, 1, 1));
    const guards = [-0.62, 0.62].map((z) => atS((x0 + x1) / 2, y, z, L - 0.6, 0.8, 0.9));
    return { sl, clips, rails, guards };
  }, [x0, x1, steel, y]);
  return (
    <group>
      <Inst geo={steel ? G.box(2.6, 0.22, 0.25, 0.02) : G.box(2.75, 0.24, 0.26, 0.04)} mat={steel ? M.steelSleeper() : M.sleeper()} m={d.sl} />
      <Inst geo={G.box(0.07, 0.05, 0.16, 0.01)} mat={M.clip()} m={d.clips} shadow={false} />
      <Inst geo={G.rail()} mat={M.rail()} m={[...d.rails, ...d.guards]} />
    </group>
  );
};

/** a railing along x at z: posts every `step`, a top rail and a knee rail */
const Railing: React.FC<{ x0: number; x1: number; z: number; y: number; step?: number; mat?: THREE.Material; along?: "x" | "z" }> = ({ x0, x1, z, y, step = 1.6, mat, along = "x" }) => {
  const m = useMemo(() => {
    const n = Math.max(1, Math.round((x1 - x0) / step)), posts: THREE.Matrix4[] = [], bars: THREE.Matrix4[] = [];
    const P = (a: number, h: number): V3 => (along === "x" ? [a, h, z] : [z, h, a]);
    for (let i = 0; i <= n; i++) { const a = x0 + ((x1 - x0) * i) / n; posts.push(memberM(P(a, y), P(a, y + 1.1), 0.045, 0.045)); }
    bars.push(memberM(P(x0, y + 1.08), P(x1, y + 1.08), 0.05, 0.05), memberM(P(x0, y + 0.55), P(x1, y + 0.55), 0.035, 0.035));
    return [...posts, ...bars];
  }, [x0, x1, z, y, step, along]);
  return <Inst geo={G.cyl6()} mat={mat ?? M.tower()} m={m} />;
};

// ---- the lift span --------------------------------------------------------------------------------------------------

const LiftSpan: React.FC = () => {
  const d = useMemo(() => {
    const chords: THREE.Matrix4[] = [], webs: THREE.Matrix4[] = [], ib: THREE.Matrix4[] = [], ang: THREE.Matrix4[] = [];
    const plates: THREE.Matrix4[] = [], bolts: THREE.Matrix4[] = [];
    for (const z of [-TW, TW]) {
      chords.push(memberM([-HS - 0.3, BC, z], [HS + 0.3, BC, z], 0.85, 1.1), memberM([-HS, TC, z], [HS, TC, z], 0.85, 1.0));
      PX.forEach((x, i) => {
        const end = i === 0 || i === PANELS;
        webs.push(memberM([x, BC + 0.5, z], [x, TC - 0.45, z], end ? 0.8 : 0.6, end ? 0.9 : 0.5));
        // gussets at the node on both faces, bolt grid on the outer face
        for (const y of [BC, TC]) {
          for (const s of [-1, 1]) plates.push(at(x, y + (y === BC ? 0.35 : -0.3), z + s * 0.45));
          const so = Math.sign(z);
          for (let a = -3; a <= 3; a++) for (let b = -2; b <= 2; b++) {
            if (Math.abs(a) + Math.abs(b) > 4) continue;
            bolts.push(at(x + a * 0.26, y + (y === BC ? 0.35 : -0.3) + b * 0.26, z + so * 0.48));
          }
        }
      });
      for (let i = 0; i < PANELS; i++) {
        const a = PX[i]!, b = PX[i + 1]!;
        const left = i < PANELS / 2;
        const p: V3 = left ? [a, TC - 0.3, z] : [a, BC + 0.4, z], q: V3 = left ? [b, BC + 0.4, z] : [b, TC - 0.3, z];
        webs.push(memberM(p, q, 0.6, i === 0 || i === PANELS - 1 ? 0.75 : 0.55));
        // counter-diagonals in the middle panels (lighter)
        if (i === 3 || i === 4) webs.push(memberM([a, left ? BC + 0.4 : TC - 0.3, z], [b, left ? TC - 0.3 : BC + 0.4, z], 0.4, 0.32));
      }
    }
    // floor: cross-girders, stringers; top: struts, X-bracing; ends: portals; sway knee braces; bottom laterals
    PX.forEach((x, i) => {
      const end = i === 0 || i === PANELS;
      ib.push(memberM([x, 4.95, -TW + 0.4], [x, 4.95, TW - 0.4], 0.5, end ? 1.35 : 1.25, [1, 0, 0]));
      webs.push(memberM([x, TC, -TW + 0.42], [x, TC, TW - 0.42], 0.45, 0.55, [1, 0, 0]));
      for (const s of [-1, 1]) {
        ang.push(memberM([x, TC - 0.3, s * (TW - 0.4)], [x, TC - (end ? 3.2 : 1.9), s * (TW - 0.35 - (end ? 0 : 0.0))], 0.28, 0.28, [1, 0, 0]));
        ang.push(memberM([x, TC - 0.2, s * (TW - 0.4)], [x, TC - 0.2, s * (TW - (end ? 2.4 : 1.7))], 0.28, 0.28, [1, 0, 0]));
        if (!end) ang.push(memberM([x, TC - 1.9, s * (TW - 0.35)], [x, TC - 0.25, s * (TW - 1.7)], 0.22, 0.22, [1, 0, 0]));
      }
      if (end) {
        webs.push(memberM([x, TC - 2.6, -TW + 0.4], [x, TC - 2.6, TW - 0.4], 0.4, 0.5, [1, 0, 0]));
        for (const s of [-1, 1]) ang.push(memberM([x, TC - 2.6, s * (TW - 0.4)], [x, TC - 0.3, s * 0.2], 0.26, 0.26, [1, 0, 0]));
      }
    });
    for (const z of [-0.95, 0.95]) ib.push(memberM([-HS + 0.3, 5.98, z], [HS - 0.3, 5.98, z], 0.32, 0.75, [0, 0, 1]));
    for (let i = 0; i < PANELS; i++) {
      const a = PX[i]!, b = PX[i + 1]!;
      ang.push(memberM([a, TC + 0.2, -TW + 0.3], [b, TC + 0.2, TW - 0.3], 0.26, 0.26, [0, 1, 0]), memberM([a, TC + 0.2, TW - 0.3], [b, TC + 0.2, -TW + 0.3], 0.26, 0.26, [0, 1, 0]));
      ang.push(memberM([a, 4.5, -TW + 0.3], [b, 4.5, TW - 0.3], 0.24, 0.24, [0, 1, 0]), memberM([a, 4.5, TW - 0.3], [b, 4.5, -TW + 0.3], 0.24, 0.24, [0, 1, 0]));
    }
    // walkways inside the trusses, on brackets off the cross-girders
    const walk: THREE.Matrix4[] = [], brk: THREE.Matrix4[] = [];
    for (const s of [-1, 1]) walk.push(atS(0, DECK - 0.08, s * 2.3, SL - 0.8, 1, 1));
    PX.forEach((x) => { for (const s of [-1, 1]) brk.push(memberM([x, DECK - 0.15, s * 1.25], [x, DECK - 0.15, s * 2.85], 0.12, 0.14, [1, 0, 0])); });
    // the four lifting girders with their rope sockets and struts; guide rollers at the span ends
    const lg: THREE.Matrix4[] = [], sockets: THREE.Matrix4[] = [], rollers: THREE.Matrix4[] = [], rbr: THREE.Matrix4[] = [];
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      const x = sx * ROPE_X;
      lg.push(memberM([x, LIFT_Y - 0.45, sz * (TW - 0.3)], [x, LIFT_Y - 0.45, sz * (CZ + 0.75)], 0.75, 0.9, [1, 0, 0]));
      ang.push(memberM([x, TC - 3.6, sz * (TW + 0.35)], [x, LIFT_Y - 0.8, sz * (CZ + 0.2)], 0.3, 0.3, [1, 0, 0]));
      for (const r of ROPES) sockets.push(at(x, LIFT_Y + 0.12, sz * CZ + r));
      for (const y of [BC + 0.3, TC - 0.6]) {
        rbr.push(memberM([sx * (HS - 0.1), y, sz * (TW + 0.4)], [sx * (HS + 0.05), y, sz * (CZ0 + 0.3)], 0.35, 0.35, [1, 0, 0]));
        rollers.push(at(sx * (HS + 0.02), y + 0.32, sz * (CZ0 + 0.3)), at(sx * (HS + 0.02), y - 0.32, sz * (CZ0 + 0.3)));
      }
    }
    // green channel lights under the middle, lamps under the bottom chords
    const hazard = [-1, 1].map((s) => at(s * (HS + 0.27), 4.95, 0, Math.PI / 2));
    return { chords, webs, ib, ang, plates, bolts, walk, brk, lg, sockets, rollers, rbr, hazard };
  }, []);
  return (
    <group>
      <Inst geo={G.member()} mat={M.span()} m={d.chords} />
      <Inst geo={G.member()} mat={M.span()} m={d.webs} />
      <Inst geo={G.ibeam()} mat={M.spanDark()} m={d.ib} />
      <Inst geo={G.angle()} mat={M.span()} m={d.ang} />
      <Inst geo={G.box(1.9, 1.7, 0.035)} mat={M.spanDark()} m={d.plates} />
      <Inst geo={G.bolt()} mat={M.spanDark()} m={d.bolts} shadow={false} />
      <Inst geo={G.box(1, 0.05, 0.95)} mat={M.grating()} m={d.walk} />
      <Inst geo={G.angle()} mat={M.spanDark()} m={d.brk} />
      <Inst geo={G.member()} mat={M.spanDark()} m={d.lg} />
      <Inst geo={G.box(0.26, 0.3, 0.26, 0.05)} mat={M.bright()} m={d.sockets} />
      <Inst geo={G.member()} mat={M.spanDark()} m={d.rbr} />
      <Inst geo={g1("roller", () => new THREE.CylinderGeometry(0.24, 0.24, 0.22, 20).rotateX(Math.PI / 2))} mat={M.bright()} m={d.rollers} />
      <Inst geo={G.box(5.8, 1.0, 0.04)} mat={M.hazard()} m={d.hazard} shadow={false} />
      {[-1, 1].flatMap((s) => [-0.5, 0.5].map((dz) => (
        <group key={`${s}${dz}`} position={[dz * 1.2, 3.85, s * TW]} rotation-x={Math.PI}>
          <mesh geometry={G.lamp()} material={M.lampBody()} />
          <mesh geometry={G.lens()} material={M.green()} position={[0, 0.12, 0]} />
        </group>
      )))}
      {[-1, 1].map((s) => <Railing key={s} x0={-HS + 0.5} x1={HS - 0.5} z={s * 1.85} y={DECK - 0.05} step={2.27} mat={M.span()} />)}
      <Track x0={-HS + 0.05} x1={HS - 0.05} steel />
    </group>
  );
};

// ---- a tower --------------------------------------------------------------------------------------------------------

/** one lift tower at x = sx·TX, the span raised by `L` metres */
const Tower: React.FC<{ sx: 1 | -1; L: number }> = ({ sx, L }) => {
  const d = useMemo(() => {
    const legs: THREE.Matrix4[] = [], struts: THREE.Matrix4[] = [], xb: THREE.Matrix4[] = [], ib: THREE.Matrix4[] = [];
    const x0 = TX - CXH, x1 = TX + CXH, y0 = PCT + 0.3, bays = 9, bh = (TT - y0) / bays;
    const inset = 0.28;
    for (const sz of [-1, 1]) {
      const z0 = sz * (CZ0 + inset), z1 = sz * (CZ1 - inset);
      const xs = [x0 + inset, x1 - inset], zs = [z0, z1];
      for (const x of xs) for (const z of zs) legs.push(memberM([x, y0 - 0.3, z], [x, TT, z], 0.58, 0.58, [1, 0, 0]));
      for (let b = 0; b <= bays; b++) {
        const y = y0 + b * bh;
        for (const z of zs) struts.push(memberM([xs[0]!, y, z], [xs[1]!, y, z], 0.32, 0.38, [0, 0, 1]));
        for (const x of xs) struts.push(memberM([x, y, z0], [x, y, z1], 0.32, 0.38, [1, 0, 0]));
        if (b === bays) continue;
        const yb = y + bh;
        for (const z of zs) xb.push(memberM([xs[0]!, y, z], [xs[1]!, yb, z], 0.2, 0.2, [0, 0, 1]), memberM([xs[1]!, y, z], [xs[0]!, yb, z], 0.2, 0.2, [0, 0, 1]));
        for (const x of xs) xb.push(memberM([x, y, z0], [x, yb, z1], 0.2, 0.2, [1, 0, 0]), memberM([x, y, z1], [x, yb, z0], 0.2, 0.2, [1, 0, 0]));
      }
      // base plates
      for (const x of xs) for (const z of zs) struts.push(atS(x, PCT + 0.06, z, 1.1, 0.12, 1.1));
      // guide rail on the inner corner leg (facing the span)
      ib.push(memberM([x0 + 0.02, PCT + 0.3, sz * (CZ0 + 0.3)], [x0 + 0.02, TT - 0.4, sz * (CZ0 + 0.3)], 0.22, 0.3, [1, 0, 0]));
    }
    // the top cross frame between the columns
    for (const x of [x0 + 0.3, x1 - 0.3]) {
      ib.push(memberM([x, TT - 0.6, -CZ0 - 0.3], [x, TT - 0.6, CZ0 + 0.3], 0.6, 1.2, [1, 0, 0]));
      ib.push(memberM([x, TT - 4.2, -CZ0 - 0.3], [x, TT - 4.2, CZ0 + 0.3], 0.45, 0.7, [1, 0, 0]));
      for (const s of [-1, 1]) xb.push(memberM([x, TT - 4.2, s * CZ0], [x, TT - 1.2, 0], 0.26, 0.26, [1, 0, 0]));
    }
    for (const z of [-2.5, 0, 2.5]) ib.push(memberM([x0 + 0.3, TT - 0.6, z], [x1 - 0.3, TT - 0.6, z], 0.4, 0.8, [0, 0, 1]));
    // sheave frames: two girders under each sheave running over the column top, cantilevered toward the span
    const sf: THREE.Matrix4[] = [], plates: THREE.Matrix4[] = [], bolts: THREE.Matrix4[] = [];
    for (const sz of [-1, 1]) {
      for (const dz of [-0.9, 0.9]) ib.push(memberM([ROPE_X - 0.9, TT + 0.25, sz * CZ + dz], [x1 - 0.1, TT + 0.25, sz * CZ + dz], 0.35, 0.5, [0, 0, 1]));
      for (const dz of [-0.75, 0.75]) {
        plates.push(at(SHX, TT + 0.5, sz * CZ + dz));
        sf.push(at(SHX, SHY, sz * CZ + dz * 1.13));
        for (let k = 0; k < 6; k++) bolts.push(at(SHX - 2.0 + k * 0.8, TT + 0.62, sz * CZ + dz + Math.sign(dz) * 0.04));
      }
    }
    // the top platform: grating over each column, railing round it
    const ladders: THREE.Matrix4[] = [], hoops: THREE.Matrix4[] = [], stiles: THREE.Matrix4[] = [];
    for (const sz of [-1, 1]) {
      const zf = sz * (CZ1 + 0.35);
      for (const dx of [-0.25, 0.25]) {
        stiles.push(memberM([TX + 1.2 + dx, PCT + 0.1, zf], [TX + 1.2 + dx, TT + 1.1, zf], 0.05, 0.08, [1, 0, 0]));
        for (let y = PCT + 1.5; y < TT; y += 3) stiles.push(memberM([TX + 1.2 + dx, y, sz * (CZ1 - 0.05)], [TX + 1.2 + dx, y, zf], 0.04, 0.04, [1, 0, 0]));
      }
      for (let y = PCT + 0.4; y < TT; y += 0.3) ladders.push(memberM([TX + 0.95, y, zf], [TX + 1.45, y, zf], 0.03, 0.03, [0, 1, 0]));
      for (let y = PCT + 2.6; y < TT + 0.9; y += 0.9) hoops.push(at(TX + 1.2, y, zf - sz * 0.0, 0, sz > 0 ? Math.PI / 2 : -Math.PI / 2, 0));
    }
    return { legs, struts, xb, ib, sf, plates, bolts, ladders, hoops, stiles };
  }, []);
  // ropes: up from the span's lifting girders to the sheave tops, over, and down inside the column to the counterweight
  const cwTop = CW.top - L;
  const ropes = useMemo(() => {
    const v: THREE.Matrix4[] = [], arcs: THREE.Matrix4[] = [];
    for (const sz of [-1, 1]) for (const r of ROPES) {
      const z = sz * CZ + r;
      v.push(memberM([ROPE_X - 0.08, LIFT_Y + 0.25 + L, z], [ROPE_X - 0.08, SHY, z], 0.09, 0.09));
      v.push(memberM([CW.x + 0.08, SHY, z], [CW.x + 0.08, cwTop + 0.3, z], 0.09, 0.09));
      arcs.push(at(SHX, SHY, z));
    }
    return { v, arcs };
  }, [L, cwTop]);
  const sheaveTurn = L / RS;   // the sheave turns as the rope runs over it
  const spokes = useMemo(() => {
    const m: THREE.Matrix4[] = [];
    for (const sz of [-1, 1]) for (let k = 0; k < 8; k++) {
      const a = sheaveTurn + (k / 8) * Math.PI * 2;
      for (const dz of [-0.3, 0.3]) m.push(memberM([SHX + 0.3 * Math.cos(a), SHY + 0.3 * Math.sin(a), sz * CZ + dz], [SHX + (RS - 0.2) * Math.cos(a), SHY + (RS - 0.2) * Math.sin(a), sz * CZ + dz * 0.6], 0.14, 0.24, [0, 0, 1]));
    }
    return m;
  }, [sheaveTurn]);
  const cabX = TX + 0.15;
  return (
    <group scale={[sx, 1, 1]}>
      <Inst geo={G.member()} mat={M.tower()} m={d.legs} />
      <Inst geo={G.member()} mat={M.tower()} m={d.struts} />
      <Inst geo={G.angle()} mat={M.tower()} m={d.xb} />
      <Inst geo={G.ibeam()} mat={M.tower()} m={d.ib} />
      <Inst geo={G.sidePlate()} mat={M.towerLight()} m={d.plates} />
      <Inst geo={g1("bearing", () => bevelBoxGeometry([0.9, 0.7, 0.35], 0.06))} mat={M.trim()} m={d.sf} />
      <Inst geo={G.bolt()} mat={M.trim()} m={d.bolts} shadow={false} />
      <Inst geo={G.cyl6()} mat={M.tower()} m={d.stiles} />
      <Inst geo={G.cyl6()} mat={M.tower()} m={d.ladders} shadow={false} />
      <Inst geo={G.hoop()} mat={M.tower()} m={d.hoops} shadow={false} />
      {/* sheaves */}
      {[-1, 1].map((sz) => (
        <group key={sz} position={[SHX, SHY, sz * CZ]}>
          <group rotation-z={sheaveTurn}>
            <mesh geometry={G.sheaveRim()} material={M.towerLight()} castShadow receiveShadow />
            <mesh geometry={G.hub()} material={M.trim()} scale={[1, 1, 1.5]} castShadow />
          </group>
          <mesh material={M.bright()} rotation-x={Math.PI / 2} scale={[0.2, 2.0, 0.2]} geometry={G.cyl()} />
        </group>
      ))}
      <Inst geo={G.member()} mat={M.towerLight()} m={spokes} />
      <Inst geo={G.cyl6()} mat={M.rope()} m={ropes.v} />
      <Inst geo={G.ropeArc()} mat={M.rope()} m={ropes.arcs} />
      {/* counterweights, one in each column */}
      {[-1, 1].map((sz) => (
        <group key={sz} position={[CW.x, cwTop - CW.h / 2, sz * CZ]}>
          <mesh geometry={G.box(CW.sx, CW.h, CW.sz, 0.1)} material={M.concrete()} castShadow receiveShadow />
          <mesh geometry={G.box(CW.sx + 0.1, 0.45, CW.sz + 0.1, 0.05)} material={M.spanDark()} position={[0, CW.h / 2 + 0.2, 0]} castShadow />
          {[-1, 0, 1].map((k) => <mesh geometry={G.box(CW.sx + 0.08, 0.12, CW.sz + 0.08, 0.02)} key={k} material={M.spanDark()} position={[0, k * 1.6, 0]} />)}
        </group>
      ))}
      {/* the machine room cabin on the cross frame */}
      <group position={[cabX, TT, 0]}>
        <mesh geometry={G.box(2 * CXH + 0.6, 0.1, 2 * CZ1 + 0.4)} material={M.gratingShort()} position={[0, 0.05, 0]} receiveShadow />
        <mesh geometry={G.box(3.8, 3.4, 2 * CZ0 - 0.6, 0.08)} material={M.cabin()} position={[0, 1.8, 0]} castShadow receiveShadow />
        <mesh geometry={G.box(4.4, 0.22, 2 * CZ0 + 0.1, 0.05)} material={M.trim()} position={[0, 3.62, 0]} castShadow />
        {[-1, 1].flatMap((fx) => [-2.4, 0, 2.4].map((z) => (
          <group key={`${fx}${z}`} position={[fx * 1.91, 2.15, z]} rotation-y={Math.PI / 2}>
            <mesh geometry={G.box(1.55, 1.2, 0.06, 0.02)} material={M.trim()} />
            <mesh geometry={G.box(1.38, 1.04, 0.06)} material={M.glass()} position={[0, 0, fx * 0.02]} />
            <mesh geometry={G.box(0.05, 1.04, 0.04)} material={M.trim()} position={[0, 0, fx * 0.035]} />
          </group>
        )))}
        <mesh geometry={G.box(0.06, 2.1, 0.95, 0.02)} material={M.trim()} position={[1.92, 1.2, -CZ0 + 1.2]} />
        <mesh geometry={G.box(0.9, 0.7, 0.35, 0.04)} material={M.ac()} position={[-0.6, 0.55, CZ0 - 0.1]} castShadow />
        <mesh geometry={G.box(0.9, 0.7, 0.35, 0.04)} material={M.ac()} position={[0.6, 0.55, CZ0 - 0.1]} castShadow />
        <mesh geometry={G.box(1.4, 0.5, 1.2, 0.05)} material={M.trim()} position={[0, 3.95, 0]} castShadow />
        <Railing x0={-CZ1 - 0.15} x1={CZ1 + 0.15} z={CXH + 0.25} y={0.1} along="z" step={1.5} />
        <Railing x0={-CZ0 - 0.3} x1={CZ0 + 0.3} z={-CXH - 0.25} y={0.1} along="z" step={1.5} />
        <Railing x0={-CXH - 0.25} x1={CXH + 0.25} z={CZ1 + 0.15} y={0.1} step={1.2} />
        <Railing x0={-CXH - 0.25} x1={CXH + 0.25} z={-CZ1 - 0.15} y={0.1} step={1.2} />
        {/* red aviation lights on the roof corners and the mast */}
        {[[-2.0, 3.73, -CZ0 + 0.1], [2.0, 3.73, -CZ0 + 0.1], [-2.0, 3.73, CZ0 - 0.1], [2.0, 3.73, CZ0 - 0.1], [0, 5.1, 0]].map((p, i) => (
          <group key={i} position={p as V3}>
            <mesh geometry={G.lamp()} material={M.lampBody()} />
            <mesh geometry={G.lens()} material={M.red()} position={[0, 0.13, 0]} />
          </group>
        ))}
        <mesh material={M.trim()} position={[0, 4.6, 0]} scale={[0.06, 1.0, 0.06]} geometry={G.cyl()} />
      </group>
    </group>
  );
};

// ---- piers, approach spans, the fixed deck on the tower piers -------------------------------------------------------

const TowerPier: React.FC<{ sx: 1 | -1 }> = ({ sx }) => (
  <group position={[sx * CAP.x, 0, 0]}>
    <mesh geometry={G.stadium(CAP.halfX + 0.8, CAP.halfZ + 0.8)} material={M.concrete()} position={[0, -3.2, 0]} scale={[1, 2.8, 1]} receiveShadow castShadow />
    <mesh geometry={G.stadium(CAP.halfX, CAP.halfZ)} material={M.concrete()} position={[0, 0.25, 0]} scale={[1, PCT - 0.25, 1]} receiveShadow castShadow />
    {/* plinths for the approach girders' bearings */}
    <mesh geometry={G.box(1.2, 0.16, 5.0, 0.03)} material={M.deckConcrete()} position={[sx * (AP.start + 0.45 - CAP.x), PCT + 0.08, 0]} receiveShadow />
    {/* the span's seats: bearing blocks under the truss ends */}
    {[-TW, TW].map((z) => (
      <mesh geometry={G.box(1.1, 0.44, 1.0, 0.05)} key={z} material={M.rubber()} position={[-sx * (CAP.x - HS + 0.85), PCT + 0.22, z]} castShadow />
    ))}
    {/* red navigation lights on posts at the pier ends */}
    {[-1, 1].map((s) => (
      <group key={s} position={[0, PCT, s * (CAP.halfZ - 0.6)]}>
        <mesh material={M.yellow()} position={[0, 0.7, 0]} scale={[0.08, 1.4, 0.08]} geometry={G.cyl()} castShadow />
        <mesh material={M.lampBody()} geometry={G.lamp()} position={[0, 1.4, 0]} />
        <mesh material={M.red()} geometry={G.lens()} position={[0, 1.53, 0]} />
      </group>
    ))}
  </group>
);

/** the fixed deck over a tower pier: a concrete plinth with ballast, track, walkways and railings */
const FixedDeck: React.FC<{ sx: 1 | -1 }> = ({ sx }) => {
  const a = HS + 0.2, b = AP.start, c = (a + b) / 2, L = b - a;
  return (
    <group scale={[sx, 1, 1]}>
      <mesh geometry={G.box(L, DECK - 0.8 - PCT, 4.0, 0.08)} material={M.deckConcrete()} position={[c, (PCT + DECK - 0.8) / 2, 0]} castShadow receiveShadow />
      <mesh geometry={G.box(L, 0.25, 6.4, 0.05)} material={M.deckConcrete()} position={[c, DECK - 0.675, 0]} castShadow receiveShadow />
      <mesh geometry={G.ballast()} material={M.ballast()} position={[c, DECK - 0.55, 0]} scale={[L, 1, 1]} receiveShadow />
      <Track x0={a + 0.05} x1={b - 0.02} />
      <Railing x0={a} x1={b} z={3.1} y={DECK - 0.55} step={1.5} />
      <Railing x0={a} x1={b} z={-3.1} y={DECK - 0.55} step={1.5} />
    </group>
  );
};

/** approach spans and their piers on the +x side (mirrored by `sx`) */
const Approach: React.FC<{ sx: 1 | -1; n: number }> = ({ sx, n }) => {
  const d = useMemo(() => {
    const girders: THREE.Matrix4[] = [], slabs: THREE.Matrix4[] = [], bal: THREE.Matrix4[] = [], dia: THREE.Matrix4[] = [], trough: THREE.Matrix4[] = [];
    const piers: number[] = [], bearings: THREE.Matrix4[] = [];
    for (let k = 0; k < n; k++) {
      const a = AP.start + k * AP.len, b = a + AP.len, c = (a + b) / 2, L = AP.len - 0.08;
      for (const z of [-1.6, 1.6]) girders.push(atS(c, DECK - 2.27, z, L, 1, 1));
      slabs.push(atS(c, DECK - 0.67, 0, L, 1, 1));
      bal.push(atS(c, DECK - 0.55, 0, L, 1, 1));
      for (const x of [a + 0.5, c, b - 0.5]) dia.push(atS(x, DECK - 1.55, 0, 1, 1, 1));
      for (const z of [-2.75, 2.75]) trough.push(atS(c, DECK - 0.38, z, L, 1, 1));
      piers.push(b);
      for (const x of [a + 0.45, b - 0.45]) for (const z of [-1.6, 1.6]) bearings.push(at(x, DECK - 2.27 - 0.08, z));
    }
    return { girders, slabs, bal, dia, trough, piers, bearings };
  }, [n]);
  const end = AP.start + n * AP.len;
  return (
    <group scale={[sx, 1, 1]}>
      <Inst geo={G.pscGirder()} mat={M.deckConcrete()} m={d.girders} />
      <Inst geo={G.box(1, 0.25, 6.4, 0.05)} mat={M.deckConcrete()} m={d.slabs} />
      <Inst geo={G.ballast()} mat={M.ballast()} m={d.bal} />
      <Inst geo={G.box(0.3, 1.0, 2.8, 0.04)} mat={M.deckConcrete()} m={d.dia} />
      <Inst geo={G.box(1, 0.32, 0.55, 0.04)} mat={M.deckConcrete()} m={d.trough} />
      <Inst geo={G.box(0.6, 0.16, 0.7, 0.03)} mat={M.rubber()} m={d.bearings} />
      {d.piers.map((x) => (
        <group key={x} position={[x, 0, 0]}>
          <mesh geometry={G.stadium(1.9, 4.9)} material={M.concrete()} position={[0, -2.5, 0]} scale={[1, 3.45, 1]} castShadow receiveShadow />
          {[-2.05, 2.05].map((z) => <mesh key={z} geometry={G.column()} material={M.concrete()} position={[0, 0.95, z]} scale={[0.85, 2.15, 0.85]} castShadow receiveShadow />)}
          <mesh geometry={G.capBeam()} material={M.concrete()} position={[0, 2.9, 0]} scale={[2.3, 1, 1]} castShadow receiveShadow />
          <mesh geometry={G.box(2.2, 0.16, 5.0, 0.03)} material={M.deckConcrete()} position={[0, PCT + 0.08, 0]} />
        </group>
      ))}
      <Track x0={AP.start + 0.02} x1={end} />
      <Railing x0={AP.start} x1={end} z={3.1} y={DECK - 0.54} step={1.6} />
      <Railing x0={AP.start} x1={end} z={-3.1} y={DECK - 0.54} step={1.6} />
    </group>
  );
};

// ---- the sea ----------------------------------------------------------------------------------------------------------

const Sea: React.FC<{ t: number; n: number; wave: number }> = ({ t, n, wave }) => {
  FOAM_U.uFoT.value = t;
  const foamAt = useMemo((): [number, number, number][] => [
    [-TX, -5, 6.5], [-TX, 5, 6.5], [TX, -5, 6.5], [TX, 5, 6.5], [-PB.approachPiers[0]!, 0, 4.5], [PB.approachPiers[0]!, 0, 4.5],
  ], []);
  const piers = PB.approachPiers.slice(0, n);
  return (
    <group>
      <RiverSurface size={[620, 620]} at={[0, 0, 0]} t={t} flow={[0.5, 0.35]} wave={wave} scale={10} deep="#174b58" shallow="#3e8e8a" foam={0.12} murk={0.06} foamAt={foamAt} segments={[200, 200]} />
      {[-1, 1].map((s) => <mesh key={s} geometry={G.foamBand(CAP.halfX + 0.8, CAP.halfZ + 0.8, 3.2)} material={M.foam()} position={[s * TX, 0.14, 0]} renderOrder={2} />)}
      {[-1, 1].flatMap((s) => piers.map((x) => <mesh key={`${s}${x}`} geometry={G.foamBand(1.9, 4.9, 2.2)} material={M.foam()} position={[s * x, 0.14, 0]} renderOrder={2} />))}
    </group>
  );
};

// ---- all of it --------------------------------------------------------------------------------------------------------

export type PambanLiftProps = {
  /** 0 lowered (level with the track) .. 1 raised the full 17 m */
  lift?: number;
  /** seconds, for the sea */
  t?: number;
  /** approach spans on each side (default 3) */
  approach?: number;
  /** wave height, metres */
  wave?: number;
  /** false: no sea (to set the bridge in a sea of your own) */
  sea?: boolean;
};

export const PambanLift: React.FC<PambanLiftProps> = ({ lift = 0, t = 0, approach = 3, wave = 0.2, sea = true }) => {
  const L = spanY(lift);
  SPAN_OFF.uPbOff.value.set(0, L, 0);
  return (
    <group>
      <group position={[0, L, 0]}><LiftSpan /></group>
      {([-1, 1] as const).map((s) => (
        <React.Fragment key={s}>
          <TowerPier sx={s} />
          <Tower sx={s} L={L} />
          <FixedDeck sx={s} />
          {approach > 0 && <Approach sx={s} n={approach} />}
        </React.Fragment>
      ))}
      {sea && <Sea t={t} n={approach} wave={wave} />}
    </group>
  );
};
