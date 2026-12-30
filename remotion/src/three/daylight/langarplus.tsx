// Additions to langar.tsx for v-20261229-71's QA round (langar.tsx itself is the approved model and stays as it is):
// - `OpenHall`: HallSet with a stretch of its left wall left open as an arcade (`Arcade`) onto the sarovar, where the
//   Harmandir Sahib stands (harmandir.tsx);
// - `SunWorld`: LangarWorld with the sun from where a shot needs it (the gold lit from the camera's side);
// - `RotiHeap`: fresh, golden puffed rotis on a tub's heap, laid in a spiral so none cuts another, casting no shadow on
//   each other (the line's own flat heap read as mouldy patches in close shots);
// - `CutRounds`: the rounds the cutter has cut, in a warmer dough tone with a dark cut line round each, following the
//   line's own rotis, so they read apart from the paler scrap web;
// - `SheetFeed`: a lump of dough drawn into the sheeting rollers and squeezed, and a fresh sheet sliding out of them.
// Pure functions of their props; no figure or word is typed here.
import React, { useMemo } from "react";
import { Freeze, random } from "remotion";
import * as THREE from "three";
import { DayStage, type V3 } from "./stage";
import { CamNow } from "./jamnagar";
import { RL, rotiPath } from "./rotiline";
import { BevelGeometry } from "../Bevel";
import { ArchWall, Ceiling, Inst, LANGAR_SUN, LG, LM, Pillar, type Row } from "./langar";

const TAU = Math.PI * 2;
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const fr = (x: number) => x - Math.floor(x);
const mtx = (p: V3, r: V3 = [0, 0, 0], s: V3 | number = 1) =>
  new THREE.Matrix4().compose(new THREE.Vector3(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)), typeof s === "number" ? new THREE.Vector3(s, s, s) : new THREE.Vector3(...s));

const mats = new Map<string, THREE.Material>();
const cached = <M extends THREE.Material>(k: string, make: () => M): M => { const h = mats.get(k); if (h) return h as M; const m = make(); mats.set(k, m); return m; };
const PM = {
  cutLine: () => cached("lpCut", () => new THREE.MeshBasicMaterial({ color: "#4a3418", transparent: true, opacity: 0.55, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 })),
  cutRound: () => cached("lpRound", () => { const m = (LM.dough() as THREE.MeshStandardMaterial).clone(); m.color.set("#efd09a"); m.transparent = true; m.opacity = 0.72; m.depthWrite = false; m.polygonOffset = true; m.polygonOffsetFactor = -4; return m; }),
  heap: () => cached("lpHeap", () => { const m = (LM.roti() as THREE.MeshStandardMaterial).clone(); m.emissive.set("#6a4212"); m.emissiveIntensity = 0.22; return m; }),
  sheet: () => cached("lpSheet", () => { const m = (LM.dough() as THREE.MeshStandardMaterial).clone(); m.color.set("#efcf94"); return m; }),
};

// ---- the open hall --------------------------------------------------------------------------------------------------

/** an open arcade along z at x (the hall's side opening onto the sarovar): marble piers every `step`, pointed arches
 * between them, a lintel wall above and a low marble parapet */
export const Arcade: React.FC<{ from: number; to: number; at: number; h?: number; step?: number }> = ({ from, to, at, h = 4.6, step = 3.2 }) => {
  const n = Math.max(1, Math.round(Math.abs(to - from) / step));
  const st = (to - from) / n;
  const arch = useMemo(() => {
    const w = Math.abs(st) - 0.6, s = new THREE.Shape();
    s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, 1.3); s.lineTo(-w / 2, 1.3); s.lineTo(-w / 2, 0);
    const hole = new THREE.Path();
    hole.moveTo(-w / 2, 0); hole.quadraticCurveTo(-w / 2, 0.9, 0, 1.15); hole.quadraticCurveTo(w / 2, 0.9, w / 2, 0); hole.lineTo(-w / 2, 0);
    s.holes.push(hole);
    return new THREE.ExtrudeGeometry(s, { depth: 0.5, bevelEnabled: false });
  }, [st]);
  const box = (p: V3, sz: V3, m: THREE.Material, key: string) => <mesh key={key} position={p} material={m} castShadow receiveShadow><BevelGeometry args={sz} radius={0.02} /></mesh>;
  return (
    <group>
      {Array.from({ length: n + 1 }, (_, i) => box([at, h / 2, from + i * st], [0.6, h, 0.6], LM.marbleClad(), `pr${i}`))}
      {Array.from({ length: n }, (_, i) => (
        <group key={`ar${i}`}>
          <mesh geometry={arch} material={LM.marbleClad()} position={[at + 0.25, h - 1.3, from + (i + 0.5) * st]} rotation-y={-Math.PI / 2} castShadow />
          {box([at, 0.45, from + (i + 0.5) * st], [0.4, 0.9, Math.abs(st) - 0.6], LM.marbleClad(), `pp${i}`)}
        </group>
      ))}
      {box([at, h + 0.25, (from + to) / 2], [0.6, 0.5, Math.abs(to - from) + 0.6], LM.plaster(), "lin")}
    </group>
  );
};

/** HallSet's hall (langar.tsx) with the stretch `open` (z from, to) of its left wall an open arcade */
export const OpenHall: React.FC<{ rows: Row[]; open: [number, number]; t?: number; x0?: number; x1?: number; z1?: number; pillarsX?: number[]; pillarRows?: number[] }> = ({
  rows, open, t = 0, x0 = LG.hall.x0, x1 = LG.hall.x1, z1 = LG.hall.z1, pillarsX = LG.pillarsX, pillarRows = [0, 2, 4, 6],
}) => {
  const z0 = LG.backZ - LG.wallT;
  const W = x1 - x0, Dz = z0 - z1;
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position={[(x0 + x1) / 2, 0, (z0 + z1) / 2]} material={LM.marbleFloor(W / 3, Dz / 3)} receiveShadow><planeGeometry args={[W, Dz]} /></mesh>
      {rows.map((r) => (
        <mesh key={r.z} rotation-x={-Math.PI / 2} position={[(r.x0 + r.x1) / 2, 0.004, r.z + 0.08 * (r.face ?? 1)]} material={LM.mat(Math.max(1, Math.round((r.x1 - r.x0 + 0.6) / 1.6)))} receiveShadow>
          <planeGeometry args={[r.x1 - r.x0 + 0.6, 0.78]} />
        </mesh>
      ))}
      {pillarRows.flatMap((i) => pillarsX.filter((x) => x > x0 && x < x1).map((x) => <Pillar key={`${i}:${x}`} at={[x, 0, LG.pillarZ(i)]} />))}
      <Ceiling x0={x0} x1={x1} z0={z0} z1={z1} pillarsX={pillarsX.filter((x) => x > x0 && x < x1)} pillarRows={pillarRows} t={t} />
      <ArchWall from={z0} to={open[0]} at={x0} alongZ />
      <Arcade from={open[0]} to={open[1]} at={x0} />
      <ArchWall from={open[1]} to={z1} at={x0} alongZ />
      <ArchWall from={z0} to={z1} at={x1} alongZ flip />
      <ArchWall from={x0} to={x1} at={z1} />
      {[[x0, LG.door.x0], [LG.door.x1, x1]].map(([a, b]) => <mesh key={a} position={[(a! + b!) / 2, LG.wallH / 2, LG.backZ - LG.wallT - 0.005]} material={LM.plaster()} receiveShadow><boxGeometry args={[b! - a!, LG.wallH, 0.01]} /></mesh>)}
    </group>
  );
};

/** LangarWorld (langar.tsx) with the sun from `sun` */
export const SunWorld: React.FC<{ f: number; pose: { pos: V3; look: V3; fov: number }; focus?: V3 | null; overlay?: React.ReactNode; sun?: V3; children: React.ReactNode }> = ({ f, pose, focus = null, overlay, sun = LANGAR_SUN, children }) => {
  const d = Math.hypot(pose.pos[0] - pose.look[0], pose.pos[1] - pose.look[1], pose.pos[2] - pose.look[2]);
  const near = Math.max(40, d * 2.4);
  return (
    <Freeze frame={f}>
      <DayStage sun={sun} shadowBox={Math.min(24, Math.max(1.6, d * 1.1))} shadowAt={[pose.look[0], 0, pose.look[2]]} quality="fast" softShadows={0}
        exposure={1.22} focus={focus} fog={{ near, far: near + 120 }} fogColor="#e8dfcf" grade={{ base: "day", contrast: 0.28, warmth: 0.18, saturation: 1.05 }} overlay={overlay}>
        <CamNow pose={pose} />
        {children}
      </DayStage>
    </Freeze>
  );
};

// ---- rotis ----------------------------------------------------------------------------------------------------------

let PUFFED: THREE.BufferGeometry | null = null;
/** a puffed roti: a soft lens, rounder on top (unit radius and height) */
const puffed = () => {
  if (PUFFED) return PUFFED;
  const g = new THREE.SphereGeometry(1, 28, 12);
  const p = g.attributes.position!;
  for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setY(i, y > 0 ? y : y * 0.25); }
  g.computeVertexNormals();
  return (PUFFED = g);
};

/** a fresh heap of puffed, golden rotis on top of a tub's heap (`at` the tub's centre on the floor, `y` the heap's top) */
export const RotiHeap: React.FC<{ at?: V3; y: number; n?: number; seed?: string; r?: number }> = ({ at = RL.tub, y, n = 40, seed = "rh", r = 0.36 }) => {
  const xs = useMemo(() => Array.from({ length: n }, (_, i) => {
    const a = i * 2.39996, d = r * Math.sqrt((i + 0.5) / n);
    const lift = (r - d) * 0.12 + 0.008 * random(`${seed}h${i}`) + i * 0.0008;
    return mtx([at[0] + Math.cos(a) * d, y + lift, at[2] + Math.sin(a) * d],
      [(random(`${seed}x${i}`) - 0.5) * 0.25 - Math.sin(a) * 0.12, random(`${seed}y${i}`) * TAU, (random(`${seed}z${i}`) - 0.5) * 0.25 + Math.cos(a) * 0.12],
      [RL.rotiR * 1.02, 0.012 + 0.012 * random(`${seed}p${i}`), RL.rotiR * 1.02]);
  }), [n, seed, r, y, at[0], at[2]]); // eslint-disable-line react-hooks/exhaustive-deps
  const cols = useMemo(() => xs.map((_, i) => new THREE.Color().setRGB(1, 0.96 + 0.04 * random(`${seed}c${i}`), 0.9 + 0.08 * random(`${seed}c${i}`))), [xs, seed]);
  // no shadows on the heap: the conveyor's and the sevadar's hard shadows read as grey-green patches on the rotis
  return <HeapInst xs={xs} cols={cols} />;
};
const HeapInst: React.FC<{ xs: THREE.Matrix4[]; cols: THREE.Color[] }> = ({ xs, cols }) => {
  const ref = React.useRef<THREE.InstancedMesh>(null);
  React.useLayoutEffect(() => {
    const im = ref.current;
    if (!im) return;
    xs.forEach((x, i) => { im.setMatrixAt(i, x); im.setColorAt(i, cols[i]!); });
    im.count = xs.length;
    im.instanceMatrix.needsUpdate = true;
    if (im.instanceColor) im.instanceColor.needsUpdate = true;
  }, [xs, cols]);
  return <instancedMesh key={xs.length} ref={ref} args={[puffed(), PM.heap(), Math.max(1, xs.length)]} castShadow={false} receiveShadow={false} frustumCulled={false} />;
};

/** the cut rounds on the belt after the cutter drum (x from `x0` to `x1`), on RotiLine's own rotis (its clock `t`,
 * `speed`, `seed`): a warmer tone and a dark cut line that opens as each round leaves the drum (`k` 0..1) */
export const CutRounds: React.FC<{ t: number; speed?: number; seed?: number; x0?: number; x1?: number; k?: number }> = ({ t, speed = 0.22, seed = 7, x0 = RL.cutterX + 0.03, x1 = RL.ovenX[0] + 0.05, k = 1 }) => {
  const ring = useMemo(() => new THREE.RingGeometry(RL.rotiR * 0.96, RL.rotiR * 1.1, 40).rotateX(-Math.PI / 2), []);
  const disc = useMemo(() => new THREE.CircleGeometry(RL.rotiR * 0.97, 36).rotateX(-Math.PI / 2), []);
  const d = useMemo(() => {
    const rings: THREE.Matrix4[] = [], discs: THREE.Matrix4[] = [];
    const shift = (t * speed) / RL.gap, base = Math.floor(shift), off = fr(shift) * RL.gap;
    for (let kk = 0; kk < 30; kk++) {
      const sp = rotiPath(kk * RL.gap + off);
      if (!sp || sp.stage !== 0 || sp.x < x0 || sp.x > x1) continue;
      const id = kk - base;
      RL.lanes.forEach((lz, li) => {
        const j = (nm: string) => random(`roti${seed}${nm}${id}:${li}`);
        const x = sp.x + (j("x") - 0.5) * 0.01, z = lz + (j("z") - 0.5) * 0.02;
        const open = clamp01((sp.x - x0) / 0.12) * clamp01(k);
        rings.push(mtx([x, RL.tiers[0] + 0.0052, z], [0, 0, 0], [1 + 0.05 * open, 1, 1 + 0.05 * open]));
        discs.push(mtx([x, RL.tiers[0] + 0.0058, z]));
      });
    }
    return { rings, discs };
  }, [t, speed, seed, x0, x1, k]);
  return (
    <group>
      <Inst g={ring} m={PM.cutLine()} xs={d.rings} shadow={false} />
      <Inst g={disc} m={PM.cutRound()} xs={d.discs} shadow={false} />
    </group>
  );
};

/** the dough at the sheeting rollers: a lump on the belt before the first nip, drawn in (`k` 0..1) and squeezed into a
 * thick band between the two pairs of rollers, then a thin fresh sheet sliding out of the second pair along the belt
 * (`out` 0..1 how far, to the cutter); a warmer dough than the floured sheet under it, so the new dough reads moving */
export const SheetFeed: React.FC<{ k: number; out: number }> = ({ k, out }) => {
  const [xa, xb] = RL.rollersX;
  const y0 = RL.tiers[0];
  const u = clamp01(k);
  const thick = (xb - xa) * clamp01(u * 1.3 - 0.15);
  const len = 0.04 + (RL.cutterX - 0.12 - xb) * clamp01(out);
  return (
    <group>
      {u < 0.9 && (
        <mesh position={[lerp(xa - 0.25, xa - 0.06, u), y0 + lerp(0.06, 0.03, u), 0]} scale={[lerp(0.11, 0.07, u), lerp(0.06, 0.03, u), lerp(0.15, 0.34, u)]} material={PM.sheet()} castShadow>
          <sphereGeometry args={[1, 28, 18]} />
        </mesh>
      )}
      {thick > 0.01 && (
        <mesh position={[xa + thick / 2, y0 + 0.016, 0]} material={PM.sheet()} castShadow receiveShadow><BevelGeometry args={[thick, 0.018, 0.86]} radius={0.006} /></mesh>
      )}
      {out > 0 && (
        <group position={[xb + 0.03 + len / 2, y0 + 0.011, 0]}>
          <mesh material={PM.sheet()} castShadow receiveShadow><BevelGeometry args={[len, 0.007, 0.92]} radius={0.003} /></mesh>
          <mesh position={[len / 2, 0, 0]} rotation-x={Math.PI / 2} material={PM.sheet()} castShadow><cylinderGeometry args={[0.0045, 0.0045, 0.92, 10]} /></mesh>
        </group>
      )}
    </group>
  );
};

/** a row of blue gas flames licking up at the front edge of an oven tier (x from `x0` to `x1`, at height `y`, depth
 * `z`), flickering with `t` seconds and flaring with `k` 0..1 */
export const FlameRow: React.FC<{ x0: number; x1: number; y: number; z: number; t: number; k?: number; n?: number }> = ({ x0, x1, y, z, t, k = 0, n = 36 }) => {
  // a soft teardrop tongue (rounder at its root, drawn to a tip), not a hard cone
  const cone = useMemo(() => { const g = new THREE.SphereGeometry(1, 14, 10); const p = g.attributes.position!; for (let i = 0; i < p.count; i++) { const yy = p.getY(i); const u = (yy + 1) / 2; const w = Math.sin(Math.PI * Math.pow(u, 0.55)) * (1 - 0.6 * u); p.setXYZ(i, p.getX(i) * w, u, p.getZ(i) * w); } g.computeVertexNormals(); return g; }, []);
  const outer = cached("lpFlameO", () => new THREE.MeshBasicMaterial({ color: "#3f7dff", transparent: true, opacity: 0.32, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
  const inner = cached("lpFlameI", () => new THREE.MeshBasicMaterial({ color: "#a8d2ff", transparent: true, opacity: 0.45, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
  const d = useMemo(() => {
    const o: THREE.Matrix4[] = [], i: THREE.Matrix4[] = [];
    for (let a = 0; a < n; a++) {
      const x = lerp(x0, x1, (a + 0.5) / n);
      const fl = 0.75 + 0.2 * Math.sin(t * 19 + a * 2.1) + 0.1 * Math.sin(t * 31 + a);
      const h = (0.026 + 0.03 * clamp01(k)) * fl, w = 0.009 + 0.003 * clamp01(k);
      o.push(mtx([x, y, z], [0.15 * Math.sin(t * 7 + a), 0, 0.12 * Math.sin(t * 5 + a * 1.7)], [w, h, w]));
      i.push(mtx([x, y, z], [0, 0, 0], [w * 0.5, h * 0.55, w * 0.5]));
    }
    return { o, i };
  }, [x0, x1, y, z, t, k, n]);
  return (
    <group>
      <Inst g={cone} m={outer} xs={d.o} shadow={false} />
      <Inst g={cone} m={inner} xs={d.i} shadow={false} />
    </group>
  );
};

export default {};
