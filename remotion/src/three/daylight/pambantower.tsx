// One lift tower of the new Pamban rail bridge (Palk Strait, Tamil Nadu), cut open, first made for v-20270101-71 (how
// the vertical-lift span rises 17 m for a ship). Everything in metres at scale 1, y up, the sea's surface at y = 0,
// the track along x (the lift span toward +x, the approach toward -x), the tower's two lattice columns either side of
// the track at z = ±7.5:
// - the concrete pier cap (a round-nosed cutwater) with plinths, base plates and anchor bolts, and the counterweight
//   buffers under each column;
// - two vertical steel lattice columns (built-up box legs, I-section struts and X-braces on every face, gusset plates
//   with bolts), joined at the top by two plate girders carrying the machine room; the near column's front face
//   (+z) is cut away between its second and seventh levels, every cut member ending in a red section face (`cut`);
// - on each column top a grooved rope sheave (eight grooves, oval spokes, hub, axle, pillow-block bearings on their
//   girders, a bolted gear ring) and the eight wire ropes over it: down outside the span face to the lift span's
//   corner bracket, and down inside the column to the counterweight, whose stack of concrete blocks in its steel frame
//   runs in two T guide rails on guide shoes; rope length is kept, so the counterweight falls as far as the span rises;
// - the machine room (corrugated walls, chequer-plate floor; roof and span-side wall removed when cut): two finned
//   electric motors into a transfer gearbox, a drum brake with its shoes and thruster, the main reducer and the drive
//   shaft in plummer blocks out to a pinion on each sheave's gear ring, a control cabinet, a caged ladder down the near
//   column and a red aviation light;
// - the lift span's end (truss end posts, chords and a diagonal, cut off at x = 16 in red), its deck (cross girders,
//   stringers, sleepers, broad-gauge rails, chequer plates), guide rollers running on a guide rail on each column, the
//   rope brackets with sockets, the bearing seats, and the span lock bolt that drops into its socket on the pier;
//   the approach track's end on the pier with its rails.
// `PambanTower` is all of it; `PT` its size, centre and anchor points. Pure function of its props (`t` seconds,
// `lift`, `lock`, `brake`, `cut`); no randomness, no clocks, no figures or words.
import React, { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { random } from "remotion";
import type { V3 } from "./stage";
import { paintedIron, concreteMap, galvanised } from "./materials";
import { canvasTexture } from "../textures";
import { finish } from "../materials";
import { BevelGeometry, bevelExtrude } from "../Bevel";

const TAU = Math.PI * 2;
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

// ---- the numbers (metres) -------------------------------------------------------------------------------------------

/** top of the pier cap, rail level with the span down, how far the span rises */
const PIER = 2.5, RAIL = 5.0, LIFT = 17;
/** columns: centre z either side, plan x and half-depth in z */
const ZC = [7.5, -7.5];
const CX0 = -4.2, CX1 = 1.6, CHZ = 1.5;
const TOP = 34.0, LEVELS = 8;
const LV = Array.from({ length: LEVELS + 1 }, (_, i) => PIER + (i * (TOP - PIER)) / LEVELS);
const LEG = 0.5;
/** sheave: centre height, rope-centre radius, flange radius, the eight rope planes (offset in z) */
const SY = 35.6, RC = 2.028, RF = 2.16, ROPE_R = 0.028;
const ROPES = Array.from({ length: 8 }, (_, i) => -0.35 + i * 0.1);
/** gear ring and pinion: pitch radii, tooth counts; the pinion's place and the shaft line */
const GEAR_R = 1.62, GEAR_N = 60, PIN_R = 0.33, PIN_N = 12;
const SHAFT_Y = 35.0;
const PIN_X = -Math.sqrt((GEAR_R + PIN_R) ** 2 - (SY - SHAFT_Y) ** 2);
/** the span's end: end post x, truss z, bottom and top chord heights (span down), cut-off end */
const EPX = 2.6, TZ = 4.8, BCY = 3.9, TCY = 14.0, SPAN_END = 16;
/** rope socket tops: on the span bracket (span down), on the counterweight yoke (span down) */
const SOCK_SPAN = 14.95, CW_TOP0 = 30.9, CW_H = 7.2;
/** counterweight body in x, guide rail stem tips */
const CWX0 = -3.55, CWX1 = -0.45, RAIL_BACK = -3.75, RAIL_FRONT = -0.25;
/** the near column's cut: in front of this z (from its centre), between these heights */
const CUT_DZ = 0.9;
/** machine room */
const MR = { x: [-4.4, 1.8] as [number, number], z: [-5.7, 5.7] as [number, number], y0: TOP, h: 4.4 };
/** lock bolt line and its socket */
const LOCK = { x: 3.05, z: [2.2, -2.2], sockTop: 2.95, travel: 0.72, len: 1.0 };

const cwTop = (lift: number) => CW_TOP0 - LIFT * lift;

/** the model's box for the turntable, and where things are (span down unless a function of `lift`) */
export const PT = {
  size: [23, 39, 22] as V3,
  centre: [4.5, 0, 0] as V3,
  pierTop: PIER, rail: RAIL, lift: LIFT, top: TOP,
  columns: ZC,
  /** the near sheave's centre and its top */
  sheave: [0, SY, ZC[0]!] as V3,
  sheaveTop: [0, SY + RF, ZC[0]!] as V3,
  sheaveRadius: RC,
  machineRoom: [-1.3, TOP + 1.5, 0] as V3,
  motors: [0.4, 34.75, 1.6] as V3,
  brake: [-0.6, 34.75, 0] as V3,
  /** the middle of the near counterweight stack */
  counterweight: (lift: number): V3 => [-2, cwTop(lift) - CW_H / 2, ZC[0]!],
  /** where the near span-side ropes meet the span's bracket */
  ropeSocket: (lift: number): V3 => [RC, SOCK_SPAN + LIFT * lift, ZC[0]!],
  /** the span's end at rail level, on the track centre */
  spanEnd: (lift: number): V3 => [EPX, RAIL + LIFT * lift, 0],
  /** the near guide rollers' bottom pair */
  rollers: (lift: number): V3 => [2.12, 4.6 + LIFT * lift, ZC[0]! - 1.2],
  /** the near lock bolt's tip (lock 1 = in its socket) and the socket on the pier */
  lockBolt: (lift: number, lock: number): V3 => [LOCK.x, LOCK.sockTop - 0.35 + LOCK.travel * (1 - clamp01(lock)) + LIFT * lift, LOCK.z[0]!],
  lockSocket: [LOCK.x, LOCK.sockTop, LOCK.z[0]!] as V3,
  /** the approach rails' end */
  trackEnd: [2.2, RAIL, 0] as V3,
};

// ---- small vector helpers -------------------------------------------------------------------------------------------

const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const mul = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k];
const len3 = (a: V3) => Math.hypot(a[0], a[1], a[2]);
const norm = (a: V3): V3 => mul(a, 1 / (len3(a) || 1));
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const lerp3 = (a: V3, b: V3, k: number): V3 => add(a, mul(sub(b, a), k));

const UPV = new THREE.Vector3(0, 1, 0);
/** a unit cylinder (along y) from a to b of radius r */
function tubeM(a: V3, b: V3, r: number): THREE.Matrix4 {
  const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b);
  const d = vb.clone().sub(va), l = d.length();
  const q = new THREE.Quaternion().setFromUnitVectors(UPV, l > 1e-6 ? d.divideScalar(l) : UPV.clone());
  return new THREE.Matrix4().compose(va.add(vb).multiplyScalar(0.5), q, new THREE.Vector3(r, l, r));
}
function boxM(c: V3, s: V3): THREE.Matrix4 {
  return new THREE.Matrix4().compose(new THREE.Vector3(...c), new THREE.Quaternion(), new THREE.Vector3(...s));
}
/** an I-beam (G.ibeam) from a to b, web upright for level members: `w` flange width, `h` depth */
function beamM(a: V3, b: V3, w: number, h: number): THREE.Matrix4 {
  const y = norm(sub(b, a)), l = len3(sub(b, a));
  let z: V3 = Math.abs(y[1]) > 0.95 ? [1, 0, 0] : [0, -1, 0];
  const x = norm(cross(y, z)); z = cross(x, y);
  const m = new THREE.Matrix4().makeBasis(new THREE.Vector3(...x), new THREE.Vector3(...y), new THREE.Vector3(...z));
  m.scale(new THREE.Vector3(w, l, h));
  m.setPosition(...lerp3(a, b, 0.5));
  return m;
}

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

function gearShape(n: number, rp: number, depth: number, hole: number): THREE.Shape {
  const s = new THREE.Shape(), ro = rp + depth * 0.45, ri = rp - depth * 0.55;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU, p = TAU / n;
    const pts: [number, number][] = [[ri, a], [ri, a + p * 0.12], [ro, a + p * 0.3], [ro, a + p * 0.55], [ri, a + p * 0.73]];
    pts.forEach(([r, q], k) => { const x = r * Math.cos(q), y = r * Math.sin(q); if (i === 0 && k === 0) s.moveTo(x, y); else s.lineTo(x, y); });
  }
  s.closePath();
  if (hole > 0) { const h = new THREE.Path(); h.absarc(0, 0, hole, 0, TAU, true); s.holes.push(h); }
  return s;
}

const G = {
  cyl: () => g1("cyl", () => new THREE.CylinderGeometry(1, 1, 1, 20, 1)),
  hex: () => g1("hex", () => new THREE.CylinderGeometry(1, 1, 1, 6, 1)),
  box: () => g1("box", () => new THREE.BoxGeometry(1, 1, 1)),
  /** an I-beam 1 × 1 across, 1 long along y */
  ibeam: () => g1("ibeam", () => {
    const s = new THREE.Shape(), f = 0.14, w = 0.08;
    s.moveTo(-0.5, -0.5); s.lineTo(0.5, -0.5); s.lineTo(0.5, -0.5 + f); s.lineTo(w, -0.5 + f); s.lineTo(w, 0.5 - f); s.lineTo(0.5, 0.5 - f);
    s.lineTo(0.5, 0.5); s.lineTo(-0.5, 0.5); s.lineTo(-0.5, 0.5 - f); s.lineTo(-w, 0.5 - f); s.lineTo(-w, -0.5 + f); s.lineTo(-0.5, -0.5 + f); s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false });
    g.translate(0, 0, -0.5); g.rotateX(-Math.PI / 2);
    return g;
  }),
  /** a flat-bottom rail (60 kg profile) 1 m long along x, its foot on y = 0 */
  rail: () => g1("rail", () => {
    const s = new THREE.Shape();
    const P: [number, number][] = [[-0.075, 0], [0.075, 0], [0.075, 0.012], [0.012, 0.03], [0.009, 0.12], [0.036, 0.13], [0.037, 0.172], [-0.037, 0.172], [-0.036, 0.13], [-0.009, 0.12], [-0.012, 0.03], [-0.075, 0.012]];
    P.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false });
    g.translate(0, 0, -0.5); g.rotateY(Math.PI / 2);
    return g;
  }),
  /** a T guide rail 1 m long along y: flange on x = 0, stem toward -x (0.25 deep) */
  tRail: () => g1("trail", () => {
    const s = new THREE.Shape();
    const P: [number, number][] = [[0, -0.09], [0, 0.09], [-0.03, 0.09], [-0.03, 0.016], [-0.25, 0.014], [-0.25, -0.014], [-0.03, -0.016], [-0.03, -0.09]];
    P.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false });
    g.translate(0, 0, -0.5); g.rotateX(-Math.PI / 2);
    return g;
  }),
  /** the sheave's rim: flanges and eight rope grooves, revolved about z */
  sheaveRim: () => g1("rim", () => {
    const p: THREE.Vector2[] = [new THREE.Vector2(1.78, -0.47), new THREE.Vector2(RF, -0.47), new THREE.Vector2(RF + 0.02, -0.44), new THREE.Vector2(2.08, -0.41)];
    for (const zr of ROPES) {
      for (let k = 0; k <= 8; k++) { const a = Math.PI * (k / 8); p.push(new THREE.Vector2(2.06 - Math.sin(a) * 0.062, zr - 0.045 * Math.cos(a))); }
    }
    p.push(new THREE.Vector2(2.08, 0.41), new THREE.Vector2(RF + 0.02, 0.44), new THREE.Vector2(RF, 0.47), new THREE.Vector2(1.78, 0.47), new THREE.Vector2(1.72, 0.3), new THREE.Vector2(1.72, -0.3), new THREE.Vector2(1.78, -0.47));
    const g = new THREE.LatheGeometry(p, 120); g.rotateX(Math.PI / 2); g.computeVertexNormals();
    return g;
  }),
  hub: () => g1("hub", () => {
    const P: [number, number][] = [[0.2, -0.42], [0.56, -0.42], [0.58, -0.36], [0.44, -0.3], [0.42, 0.3], [0.58, 0.36], [0.56, 0.42], [0.2, 0.42]];
    const g = new THREE.LatheGeometry(P.map(([r, y]) => new THREE.Vector2(r, y)), 40); g.rotateX(Math.PI / 2);
    return g;
  }),
  /** an oval, tapering spoke 1 long along y */
  spoke: () => g1("spoke", () => { const g = new THREE.CylinderGeometry(0.055, 0.085, 1, 14, 1); g.scale(1, 1, 1.9); return g; }),
  gear: () => g1("gear", () => { const g = bevelExtrude(gearShape(GEAR_N, GEAR_R, 0.1, 1.42), 0.18, 0.01, 1, 6); return g; }),
  pinion: () => g1("pinion", () => bevelExtrude(gearShape(PIN_N, PIN_R, 0.1, 0.09), 0.22, 0.01, 1, 6)),
  /** a pillow-block bearing, its bore on the origin, facing z */
  pillow: () => g1("pillow", () => {
    const s = new THREE.Shape();
    s.moveTo(-0.55, -0.56); s.lineTo(0.55, -0.56); s.lineTo(0.55, -0.42); s.lineTo(0.34, -0.42); s.lineTo(0.34, 0);
    s.absarc(0, 0, 0.34, 0, Math.PI, false); s.lineTo(-0.34, -0.42); s.lineTo(-0.55, -0.42); s.closePath();
    const h = new THREE.Path(); h.absarc(0, 0, 0.21, 0, TAU, true); s.holes.push(h);
    return bevelExtrude(s, 0.36, 0.025, 2, 24);
  }),
  /** a small plummer block for the drive shaft */
  plummer: () => g1("plummer", () => {
    const s = new THREE.Shape();
    s.moveTo(-0.3, -0.26); s.lineTo(0.3, -0.26); s.lineTo(0.3, -0.19); s.lineTo(0.16, -0.19); s.lineTo(0.16, 0);
    s.absarc(0, 0, 0.16, 0, Math.PI, false); s.lineTo(-0.16, -0.19); s.lineTo(-0.3, -0.19); s.closePath();
    const h = new THREE.Path(); h.absarc(0, 0, 0.08, 0, TAU, true); s.holes.push(h);
    return bevelExtrude(s, 0.2, 0.015, 2, 20);
  }),
  /** a TEFC motor frame: finned barrel along z, 1 long */
  motor: () => g1("motor", () => {
    const s = new THREE.Shape(), n = 32;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU, p = TAU / n;
      const P: [number, number][] = [[0.4, a], [0.47, a + p * 0.08], [0.47, a + p * 0.32], [0.4, a + p * 0.4]];
      P.forEach(([r, q], k) => { const x = r * Math.cos(q), y = r * Math.sin(q); if (i === 0 && k === 0) s.moveTo(x, y); else s.lineTo(x, y); });
    }
    s.closePath();
    return bevelExtrude(s, 1, 0.01, 1, 4);
  }),
  /** motor end bell / fan cowl, lathe about z: 1 = its length */
  bell: () => g1("bell", () => {
    const P: [number, number][] = [[0.05, 0.22], [0.2, 0.21], [0.34, 0.16], [0.42, 0.06], [0.44, 0]];
    const g = new THREE.LatheGeometry(P.map(([r, y]) => new THREE.Vector2(r, y)), 36); g.rotateX(Math.PI / 2);
    return g;
  }),
  /** brake drum about x */
  drum: () => g1("drum", () => {
    const P: [number, number][] = [[0.08, -0.16], [0.36, -0.16], [0.38, -0.14], [0.38, 0.14], [0.36, 0.16], [0.3, 0.16], [0.28, 0.05], [0.12, 0.05], [0.08, 0.1]];
    const g = new THREE.LatheGeometry(P.map(([r, y]) => new THREE.Vector2(r, y)), 40); g.rotateZ(-Math.PI / 2);
    return g;
  }),
  /** a brake shoe: an arc of lining 0.3 wide, around the drum */
  shoe: () => g1("shoe", () => {
    const s = new THREE.Shape(); s.absarc(0, 0, 0.44, -0.9, 0.9, false); s.absarc(0, 0, 0.385, 0.9, -0.9, true); s.closePath();
    const g = bevelExtrude(s, 0.3, 0.01, 1, 16); g.rotateY(Math.PI / 2);
    return g;
  }),
  /** a shaft coupling / flange about y, 1 = its radius */
  flange: () => g1("flange", () => {
    const P: [number, number][] = [[0.3, -0.5], [0.9, -0.5], [1, -0.4], [1, 0.4], [0.9, 0.5], [0.3, 0.5]];
    return new THREE.LatheGeometry(P.map(([r, y]) => new THREE.Vector2(r, y)), 28);
  }),
  /** an open spelter rope socket about y, 0.35 long, base on y = 0 */
  socket: () => g1("socket", () => {
    const P: [number, number][] = [[0.001, 0], [0.085, 0], [0.09, 0.05], [0.075, 0.1], [0.05, 0.3], [0.034, 0.35], [0.001, 0.35]];
    return new THREE.LatheGeometry(P.map(([r, y]) => new THREE.Vector2(r, y)), 14);
  }),
  /** the lock bolt's socket ring about y */
  ring: () => g1("ring", () => {
    const P: [number, number][] = [[0.11, -0.05], [0.24, -0.05], [0.26, 0.03], [0.22, 0.05], [0.12, 0.05]];
    return new THREE.LatheGeometry(P.map(([r, y]) => new THREE.Vector2(r, y)), 32);
  }),
  /** a roller tyre about z */
  roller: () => g1("roller", () => {
    const P: [number, number][] = [[0.06, -0.11], [0.2, -0.11], [0.23, -0.08], [0.23, 0.08], [0.2, 0.11], [0.06, 0.11]];
    const g = new THREE.LatheGeometry(P.map(([r, y]) => new THREE.Vector2(r, y)), 32); g.rotateX(Math.PI / 2);
    return g;
  }),
  hoop: () => g1("hoop", () => new THREE.TorusGeometry(0.38, 0.016, 6, 28, Math.PI * 1.2)),
  ropeArc: () => g1("ropeArc", () => new THREE.TorusGeometry(RC, ROPE_R, 6, 64, Math.PI)),
  ropeCyl: () => g1("ropeCyl", () => new THREE.CylinderGeometry(ROPE_R, ROPE_R, 1, 7, 1)),
  /** the pier cap: a round-nosed cutwater in plan, 3.1 deep */
  pier: () => g1("pier", () => {
    const s = new THREE.Shape(), hw = 6, st = 5;
    s.moveTo(-hw, -st); s.lineTo(-hw, st); s.absarc(0, st, hw, Math.PI, 0, true); s.lineTo(hw, -st); s.absarc(0, -st, hw, 0, -Math.PI, true); s.closePath();
    const g = bevelExtrude(s, 3.1, 0.12, 3, 40); g.rotateX(Math.PI / 2);
    return g;
  }),
};

// ---- materials ------------------------------------------------------------------------------------------------------

const mats = new Map<string, THREE.Material>();
const cached = <T extends THREE.Material>(k: string, make: () => T): T => { const h = mats.get(k); if (h) return h as T; const m = make(); mats.set(k, m); return m; };
const texs = new Map<string, THREE.Texture>();
function rep(key: string, t: THREE.Texture, x: number, y: number): THREE.Texture {
  const k = `${key}|${x}|${y}`, h = texs.get(k);
  if (h) return h;
  const c = t.clone();
  c.wrapS = c.wrapT = THREE.RepeatWrapping; c.repeat.set(x, y); c.needsUpdate = true;
  texs.set(k, c);
  return c;
}
const std = (o: THREE.MeshStandardMaterialParameters, kind?: Parameters<typeof finish>[1]) => finish(new THREE.MeshStandardMaterial(o), kind);

/** six strands laid in a right-hand helix; `along` says which uv axis runs down the rope */
function ropeTex(along: "u" | "v") {
  return canvasTexture(`ptRope${along}`, 256, 256, (g) => {
    g.fillStyle = "#4a4d4f"; g.fillRect(0, 0, 256, 256);
    g.save();
    if (along === "u") { g.translate(256, 0); g.rotate(Math.PI / 2); }
    for (let k = -8; k < 14; k++) {
      const x = k * (256 / 6);
      const gr = g.createLinearGradient(x, 0, x + 256 / 6, 0);
      gr.addColorStop(0, "#2d2f30"); gr.addColorStop(0.35, "#9ea3a5"); gr.addColorStop(0.55, "#c9cdcd"); gr.addColorStop(0.9, "#3a3c3d"); gr.addColorStop(1, "#262829");
      g.fillStyle = gr;
      g.beginPath(); g.moveTo(x, 256); g.lineTo(x + 256 / 6, 256); g.lineTo(x + 256 / 6 + 256, 0); g.lineTo(x + 256, 0); g.closePath(); g.fill();
    }
    // grease in the valleys
    g.globalAlpha = 0.35; g.fillStyle = "#1c1a16";
    for (let i = 0; i < 40; i++) g.fillRect((i * 67) % 256, (i * 131) % 256, 18, 6);
    g.restore();
  });
}
function corrugated() {
  return canvasTexture("ptCorr", 256, 256, (g) => {
    g.fillStyle = "#c3c8c6"; g.fillRect(0, 0, 256, 256);
    for (let x = 0; x < 256; x += 16) {
      const gr = g.createLinearGradient(x, 0, x + 16, 0);
      gr.addColorStop(0, "#9ea4a3"); gr.addColorStop(0.4, "#d8dcda"); gr.addColorStop(0.7, "#c6cbc9"); gr.addColorStop(1, "#8e9493");
      g.fillStyle = gr; g.fillRect(x, 0, 16, 256);
    }
    for (let i = 0; i < 14; i++) {
      const x = (i * 83) % 256, y = (i * 47) % 200;
      const gr = g.createLinearGradient(0, y, 0, y + 70);
      gr.addColorStop(0, "rgba(120,70,35,0.4)"); gr.addColorStop(1, "rgba(120,70,35,0)");
      g.fillStyle = gr; g.fillRect(x, y, 2, 70);
    }
    g.fillStyle = "rgba(60,60,60,0.5)"; g.fillRect(0, 250, 256, 6);
  });
}
function chequer() {
  return canvasTexture("ptCheq", 256, 256, (g) => {
    g.fillStyle = "#6f7270"; g.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 16) for (let x = 0; x < 256; x += 16) {
      g.save(); g.translate(x + 8 + ((y / 16) % 2) * 0, y + 8); g.rotate(((x + y) / 16) % 2 ? Math.PI / 4 : -Math.PI / 4);
      g.fillStyle = "#979a97"; g.fillRect(-5, -1.5, 10, 3); g.fillStyle = "#4e504e"; g.fillRect(-5, 1.5, 10, 1); g.restore();
    }
    for (let i = 0; i < 8; i++) { const x = (i * 97) % 256, y = (i * 61) % 256, rg = g.createRadialGradient(x, y, 2, x, y, 40); rg.addColorStop(0, "rgba(30,26,20,0.4)"); rg.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = rg; g.fillRect(x - 40, y - 40, 80, 80); }
  });
}

const M = {
  paint: () => cached("ptPaint", () => std({ color: "#ffffff", map: rep("pL", paintedIron("#959ca0", "ptleg"), 1, 16), roughness: 0.62, metalness: 0.25 }, "paint")),
  brace: () => cached("ptBrace", () => std({ color: "#ffffff", map: rep("pB", paintedIron("#8e9599", "ptbr"), 1, 4), roughness: 0.62, metalness: 0.25 }, "paint")),
  plate: () => cached("ptPlate", () => std({ color: "#ffffff", map: paintedIron("#8a9195", "ptpl"), roughness: 0.6, metalness: 0.25 }, "paint")),
  girder: () => cached("ptGirder", () => std({ color: "#ffffff", map: rep("pG", paintedIron("#9aa1a4", "ptgd"), 4, 1), roughness: 0.6, metalness: 0.25 }, "paint")),
  cutRed: () => cached("ptCut", () => std({ color: "#d63a22", emissive: "#6a0f04", emissiveIntensity: 0.45, roughness: 0.5 }, "paint")),
  bolt: () => cached("ptBolt", () => std({ color: "#6d6f6c", roughness: 0.45, metalness: 0.7 }, "metal")),
  sheave: () => cached("ptSheave", () => std({ color: "#ffffff", map: paintedIron("#4f5e6a", "ptsh"), roughness: 0.5, metalness: 0.35 }, "paint")),
  groove: () => cached("ptGroove", () => std({ color: "#5c5a55", roughness: 0.3, metalness: 0.85 }, "metal")),
  grease: () => cached("ptGrease", () => std({ color: "#2b2720", roughness: 0.22, metalness: 0.6 }, "metal")),
  bright: () => cached("ptBright", () => std({ color: "#b9bcbd", roughness: 0.25, metalness: 0.95 }, "metal")),
  motor: () => cached("ptMotor", () => std({ color: "#ffffff", map: paintedIron("#3f6a86", "ptmo"), roughness: 0.45, metalness: 0.3 }, "paint")),
  box: () => cached("ptBox", () => std({ color: "#ffffff", map: paintedIron("#56605f", "ptgb"), roughness: 0.5, metalness: 0.3 }, "paint")),
  yellow: () => cached("ptYellow", () => std({ color: "#ffffff", map: paintedIron("#d9a521", "ptye"), roughness: 0.5, metalness: 0.2 }, "paint")),
  lining: () => cached("ptLining", () => std({ color: "#3b3129", roughness: 0.9 }, "rubber")),
  cabinet: () => cached("ptCab", () => std({ color: "#ffffff", map: paintedIron("#d6d4c8", "ptcb"), roughness: 0.55, metalness: 0.2 }, "paint")),
  wall: () => cached("ptWall", () => std({ color: "#ffffff", map: rep("pW", corrugated(), 4, 1), roughness: 0.55, metalness: 0.45, side: THREE.DoubleSide }, "paint")),
  floor: () => cached("ptFloor", () => std({ color: "#ffffff", map: rep("pF", chequer(), 8, 14), roughness: 0.45, metalness: 0.6 }, "metal")),
  deckPlate: () => cached("ptDeck", () => std({ color: "#ffffff", map: rep("pD", chequer(), 18, 4), roughness: 0.45, metalness: 0.6 }, "metal")),
  rail: () => cached("ptRail", () => std({ color: "#6e6760", roughness: 0.45, metalness: 0.8 }, "metal")),
  sleeper: () => cached("ptSleeper", () => std({ color: "#ffffff", map: paintedIron("#3c3f40", "ptsl"), roughness: 0.6, metalness: 0.4 }, "paint")),
  galv: () => cached("ptGalv", () => std({ color: "#ffffff", map: galvanised(), roughness: 0.42, metalness: 0.85 }, "metal")),
  pier: () => cached("ptPier", () => std({ color: "#ffffff", map: rep("pP", concreteMap([1, 1], "#b7b1a6"), 0.12, 0.12), roughness: 0.92 }, "concrete")),
  plinth: () => cached("ptPlinth", () => std({ color: "#ffffff", map: concreteMap([1, 1], "#c1bcb2"), roughness: 0.9 }, "concrete")),
  block: (i: number) => cached(`ptBlock${i}`, () => std({ color: ["#ffffff", "#f1ede6", "#e4e1da"][i]!, map: concreteMap([1, 1], ["#a9a59c", "#b4aea3", "#9d9990"][i]!), roughness: 0.93 }, "concrete")),
  red: () => cached("ptRedLamp", () => new THREE.MeshStandardMaterial({ color: "#ff2a1a", emissive: "#ff2a1a", emissiveIntensity: 2 })),
  foam: () => cached("ptFoam", () => new THREE.MeshStandardMaterial({ color: "#e9f1f0", roughness: 0.9, transparent: true, opacity: 0.75, depthWrite: false })),
};

// ---- the lattice ----------------------------------------------------------------------------------------------------

type Beam = { a: V3; b: V3; w: number; h: number };
type Cut = { z: number; y0: number; y1: number } | null;

/** keep what lies outside the cut region (z > cut.z, y0 < y < y1); every member crossing it ends in a red face */
function clip(beams: Beam[], cut: Cut, keep: Beam[], caps: Beam[]) {
  for (const bm of beams) {
    if (!cut) { keep.push(bm); continue; }
    const { a, b } = bm, d = sub(b, a);
    // s where the segment is inside: z > cz and y0 < y < y1
    let s0 = 0, s1 = 1;
    const lim = (p: number, dp: number, lo: number, hi: number) => {
      if (Math.abs(dp) < 1e-9) { if (p <= lo + 1e-6 || p >= hi - 1e-6) { s0 = 1; s1 = 0; } return; }
      let ta = (lo - p) / dp, tb = (hi - p) / dp; if (ta > tb) [ta, tb] = [tb, ta];
      s0 = Math.max(s0, ta); s1 = Math.min(s1, tb);
    };
    lim(a[2], d[2], cut.z, 1e9);
    lim(a[1], d[1], cut.y0, cut.y1);
    if (s1 - s0 < 1e-4) { keep.push(bm); continue; }
    const u = norm(d), e = 0.018;
    if (s0 > 1e-4) {
      const p = lerp3(a, b, s0);
      keep.push({ ...bm, b: p });
      caps.push({ a: sub(p, mul(u, e)), b: add(p, mul(u, e)), w: bm.w * 1.05, h: bm.h * 1.05 });
    }
    if (s1 < 1 - 1e-4) {
      const p = lerp3(a, b, s1);
      keep.push({ ...bm, a: p });
      caps.push({ a: sub(p, mul(u, e)), b: add(p, mul(u, e)), w: bm.w * 1.05, h: bm.h * 1.05 });
    }
  }
}

type Lattice = { legs: Beam[]; legCaps: Beam[]; struts: Beam[]; braces: Beam[]; caps: Beam[]; gussets: THREE.Matrix4[]; bolts: THREE.Matrix4[]; rails: THREE.Matrix4[]; brackets: THREE.Matrix4[] };

function lattice(cutNear: boolean): Lattice {
  const out: Lattice = { legs: [], legCaps: [], struts: [], braces: [], caps: [], gussets: [], bolts: [], rails: [], brackets: [] };
  ZC.forEach((zc, ci) => {
    const cut: Cut = cutNear && ci === 0 ? { z: zc + CUT_DZ, y0: LV[1]! + 0.01, y1: LV[7]! - 0.01 } : null;
    const z0 = zc - CHZ, z1 = zc + CHZ;
    const corners: [number, number][] = [[CX0, z0], [CX1, z0], [CX0, z1], [CX1, z1]];
    const legs: Beam[] = corners.map(([x, z]) => ({ a: [x, PIER + 0.1, z], b: [x, TOP, z], w: LEG, h: LEG }));
    const struts: Beam[] = [], braces: Beam[] = [];
    for (let i = 0; i <= LEVELS; i++) {
      const y = i === 0 ? PIER + 0.6 : LV[i]! - (i === LEVELS ? 0.2 : 0);
      const hs = i === LEVELS ? 0.5 : 0.36;
      struts.push({ a: [CX0, y, z0], b: [CX1, y, z0], w: 0.3, h: hs }, { a: [CX0, y, z1], b: [CX1, y, z1], w: 0.3, h: hs });
      struts.push({ a: [CX0, y, z0], b: [CX0, y, z1], w: 0.3, h: hs }, { a: [CX1, y, z0], b: [CX1, y, z1], w: 0.3, h: hs });
      // the inner strut the front guide rail hangs on
      if (i > 0 && i < LEVELS) struts.push({ a: [0.35, y, z0], b: [0.35, y, z1], w: 0.24, h: 0.3 });
    }
    for (let i = 0; i < LEVELS; i++) {
      const ya = i === 0 ? PIER + 0.6 : LV[i]!, yb = LV[i + 1]! - (i + 1 === LEVELS ? 0.2 : 0);
      const faces: [V3, V3][] = [[[CX0, 0, z0], [CX1, 0, z0]], [[CX0, 0, z1], [CX1, 0, z1]], [[CX0, 0, z0], [CX0, 0, z1]], [[CX1, 0, z0], [CX1, 0, z1]]];
      for (const [p, q] of faces) {
        braces.push({ a: [p[0], ya, p[2]], b: [q[0], yb, q[2]], w: 0.2, h: 0.24 }, { a: [q[0], ya, q[2]], b: [p[0], yb, p[2]], w: 0.2, h: 0.24 });
      }
    }
    clip(legs, cut, out.legs, out.legCaps);
    clip(struts, cut, out.struts, out.caps);
    clip(braces, cut, out.braces, out.caps);
    // gussets and bolts where legs meet levels (skipped where the leg is cut away)
    for (const [x, z] of corners) {
      for (let i = 1; i <= LEVELS; i++) {
        const y = LV[i]! - (i === LEVELS ? 0.2 : 0);
        if (cut && z > cut.z && y > cut.y0 && y < cut.y1) continue;
        const sx = x > -1 ? 1 : -1, sz = z > zc ? 1 : -1;
        // a plate on the x face and one on the z face
        const px: V3 = [x + sx * (LEG / 2 + 0.014), y, z - sz * 0.25], pz: V3 = [x - sx * 0.35, y, z + sz * (LEG / 2 + 0.014)];
        out.gussets.push(boxM(px, [0.028, 0.95, 0.95]), boxM(pz, [0.95, 0.95, 0.028]));
        for (const a of [-0.34, 0, 0.34]) for (const b of [-0.34, 0.34]) {
          out.bolts.push(tubeM([px[0], px[1] + b, px[2] + a], [px[0] + sx * 0.04, px[1] + b, px[2] + a], 0.03));
          out.bolts.push(tubeM([pz[0] + a, pz[1] + b, pz[2]], [pz[0] + a, pz[1] + b, pz[2] + sz * 0.04], 0.03));
        }
      }
    }
    // counterweight guide rails (back one on the back face, front one on the inner struts) and the span's guide rail
    const yr0 = PIER + 0.6, yr1 = TOP - 0.3, mid = (yr0 + yr1) / 2, len = yr1 - yr0;
    out.rails.push(
      new THREE.Matrix4().compose(new THREE.Vector3(CX0 + 0.2, mid, zc), new THREE.Quaternion().setFromAxisAngle(UPV, Math.PI), new THREE.Vector3(1, len, 1)),
      new THREE.Matrix4().compose(new THREE.Vector3(0.2, mid, zc), new THREE.Quaternion(), new THREE.Vector3(1, len, 1)),
      new THREE.Matrix4().compose(new THREE.Vector3(CX1 + 0.18 + 0.25, mid, zc - Math.sign(zc) * 1.2), new THREE.Quaternion(), new THREE.Vector3(1, len, 1)),
    );
    for (let i = 1; i < LEVELS; i++) {
      const y = LV[i]!;
      out.brackets.push(boxM([CX0 + 0.11, y, zc], [0.22, 0.34, 0.34]), boxM([0.275, y, zc], [0.15, 0.34, 0.34]), boxM([CX1 + 0.18, y, zc - Math.sign(zc) * 1.2], [0.36, 0.34, 0.3]));
    }
  });
  return out;
}

const Beams: React.FC<{ list: Beam[]; mat: THREE.Material; geo?: THREE.BufferGeometry }> = ({ list, mat, geo }) => {
  const m = useMemo(() => list.map((b) => beamM(b.a, b.b, b.w, b.h)), [list]);
  return <Inst geo={geo ?? G.ibeam()} mat={mat} m={m} />;
};

/** a vertical box leg with a real bevel */
const Leg: React.FC<{ b: Beam; mat: THREE.Material }> = ({ b, mat }) => {
  const h = b.b[1] - b.a[1];
  return (
    <mesh position={[b.a[0], (b.a[1] + b.b[1]) / 2, b.a[2]]} material={mat} castShadow receiveShadow>
      <BevelGeometry args={[b.w, h, b.h]} radius={0.04} />
    </mesh>
  );
};

// ---- parts ----------------------------------------------------------------------------------------------------------

/** the pier cap, plinths, base plates, anchor bolts, buffers and a ring of foam at the waterline */
const Pier: React.FC<{ t: number }> = ({ t }) => {
  const plates = useMemo(() => {
    const p: THREE.Matrix4[] = [], pl: THREE.Matrix4[] = [], nuts: THREE.Matrix4[] = [];
    for (const zc of ZC) for (const x of [CX0, CX1]) for (const z of [zc - CHZ, zc + CHZ]) {
      pl.push(boxM([x, PIER + 0.03, z], [1.5, 0.06, 1.5]));
      p.push(boxM([x, PIER + 0.085, z], [1.05, 0.07, 1.05]));
      for (const a of [-0.38, 0.38]) for (const b of [-0.38, 0.38]) nuts.push(tubeM([x + a, PIER + 0.12, z + b], [x + a, PIER + 0.2, z + b], 0.045));
    }
    return { p, pl, nuts };
  }, []);
  const foamS = 1 + 0.02 * Math.sin(t * 1.3);
  return (
    <group>
      <mesh geometry={G.pier()} material={M.pier()} position={[-1, PIER, 0]} castShadow receiveShadow />
      <Inst geo={G.box()} mat={M.plinth()} m={plates.pl} />
      <Inst geo={G.box()} mat={M.plate()} m={plates.p} />
      <Inst geo={G.hex()} mat={M.bolt()} m={plates.nuts} />
      {/* counterweight buffers: spring stacks on a steel base, under each counterweight */}
      {ZC.map((zc) => [-3.0, -1.0].map((x) => (
        <group key={`${zc}${x}`} position={[x, PIER, zc]}>
          <mesh material={M.plate()} position={[0, 0.06, 0]} castShadow><BevelGeometry args={[0.7, 0.12, 0.7]} /></mesh>
          <mesh material={M.yellow()} position={[0, 0.5, 0]} castShadow><cylinderGeometry args={[0.2, 0.22, 0.8, 18]} /></mesh>
          <mesh material={M.lining()} position={[0, 0.96, 0]} castShadow><cylinderGeometry args={[0.24, 0.24, 0.12, 18]} /></mesh>
        </group>
      )))}
      <mesh rotation-x={-Math.PI / 2} position={[-1, 0.02, 0]} scale={[foamS, foamS, 1]} material={M.foam()}>
        <ringGeometry args={[6.05, 6.9, 64]} />
      </mesh>
    </group>
  );
};

/** one column's sheave, axle, bearings, gear ring, pinion and the frame under them; `ang` the sheave's turn */
const SheaveSet: React.FC<{ zc: number; ang: number }> = ({ zc, ang }) => {
  const s = Math.sign(zc);
  const spokes = useMemo(() => Array.from({ length: 8 }, (_, i) => {
    const a = (i / 8) * TAU + Math.PI / 8;
    return tubeM([0.5 * Math.cos(a), 0.5 * Math.sin(a), 0], [1.75 * Math.cos(a), 1.75 * Math.sin(a), 0], 1);
  }), []);
  const gearBolts = useMemo(() => Array.from({ length: 24 }, (_, i) => {
    const a = (i / 24) * TAU;
    return tubeM([1.5 * Math.cos(a), 1.5 * Math.sin(a), 0], [1.5 * Math.cos(a), 1.5 * Math.sin(a), -0.06], 0.028);
  }), []);
  const frame = useMemo(() => {
    const b: Beam[] = [];
    for (const dz of [-0.85, 0.85]) b.push({ a: [CX0 - 0.1, TOP + 0.5, zc + dz], b: [CX1 + 0.1, TOP + 0.5, zc + dz], w: 0.34, h: 1.0 });
    b.push({ a: [CX0, TOP + 0.5, zc - 1.2], b: [CX0, TOP + 0.5, zc + 1.2], w: 0.3, h: 0.9 }, { a: [CX1, TOP + 0.5, zc - 1.2], b: [CX1, TOP + 0.5, zc + 1.2], w: 0.3, h: 0.9 });
    return b;
  }, [zc]);
  const pinAng = -ang * (GEAR_N / PIN_N);
  return (
    <group>
      <Beams list={frame} mat={M.girder()} />
      {[-0.85, 0.85].map((dz) => (
        <group key={dz} position={[0, SY, zc + dz]}>
          <mesh geometry={G.pillow()} material={M.box()} castShadow receiveShadow />
          {[-0.44, 0.44].map((x) => <mesh key={x} material={M.bolt()} position={[x, -0.38, 0]}><cylinderGeometry args={[0.045, 0.045, 0.12, 6]} /></mesh>)}
          <mesh material={M.grease()} position={[0, 0.36, 0]}><cylinderGeometry args={[0.025, 0.025, 0.08, 8]} /></mesh>
          <mesh material={M.box()} position={[0, 0.2, 0]}><boxGeometry args={[0.7, 0.03, 0.38]} /></mesh>
        </group>
      ))}
      {/* the axle */}
      <mesh material={M.bright()} position={[0, SY, zc]} rotation-x={Math.PI / 2} castShadow><cylinderGeometry args={[0.2, 0.2, 2.2, 28]} /></mesh>
      {[-1.1, 1.1].map((dz) => <mesh key={dz} material={M.grease()} position={[0, SY, zc + dz]} rotation-x={Math.PI / 2}><cylinderGeometry args={[0.23, 0.23, 0.06, 6]} /></mesh>)}
      <group position={[0, SY, zc]} rotation-z={ang}>
        <mesh geometry={G.sheaveRim()} material={M.sheave()} castShadow receiveShadow />
        <mesh material={M.groove()} rotation-x={Math.PI / 2}><cylinderGeometry args={[2.035, 2.035, 0.76, 96, 1, true]} /></mesh>
        <mesh geometry={G.hub()} material={M.sheave()} castShadow />
        <Inst geo={G.spoke()} mat={M.sheave()} m={spokes} />
        {/* the gear ring on the inner face, bolted to the spokes */}
        <group position={[0, 0, -s * 0.58]}>
          <mesh geometry={G.gear()} material={M.grease()} castShadow />
          <group position={[0, 0, s * 0.09]}><Inst geo={G.hex()} mat={M.bolt()} m={gearBolts} /></group>
        </group>
      </group>
      {/* the pinion on the end of the drive shaft, meshing at the gear ring */}
      <group position={[PIN_X, SHAFT_Y, zc - s * 0.58]} rotation-z={pinAng}>
        <mesh geometry={G.pinion()} material={M.bright()} castShadow />
        <mesh material={M.box()} position={[0, 0, -s * 0.2]} rotation-x={Math.PI / 2}><cylinderGeometry args={[0.16, 0.16, 0.2, 20]} /></mesh>
      </group>
      {/* a guard over the gear mesh */}
      <mesh material={M.yellow()} position={[PIN_X + 0.05, SHAFT_Y - 0.05, zc - s * 0.58]} castShadow><BevelGeometry args={[0.5, 0.9, 0.36]} radius={0.05} /></mesh>
    </group>
  );
};

/** ropes for one column: over the sheave, down to the span bracket and to the counterweight yoke */
const Ropes: React.FC<{ zc: number; lift: number; mSpan: THREE.MeshStandardMaterial; mCw: THREE.MeshStandardMaterial; mArc: THREE.MeshStandardMaterial }> = ({ zc, lift, mSpan, mCw, mArc }) => {
  const yS = SOCK_SPAN + LIFT * lift, yC = cwTop(lift) + 0.35;
  const mS = ROPES.map((dz) => tubeM([RC, yS, zc + dz], [RC, SY, zc + dz], 1));
  const mC = ROPES.map((dz) => tubeM([-RC, yC, zc + dz], [-RC, SY, zc + dz], 1));
  const arcs = ROPES.map((dz) => new THREE.Matrix4().makeTranslation(0, SY, zc + dz));
  return (
    <group>
      <Inst geo={G.ropeCyl()} mat={mSpan} m={mS} />
      <Inst geo={G.ropeCyl()} mat={mCw} m={mC} />
      <Inst geo={G.ropeArc()} mat={mArc} m={arcs} />
    </group>
  );
};

/** the counterweight in one column: nine concrete blocks in a steel frame, yoke, sockets, guide shoes, tie rods */
const Counterweight: React.FC<{ zc: number; lift: number }> = ({ zc, lift }) => {
  const top = cwTop(lift), bot = top - CW_H;
  const blocks = useMemo(() => Array.from({ length: 9 }, (_, i) => Math.floor(random(`ptblk${zc}:${i}`) * 3)), [zc]);
  const bh = (CW_H - 1.0) / 9;
  const bw = CWX1 - CWX0, cx = (CWX0 + CWX1) / 2;
  return (
    <group>
      {/* yoke and bottom plate */}
      <mesh material={M.plate()} position={[cx, top - 0.3, zc]} castShadow receiveShadow><BevelGeometry args={[bw + 0.3, 0.6, 2.2]} radius={0.05} /></mesh>
      <mesh material={M.plate()} position={[cx, bot + 0.2, zc]} castShadow receiveShadow><BevelGeometry args={[bw + 0.3, 0.4, 2.2]} radius={0.04} /></mesh>
      {blocks.map((k, i) => (
        <mesh key={i} material={M.block(k)} position={[cx, bot + 0.4 + bh * (i + 0.5), zc]} castShadow receiveShadow>
          <BevelGeometry args={[bw - 0.04, bh - 0.035, 2.0]} radius={0.05} />
        </mesh>
      ))}
      {/* side channels of the frame */}
      {[CWX0 - 0.08, CWX1 + 0.08].map((x) => (
        <mesh key={x} material={M.plate()} position={[x, (top + bot) / 2, zc]} castShadow><BevelGeometry args={[0.16, CW_H, 1.0]} radius={0.03} /></mesh>
      ))}
      {/* tie rods with nuts on the front face */}
      {[cx - 1.0, cx + 1.0].map((x) => (
        <group key={x}>
          <mesh material={M.bright()} position={[x, (top + bot) / 2, zc + 1.03]}><cylinderGeometry args={[0.035, 0.035, CW_H - 0.8, 10]} /></mesh>
          {[bot + 0.44, top - 0.64].map((y) => <mesh key={y} material={M.bolt()} position={[x, y, zc + 1.03]}><cylinderGeometry args={[0.07, 0.07, 0.08, 6]} /></mesh>)}
        </group>
      ))}
      {/* guide shoes around both rails, top and bottom */}
      {[top - 0.35, bot + 0.3].map((y) => (
        <group key={y}>
          <mesh material={M.box()} position={[RAIL_BACK - 0.05, y, zc]} castShadow><BevelGeometry args={[0.36, 0.5, 0.3]} radius={0.03} /></mesh>
          <mesh material={M.box()} position={[RAIL_FRONT + 0.05, y, zc]} castShadow><BevelGeometry args={[0.36, 0.5, 0.3]} radius={0.03} /></mesh>
          {[RAIL_BACK - 0.05, RAIL_FRONT + 0.05].map((x) => <mesh key={x} material={M.grease()} position={[x, y, zc]}><boxGeometry args={[0.38, 0.52, 0.06]} /></mesh>)}
        </group>
      ))}
      {/* rope sockets on the yoke */}
      {ROPES.map((dz) => <mesh key={dz} geometry={G.socket()} material={M.galv()} position={[-RC, top, zc + dz]} castShadow />)}
      <mesh material={M.plate()} position={[-RC, top + 0.05, zc]}><boxGeometry args={[0.3, 0.1, 0.95]} /></mesh>
    </group>
  );
};

/** the machine room between the column tops: house, motors, transfer box, brake, main reducer, shafts */
const MachineRoom: React.FC<{ ang: number; cut: boolean; brake: number; t: number }> = ({ ang, cut, brake, t }) => {
  const [x0, x1] = MR.x, [z0, z1] = MR.z, y0 = MR.y0, h = MR.h;
  const W = 0.12;
  const pin = -ang * (GEAR_N / PIN_N), mot = pin * 18;
  const open = clamp01(brake) * 0.04;
  const sy = 34.75;
  const walls: { p: V3; s: V3; cap: boolean }[] = [
    { p: [x0, y0 + h / 2, 0], s: [W, h, z1 - z0], cap: true },
    { p: [(x0 + x1) / 2, y0 + h / 2, z0], s: [x1 - x0, h, W], cap: true },
    { p: [(x0 + x1) / 2, y0 + h / 2, z1], s: [x1 - x0, h, W], cap: true },
  ];
  const lampK = 0.5 + 0.5 * Math.cos(t * TAU * 0.5);
  return (
    <group>
      {/* the two plate girders it sits on, spanning between the columns, and its floor */}
      {[CX0 + 0.2, CX1 - 0.2].map((x) => <mesh key={x} material={M.girder()} position={[x, TOP - 0.7, 0]} castShadow receiveShadow><BevelGeometry args={[0.45, 1.4, 2 * (ZC[0]! - CHZ) + 0.6]} radius={0.04} /></mesh>)}
      <mesh material={M.floor()} position={[(x0 + x1) / 2, y0 + 0.04, 0]} receiveShadow castShadow><boxGeometry args={[x1 - x0, 0.08, z1 - z0]} /></mesh>
      {/* walls */}
      {walls.map((w, i) => (
        <group key={i}>
          <mesh material={M.wall()} position={w.p} castShadow receiveShadow><boxGeometry args={w.s} /></mesh>
          {cut && <mesh material={M.cutRed()} position={[w.p[0], y0 + h + 0.01, w.p[2]]}><boxGeometry args={[w.s[0] + 0.01, 0.02, w.s[2] + 0.01]} /></mesh>}
        </group>
      ))}
      {cut ? (
        // the span-side wall's stubs at both ends, cut in red
        [z0 + 0.35, z1 - 0.35].map((z) => (
          <group key={z}>
            <mesh material={M.wall()} position={[x1, y0 + h / 2, z]} castShadow><boxGeometry args={[W, h, 0.7]} /></mesh>
            <mesh material={M.cutRed()} position={[x1, y0 + h / 2, z + (z > 0 ? -0.36 : 0.36)]}><boxGeometry args={[W + 0.01, h, 0.02]} /></mesh>
            <mesh material={M.cutRed()} position={[x1, y0 + h + 0.01, z]}><boxGeometry args={[W + 0.01, 0.02, 0.7]} /></mesh>
          </group>
        ))
      ) : (
        <>
          <mesh material={M.wall()} position={[x1, y0 + h / 2, 0]} castShadow receiveShadow><boxGeometry args={[W, h, z1 - z0]} /></mesh>
          <mesh material={M.girder()} position={[(x0 + x1) / 2 - 0.2, y0 + h + 0.12, 0]} rotation-z={0.05} castShadow receiveShadow><boxGeometry args={[x1 - x0 + 0.8, 0.12, z1 - z0 + 0.6]} /></mesh>
        </>
      )}
      {/* eave beams still there when the roof is off */}
      {cut && [z0, z1].map((z) => <mesh key={z} material={M.girder()} position={[(x0 + x1) / 2, y0 + h - 0.1, z]}><boxGeometry args={[x1 - x0, 0.2, 0.22]} /></mesh>)}
      {/* the door in the back wall */}
      <mesh material={M.box()} position={[x0 - 0.07, y0 + 1.05, -2.6]}><boxGeometry args={[0.04, 2.1, 0.95]} /></mesh>
      {/* aviation lights on the roof corners */}
      {[[x0, z0], [x0, z1], [x1, z0], [x1, z1]].map(([x, z], i) => (
        <group key={i} position={[x!, y0 + h + 0.2, z!]}>
          <mesh material={M.box()}><cylinderGeometry args={[0.06, 0.08, 0.3, 10]} /></mesh>
          <mesh material={M.red()} position={[0, 0.22, 0]} scale={0.7 + 0.3 * lampK}><sphereGeometry args={[0.11, 12, 8]} /></mesh>
        </group>
      ))}

      {/* two motors, their shafts along z into the transfer gearbox */}
      {[1, -1].map((sz) => (
        <group key={sz} position={[0.4, sy, sz * 1.75]}>
          <mesh geometry={G.motor()} material={M.motor()} scale={[1, 1, 1.0]} castShadow receiveShadow />
          <mesh geometry={G.bell()} material={M.motor()} position={[0, 0, sz * 0.5]} scale={[1, 1, sz]} castShadow />
          <mesh geometry={G.bell()} material={M.motor()} position={[0, 0, -sz * 0.5]} scale={[1, 1, -sz * 0.6]} castShadow />
          {/* fan cowl with its grille ring */}
          <mesh material={M.grease()} position={[0, 0, sz * 0.75]} rotation-x={Math.PI / 2}><cylinderGeometry args={[0.35, 0.35, 0.04, 28]} /></mesh>
          <mesh material={M.cabinet()} position={[0, 0.56, 0.05]} castShadow><BevelGeometry args={[0.34, 0.22, 0.36]} radius={0.02} /></mesh>
          {[-0.3, 0.3].map((x) => <mesh key={x} material={M.motor()} position={[x, -0.45, 0]} castShadow><BevelGeometry args={[0.16, 0.2, 0.9]} radius={0.02} /></mesh>)}
          <mesh material={M.box()} position={[0, -0.6, 0]} receiveShadow><BevelGeometry args={[0.9, 0.12, 1.2]} radius={0.02} /></mesh>
          <mesh material={M.bright()} position={[0, 0, -sz * 0.72]} rotation-x={Math.PI / 2} rotation-y={mot}><cylinderGeometry args={[0.06, 0.06, 0.4, 12]} /></mesh>
          {/* a shaft coupling with its bolts showing the turn */}
          <group position={[0, 0, -sz * 0.9]} rotation-z={mot}>
            <mesh geometry={G.flange()} material={M.box()} rotation-x={Math.PI / 2} scale={[0.17, 0.12, 0.17]} />
            {[0, 1, 2, 3].map((k) => <mesh key={k} material={M.bolt()} position={[0.13 * Math.cos(k * TAU / 4), 0.13 * Math.sin(k * TAU / 4), 0]} rotation-x={Math.PI / 2}><cylinderGeometry args={[0.018, 0.018, 0.14, 6]} /></mesh>)}
          </group>
        </group>
      ))}
      {/* transfer gearbox */}
      <mesh material={M.box()} position={[0.4, sy - 0.05, 0]} castShadow receiveShadow><BevelGeometry args={[0.9, 0.9, 1.0]} radius={0.06} /></mesh>
      {[-0.25, 0, 0.25].map((x) => <mesh key={x} material={M.box()} position={[0.4 + x, sy - 0.05, 0]}><BevelGeometry args={[0.05, 0.95, 1.06]} radius={0.015} /></mesh>)}
      {/* the brake shaft, drum, shoes, arms, spring and thruster */}
      <mesh material={M.bright()} position={[-0.7, sy, 0]} rotation-z={Math.PI / 2}><cylinderGeometry args={[0.08, 0.08, 1.9, 14]} /></mesh>
      <group position={[-0.6, sy, 0]} rotation-x={mot * 0.2}>
        <mesh geometry={G.drum()} material={M.bright()} castShadow />
        {[0, 1, 2, 3, 4, 5].map((k) => <mesh key={k} material={M.bolt()} position={[0.13, 0.2 * Math.cos(k * TAU / 6), 0.2 * Math.sin(k * TAU / 6)]} rotation-z={Math.PI / 2}><cylinderGeometry args={[0.02, 0.02, 0.06, 6]} /></mesh>)}
      </group>
      {[1, -1].map((sz) => (
        <group key={sz}>
          <group position={[-0.6, sy, sz * open]} rotation-x={sz > 0 ? 0 : Math.PI}>
            <mesh geometry={G.shoe()} material={M.lining()} rotation-y={0} />
          </group>
          <mesh material={M.yellow()} position={[-0.6, sy - 0.1, sz * (0.5 + open)]} castShadow><BevelGeometry args={[0.12, 1.2, 0.1]} radius={0.02} /></mesh>
        </group>
      ))}
      <mesh material={M.yellow()} position={[-0.6, sy - 0.62, 0]} castShadow><BevelGeometry args={[0.5, 0.12, 1.3]} radius={0.02} /></mesh>
      {/* the thruster across the arm tops, and the spring */}
      <mesh material={M.cabinet()} position={[-0.6, sy + 0.55, 0.1]} rotation-x={Math.PI / 2} castShadow><cylinderGeometry args={[0.1, 0.1, 0.6, 18]} /></mesh>
      <mesh material={M.bright()} position={[-0.6, sy + 0.55, -0.35]} rotation-x={Math.PI / 2}><cylinderGeometry args={[0.03, 0.03, 0.4, 8]} /></mesh>
      <mesh material={M.yellow()} position={[-0.6, sy + 0.32, 0]} rotation-x={Math.PI / 2}><torusGeometry args={[0.05, 0.015, 6, 12]} /></mesh>
      {/* the main reducer with its ribs, the drive shaft out to both pinions */}
      <mesh material={M.box()} position={[PIN_X, y0 + 0.75, 0]} castShadow receiveShadow><BevelGeometry args={[1.5, 1.4, 1.3]} radius={0.08} /></mesh>
      <mesh material={M.box()} position={[PIN_X, y0 + 1.48, 0]} castShadow><BevelGeometry args={[1.6, 0.08, 1.4]} radius={0.02} /></mesh>
      {[-0.5, 0, 0.5].map((z) => <mesh key={z} material={M.box()} position={[PIN_X, y0 + 0.75, z]}><BevelGeometry args={[1.58, 1.3, 0.05]} radius={0.015} /></mesh>)}
      <mesh material={M.grease()} position={[PIN_X + 0.4, y0 + 1.6, 0.3]}><cylinderGeometry args={[0.06, 0.06, 0.16, 10]} /></mesh>
      {[1, -1].map((sz) => {
        const zEnd = ZC[0]! - 0.58 - 0.2, zs = 0.65, L = zEnd - zs;
        return (
          <group key={sz}>
            <mesh material={M.bright()} position={[PIN_X, SHAFT_Y, sz * (zs + L / 2)]} rotation-x={Math.PI / 2} castShadow><cylinderGeometry args={[0.09, 0.09, L, 16]} /></mesh>
            {[3.2, 5.3].map((z) => (
              <group key={z}>
                <mesh geometry={G.plummer()} material={M.box()} position={[PIN_X, SHAFT_Y, sz * z]} castShadow />
                <mesh material={M.box()} position={[PIN_X, (SHAFT_Y - 0.26 + y0) / 2, sz * z]}><BevelGeometry args={[0.6, SHAFT_Y - 0.26 - y0, 0.3]} radius={0.02} /></mesh>
              </group>
            ))}
            <group position={[PIN_X, SHAFT_Y, sz * 2.1]} rotation-z={pin}>
              <mesh geometry={G.flange()} material={M.box()} rotation-x={Math.PI / 2} scale={[0.22, 0.12, 0.22]} />
              {[0, 1, 2, 3, 4, 5].map((k) => <mesh key={k} material={M.bolt()} position={[0.17 * Math.cos(k * TAU / 6), 0.17 * Math.sin(k * TAU / 6), 0]} rotation-x={Math.PI / 2}><cylinderGeometry args={[0.02, 0.02, 0.15, 6]} /></mesh>)}
            </group>
          </group>
        );
      })}
      {/* control cabinet and a cable tray */}
      <mesh material={M.cabinet()} position={[x0 + 0.45, y0 + 1.1, 3.6]} castShadow receiveShadow><BevelGeometry args={[0.6, 2.2, 1.6]} radius={0.03} /></mesh>
      <mesh material={M.box()} position={[x0 + 0.76, y0 + 1.2, 3.6]}><boxGeometry args={[0.02, 1.9, 0.02]} /></mesh>
      <mesh material={M.galv()} position={[x0 + 0.3, y0 + 3.6, 0]}><boxGeometry args={[0.3, 0.08, z1 - z0 - 0.4]} /></mesh>
    </group>
  );
};

/** the caged ladder down the near column */
const Ladder: React.FC = () => {
  const zc = ZC[0]!, x = 1.15, y0 = PIER + 0.2, y1 = TOP;
  const m = useMemo(() => {
    const rungs: THREE.Matrix4[] = [], hoops: THREE.Matrix4[] = [];
    for (let y = y0 + 0.3; y < y1; y += 0.3) rungs.push(tubeM([x, y, zc - 0.22], [x, y, zc + 0.22], 0.016));
    for (let y = y0 + 2.4; y < y1; y += 0.9) hoops.push(new THREE.Matrix4().compose(new THREE.Vector3(x - 0.38, y, zc), new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2, 0, -Math.PI * 0.1)), new THREE.Vector3(1, 1, 1)));
    return { rungs, hoops };
  }, []);
  return (
    <group>
      {[-0.24, 0.24].map((dz) => <mesh key={dz} material={M.yellow()} position={[x, (y0 + y1) / 2, zc + dz]} castShadow><boxGeometry args={[0.06, y1 - y0, 0.02]} /></mesh>)}
      <Inst geo={G.cyl()} mat={M.yellow()} m={m.rungs} />
      <Inst geo={G.hoop()} mat={M.yellow()} m={m.hoops} />
    </group>
  );
};

/** the span's end (its own frame: rail level y = RAIL), rollers, brackets, lock bolts */
const SpanEnd: React.FC<{ lift: number; lock: number }> = ({ lift, lock }) => {
  const rollAng = -(LIFT * lift) / 0.23;
  const parts = useMemo(() => {
    const keep: Beam[] = [], caps: Beam[] = [];
    const chords: Beam[] = [];
    for (const z of [TZ, -TZ]) {
      chords.push({ a: [EPX, BCY, z], b: [SPAN_END + 2, BCY, z], w: 0.6, h: 0.9 });
      chords.push({ a: [EPX, TCY, z], b: [SPAN_END + 2, TCY, z], w: 0.7, h: 0.8 });
      chords.push({ a: [EPX + 0.2, TCY - 0.2, z], b: [EPX + 7.2, BCY + 0.3, z], w: 0.5, h: 0.6 });
      chords.push({ a: [EPX + 7.2, BCY + 0.3, z], b: [EPX + 14.2, TCY - 0.2, z], w: 0.5, h: 0.6 });
      chords.push({ a: [EPX + 7.2, BCY, z], b: [EPX + 7.2, TCY, z], w: 0.45, h: 0.5 });
    }
    // cross girders, stringers, top struts
    for (const x of [EPX, EPX + 3.6, EPX + 7.2, EPX + 10.8]) chords.push({ a: [x, 4.1, -TZ], b: [x, 4.1, TZ], w: 0.36, h: 0.9 });
    for (const z of [0.9, -0.9]) chords.push({ a: [EPX - 0.1, 4.55, z], b: [SPAN_END + 2, 4.55, z], w: 0.3, h: 0.5 });
    for (const x of [EPX, EPX + 7.2]) chords.push({ a: [x, TCY, -TZ], b: [x, TCY, TZ], w: 0.3, h: 0.6 });
    chords.push({ a: [EPX, TCY - 0.2, -TZ], b: [EPX + 7.2, TCY - 0.2, TZ], w: 0.2, h: 0.25 }, { a: [EPX, TCY - 0.2, TZ], b: [EPX + 7.2, TCY - 0.2, -TZ], w: 0.2, h: 0.25 });
    // portal knee braces at the end
    for (const s of [1, -1]) chords.push({ a: [EPX, TCY - 2.6, s * TZ], b: [EPX, TCY - 0.3, s * (TZ - 2.2)], w: 0.25, h: 0.3 });
    // the far end of this piece is cut off at SPAN_END (the rest of the span is another model)
    for (const b of chords) {
      if (b.b[0] <= SPAN_END) { keep.push(b); continue; }
      const k = (SPAN_END - b.a[0]) / (b.b[0] - b.a[0]);
      if (k <= 0) continue;
      const p = lerp3(b.a, b.b, k), u = norm(sub(b.b, b.a));
      keep.push({ ...b, b: p });
      caps.push({ a: sub(p, mul(u, 0.02)), b: p, w: b.w * 1.05, h: b.h * 1.05 });
    }
    const sleepers: THREE.Matrix4[] = [];
    for (let x = EPX + 0.2; x < SPAN_END; x += 0.6) sleepers.push(boxM([x, 4.88, 0], [0.22, 0.12, 2.6]));
    return { keep, caps, sleepers };
  }, []);
  const lk = clamp01(lock);
  return (
    <group position={[0, LIFT * lift, 0]}>
      {/* end posts: built-up boxes with a real bevel */}
      {[TZ, -TZ].map((z) => (
        <group key={z}>
          <mesh material={M.paint()} position={[EPX, (BCY + TCY) / 2, z]} castShadow receiveShadow><BevelGeometry args={[0.7, TCY - BCY + 0.8, 0.7]} radius={0.05} /></mesh>
          {/* span shoe */}
          <mesh material={M.plate()} position={[EPX, BCY - 0.5, z]} castShadow><BevelGeometry args={[0.9, 0.2, 0.9]} radius={0.03} /></mesh>
        </group>
      ))}
      <Beams list={parts.keep} mat={M.girder()} />
      <Beams list={parts.caps} mat={M.cutRed()} />
      <Inst geo={G.box()} mat={M.sleeper()} m={parts.sleepers} />
      {[0.838, -0.838].map((z) => (
        <group key={z}>
          <mesh geometry={G.rail()} material={M.rail()} position={[(EPX - 0.35 + SPAN_END) / 2, 4.94, z]} scale={[SPAN_END - EPX + 0.35, 1, 1]} castShadow />
          <mesh material={M.cutRed()} position={[SPAN_END + 0.005, 5.02, z]}><boxGeometry args={[0.01, 0.17, 0.15]} /></mesh>
        </group>
      ))}
      {[0.62, -0.62].map((z) => <mesh key={z} geometry={G.rail()} material={M.rail()} position={[(EPX + 0.6 + SPAN_END) / 2, 4.94, z]} scale={[SPAN_END - EPX - 0.6, 0.8, 0.9]} />)}
      {[1, -1].map((s) => <mesh key={s} material={M.deckPlate()} position={[(EPX + SPAN_END) / 2, 4.84, s * 3.0]} receiveShadow><boxGeometry args={[SPAN_END - EPX, 0.03, 3.2]} /></mesh>)}
      {/* per side: roller brackets and rollers on the column's guide rail, the rope bracket and its sockets */}
      {ZC.map((zc) => {
        const s = Math.sign(zc), zr = zc - s * 1.2;
        return (
          <group key={zc}>
            {[4.6, 12.8].map((y) => (
              <group key={y}>
                <mesh material={M.plate()} position={[2.45, y, (TZ + 0.35 + zr * s) / 2 * s]} castShadow><BevelGeometry args={[0.5, 0.5, Math.abs(zr) - TZ - 0.15]} radius={0.04} /></mesh>
                {[-0.3, 0.3].map((dy) => (
                  <group key={dy} position={[2.12 + 0.18, y + dy, zr]}>
                    <group rotation-z={rollAng}><mesh geometry={G.roller()} material={M.bright()} castShadow />
                      {[0, 1, 2].map((k) => <mesh key={k} material={M.bolt()} position={[0.12 * Math.cos(k * TAU / 3), 0.12 * Math.sin(k * TAU / 3), 0.11]} rotation-x={Math.PI / 2}><cylinderGeometry args={[0.02, 0.02, 0.03, 6]} /></mesh>)}
                    </group>
                    {[-0.13, 0.13].map((dz) => <mesh key={dz} material={M.plate()} position={[0.06, 0, dz]}><boxGeometry args={[0.4, 0.26, 0.03]} /></mesh>)}
                  </group>
                ))}
              </group>
            ))}
            {/* rope bracket at the end post top and the eight sockets */}
            <mesh material={M.plate()} position={[2.45, SOCK_SPAN - 0.3, s * (TZ + (Math.abs(zc) + 0.6 - TZ) / 2)]} castShadow receiveShadow>
              <BevelGeometry args={[1.0, 0.6, Math.abs(zc) + 0.6 - TZ]} radius={0.05} />
            </mesh>
            {ROPES.map((dz) => <mesh key={dz} geometry={G.socket()} material={M.galv()} position={[RC, SOCK_SPAN - 0.35, zc + dz]} castShadow />)}
            <mesh material={M.plate()} position={[RC, SOCK_SPAN - 0.02, zc]}><boxGeometry args={[0.24, 0.06, 0.95]} /></mesh>
          </group>
        );
      })}
      {/* lock bolts: housing, bolt, actuator */}
      {LOCK.z.map((z) => {
        const tip = LOCK.sockTop - 0.35 + LOCK.travel * (1 - lk);
        return (
          <group key={z}>
            <mesh material={M.yellow()} position={[LOCK.x, 3.85, z]} castShadow receiveShadow><BevelGeometry args={[0.44, 1.0, 0.44]} radius={0.04} /></mesh>
            <mesh material={M.yellow()} position={[LOCK.x, 3.37, z]} castShadow><cylinderGeometry args={[0.2, 0.2, 0.08, 20]} /></mesh>
            <mesh material={M.bright()} position={[LOCK.x, tip + LOCK.len / 2, z]} castShadow><cylinderGeometry args={[0.1, 0.1, LOCK.len, 24]} /></mesh>
            <mesh material={M.bright()} position={[LOCK.x, tip + 0.03, z]}><cylinderGeometry args={[0.1, 0.07, 0.06, 24]} /></mesh>
            <mesh material={M.plate()} position={[LOCK.x - 0.27, 4.3, z]}><boxGeometry args={[0.1, 0.4, 0.5]} /></mesh>
            {/* actuator cylinder beside it, its rod following the bolt */}
            <mesh material={M.box()} position={[LOCK.x + 0.34, 4.0, z]} castShadow><cylinderGeometry args={[0.08, 0.08, 0.7, 16]} /></mesh>
            <mesh material={M.bright()} position={[LOCK.x + 0.34, 3.5 + (tip - (LOCK.sockTop - 0.35)) * 0.5, z]}><cylinderGeometry args={[0.03, 0.03, 0.5, 10]} /></mesh>
            <mesh material={M.box()} position={[LOCK.x + 0.17, tip + 0.75, z]}><boxGeometry args={[0.36, 0.08, 0.1]} /></mesh>
          </group>
        );
      })}
    </group>
  );
};

/** fixed parts on the pier: the approach track's end, the span's bearing seats, the lock sockets */
const TrackEnd: React.FC = () => {
  const parts = useMemo(() => {
    const keep: Beam[] = [], caps: Beam[] = [];
    for (const z of [0.9, -0.9]) {
      keep.push({ a: [-7, 4.2, z], b: [2.2, 4.2, z], w: 0.45, h: 1.0 });
      caps.push({ a: [-7.02, 4.2, z], b: [-7, 4.2, z], w: 0.47, h: 1.05 });
    }
    for (const x of [-6.4, -3.0, 0.4]) keep.push({ a: [x, 4.2, -0.9], b: [x, 4.2, 0.9], w: 0.25, h: 0.7 });
    const sleepers: THREE.Matrix4[] = [];
    for (let x = -6.8; x < 2.1; x += 0.6) sleepers.push(boxM([x, 4.88, 0], [0.22, 0.12, 2.6]));
    return { keep, caps, sleepers };
  }, []);
  return (
    <group>
      <Beams list={parts.keep} mat={M.girder()} />
      <Beams list={parts.caps} mat={M.cutRed()} />
      <Inst geo={G.box()} mat={M.sleeper()} m={parts.sleepers} />
      {[0.838, -0.838].map((z) => (
        <group key={z}>
          <mesh geometry={G.rail()} material={M.rail()} position={[(-7 + 2.2) / 2, 4.94, z]} scale={[9.2, 1, 1]} castShadow />
          <mesh material={M.cutRed()} position={[-7.005, 5.02, z]}><boxGeometry args={[0.01, 0.17, 0.15]} /></mesh>
        </group>
      ))}
      {/* the track girders' bearings */}
      {[-6.0, 1.6].map((x) => [0.9, -0.9].map((z) => (
        <mesh key={`${x}${z}`} material={M.plinth()} position={[x, (PIER + 3.7) / 2, z]} castShadow receiveShadow><BevelGeometry args={[0.8, 3.7 - PIER, 0.8]} radius={0.05} /></mesh>
      )))}
      {/* the span's bearing seats */}
      {[TZ, -TZ].map((z) => (
        <group key={z}>
          <mesh material={M.plinth()} position={[EPX, PIER + 0.3, z]} castShadow receiveShadow><BevelGeometry args={[1.3, 0.6, 1.3]} radius={0.06} /></mesh>
          <mesh material={M.plate()} position={[EPX, PIER + 0.725, z]} castShadow><BevelGeometry args={[1.0, 0.25, 1.0]} radius={0.03} /></mesh>
        </group>
      ))}
      {/* the lock bolt sockets */}
      {LOCK.z.map((z) => (
        <group key={z}>
          <mesh material={M.plinth()} position={[LOCK.x, PIER + 0.14, z]} castShadow receiveShadow><BevelGeometry args={[0.9, 0.28, 0.9]} radius={0.04} /></mesh>
          <mesh material={M.yellow()} position={[LOCK.x, (PIER + 0.28 + LOCK.sockTop) / 2, z]} castShadow><BevelGeometry args={[0.6, LOCK.sockTop - PIER - 0.28, 0.6]} radius={0.04} /></mesh>
          <mesh geometry={G.ring()} material={M.bright()} position={[LOCK.x, LOCK.sockTop, z]} />
          <mesh material={M.grease()} position={[LOCK.x, LOCK.sockTop + 0.005, z]} rotation-x={-Math.PI / 2}><circleGeometry args={[0.11, 20]} /></mesh>
        </group>
      ))}
    </group>
  );
};

// ---- the whole tower ------------------------------------------------------------------------------------------------

/**
 * `lift` 0 = span down at the track, 1 = raised 17 m (the counterweights fall 17 m, the sheaves turn to match);
 * `lock` 0..1 the lock bolts withdrawn..in their sockets; `brake` 0 applied..1 released; `cut` the near column's
 * front face and the machine room's roof and span-side wall removed (default on); `t` seconds.
 */
export const PambanTower: React.FC<{ lift: number; lock?: number; brake?: number; t?: number; cut?: boolean }> = ({ lift, lock = 0, brake = 0, t = 0, cut = true }) => {
  const L = clamp01(lift);
  const ang = (LIFT * L) / RC;
  const lat = useMemo(() => lattice(cut), [cut]);
  const ropeMats = useMemo(() => {
    const make = (along: "u" | "v") => {
      const tx = ropeTex(along).clone(); tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.needsUpdate = true;
      return std({ color: "#ffffff", map: tx, roughness: 0.4, metalness: 0.75 }, "metal");
    };
    return { span: make("v"), cw: make("v"), arc: make("u") };
  }, []);
  const PITCH = 0.36;
  ropeMats.span.map!.repeat.set(1, (SY - SOCK_SPAN - LIFT * L) / PITCH);
  ropeMats.cw.map!.repeat.set(1, (SY - cwTop(L) - 0.35) / PITCH);
  ropeMats.arc.map!.repeat.set((Math.PI * RC) / PITCH, 1);
  ropeMats.arc.map!.offset.set((-LIFT * L) / PITCH, 0);
  return (
    <group>
      <Pier t={t} />
      {lat.legs.map((b, i) => <Leg key={i} b={b} mat={M.paint()} />)}
      <Beams list={lat.legCaps} mat={M.cutRed()} geo={G.box()} />
      <Beams list={lat.struts} mat={M.brace()} />
      <Beams list={lat.braces} mat={M.brace()} />
      <Beams list={lat.caps} mat={M.cutRed()} />
      <Inst geo={G.box()} mat={M.plate()} m={lat.gussets} />
      <Inst geo={G.hex()} mat={M.bolt()} m={lat.bolts} shadow={false} />
      <Inst geo={G.tRail()} mat={M.grease()} m={lat.rails} />
      <Inst geo={G.box()} mat={M.plate()} m={lat.brackets} />
      {/* the column tops' walkway plates either side of the sheave */}
      {ZC.map((zc) => [-1.2, 1.2].map((dz) => <mesh key={`${zc}${dz}`} material={M.floor()} position={[(CX0 + CX1) / 2, TOP + 0.02, zc + dz]} receiveShadow><boxGeometry args={[CX1 - CX0, 0.04, 0.5]} /></mesh>))}
      {ZC.map((zc) => (
        <group key={zc}>
          <SheaveSet zc={zc} ang={ang} />
          <Ropes zc={zc} lift={L} mSpan={ropeMats.span} mCw={ropeMats.cw} mArc={ropeMats.arc} />
          <Counterweight zc={zc} lift={L} />
        </group>
      ))}
      <MachineRoom ang={ang} cut={cut} brake={brake} t={t} />
      <Ladder />
      <TrackEnd />
      <SpanEnd lift={L} lock={lock} />
    </group>
  );
};
