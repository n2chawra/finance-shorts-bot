// Raptor (2026-12-25, for v-20261225-22, how SpaceX's Raptor full-flow staged combustion engine works): the engine in
// metres, nozzle exit centre at the origin, the engine standing along +y (mount plate on top), +z toward the camera
// (the cutaway opens the +z half), the methane side on -x and the oxygen side on +x. Layout after the public
// descriptions and photos of Raptor 2: the two turbopumps stand on either side of the chamber, each with its preburner
// on top; the fuel-rich preburner (nearly all the methane, a little oxygen) spins the methane pump's turbine and the
// oxidiser-rich preburner (nearly all the oxygen, a little methane) spins the oxygen pump's turbine on its own shaft;
// the two hot-gas ducts pour both streams into the injector dome and the main chamber, where they burn again and leave
// through the regeneratively cooled chamber and the bell. The methane first runs down to a manifold on the nozzle and
// back up the cooling channels between the copper liner and the steel jacket before it reaches its preburner.
//   `RaptorEngine`     the engine (props below); `RAPTOR` its layout; `raptorPoint(name)` a named point (cameras, labels)
//   `raptorStreamAt`   a point along one of the propellant / hot-gas paths, u 0..1
//   `MerlinEngine`     Falcon 9's Merlin (gas generator): chamber, bell, turbopump, gas generator and the side exhaust
//                      pipe that dumps the turbine's gas as a dark sooty stream (`dump`); `MERLIN`, `merlinPoint(name)`
//   `RocketPlume`      a flame pointing down from y = 0 (methalox blue-violet with shock diamonds, or kerolox orange)
//   `SootStream`       dark puffs streaming from a point (the Merlin's turbine exhaust)
//   `STREAM_COLORS`    methane, oxygen, hot gas and exhaust colours, shared with overlays
// Pure functions of their props (`f` frames, `flow` a phase): no clocks, no Math.random. Figures never live here.
// Illustrations, not to scale inside.
import React, { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { rnd, type V3 } from "./core";
import { glow, mat } from "./Proc";
import { BevelGeometry, bevelBoxGeometry } from "./Bevel";
import { Dots3D } from "./Face3D";
import { punch } from "./Turbofan";

const c01 = (x: number) => Math.min(1, Math.max(0, x));
const q = (x: number, n = 20) => Math.round(c01(x) * n) / n;
const frac = (x: number) => x - Math.floor(x);
const wrapPi = (a: number) => frac((a + Math.PI) / (Math.PI * 2)) * Math.PI * 2 - Math.PI;
const TAU = Math.PI * 2;
const DS = THREE.DoubleSide;
const sh = { castShadow: true, receiveShadow: true } as const;
const UP = new THREE.Vector3(0, 1, 0);

/** Methane blue, oxygen pale cyan-white, the two hot gases orange, the main exhaust white-gold, kerosene amber. */
export const STREAM_COLORS = {
  methane: "#4fb0ff",
  oxygen: "#e4fbff",
  hotFuel: "#ff7a1f",
  hotOx: "#ffad4f",
  exhaust: "#ffe9c4",
  kerosene: "#f2c14e",
  soot: "#221d1a",
} as const;

// ---- caches ---------------------------------------------------------------------------------------------------------

const geos = new Map<string, THREE.BufferGeometry>();
function geo(key: string, make: () => THREE.BufferGeometry): THREE.BufferGeometry {
  let g = geos.get(key);
  if (!g) { g = make(); geos.set(key, g); }
  return g;
}
const curves = new Map<string, THREE.CatmullRomCurve3>();
function curveOf(id: string, pts: V3[]): THREE.CatmullRomCurve3 {
  let c = curves.get(id);
  if (!c) { c = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), false, "centripetal"); curves.set(id, c); }
  return c;
}
const fmats = new Map<string, THREE.Material>();
/** An additive flame material (opacity snapped to 0.05 so a fading flame reuses a few materials). */
function flame(color: string, opacity: number): THREE.Material {
  const o = Math.round(c01(opacity) * 20) / 20;
  const key = `f|${color}|${o}`;
  let m = fmats.get(key);
  if (!m) {
    m = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, side: DS, fog: false });
    fmats.set(key, m);
  }
  return m;
}
/** A matte smoke material (normal blending: soot is dark, additive would vanish). */
function smoke(color: string, opacity: number): THREE.Material {
  const o = Math.round(c01(opacity) * 20) / 20;
  const key = `s|${color}|${o}`;
  let m = fmats.get(key);
  if (!m) {
    m = new THREE.MeshStandardMaterial({ color, roughness: 1, metalness: 0, transparent: true, opacity: o, depthWrite: false });
    fmats.set(key, m);
  }
  return m;
}
const unitBevel = () => geo("unitBevel", () => bevelBoxGeometry([1, 1, 1], 0.12));
const unitHex = () => geo("unitHex", () => new THREE.CylinderGeometry(1, 1, 1, 6));
const unitRod = () => geo("unitRod", () => new THREE.CylinderGeometry(1, 1, 1, 10));

/** The cutaway gap (radians, centred on +z) for `cut` 0..1, snapped so geometry is rebuilt at most 20 times. */
const gapOf = (cut: number, k = 1) => Math.PI * k * q(cut);

// ---- shared pieces ----------------------------------------------------------------------------------------------------

/** A surface of revolution about y from [radius, y] points, the +z wedge `gap` (radians) cut away. */
const Lathe: React.FC<{ id: string; pts: [number, number][]; gap?: number; material: THREE.Material; seg?: number; at?: V3; shadow?: boolean }> = ({ id, pts, gap = 0, material, seg = 72, at, shadow = true }) => {
  const gk = Math.round(gap * 1000) / 1000;
  const g = geo(`lathe|${id}|${gk}|${seg}`, () => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(Math.max(1e-4, r), y)), seg, gk / 2, TAU - gk));
  return <mesh position={at} geometry={g} material={material} {...(shadow ? sh : {})} />;
};

/** A horizontal ring (torus about y) at `at`, the +z wedge `gap` cut away (same convention as Lathe). */
const HRing: React.FC<{ at: V3; R: number; tube: number; gap?: number; material: THREE.Material }> = ({ at, R, tube, gap = 0, material }) => {
  const arc = TAU - Math.round(gap * 1000) / 1000;
  const g = geo(`tor|${R}|${tube}|${arc.toFixed(3)}`, () => new THREE.TorusGeometry(R, tube, 10, 56, arc));
  return (
    <group position={at} rotation-y={-(Math.PI / 2 + (TAU - arc) / 2)}>
      <mesh rotation-x={Math.PI / 2} geometry={g} material={material} {...sh} />
    </group>
  );
};

/** One instanced draw of many copies of a geometry (bolts, cooling channels, injector posts, blades). */
const Inst: React.FC<{ g: THREE.BufferGeometry; m: THREE.Material; xs: THREE.Matrix4[] }> = ({ g, m, xs }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const im = ref.current;
    if (!im) return;
    xs.forEach((x, i) => im.setMatrixAt(i, x));
    im.instanceMatrix.needsUpdate = true;
  });
  if (xs.length === 0) return null;
  return <instancedMesh key={xs.length} ref={ref} args={[g, m, xs.length]} frustumCulled={false} castShadow receiveShadow />;
};

/** Bolt heads round a ring: centre `at`, radius R, n bolts, the ring's axis `normal` (default +y); bolts inside the
 * +z cutaway `gap` are left out (only for rings about y). */
function boltRing(out: THREE.Matrix4[], at: V3, R: number, n: number, opt: { normal?: V3; gap?: number; s?: number } = {}): void {
  const s = opt.s ?? 0.011;
  const qn = new THREE.Quaternion();
  if (opt.normal) qn.setFromUnitVectors(UP, new THREE.Vector3(...opt.normal).normalize());
  const gap = opt.normal ? 0 : opt.gap ?? 0;
  const c = new THREE.Vector3(...at);
  for (let i = 0; i < n; i++) {
    const a = ((i + 0.5) / n) * TAU;
    if (gap > 0 && Math.abs(wrapPi(a)) < gap / 2 + 0.02) continue;
    const p = new THREE.Vector3(Math.sin(a) * R, 0, Math.cos(a) * R).applyQuaternion(qn).add(c);
    out.push(new THREE.Matrix4().compose(p, qn, new THREE.Vector3(s, s * 0.9, s)));
  }
}

/** A bell / chamber profile: radius at height y (exit at y = 0, throat at throatY, cylinder from chamberY0 up). */
type Prof = { exitR: number; throatY: number; throatR: number; chamberY0: number; chamberR: number };
function bellRadius(p: Prof, y: number): number {
  if (y <= p.throatY) {
    const t = c01((p.throatY - y) / p.throatY);
    return p.throatR + (p.exitR - p.throatR) * Math.pow(t, 0.62);
  }
  if (y <= p.chamberY0) {
    const t = (y - p.throatY) / (p.chamberY0 - p.throatY);
    return p.throatR + (p.chamberR - p.throatR) * (0.5 - 0.5 * Math.cos(Math.PI * t));
  }
  return p.chamberR;
}
function profile(p: Prof, y0: number, y1: number, n: number, add = 0, scale = 1): [number, number][] {
  return Array.from({ length: n + 1 }, (_, i) => {
    const y = y0 + ((y1 - y0) * i) / n;
    return [bellRadius(p, y) * scale + add, y] as [number, number];
  });
}

/** Regenerative cooling channels: thin ribs on the liner's outside from y0 to y1, `nAng` round, the liner's gap left out. */
function ribs(p: Prof, y0: number, y1: number, nAng: number, nSeg: number, add: number, gap: number, w = 0.011, t = 0.016): THREE.Matrix4[] {
  const out: THREE.Matrix4[] = [];
  const e = new THREE.Euler();
  const qq = new THREE.Quaternion();
  for (let j = 0; j < nAng; j++) {
    const phi = ((j + 0.5) / nAng) * TAU;
    if (gap > 0 && Math.abs(wrapPi(phi)) < gap / 2) continue;
    for (let k = 0; k < nSeg; k++) {
      const ya = y0 + ((y1 - y0) * k) / nSeg, yb = y0 + ((y1 - y0) * (k + 1)) / nSeg;
      const ra = bellRadius(p, ya) + add, rb = bellRadius(p, yb) + add;
      const len = Math.hypot(yb - ya, rb - ra);
      const rm = (ra + rb) / 2, ym = (ya + yb) / 2;
      e.set(Math.atan2(rb - ra, yb - ya), phi, 0, "YXZ");
      qq.setFromEuler(e);
      out.push(new THREE.Matrix4().compose(new THREE.Vector3(Math.sin(phi) * rm, ym, Math.cos(phi) * rm), qq, new THREE.Vector3(w, len * 1.03, t)));
    }
  }
  return out;
}

/** Blades round an axis (y): n plates at radius r, each `size` [thick, axial, radial], pitched about its own radial line. */
function bladeRing(n: number, r: number, y: number, size: V3, pitch: number, sweep = 0): THREE.Matrix4[] {
  const e = new THREE.Euler();
  const qq = new THREE.Quaternion();
  return Array.from({ length: n }, (_, i) => {
    const a = (i / n) * TAU;
    e.set(0, a + sweep, pitch, "YXZ");
    qq.setFromEuler(e);
    return new THREE.Matrix4().compose(new THREE.Vector3(Math.sin(a) * r, y, Math.cos(a) * r), qq, new THREE.Vector3(...size));
  });
}

/** A pipe along a smooth path, with a bolted flange at each end that asks for one. */
const Pipe: React.FC<{ id: string; pts: V3[]; r: number; material: THREE.Material; flangeM: THREE.Material; flanges?: [boolean, boolean] }> = ({ id, pts, r, material, flangeM, flanges = [true, true] }) => {
  const c = curveOf(id, pts);
  const g = geo(`tube|${id}|${r}`, () => new THREE.TubeGeometry(c, Math.max(24, Math.round(c.getLength() * 60)), r, 14, false));
  const ends = useMemo(() => [0, 1].map((u) => {
    const p = c.getPointAt(u);
    const t = c.getTangentAt(u);
    return { p: [p.x, p.y, p.z] as V3, qn: new THREE.Quaternion().setFromUnitVectors(UP, t) };
  }), [c]);
  const fg = geo(`flange|${r}`, () => new THREE.CylinderGeometry(r * 1.75, r * 1.75, Math.max(0.014, r * 0.4), 24));
  return (
    <group>
      <mesh geometry={g} material={material} {...sh} />
      {ends.map((e, i) => flanges[i] && <mesh key={i} position={e.p} quaternion={e.qn} geometry={fg} material={flangeM} {...sh} />)}
    </group>
  );
};
/** The bolt rings of a pipe's flanges (added to one instanced draw). */
function pipeBolts(out: THREE.Matrix4[], id: string, pts: V3[], r: number, flanges: [boolean, boolean] = [true, true]): void {
  const c = curveOf(id, pts);
  [0, 1].forEach((u, i) => {
    if (!flanges[i]) return;
    const p = c.getPointAt(u);
    const t = c.getTangentAt(u);
    boltRing(out, [p.x, p.y, p.z], r * 1.45, Math.max(6, Math.round(r * 160)), { normal: [t.x, t.y, t.z], s: Math.max(0.006, r * 0.17) });
  });
}

/** A valve body on a line: a bevelled block with a round actuator. */
const Valve: React.FC<{ at: V3; s?: number; body: THREE.Material; cap: THREE.Material; turn?: number }> = ({ at, s = 0.1, body, cap, turn = 0 }) => (
  <group position={at} rotation-y={turn}>
    <mesh material={body} {...sh}><BevelGeometry args={[s, s * 0.9, s]} /></mesh>
    <mesh position={[0, 0, -s * 0.75]} rotation-x={Math.PI / 2} material={cap} {...sh}><cylinderGeometry args={[s * 0.34, s * 0.34, s * 0.6, 18]} /></mesh>
    <mesh position={[0, 0, -s * 1.08]} rotation-x={Math.PI / 2} material={cap}><cylinderGeometry args={[s * 0.22, s * 0.3, s * 0.08, 18]} /></mesh>
  </group>
);

/** A thrust-vector actuator from a to b: a fat cylinder, a chrome rod and two eye ends. */
const Actuator: React.FC<{ a: V3; b: V3; body: THREE.Material; rod: THREE.Material; ext?: number }> = ({ a, b, body, rod, ext = 0.5 }) => {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b);
  const d = B.clone().sub(A);
  const L = d.length();
  const qn = new THREE.Quaternion().setFromUnitVectors(UP, d.clone().normalize());
  const bodyL = L * 0.55, rodL = L * (0.3 + 0.15 * ext);
  return (
    <group position={a} quaternion={qn}>
      <mesh position={[0, bodyL / 2 + 0.03, 0]} material={body} {...sh}><cylinderGeometry args={[0.035, 0.035, bodyL, 18]} /></mesh>
      <mesh position={[0, bodyL + 0.03 + rodL / 2, 0]} material={rod} {...sh}><cylinderGeometry args={[0.014, 0.014, rodL, 12]} /></mesh>
      <mesh rotation-z={Math.PI / 2} material={body}><torusGeometry args={[0.022, 0.009, 8, 16]} /></mesh>
      <mesh position={[0, L, 0]} rotation-z={Math.PI / 2} material={body}><torusGeometry args={[0.02, 0.008, 8, 16]} /></mesh>
    </group>
  );
};

/** Glowing particles riding a path: n of them, spaced along it, moved by `flow` (one phase = one trip). */
function streamPoints(id: string, pts: V3[], flow: number, density: number, jitter: number, seed: string): V3[] {
  const c = curveOf(id, pts);
  const n = Math.max(3, Math.round(c.getLength() * density));
  const v = new THREE.Vector3();
  return Array.from({ length: n }, (_, i) => {
    c.getPointAt(frac(i / n + flow + rnd(seed, i) * (0.6 / n)), v);
    return [v.x + (rnd(seed, i + 500) - 0.5) * jitter, v.y + (rnd(seed, i + 900) - 0.5) * jitter, v.z + (rnd(seed, i + 1300) - 0.5) * jitter] as V3;
  });
}

// ---- plume and soot ---------------------------------------------------------------------------------------------------

export type RocketPlumeProps = {
  /** frame, for the flicker */
  f: number;
  /** 0..1 how lit (length and opacity) */
  k: number;
  /** exit radius, metres */
  r: number;
  /** full length, metres */
  len: number;
  /** "methalox": a clean blue-violet flame with shock diamonds (Raptor); "kerolox": orange (Merlin) */
  kind?: "methalox" | "kerolox";
  /** shock diamonds (default: on for methalox) */
  diamonds?: boolean;
  seed?: string;
  /** a point light at the exit (default on) */
  light?: boolean;
};

/** A rocket flame pointing down from its nozzle exit at y = 0. */
export const RocketPlume: React.FC<RocketPlumeProps> = ({ f, k, r, len, kind = "methalox", diamonds, seed = "plume", light = true }) => {
  if (k <= 0.02) return null;
  const meth = kind === "methalox";
  const cols = meth ? ["#fff6ec", "#8b8fff", "#ff8a6a"] : ["#fff3c8", "#ffb347", "#ff6a1a"];
  const ph = rnd(seed, 0) * 9;
  const fl = 1 + 0.07 * Math.sin(f * 1.7 + ph) + 0.04 * Math.sin(f * 3.1 + ph * 1.3);
  const L = len * q(k) * fl;
  const kk = q(k);
  const nd = (diamonds ?? meth) ? 5 : 0;
  const cone = geo("plumeCone", () => new THREE.ConeGeometry(1, 1, 28, 1, true));
  const ball = geo("plumeBall", () => new THREE.SphereGeometry(1, 18, 12));
  return (
    <group>
      <mesh position={[0, -L * 0.2, 0]} rotation-x={Math.PI} scale={[r * 0.7, L * 0.4, r * 0.7]} geometry={cone} material={flame(cols[0]!, 0.75 * kk)} />
      <mesh position={[0, -L * 0.42, 0]} rotation-x={Math.PI} scale={[r * (1 + 0.04 * Math.sin(f * 2.3 + ph)), L * 0.84, r * (1 + 0.04 * Math.sin(f * 2.3 + ph))]} geometry={cone} material={flame(cols[1]!, (meth ? 0.5 : 0.55) * kk)} />
      <mesh position={[0, -L * 0.55, 0]} rotation-x={Math.PI} scale={[r * 1.12, L * 1.05, r * 1.12]} geometry={cone} material={flame(cols[2]!, (meth ? 0.1 : 0.18) * kk)} />
      <mesh position={[0, -0.01, 0]} rotation-x={Math.PI / 2} material={flame(cols[0]!, 0.7 * kk)}><circleGeometry args={[r * 0.92, 40]} /></mesh>
      {Array.from({ length: nd }, (_, i) => {
        const y = -L * (0.12 + i * 0.15);
        const s = r * (0.34 - i * 0.04) * (1 + 0.05 * Math.sin(f * 2.1 + i + ph));
        return <mesh key={i} position={[0, y, 0]} scale={[s, s * 0.7, s]} geometry={ball} material={flame("#fff1c4", (0.55 - i * 0.09) * kk)} />;
      })}
      {light && <pointLight position={[0, -r * 1.6, 0]} intensity={50 * kk} distance={r * 24} color={meth ? "#c9b8ff" : "#ffb060"} />}
    </group>
  );
};

export type SootStreamProps = {
  f: number;
  /** 0..1 how much is pouring out */
  k: number;
  /** where it leaves */
  at: V3;
  /** the direction it streams (normalised here); default down and a little out */
  dir?: V3;
  /** metres a frame */
  speed?: number;
  /** how far a puff travels before it is gone, metres */
  len?: number;
  /** puff radius at the exit */
  r?: number;
  n?: number;
  seed?: string;
  /** a short orange fuel-rich flame at the exit (default on) */
  fire?: boolean;
};

/** A dark sooty stream of turbine exhaust from a point: puffs that stream away, swell and fade. */
export const SootStream: React.FC<SootStreamProps> = ({ f, k, at, dir = [0.18, -1, 0.06], speed = 0.05, len = 3.2, r = 0.06, n = 64, seed = "soot", fire = true }) => {
  if (k <= 0.02) return null;
  const d = new THREE.Vector3(...dir).normalize();
  const ball = geo("sootBall", () => new THREE.SphereGeometry(1, 12, 9));
  const kk = q(k);
  const nn = Math.round(n * kk);
  const fl = 0.8 + 0.2 * Math.sin(f * 1.9 + rnd(seed, 0) * 9);
  return (
    <group position={at}>
      {Array.from({ length: nn }, (_, i) => {
        const t = frac((f * speed) / len + i / n + rnd(seed, i) * (0.5 / n));
        const s = r * (0.8 + 4.2 * t) * (0.7 + 0.6 * rnd(seed, i + 100));
        const spread = 0.05 + t * len * 0.18;
        const p: V3 = [d.x * t * len + (rnd(seed, i + 200) - 0.5) * spread, d.y * t * len + (rnd(seed, i + 300) - 0.5) * spread * 0.5, d.z * t * len + (rnd(seed, i + 400) - 0.5) * spread];
        const band = t < 0.25 ? 0.7 : t < 0.5 ? 0.5 : t < 0.75 ? 0.32 : 0.16;
        return <mesh key={i} position={p} scale={[s, s * 1.15, s]} geometry={ball} material={smoke(i % 3 ? STREAM_COLORS.soot : "#3a322c", band * kk)} />;
      })}
      {fire && (
        <mesh position={[d.x * 0.09, d.y * 0.09, d.z * 0.09]} quaternion={new THREE.Quaternion().setFromUnitVectors(UP, d.clone().negate())} material={flame("#ff7a2a", 0.7 * kk * fl)}>
          <coneGeometry args={[r * 0.8, 0.18 * fl, 14, 1, true]} />
        </mesh>
      )}
    </group>
  );
};

// ---- Raptor layout ----------------------------------------------------------------------------------------------------

/** Raptor's layout in metres (nozzle exit at y = 0). Whole engine about 3.2 m tall, 1.3 m across the bell, 1.6 m across
 * the inlet lines; the turbopumps' axes at x = ±pumpX. */
export const RAPTOR = {
  h: 3.12, // top of the mount plate
  exitR: 0.65, throatY: 1.62, throatR: 0.16, chamberY0: 1.8, chamberY1: 2.28, chamberR: 0.25, jacket: 0.035,
  coolY0: 0.97, // the coolant manifold on the bell, where the cooling channels start
  injY: 2.3, domeY: 2.46, puckY: 2.86, mountY: 3.04, mountR: 0.31,
  pumpX: 0.52, pumpY0: 1.99, pumpY1: 2.64, inducerY: 2.06, impY: 2.2, turbY: 2.53,
  pbY0: 2.64, pbY1: 2.99, pbR: 0.085, pbY: 2.82,
  coolPhi: -1.25, // the angle the coolant stream climbs the jacket at (front-left)
  size: { h: 3.24, w: 1.6, d: 1.3 },
};
const RP: Prof = RAPTOR;
/** Raptor's inner chamber / bell radius at height y. */
export const raptorRadius = (y: number) => bellRadius(RP, y);

const R = RAPTOR;
const jacketR = (y: number) => bellRadius(RP, y) + R.jacket;
const onJacket = (y: number, phi: number, add = 0.018): V3 => {
  const r = bellRadius(RP, y) + add;
  return [Math.sin(phi) * r, y, Math.cos(phi) * r];
};
const arc = (y: number, Rr: number, a0: number, a1: number, n: number): V3[] =>
  Array.from({ length: n }, (_, i) => {
    const a = a0 + ((a1 - a0) * (i + 1)) / (n + 1);
    return [Math.sin(a) * Rr, y, Math.cos(a) * Rr] as V3;
  });
const mx = (pts: V3[]): V3[] => pts.map(([x, y, z]) => [-x, y, z]);

// pipes (fuel side drawn at -x; the oxygen side mirrors where it is the same)
const INLET: V3[] = [[-0.75, 3.24, -0.05], [-0.76, 2.72, -0.04], [-0.75, 2.14, -0.01], [-0.67, 1.95, 0], [-0.56, 1.92, 0], [-0.52, 1.985, 0]];
const FUEL_OUT: V3[] = [[-0.42, 2.2, -0.12], [-0.43, 1.92, -0.22], [-0.45, 1.42, -0.3], [-0.36, 1.02, -0.34]];
const COOL_RET: V3[] = [[-0.22, 2.255, -0.2], [-0.3, 2.5, -0.23], [-0.42, 2.76, -0.15], [-0.5, 2.84, -0.09]];
const OX_MAIN: V3[] = [[0.6, 2.21, -0.12], [0.77, 2.42, -0.1], [0.76, 2.74, -0.07], [0.62, 2.84, -0.03]];
const OX_TO_FPB: V3[] = [[0.6, 2.25, -0.14], [0.36, 2.42, -0.36], [-0.2, 2.62, -0.36], [-0.44, 2.86, -0.15], [-0.5, 2.9, -0.085]];
const CH4_TO_OPB: V3[] = [[0.05, 2.265, -0.29], [0.22, 2.55, -0.3], [0.42, 2.8, -0.16], [0.5, 2.87, -0.085]];
const DUCT: V3[] = [[-0.4, 2.48, -0.03], [-0.31, 2.45, -0.04], [-0.19, 2.4, -0.03]];
const SMALL: V3[][] = [
  [[0, 2.72, -0.22], [-0.2, 2.8, -0.2], [-0.45, 2.97, -0.06]], // igniter lines to the preburners
  [[0, 2.72, -0.22], [0.2, 2.8, -0.2], [0.45, 2.97, -0.06]],
  [[0, 2.7, -0.24], [0, 2.5, -0.27], [0.08, 2.33, -0.29]], // main chamber igniter
  [[-0.74, 2.92, -0.1], [-0.6, 2.66, -0.2], [-0.4, 2.4, -0.27]], // purge lines
  [[0.74, 2.92, -0.1], [0.6, 2.66, -0.2], [0.4, 2.4, -0.27]],
  [[0.2, 2.1, -0.28], [0.42, 2.05, -0.16], [0.52, 2.3, -0.155]], // pressure sense lines
  [[-0.2, 2.1, -0.28], [-0.42, 2.05, -0.16], [-0.52, 2.3, -0.155]],
  [[-0.66, 2.5, 0.06], [-0.69, 2.3, 0.1], [-0.6, 2.21, 0.12]], // pump balance lines
  [[0.66, 2.5, 0.06], [0.69, 2.3, 0.1], [0.6, 2.21, 0.12]],
];
const MANIFOLD_R = bellRadius(RP, R.coolY0) + 0.055;
const TOP_MANIFOLD_R = R.chamberR + R.jacket + 0.03;

/** The propellant and hot-gas paths, for `flow` particles and `raptorStreamAt`. */
export type RaptorStream = "methaneIn" | "methaneCool" | "oxIn" | "oxMain" | "oxToFuelPreburner" | "methaneToOxPreburner" | "fuelHot" | "oxHot" | "exhaust";
const phiOf = (p: V3) => Math.atan2(p[0], p[2]);
const STREAMS: Record<Exclude<RaptorStream, "exhaust">, { pts: V3[]; color: string; density: number; jitter: number }> = {
  methaneIn: { pts: [...INLET, [-0.52, 2.08, 0], [-0.52, 2.2, 0]], color: STREAM_COLORS.methane, density: 26, jitter: 0.04 },
  methaneCool: {
    pts: [
      [-0.52, 2.2, 0], ...FUEL_OUT,
      ...arc(R.coolY0, MANIFOLD_R, phiOf(FUEL_OUT[FUEL_OUT.length - 1]!), R.coolPhi, 3),
      onJacket(R.coolY0 + 0.04, R.coolPhi), onJacket(1.3, R.coolPhi), onJacket(1.62, R.coolPhi), onJacket(1.8, R.coolPhi), onJacket(2.05, R.coolPhi), onJacket(2.24, R.coolPhi),
      ...arc(2.255, TOP_MANIFOLD_R, R.coolPhi, phiOf(COOL_RET[0]!), 2),
      ...COOL_RET, [-0.52, 2.86, 0],
    ],
    color: STREAM_COLORS.methane, density: 22, jitter: 0.03,
  },
  oxIn: { pts: [...mx(INLET), [0.52, 2.08, 0], [0.52, 2.2, 0]], color: STREAM_COLORS.oxygen, density: 26, jitter: 0.04 },
  oxMain: { pts: [[0.52, 2.2, 0], ...OX_MAIN, [0.52, 2.86, 0]], color: STREAM_COLORS.oxygen, density: 26, jitter: 0.035 },
  oxToFuelPreburner: { pts: [...OX_TO_FPB, [-0.52, 2.9, 0]], color: STREAM_COLORS.oxygen, density: 8, jitter: 0.01 },
  methaneToOxPreburner: { pts: [...CH4_TO_OPB, [0.52, 2.87, 0]], color: STREAM_COLORS.methane, density: 8, jitter: 0.01 },
  fuelHot: { pts: [[-0.52, 2.95, 0], [-0.52, 2.72, 0], [-0.52, 2.56, 0], ...DUCT, [-0.1, 2.37, 0], [-0.06, 2.26, 0], [-0.03, 2.06, 0]], color: STREAM_COLORS.hotFuel, density: 30, jitter: 0.05 },
  oxHot: { pts: [[0.52, 2.95, 0], [0.52, 2.72, 0], [0.52, 2.56, 0], ...mx(DUCT), [0.1, 2.37, 0], [0.06, 2.26, 0], [0.03, 2.06, 0]], color: STREAM_COLORS.hotOx, density: 30, jitter: 0.05 },
};
const ALL_STREAMS = [...Object.keys(STREAMS), "exhaust"] as RaptorStream[];

/** A point along one of Raptor's paths, u 0..1 (the exhaust runs from the injector to a metre below the exit). */
export function raptorStreamAt(stream: RaptorStream, u: number): V3 {
  if (stream === "exhaust") return [0, R.injY - 0.05 - (R.injY + 0.95) * c01(u), 0];
  const p = curveOf(`rs|${stream}`, STREAMS[stream].pts).getPointAt(c01(u));
  return [p.x, p.y, p.z];
}

/** The parts a beat can light (`highlight`) and aim at (`raptorPoint`). */
export type RaptorPart =
  | "gimbal" | "actuators" | "fuelPump" | "oxPump" | "fuelTurbine" | "oxTurbine" | "fuelShaft" | "oxShaft"
  | "fuelPreburner" | "oxPreburner" | "fuelDuct" | "oxDuct" | "injector" | "dome" | "chamber" | "coolant"
  | "throat" | "nozzle" | "methaneLines" | "oxLines";
export type RaptorPoint = RaptorPart | "mount" | "nozzleExit" | "manifold" | "methaneIn" | "oxIn" | "plume" | "centre";

/** A named point on Raptor, in the engine's own frame (metres, exit at the origin). */
export function raptorPoint(name: RaptorPoint): V3 {
  const X = R.pumpX;
  switch (name) {
    case "gimbal": return [0, R.puckY + 0.05, 0];
    case "mount": return [0, R.mountY + 0.04, 0];
    case "actuators": return [0, 2.6, -0.24];
    case "fuelPump": return [-X, R.impY, 0];
    case "oxPump": return [X, R.impY, 0];
    case "fuelTurbine": return [-X, R.turbY, 0];
    case "oxTurbine": return [X, R.turbY, 0];
    case "fuelShaft": return [-X, 2.36, 0];
    case "oxShaft": return [X, 2.36, 0];
    case "fuelPreburner": return [-X, R.pbY, 0];
    case "oxPreburner": return [X, R.pbY, 0];
    case "fuelDuct": return [-0.3, 2.45, -0.04];
    case "oxDuct": return [0.3, 2.45, -0.04];
    case "injector": return [0, R.injY, 0];
    case "dome": return [0, 2.4, 0];
    case "chamber": return [0, 2.05, 0];
    case "coolant": return onJacket(1.6, R.coolPhi, R.jacket + 0.01);
    case "throat": return [0, R.throatY, 0];
    case "nozzle": return [0, 0.6, 0];
    case "nozzleExit": return [0, 0, 0];
    case "manifold": return [-0.36, R.coolY0, -0.34];
    case "methaneIn": case "methaneLines": return [-0.75, 2.9, -0.04];
    case "oxIn": case "oxLines": return [0.75, 2.9, -0.04];
    case "plume": return [0, -1.6, 0];
    case "centre": return [0, 1.6, 0];
  }
}

// ---- Raptor parts -----------------------------------------------------------------------------------------------------

const PUMP_HOUSING: [number, number][] = [[0.05, 1.99], [0.075, 2.0], [0.08, 2.08], [0.12, 2.12], [0.15, 2.17], [0.155, 2.24], [0.12, 2.3], [0.09, 2.36]];
const TURB_HOUSING: [number, number][] = [[0.09, 2.36], [0.1, 2.44], [0.14, 2.47], [0.148, 2.59], [0.11, 2.63], [0.095, 2.645]];
const PB_CASING: [number, number][] = [[0.07, 2.64], [0.088, 2.665], [0.088, 2.9], [0.075, 2.95], [0.045, 2.985], [0.0, 2.995]];

/** One turbopump and its preburner on axis x = s·pumpX (s = -1 methane, +1 oxygen). */
const PumpStack: React.FC<{
  s: -1 | 1; spin: number; fire: number; gap: number; f: number; lit: (p: RaptorPart, m: THREE.Material, c: string) => THREE.Material;
  hl: Set<RaptorPart>; hlColor: string;
}> = ({ s, spin, fire, gap, f, lit, hl, hlColor }) => {
  const fuel = s < 0;
  const P = (n: string) => `${fuel ? "fuel" : "ox"}${n}` as RaptorPart;
  const pumpC = fuel ? "#aeb2b9" : "#c7cad0";
  const turbC = fuel ? "#a08670" : "#9e8a86";
  const fireK = q(fire);
  const housing = lit(P("Pump"), mat("brushed", pumpC, { side: DS, roughness: 0.34 }), pumpC);
  const turbHousing = lit(P("Turbine"), fireK > 0.05 && gap < 0.01
    ? mat("brushed", turbC, { side: DS, roughness: 0.42, emissive: "#ff5a1a", emissiveIntensity: fireK * 0.25 })
    : mat("brushed", turbC, { side: DS, roughness: 0.42 }), turbC);
  const pbM = lit(P("Preburner"), fireK > 0.05
    ? mat("brushed", "#9a8270", { side: DS, roughness: 0.45, emissive: "#ff5a1a", emissiveIntensity: fireK * (gap > 0.01 ? 0.15 : 0.4) })
    : mat("brushed", "#9a8270", { side: DS, roughness: 0.45 }), "#9a8270");
  const flangeM = mat("brushed", "#d3d6db", { roughness: 0.3 });
  const bladeM = hl.has(P("Turbine")) ? mat("brushed", "#d8b48a", { emissive: hlColor, emissiveIntensity: 0.9 })
    : mat("brushed", "#c9a27a", { roughness: 0.35, emissive: "#ff7a1a", emissiveIntensity: fireK * 0.8 });
  const vaneM = hl.has(P("Pump")) ? mat("brushed", "#cfd8e2", { emissive: hlColor, emissiveIntensity: 0.9 }) : mat("brushed", fuel ? "#9fb6cc" : "#d6dde4", { roughness: 0.3 });
  const shaftM = hl.has(P("Shaft")) ? glow(hlColor, 1) : mat("brushed", "#e1e4e8", { roughness: 0.2 });
  const bolts = useMemo(() => {
    const out: THREE.Matrix4[] = [];
    boltRing(out, [0, 2.36, 0], 0.11, 14, { gap });
    boltRing(out, [0, 2.648, 0], 0.1, 12, { gap });
    boltRing(out, [0, 2.665, 0], 0.098, 12, { gap });
    return out;
  }, [gap]);
  const rotor = useMemo(() => ({
    turb: bladeRing(30, 0.118, R.turbY, [0.007, 0.032, 0.042], 0.6),
    stator: bladeRing(22, 0.118, R.turbY + 0.045, [0.006, 0.026, 0.04], -0.7),
    imp: bladeRing(8, 0.07, R.impY + 0.025, [0.008, 0.045, 0.085], 0, 0.5),
    ind: bladeRing(3, 0.045, R.inducerY, [0.006, 0.05, 0.05], 1.0),
    pbInj: bladeRing(8, 0.05, 2.928, [0.012, 0.03, 0.012], 0),
  }), []);
  const open = gap > 0.01;
  const flick = 0.82 + 0.18 * Math.sin(f * 1.9 + (fuel ? 0 : 2)) * Math.sin(f * 0.71 + 1);
  const pbFlame = fuel ? ["#ffb060", "#ff5a1a"] : ["#f2f6ff", "#ff9a4a"];
  return (
    <group position={[s * R.pumpX, 0, 0]}>
      {/* casings: pump (volute), turbine, preburner */}
      <Lathe id="pumpHousing" pts={PUMP_HOUSING} gap={gap} material={housing} />
      <HRing at={[0, 2.205, 0]} R={0.155} tube={0.045} gap={gap} material={housing} />
      <Lathe id="turbHousing" pts={TURB_HOUSING} gap={gap} material={turbHousing} />
      <Lathe id="pbCasing" pts={PB_CASING} gap={gap} material={pbM} />
      <HRing at={[0, 2.36, 0]} R={0.1} tube={0.013} gap={gap} material={flangeM} />
      <HRing at={[0, 2.648, 0]} R={0.1} tube={0.012} gap={gap} material={flangeM} />
      <HRing at={[0, 2.47, 0]} R={0.142} tube={0.012} gap={gap} material={flangeM} />
      <Inst g={unitHex()} m={mat("solder", "#d9dce1")} xs={bolts} />
      {/* the inside: one shaft with inducer, impeller and turbine, turned by `spin` */}
      {open && (
        <group>
          <group rotation-y={spin}>
            <mesh position={[0, 2.33, 0]} material={shaftM} {...sh}><cylinderGeometry args={[0.022, 0.022, 0.6, 16]} /></mesh>
            <mesh position={[0, R.inducerY + 0.01, 0]} material={vaneM} {...sh}><coneGeometry args={[0.025, 0.08, 16]} /></mesh>
            <Inst g={unitBevel()} m={vaneM} xs={rotor.ind} />
            <mesh position={[0, R.impY, 0]} material={vaneM} {...sh}><cylinderGeometry args={[0.125, 0.13, 0.016, 40]} /></mesh>
            <mesh position={[0, R.impY + 0.05, 0]} material={vaneM} {...sh}><cylinderGeometry args={[0.05, 0.12, 0.012, 40, 1, true]} /></mesh>
            <Inst g={unitBevel()} m={vaneM} xs={rotor.imp} />
            <mesh position={[0, R.turbY, 0]} material={bladeM} {...sh}><cylinderGeometry args={[0.1, 0.1, 0.03, 40]} /></mesh>
            <Inst g={unitBevel()} m={bladeM} xs={rotor.turb} />
          </group>
          <Inst g={unitBevel()} m={mat("brushed", "#8d7a6a", { roughness: 0.4 })} xs={rotor.stator} />
          {[2.31, 2.43].map((y) => (
            <mesh key={y} position={[0, y, 0]} rotation-x={Math.PI / 2} material={mat("brushed", "#7d848e")}><torusGeometry args={[0.032, 0.01, 8, 24]} /></mesh>
          ))}
          {/* the preburner's injector plate */}
          <mesh position={[0, 2.94, 0]} material={mat("brushed", "#c3a98e")} {...sh}><cylinderGeometry args={[0.082, 0.082, 0.014, 32]} /></mesh>
          <Inst g={unitRod()} m={mat("copper", "#d08a55")} xs={rotor.pbInj} />
        </group>
      )}
      {/* the preburner flame, down into the turbine */}
      {fireK > 0.04 && (
        <group>
          <mesh position={[0, 2.79, 0]} rotation-x={Math.PI} material={flame(pbFlame[1]!, 0.55 * fireK * flick)}><coneGeometry args={[0.075, 0.27 * (0.7 + 0.3 * fireK), 20, 1, true]} /></mesh>
          <mesh position={[0, 2.82, 0]} rotation-x={Math.PI} material={flame(pbFlame[0]!, 0.85 * fireK * flick)}><coneGeometry args={[0.04, 0.18 * (0.7 + 0.3 * fireK), 16, 1, true]} /></mesh>
          <mesh position={[0, R.turbY + 0.05, 0]} material={flame(pbFlame[1]!, 0.35 * fireK)}><cylinderGeometry args={[0.09, 0.075, 0.1, 24, 1, true]} /></mesh>
          {open && <pointLight position={[0, 2.8, 0.12]} intensity={1.6 * fireK} distance={0.9} color={fuel ? "#ff8a3a" : "#ffd2a0"} />}
        </group>
      )}
    </group>
  );
};

export type RaptorProps = {
  /** 0..1: the near (+z) half of every casing cut away to show the inside */
  cut?: number;
  /** 0..1 the fuel-rich (methane side) and oxygen-rich preburner flames */
  fuelFire?: number;
  oxFire?: number;
  /** radians: the methane and oxygen turbopump shafts (each on its own shaft; turn them with the frame) */
  fuelSpin?: number;
  oxSpin?: number;
  /** 0..1 the main chamber's fire, the glow down the bell and the plume */
  mainFire?: number;
  /** phase for the glowing particle streams (one unit = one trip along each path); omit for no streams */
  flow?: number;
  /** 0..1 how many of the stream particles show (fade them in) */
  flowK?: number;
  /** which streams to show (default all) */
  streams?: RaptorStream[];
  /** parts tinted and glowing in `highlightColor` */
  highlight?: RaptorPart | RaptorPart[];
  highlightColor?: string;
  /** the plume below the exit (default on with mainFire) and its length in metres */
  plume?: boolean;
  plumeLen?: number;
  /** 0..1 the thrust-vector actuators' extension */
  actuate?: number;
  /** frame, for flicker and `hit` punches */
  f?: number;
  hit?: number | number[];
  seed?: string;
};

/** SpaceX's Raptor: full-flow staged combustion, nozzle exit at the origin, standing along +y. */
export const RaptorEngine: React.FC<RaptorProps> = ({
  cut = 0, fuelFire = 0, oxFire = 0, fuelSpin = 0, oxSpin = 0, mainFire = 0, flow, flowK = 1, streams, highlight, highlightColor = "#ffb340",
  plume = true, plumeLen = 4.2, actuate = 0.5, f = 0, hit, seed = "raptor",
}) => {
  const gap = gapOf(cut);
  const gapL = gapOf(cut, 0.72);
  const hl = useMemo(() => new Set<RaptorPart>(highlight === undefined ? [] : Array.isArray(highlight) ? highlight : [highlight]), [highlight]);
  const lit = (p: RaptorPart, base: THREE.Material, color: string) => (hl.has(p) ? mat("brushed", color, { side: DS, emissive: highlightColor, emissiveIntensity: 0.9 }) : base);
  const k = 1 + 0.03 * punch(f, hit);
  const fire = q(mainFire);
  const flick = 0.85 + 0.15 * Math.sin(f * 1.7) * Math.sin(f * 0.63 + 1);

  const steelC = "#b4b8bf";
  const steelM = mat("brushed", steelC, { side: DS, roughness: 0.34 });
  const jacketM = lit("chamber", mat("brushed", "#8f8796", { side: DS, roughness: 0.4 }), "#8f8796");
  const linerM = lit("chamber", mat("copper", "#cf7a45", { side: DS }), "#cf7a45");
  const nozzleM = lit("nozzle", mat("brushed", "#3d3936", { side: DS, roughness: 0.6, metalness: 0.85 }), "#3d3936");
  const domeM = lit("dome", mat("brushed", "#c2c5cb", { side: DS, roughness: 0.3 }), "#c2c5cb");
  const flangeM = mat("brushed", "#d3d6db", { roughness: 0.3 });
  const boltM = mat("solder", "#d9dce1");
  const ribM = hl.has("coolant") ? glow(STREAM_COLORS.methane, 1) : mat("copper", "#b8693a");
  const injM = hl.has("injector") ? mat("copper", "#e09a62", { emissive: highlightColor, emissiveIntensity: 0.9 }) : mat("copper", "#d08a55", fire > 0.05 ? { emissive: "#ff7a1a", emissiveIntensity: fire * 0.5 } : undefined);
  const ch4Line = lit("methaneLines", mat("brushed", "#a9b4c2", { roughness: 0.32 }), "#a9b4c2");
  const oxLine = lit("oxLines", mat("brushed", "#d4d8de", { roughness: 0.28 }), "#d4d8de");
  const ductSee = gap > 0.3 * Math.PI;
  const ductM = (p: RaptorPart) => lit(p, ductSee ? mat("brushed", "#a08670", { transparent: true, opacity: 0.35, depthWrite: false, side: DS }) : mat("brushed", "#a08670", { roughness: 0.42 }), "#a08670");
  const smallM = mat("brushed", "#8e959e", { roughness: 0.35 });
  const mountM = lit("gimbal", mat("brushed", "#9ca3ad", { roughness: 0.36 }), "#9ca3ad");
  const actM = lit("actuators", mat("brushed", "#5d646e", { roughness: 0.4 }), "#5d646e");

  const pts = useMemo(() => ({
    nozzle: profile(RP, 0, R.coolY0 + 0.02, 28),
    liner: profile(RP, R.coolY0, R.chamberY1 + 0.02, 40),
    jacket: profile(RP, R.coolY0, R.chamberY1, 40, R.jacket),
    dome: Array.from({ length: 13 }, (_, i) => {
      const t = (i / 12) * (Math.PI / 2);
      return [0.12 + (R.chamberR + R.jacket - 0.12) * Math.cos(t), R.injY + (R.domeY - R.injY) * Math.sin(t)] as [number, number];
    }).reverse(),
    flameIn: profile(RP, R.throatY - 0.05, R.chamberY1 - 0.02, 16, 0, 0.82),
    flameCore: profile(RP, R.throatY - 0.1, R.chamberY1 - 0.04, 12, 0, 0.45),
    flameBell: profile(RP, 0.02, R.throatY, 20, 0, 0.8),
    puck: [[0.13, R.domeY - 0.01], [0.13, R.domeY + 0.04], [0.1, R.puckY - 0.04], [0.09, R.puckY]] as [number, number][],
  }), []);
  const ribXs = useMemo(() => ribs(RP, R.coolY0 + 0.02, R.chamberY1 - 0.02, 72, 9, 0.017, gapL), [gapL]);
  const injXs = useMemo(() => {
    const out: THREE.Matrix4[] = [];
    const qn = new THREE.Quaternion();
    [[0, 1], [0.05, 6], [0.1, 12], [0.15, 18], [0.2, 24]].forEach(([r, n]) => {
      for (let i = 0; i < n!; i++) {
        const a = ((i + 0.5) / n!) * TAU;
        out.push(new THREE.Matrix4().compose(new THREE.Vector3(Math.sin(a) * r!, R.injY - 0.025, Math.cos(a) * r!), qn, new THREE.Vector3(0.009, 0.04, 0.009)));
      }
    });
    return out;
  }, []);
  const bolts = useMemo(() => {
    const out: THREE.Matrix4[] = [];
    boltRing(out, [0, R.injY, 0], R.chamberR + R.jacket + 0.012, 36, { gap });
    boltRing(out, [0, R.coolY0 + 0.02, 0], jacketR(R.coolY0) + 0.01, 40, { gap });
    boltRing(out, [0, R.mountY + 0.06, 0], R.mountR - 0.04, 18);
    boltRing(out, [0, R.domeY + 0.03, 0], 0.11, 12);
    pipeBolts(out, "inletF", INLET, 0.055);
    pipeBolts(out, "inletO", mx(INLET), 0.055);
    pipeBolts(out, "fuelOut", FUEL_OUT, 0.04);
    pipeBolts(out, "coolRet", COOL_RET, 0.04);
    pipeBolts(out, "oxMain", OX_MAIN, 0.045);
    pipeBolts(out, "ductF", DUCT, 0.065);
    pipeBolts(out, "ductO", mx(DUCT), 0.065);
    return out;
  }, [gap]);

  const show = new Set(streams ?? ALL_STREAMS);
  const fk = c01(flowK);
  const streamDots = flow === undefined || fk <= 0.02 ? null : (Object.keys(STREAMS) as (keyof typeof STREAMS)[]).filter((n) => show.has(n)).map((n) => {
    const s = STREAMS[n];
    const hot = n === "fuelHot" || n === "oxHot";
    return <Dots3D key={n} points={streamPoints(`rs|${n}`, s.pts, flow, s.density, s.jitter, `${seed}${n}`)} color={s.color} size={hot ? 0.05 : 0.04} bright={hot ? 1.8 : 1.5} show={fk} />;
  });
  const exhaustDots = flow !== undefined && show.has("exhaust") && fire > 0.04 ? Array.from({ length: 110 }, (_, i) => {
    const u = frac(i / 110 + flow * 1.6 + rnd(`${seed}ex`, i) * 0.01);
    const y = R.injY - 0.05 - (R.injY + 0.95) * u;
    const rr = (y > 0 ? bellRadius(RP, y) * 0.75 : R.exitR * 0.75 * (1 - y * 0.12)) * Math.sqrt(rnd(`${seed}ex`, i + 300));
    const a = rnd(`${seed}ex`, i + 600) * TAU;
    return [Math.sin(a) * rr, y, Math.cos(a) * rr] as V3;
  }) : null;

  return (
    <group scale={[k, k, k]}>
      {/* the bell (lower, dark) and its exit lip and stiffener rings */}
      <Lathe id="rNozzle" pts={pts.nozzle} gap={gap} material={nozzleM} seg={80} />
      <HRing at={[0, 0, 0]} R={R.exitR + 0.004} tube={0.016} gap={gap} material={nozzleM} />
      {[0.32, 0.64].map((y) => <HRing key={y} at={[0, y, 0]} R={bellRadius(RP, y) + 0.012} tube={0.012} gap={gap} material={nozzleM} />)}
      {/* the coolant manifold where the methane enters the jacket */}
      <HRing at={[0, R.coolY0, 0]} R={MANIFOLD_R} tube={0.045} gap={gap} material={lit("coolant", steelM, steelC)} />
      <HRing at={[0, R.coolY0 + 0.02, 0]} R={jacketR(R.coolY0) + 0.005} tube={0.018} gap={gap} material={flangeM} />
      {/* the cooled chamber and upper bell: copper liner, channels, steel jacket (its gap is wider so the liner shows) */}
      <Lathe id="rLiner" pts={pts.liner} gap={gapL} material={linerM} seg={80} />
      <Inst g={unitBevel()} m={ribM} xs={ribXs} />
      <Lathe id="rJacket" pts={pts.jacket} gap={gap} material={jacketM} seg={80} />
      <HRing at={[0, 2.255, 0]} R={TOP_MANIFOLD_R} tube={0.03} gap={gap} material={lit("coolant", steelM, steelC)} />
      <HRing at={[0, R.throatY + 0.03, 0]} R={jacketR(R.throatY + 0.03) + 0.01} tube={0.02} gap={gap} material={flangeM} />
      {/* the injector plate and its posts, the dome over it */}
      <mesh position={[0, R.injY, 0]} material={injM} {...sh}><cylinderGeometry args={[R.chamberR, R.chamberR, 0.022, 48]} /></mesh>
      <Inst g={unitRod()} m={injM} xs={injXs} />
      <HRing at={[0, R.injY, 0]} R={R.chamberR + R.jacket + 0.008} tube={0.02} gap={gap} material={flangeM} />
      <Lathe id="rDome" pts={pts.dome} gap={gap} material={domeM} />
      {/* thrust puck, gimbal and mount plate */}
      <Lathe id="rPuck" pts={pts.puck} material={mountM} seg={48} />
      <group position={[0, R.puckY + 0.05, 0]}>
        <mesh material={mountM} {...sh}><BevelGeometry args={[0.2, 0.1, 0.2]} /></mesh>
        {[-1, 1].map((sx) => <mesh key={sx} position={[sx * 0.12, 0.03, 0]} material={mountM} {...sh}><BevelGeometry args={[0.05, 0.16, 0.22]} /></mesh>)}
        <mesh rotation-z={Math.PI / 2} material={mat("brushed", "#e3e6ea", { roughness: 0.18 })}><cylinderGeometry args={[0.03, 0.03, 0.32, 16]} /></mesh>
        <mesh rotation-x={Math.PI / 2} material={mat("brushed", "#e3e6ea", { roughness: 0.18 })}><cylinderGeometry args={[0.028, 0.028, 0.28, 16]} /></mesh>
      </group>
      <mesh position={[0, R.mountY + 0.03, 0]} material={mountM} {...sh}><cylinderGeometry args={[R.mountR, R.mountR, 0.06, 48]} /></mesh>
      <mesh position={[0, R.mountY + 0.07, 0]} material={mountM} {...sh}><cylinderGeometry args={[R.mountR * 0.55, R.mountR * 0.7, 0.03, 40]} /></mesh>
      {/* two thrust-vector actuators at the back */}
      {[-1, 1].map((sx) => (
        <Actuator key={sx} a={[sx * 0.2, R.mountY, -0.2]} b={[sx * 0.205, 2.02, -0.205]} body={actM} rod={mat("brushed", "#e9ecef", { roughness: 0.12 })} ext={actuate} />
      ))}
      {/* the two turbopumps with their preburners */}
      <PumpStack s={-1} spin={fuelSpin} fire={fuelFire} gap={gap} f={f} lit={lit} hl={hl} hlColor={highlightColor} />
      <PumpStack s={1} spin={oxSpin} fire={oxFire} gap={gap} f={f + 7} lit={lit} hl={hl} hlColor={highlightColor} />
      {/* the plumbing */}
      <Pipe id="inletF" pts={INLET} r={0.055} material={ch4Line} flangeM={flangeM} />
      <Pipe id="inletO" pts={mx(INLET)} r={0.055} material={oxLine} flangeM={flangeM} />
      <Pipe id="fuelOut" pts={FUEL_OUT} r={0.04} material={ch4Line} flangeM={flangeM} />
      <Pipe id="coolRet" pts={COOL_RET} r={0.04} material={ch4Line} flangeM={flangeM} />
      <Pipe id="oxMain" pts={OX_MAIN} r={0.045} material={oxLine} flangeM={flangeM} />
      <Pipe id="oxToFpb" pts={OX_TO_FPB} r={0.018} material={oxLine} flangeM={flangeM} flanges={[false, true]} />
      <Pipe id="ch4ToOpb" pts={CH4_TO_OPB} r={0.018} material={ch4Line} flangeM={flangeM} flanges={[false, true]} />
      <Pipe id="ductF" pts={DUCT} r={0.065} material={ductM("fuelDuct")} flangeM={flangeM} />
      <Pipe id="ductO" pts={mx(DUCT)} r={0.065} material={ductM("oxDuct")} flangeM={flangeM} />
      {SMALL.map((p, i) => <Pipe key={i} id={`rSmall${i}`} pts={p} r={0.01} material={smallM} flangeM={smallM} flanges={[false, false]} />)}
      <mesh position={[0, 2.72, -0.25]} material={mat("blackPlastic", "#2a2e36")} {...sh}><BevelGeometry args={[0.12, 0.09, 0.07]} /></mesh>
      <Valve at={[-0.76, 2.72, -0.04]} body={ch4Line} cap={mat("blackPlastic", "#2a2e36")} s={0.12} turn={-0.4} />
      <Valve at={[0.76, 2.72, -0.04]} body={oxLine} cap={mat("blackPlastic", "#2a2e36")} s={0.12} turn={0.4} />
      <Valve at={[-0.33, 2.56, -0.22]} body={ch4Line} cap={mat("blackPlastic", "#2a2e36")} s={0.07} />
      <Valve at={[0.77, 2.5, -0.1]} body={oxLine} cap={mat("blackPlastic", "#2a2e36")} s={0.07} turn={0.6} />
      <Inst g={unitHex()} m={boltM} xs={bolts} />
      {/* the main fire: chamber, down the bell, the plume */}
      {fire > 0.04 && (
        <group>
          <Lathe id="rFlameIn" pts={pts.flameIn} material={flame("#ffc27a", 0.5 * fire * flick)} shadow={false} seg={40} />
          <Lathe id="rFlameCore" pts={pts.flameCore} material={flame("#fff6e4", 0.75 * fire * flick)} shadow={false} seg={32} />
          <Lathe id="rFlameBell" pts={pts.flameBell} material={flame("#8f95ff", 0.22 * fire * flick)} shadow={false} seg={48} />
          {gap > 0.01 && <pointLight position={[0, 2.0, 0.3]} intensity={3 * fire} distance={1.6} color="#ffc27a" />}
          {plume && (
            <group position={[0, -0.005, 0]}>
              <RocketPlume f={f} k={fire} r={R.exitR * 0.96} len={plumeLen} kind="methalox" seed={`${seed}pl`} />
            </group>
          )}
        </group>
      )}
      {streamDots}
      {exhaustDots && <Dots3D points={exhaustDots} color={STREAM_COLORS.exhaust} size={0.05} bright={1.8} show={fk * fire} />}
    </group>
  );
};

// ---- Merlin -----------------------------------------------------------------------------------------------------------

/** Merlin's layout in metres (nozzle exit at y = 0): about 2.4 m tall, 0.92 m across the bell, the turbopump on +x
 * with the gas generator above it and the turbine exhaust pipe running down the +x side to its exit near the bell's lip. */
export const MERLIN = {
  h: 2.36, exitR: 0.46, throatY: 1.25, throatR: 0.12, chamberY0: 1.4, chamberY1: 1.78, chamberR: 0.19, jacket: 0.03,
  injY: 1.8, domeY: 1.93, puckY: 2.2, mountY: 2.28, mountR: 0.24,
  tpX: 0.43, tpY0: 1.36, tpY1: 1.98, rp1Y: 1.5, loxY: 1.7, turbY: 1.9, ggY0: 2.0, ggY1: 2.2,
  exhaustExit: [0.64, 0.1, 0.1] as V3,
  size: { h: 2.36, w: 1.3, d: 0.92 },
};
const M = MERLIN;
const MP: Prof = MERLIN;
const M_EXHAUST: V3[] = [[0.53, 1.92, 0.02], [0.65, 1.82, 0.05], [0.69, 1.3, 0.09], [0.67, 0.6, 0.1], [0.64, 0.16, 0.1]];
const M_RP1_IN: V3[] = [[0.2, 2.42, 0.12], [0.24, 1.9, 0.18], [0.3, 1.48, 0.12], [0.33, 1.47, 0.05]];
const M_LOX_IN: V3[] = [[0.58, 2.42, -0.1], [0.62, 2.0, -0.12], [0.6, 1.72, -0.08], [0.54, 1.7, -0.04]];
const M_RP1_OUT: V3[] = [[0.33, 1.52, -0.08], [0.2, 1.62, -0.24], [0.0, 1.86, -0.22], [-0.05, 1.9, -0.12]];
const M_LOX_OUT: V3[] = [[0.43, 1.74, -0.12], [0.32, 1.95, -0.2], [0.12, 2.0, -0.12], [0.05, 1.94, -0.05]];
const M_GG_FEED: V3[][] = [
  [[0.3, 1.55, -0.12], [0.3, 1.9, -0.16], [0.36, 2.1, -0.08]],
  [[0.53, 1.74, -0.1], [0.56, 1.95, -0.1], [0.5, 2.12, -0.05]],
];
export type MerlinStream = "rp1" | "lox" | "ggHot";
const M_STREAMS: Record<MerlinStream, { pts: V3[]; color: string; density: number; jitter: number }> = {
  rp1: { pts: [...M_RP1_IN, [M.tpX, M.rp1Y, 0], ...M_RP1_OUT, [0, 1.84, 0], [0, 1.6, 0]], color: STREAM_COLORS.kerosene, density: 24, jitter: 0.03 },
  lox: { pts: [...M_LOX_IN, [M.tpX, M.loxY, 0], ...M_LOX_OUT, [0, 1.84, 0], [0, 1.6, 0]], color: STREAM_COLORS.oxygen, density: 24, jitter: 0.03 },
  ggHot: { pts: [[M.tpX, 2.18, 0], [M.tpX, 2.0, 0], [M.tpX, M.turbY, 0], ...M_EXHAUST, [0.63, 0.02, 0.1]], color: STREAM_COLORS.hotFuel, density: 26, jitter: 0.03 },
};

export type MerlinPart = "gimbal" | "actuators" | "injector" | "dome" | "chamber" | "nozzle" | "turbopump" | "turbine" | "pumps" | "shaft" | "gasGenerator" | "exhaust" | "lines";
export type MerlinPoint = MerlinPart | "mount" | "throat" | "nozzleExit" | "exhaustExit" | "plume" | "soot" | "centre";

/** A named point on Merlin, in its own frame. */
export function merlinPoint(name: MerlinPoint): V3 {
  switch (name) {
    case "gimbal": return [0, M.puckY + 0.04, 0];
    case "mount": return [0, M.mountY + 0.04, 0];
    case "actuators": return [0, 2.0, -0.2];
    case "injector": return [0, M.injY, 0];
    case "dome": return [0, 1.88, 0];
    case "chamber": return [0, 1.6, 0];
    case "throat": return [0, M.throatY, 0];
    case "nozzle": return [0, 0.5, 0];
    case "nozzleExit": return [0, 0, 0];
    case "turbopump": return [M.tpX, 1.67, 0];
    case "turbine": return [M.tpX, M.turbY, 0];
    case "pumps": return [M.tpX, 1.6, 0];
    case "shaft": return [M.tpX, 1.67, 0];
    case "gasGenerator": return [M.tpX, 2.1, 0];
    case "exhaust": return [0.68, 1.0, 0.09];
    case "exhaustExit": return M.exhaustExit;
    case "lines": return [0.3, 1.9, -0.15];
    case "plume": return [0, -1.2, 0];
    case "soot": return [0.85, -1.0, 0.25];
    case "centre": return [0, 1.2, 0];
  }
}
export function merlinStreamAt(stream: MerlinStream, u: number): V3 {
  const p = curveOf(`ms|${stream}`, M_STREAMS[stream].pts).getPointAt(c01(u));
  return [p.x, p.y, p.z];
}

const M_TP_HOUSING: [number, number][] = [[0.06, 1.36], [0.1, 1.38], [0.12, 1.44], [0.12, 1.56], [0.09, 1.6], [0.11, 1.64], [0.125, 1.7], [0.12, 1.78], [0.09, 1.82], [0.11, 1.86], [0.13, 1.89], [0.13, 1.96], [0.09, 1.985]];
const M_GG: [number, number][] = [[0.045, 1.985], [0.06, 2.01], [0.06, 2.17], [0.045, 2.2], [0.0, 2.205]];

export type MerlinProps = {
  /** 0..1 the near half of the chamber, bell and turbopump cut away */
  cut?: number;
  /** radians: the one turbopump shaft (turbine, oxygen pump and fuel pump together) */
  spin?: number;
  /** 0..1 the main fire and plume */
  mainFire?: number;
  /** 0..1 the gas generator's flame */
  ggFire?: number;
  /** 0..1 the turbine's exhaust dumped overboard: a dark sooty stream from the exhaust pipe */
  dump?: number;
  /** phase for the particle streams (kerosene amber, oxygen pale, hot gas orange); omit for none */
  flow?: number;
  flowK?: number;
  streams?: MerlinStream[];
  highlight?: MerlinPart | MerlinPart[];
  highlightColor?: string;
  plume?: boolean;
  plumeLen?: number;
  /** metres the soot stream runs before it fades (default 3.2) */
  sootLen?: number;
  f?: number;
  hit?: number | number[];
  seed?: string;
};

/** Falcon 9's Merlin (open-cycle gas generator), nozzle exit at the origin, standing along +y. */
export const MerlinEngine: React.FC<MerlinProps> = ({
  cut = 0, spin = 0, mainFire = 0, ggFire = 0, dump = 0, flow, flowK = 1, streams, highlight, highlightColor = "#ffb340",
  plume = true, plumeLen = 3.4, sootLen = 3.2, f = 0, hit, seed = "merlin",
}) => {
  const gap = gapOf(cut);
  const gapL = gapOf(cut, 0.72);
  const hl = useMemo(() => new Set<MerlinPart>(highlight === undefined ? [] : Array.isArray(highlight) ? highlight : [highlight]), [highlight]);
  const lit = (p: MerlinPart, base: THREE.Material, color: string) => (hl.has(p) ? mat("brushed", color, { side: DS, emissive: highlightColor, emissiveIntensity: 0.9 }) : base);
  const k = 1 + 0.03 * punch(f, hit);
  const fire = q(mainFire);
  const gg = q(ggFire);
  const flick = 0.85 + 0.15 * Math.sin(f * 1.7) * Math.sin(f * 0.63 + 1);

  const jacketM = lit("chamber", mat("brushed", "#9a9089", { side: DS, roughness: 0.4 }), "#9a9089");
  const linerM = lit("chamber", mat("copper", "#c9763f", { side: DS }), "#c9763f");
  const nozzleM = lit("nozzle", mat("brushed", "#2f2c2b", { side: DS, roughness: 0.62, metalness: 0.8 }), "#2f2c2b");
  const domeM = lit("dome", mat("brushed", "#bfc3c9", { side: DS, roughness: 0.32 }), "#bfc3c9");
  const tpM = lit("turbopump", mat("brushed", "#b1b5bc", { side: DS, roughness: 0.34 }), "#b1b5bc");
  const ggM = lit("gasGenerator", mat("brushed", "#9a8270", { side: DS, roughness: 0.45, ...(gg > 0.05 ? { emissive: "#ff5a1a", emissiveIntensity: gg * 0.35 } : {}) }), "#9a8270");
  const exM = lit("exhaust", mat("brushed", "#6e5d50", { roughness: 0.5 }), "#6e5d50");
  const lineM = lit("lines", mat("brushed", "#c3c8cf", { roughness: 0.3 }), "#c3c8cf");
  const flangeM = mat("brushed", "#d3d6db", { roughness: 0.3 });
  const mountM = lit("gimbal", mat("brushed", "#9ca3ad", { roughness: 0.36 }), "#9ca3ad");
  const actM = lit("actuators", mat("brushed", "#5d646e", { roughness: 0.4 }), "#5d646e");
  const bladeM = hl.has("turbine") ? mat("brushed", "#d8b48a", { emissive: highlightColor, emissiveIntensity: 0.9 }) : mat("brushed", "#c9a27a", { roughness: 0.35, emissive: "#ff7a1a", emissiveIntensity: gg * 0.7 });
  const vaneM = hl.has("pumps") ? mat("brushed", "#cfd8e2", { emissive: highlightColor, emissiveIntensity: 0.9 }) : mat("brushed", "#c4ccd6", { roughness: 0.3 });
  const shaftM = hl.has("shaft") ? glow(highlightColor, 1) : mat("brushed", "#e1e4e8", { roughness: 0.2 });
  const injM = hl.has("injector") ? mat("copper", "#e09a62", { emissive: highlightColor, emissiveIntensity: 0.9 }) : mat("copper", "#d08a55");

  const pts = useMemo(() => ({
    nozzle: profile(MP, 0, 0.92, 26),
    liner: profile(MP, 0.9, M.chamberY1 + 0.02, 36),
    jacket: profile(MP, 0.9, M.chamberY1, 36, M.jacket),
    dome: Array.from({ length: 11 }, (_, i) => {
      const t = (i / 10) * (Math.PI / 2);
      return [0.09 + (M.chamberR + M.jacket - 0.09) * Math.cos(t), M.injY + (M.domeY - M.injY) * Math.sin(t)] as [number, number];
    }).reverse(),
    puck: [[0.1, M.domeY - 0.01], [0.1, M.domeY + 0.03], [0.075, M.puckY - 0.03], [0.07, M.puckY]] as [number, number][],
    flameIn: profile(MP, M.throatY - 0.05, M.chamberY1 - 0.02, 14, 0, 0.82),
    flameBell: profile(MP, 0.02, M.throatY, 18, 0, 0.8),
  }), []);
  const ribXs = useMemo(() => ribs(MP, 0.92, M.chamberY1 - 0.02, 56, 8, 0.014, gapL, 0.01, 0.013), [gapL]);
  const rotor = useMemo(() => ({
    turb: bladeRing(26, 0.1, M.turbY, [0.006, 0.03, 0.036], 0.6),
    lox: bladeRing(7, 0.06, M.loxY, [0.007, 0.04, 0.075], 0, 0.5),
    rp1: bladeRing(7, 0.06, M.rp1Y, [0.007, 0.04, 0.075], 0, 0.5),
  }), []);
  const bolts = useMemo(() => {
    const out: THREE.Matrix4[] = [];
    boltRing(out, [0, M.injY, 0], M.chamberR + M.jacket + 0.01, 28, { gap });
    boltRing(out, [0, 0.92, 0], bellRadius(MP, 0.92) + M.jacket + 0.008, 32, { gap });
    boltRing(out, [0, M.mountY + 0.05, 0], M.mountR - 0.035, 14);
    pipeBolts(out, "mEx", M_EXHAUST, 0.05, [true, false]);
    pipeBolts(out, "mRp1In", M_RP1_IN, 0.04);
    pipeBolts(out, "mLoxIn", M_LOX_IN, 0.045);
    pipeBolts(out, "mRp1Out", M_RP1_OUT, 0.03);
    pipeBolts(out, "mLoxOut", M_LOX_OUT, 0.032);
    return out;
  }, [gap]);
  const injXs = useMemo(() => {
    const out: THREE.Matrix4[] = [];
    const qn = new THREE.Quaternion();
    [[0, 1], [0.06, 6], [0.12, 12]].forEach(([r, n]) => {
      for (let i = 0; i < n!; i++) {
        const a = ((i + 0.5) / n!) * TAU;
        out.push(new THREE.Matrix4().compose(new THREE.Vector3(Math.sin(a) * r!, M.injY - 0.02, Math.cos(a) * r!), qn, new THREE.Vector3(0.01, 0.035, 0.01)));
      }
    });
    return out;
  }, []);
  const tpGap = gap;
  const open = tpGap > 0.01;
  const show = new Set(streams ?? (Object.keys(M_STREAMS) as MerlinStream[]));
  const fk = c01(flowK);
  const exitDir: V3 = [0.15, -1, 0.05];

  return (
    <group scale={[k, k, k]}>
      {/* bell, lip, cooled section, chamber */}
      <Lathe id="mNozzle" pts={pts.nozzle} gap={gap} material={nozzleM} seg={72} />
      <HRing at={[0, 0, 0]} R={M.exitR + 0.004} tube={0.013} gap={gap} material={nozzleM} />
      <HRing at={[0, 0.45, 0]} R={bellRadius(MP, 0.45) + 0.01} tube={0.01} gap={gap} material={nozzleM} />
      <HRing at={[0, 0.92, 0]} R={bellRadius(MP, 0.92) + M.jacket + 0.004} tube={0.016} gap={gap} material={flangeM} />
      <Lathe id="mLiner" pts={pts.liner} gap={gapL} material={linerM} seg={72} />
      <Inst g={unitBevel()} m={mat("copper", "#b8693a")} xs={ribXs} />
      <Lathe id="mJacket" pts={pts.jacket} gap={gap} material={jacketM} seg={72} />
      {/* injector, dome, puck, gimbal, mount */}
      <mesh position={[0, M.injY, 0]} material={injM} {...sh}><cylinderGeometry args={[M.chamberR, M.chamberR, 0.02, 40]} /></mesh>
      <Inst g={unitRod()} m={injM} xs={injXs} />
      <HRing at={[0, M.injY, 0]} R={M.chamberR + M.jacket + 0.006} tube={0.017} gap={gap} material={flangeM} />
      <Lathe id="mDome" pts={pts.dome} gap={gap} material={domeM} />
      <Lathe id="mPuck" pts={pts.puck} material={mountM} seg={40} />
      <group position={[0, M.puckY + 0.04, 0]}>
        <mesh material={mountM} {...sh}><BevelGeometry args={[0.16, 0.08, 0.16]} /></mesh>
        <mesh rotation-z={Math.PI / 2} material={mat("brushed", "#e3e6ea", { roughness: 0.18 })}><cylinderGeometry args={[0.024, 0.024, 0.24, 14]} /></mesh>
      </group>
      <mesh position={[0, M.mountY + 0.03, 0]} material={mountM} {...sh}><cylinderGeometry args={[M.mountR, M.mountR, 0.05, 40]} /></mesh>
      {[-1, 1].map((sx) => (
        <Actuator key={sx} a={[sx * 0.16, M.mountY, -0.16]} b={[sx * 0.16, 1.55, -0.16]} body={actM} rod={mat("brushed", "#e9ecef", { roughness: 0.12 })} />
      ))}
      {/* the turbopump (fuel pump, oxygen pump and turbine on one shaft) and the gas generator on top */}
      <group position={[M.tpX, 0, 0]}>
        <Lathe id="mTp" pts={M_TP_HOUSING} gap={tpGap} material={tpM} />
        <HRing at={[0, 1.5, 0]} R={0.125} tube={0.035} gap={tpGap} material={tpM} />
        <HRing at={[0, 1.71, 0]} R={0.128} tube={0.035} gap={tpGap} material={tpM} />
        <HRing at={[0, 1.86, 0]} R={0.11} tube={0.011} gap={tpGap} material={flangeM} />
        <Lathe id="mGg" pts={M_GG} gap={tpGap} material={ggM} />
        <HRing at={[0, 2.005, 0]} R={0.065} tube={0.01} gap={tpGap} material={flangeM} />
        {open && (
          <group rotation-y={spin}>
            <mesh position={[0, 1.67, 0]} material={shaftM} {...sh}><cylinderGeometry args={[0.018, 0.018, 0.6, 14]} /></mesh>
            <mesh position={[0, M.rp1Y, 0]} material={vaneM}><cylinderGeometry args={[0.1, 0.105, 0.014, 36]} /></mesh>
            <Inst g={unitBevel()} m={vaneM} xs={rotor.rp1} />
            <mesh position={[0, M.loxY, 0]} material={vaneM}><cylinderGeometry args={[0.1, 0.105, 0.014, 36]} /></mesh>
            <Inst g={unitBevel()} m={vaneM} xs={rotor.lox} />
            <mesh position={[0, M.turbY, 0]} material={bladeM}><cylinderGeometry args={[0.085, 0.085, 0.026, 36]} /></mesh>
            <Inst g={unitBevel()} m={bladeM} xs={rotor.turb} />
          </group>
        )}
        {gg > 0.04 && (
          <group>
            <mesh position={[0, 2.08, 0]} rotation-x={Math.PI} material={flame("#ff6a1a", 0.6 * gg * flick)}><coneGeometry args={[0.05, 0.2, 18, 1, true]} /></mesh>
            <mesh position={[0, 2.1, 0]} rotation-x={Math.PI} material={flame("#ffb060", 0.85 * gg * flick)}><coneGeometry args={[0.026, 0.13, 14, 1, true]} /></mesh>
          </group>
        )}
      </group>
      {/* lines and the turbine exhaust pipe down the side, with its exit flare */}
      <Pipe id="mRp1In" pts={M_RP1_IN} r={0.04} material={lineM} flangeM={flangeM} />
      <Pipe id="mLoxIn" pts={M_LOX_IN} r={0.045} material={lineM} flangeM={flangeM} />
      <Pipe id="mRp1Out" pts={M_RP1_OUT} r={0.03} material={lineM} flangeM={flangeM} />
      <Pipe id="mLoxOut" pts={M_LOX_OUT} r={0.032} material={lineM} flangeM={flangeM} />
      {M_GG_FEED.map((p, i) => <Pipe key={i} id={`mGgFeed${i}`} pts={p} r={0.011} material={lineM} flangeM={lineM} flanges={[false, false]} />)}
      <Pipe id="mEx" pts={M_EXHAUST} r={0.05} material={exM} flangeM={flangeM} flanges={[true, false]} />
      <mesh position={[0.64, 0.12, 0.1]} material={exM} {...sh}><cylinderGeometry args={[0.05, 0.075, 0.09, 24, 1, true]} /></mesh>
      <mesh position={[0.66, 1.3, 0.04]} material={mat("brushed", "#80888f")} {...sh}><BevelGeometry args={[0.04, 0.06, 0.12]} /></mesh>
      <mesh position={[0.66, 0.65, 0.05]} material={mat("brushed", "#80888f")} {...sh}><BevelGeometry args={[0.04, 0.06, 0.12]} /></mesh>
      <Valve at={[0.2, 2.3, 0.12]} body={lineM} cap={mat("blackPlastic", "#2a2e36")} s={0.08} turn={0.3} />
      <Valve at={[0.58, 2.3, -0.1]} body={lineM} cap={mat("blackPlastic", "#2a2e36")} s={0.08} turn={0.6} />
      <Inst g={unitHex()} m={mat("solder", "#d9dce1")} xs={bolts} />
      {/* fire, plume, the dumped turbine gas */}
      {fire > 0.04 && (
        <group>
          <Lathe id="mFlameIn" pts={pts.flameIn} material={flame("#ffc27a", 0.55 * fire * flick)} shadow={false} seg={36} />
          <Lathe id="mFlameBell" pts={pts.flameBell} material={flame("#ff9a4a", 0.22 * fire * flick)} shadow={false} seg={40} />
          {plume && <RocketPlume f={f} k={fire} r={M.exitR * 0.96} len={plumeLen} kind="kerolox" seed={`${seed}pl`} />}
        </group>
      )}
      <SootStream f={f} k={dump} at={M.exhaustExit} dir={exitDir} len={sootLen} seed={`${seed}soot`} />
      {flow !== undefined && fk > 0.02 && (Object.keys(M_STREAMS) as MerlinStream[]).filter((n) => show.has(n)).map((n) => {
        const s = M_STREAMS[n];
        return <Dots3D key={n} points={streamPoints(`ms|${n}`, s.pts, flow, s.density, s.jitter, `${seed}${n}`)} color={s.color} size={n === "ggHot" ? 0.045 : 0.035} bright={1.6} show={fk} />;
      })}
    </group>
  );
};
