// The Kailasa set's stage and small pieces (first made for v-20261225-71, the Kailasa temple Short), next to the temple
// model (kailasa.tsx, never edited here): an Ellora morning (a low sun from the east over the hill, warm haze), camera
// keys in metres (`K`, the model's KailasaScale), carvers with an iron chisel and a wooden mallet whose swing lands on a
// frame, basalt chips thrown off a blow (they can hang in the air: a frozen moment), a single chip on its own path, the
// fresh light scar a chip leaves, a see-through or glowing copy of any part of the set (`GhostCopy`: the temple waiting
// inside the uncut hill, the hill around the temple, a glow spreading out from a point through one rock), a line of
// light or chalk along a path, a surveyor's height pole and a measuring tape whose figures come in as props, a painted
// plate, a ghost bamboo scaffold, a glow on a flat rock top, a rope, a dust puff. All in metres inside KailasaScale.
// Pure functions of their props (no clocks, no Math.random; seeded random only); no figure is typed here.
import React, { useLayoutEffect, useMemo, useRef } from "react";
import { Freeze, random } from "remotion";
import * as THREE from "three";
import { DayStage } from "./stage";
import type { GradeSpec } from "../grade";
import type { V3 } from "./stage";
import { kailasaHill, ks } from "./kailasa";
import type { PathKey } from "./jamnagar";

const TAU = Math.PI * 2;
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const ease = (t: number) => { const u = clamp01(t); return u * u * (3 - 2 * u); };
const v3 = (p: V3) => new THREE.Vector3(p[0], p[1], p[2]);
const arr = (v: THREE.Vector3): V3 => [v.x, v.y, v.z];

/** 0..1..0 over `len` frames from `hit`: a piece acting on its word */
export const kick = (f: number, hit: number | undefined, len = 14) => (hit === undefined || f < hit || f > hit + len ? 0 : Math.sin(((f - hit) / len) * Math.PI));
/** a camera key in the temple's metres (the model's KailasaScale) */
export const K = (at: number, pos: V3, look: V3, fov = 44, glide?: number): PathKey => ({ at, pos: ks(pos), look: ks(look), fov, ...(glide !== undefined ? { glide } : {}) });
/** the hill's height (metres) at a point */
export const hillY = kailasaHill;

/** the Ellora morning: a low sun from the east (+x) and a little south, over the hill's back, so the court is half in
 * shade and the rock faces turned to the sun glow warm; a dry haze. `look` (stage units) aims the shadow box. */
/** the Ellora morning's grade: warmer and with more contrast than the plain day, so the basalt reads dark and the sunlit
 * faces glow */
const MORNING: GradeSpec = { base: "day", contrast: 0.42, warmth: 0.15, saturation: 1.16 };
export const KailasaWorld: React.FC<{ f: number; look: V3; shadowBox?: number; sun?: V3; exposure?: number; overlay?: React.ReactNode; focus?: V3 | null; grade?: GradeSpec; children: React.ReactNode }> = ({ f, look, shadowBox = 10, sun = [34, 30, -16], exposure = 1.25, overlay, focus = null, grade = MORNING, children }) => (
  <Freeze frame={f}>
    <DayStage sun={sun} fog={{ near: 45, far: 230 }} fogColor="#e6dccb" shadowBox={shadowBox} shadowAt={[look[0], 0, look[2]]} quality="fast" softShadows={0} exposure={exposure} overlay={overlay} focus={focus} grade={grade}>
      {/* the plateau round the hill, out to the haze */}
      <mesh rotation-x={-Math.PI / 2} position={[0, -0.04, 0]} receiveShadow>
        <circleGeometry args={[260, 64]} />
        <meshStandardMaterial color="#a8986f" roughness={0.98} />
      </mesh>
      {children}
    </DayStage>
  </Freeze>
);

// ---- small helpers ----------------------------------------------------------------------------------------------------

const UP = new THREE.Vector3(0, 1, 0);
/** a unit cylinder (radius 1, height 1 along y) placed from `a` to `b` with radius `r` */
const ROD = new THREE.CylinderGeometry(1, 1, 1, 10, 1);
function rodPose(a: V3, b: V3, r: number) {
  const A = v3(a), B = v3(b), d = B.clone().sub(A), len = Math.max(1e-4, d.length());
  const q = new THREE.Quaternion().setFromUnitVectors(UP, d.normalize());
  return { position: arr(A.add(B).multiplyScalar(0.5)), quaternion: q, scale: [r, len, r] as V3 };
}
const Rod: React.FC<{ a: V3; b: V3; r: number; mat: THREE.Material; shadow?: boolean }> = ({ a, b, r, mat, shadow = true }) => {
  const p = rodPose(a, b, r);
  return <mesh geometry={ROD} material={mat} position={p.position} quaternion={p.quaternion} scale={p.scale} castShadow={shadow} />;
};

let _soft: THREE.CanvasTexture | null = null;
function softTex() {
  if (_soft) return _soft;
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d")!;
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.45, "rgba(255,255,255,0.45)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  _soft = new THREE.CanvasTexture(c);
  return _soft;
}

// ---- carvers ----------------------------------------------------------------------------------------------------------

/** the mallet's swing angle (radians above the strike) for a blow landing on frame `hit`: raised, a fast drop onto the
 * chisel, a short rest, then lifted again; `0` is the moment of the strike */
export function swingAt(f: number, hit: number, raised = 1.9): number {
  const u = f - hit;
  if (u < -16) return raised * 0.8;
  if (u < -5) return raised * (0.8 + 0.2 * ease((u + 16) / 11));
  if (u < 0) return raised * (1 - ease((u + 5) / 5));
  if (u < 4) return 0;
  return raised * 0.8 * ease((u - 4) / 14);
}
/** a carver's steady work: a blow every `period` frames (the strikes land on frames where (f + phase) % period == 0) */
export function hammerAt(f: number, period = 22, phase = 0, raised = 1.7): number {
  const u = (((f + phase) % period) + period) % period / period;
  return u < 0.72 ? raised * ease(u / 0.72) : raised * (1 - Math.pow((u - 0.72) / 0.28, 2));
}
/** the frames of a carver's blows in [from, to) for `hammerAt(f, period, phase)` */
export const blowsOf = (from: number, to: number, period = 22, phase = 0): number[] => {
  const out: number[] = [];
  for (let f = Math.ceil(from); f < to; f++) if ((((f + phase) % period) + period) % period === 0) out.push(f);
  return out;
};

const useCarverMats = () => useMemo(() => ({
  iron: new THREE.MeshStandardMaterial({ color: "#4a4643", roughness: 0.45, metalness: 0.8 }),
  edge: new THREE.MeshStandardMaterial({ color: "#b9b4ad", roughness: 0.3, metalness: 0.9 }),
  wood: new THREE.MeshStandardMaterial({ color: "#7a5432", roughness: 0.75 }),
  head: new THREE.MeshStandardMaterial({ color: "#5d3c22", roughness: 0.7 }),
  cloth: new THREE.MeshStandardMaterial({ color: "#efe6d2", roughness: 0.9 }),
}), []);

/** two-bone reach (the elbow or knee for a limb from `s` to `t`, bending toward `pole`), as in the kit's Person */
function reach(s: THREE.Vector3, t: THREE.Vector3, l1: number, l2: number, pole: THREE.Vector3): [THREE.Vector3, THREE.Vector3] {
  const dv = t.clone().sub(s);
  const d = Math.min(dv.length(), l1 + l2 - 0.002);
  const dir = dv.normalize();
  const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
  const bend = pole.clone().sub(dir.clone().multiplyScalar(pole.dot(dir))).normalize();
  return [s.clone().add(dir.clone().multiplyScalar(a)).add(bend.multiplyScalar(h)), s.clone().add(dir.multiplyScalar(d))];
}
/** the carver's torso: a bare, muscled back and chest (waist to shoulders), a lathe profile flattened front to back */
const TORSO = new THREE.LatheGeometry([[0.0, -0.02], [0.135, 0.0], [0.15, 0.08], [0.158, 0.2], [0.178, 0.3], [0.19, 0.38], [0.17, 0.44], [0.11, 0.49], [0.05, 0.51], [0.0, 0.515]].map(([x, y]) => new THREE.Vector2(x, y)), 28);
/** the dhoti's wrap round the hips: a short flared lathe */
const WRAP = new THREE.LatheGeometry([[0.0, 0.1], [0.15, 0.1], [0.175, 0.04], [0.195, -0.06], [0.205, -0.16], [0.0, -0.16]].map(([x, y]) => new THREE.Vector2(x, y)), 28);
const BALL = new THREE.SphereGeometry(1, 20, 14);
const TORUS = new THREE.TorusGeometry(1, 0.32, 10, 28);

const useBodyMats = (dhoti: string, cloth: string) => useMemo(() => ({
  skin: new THREE.MeshStandardMaterial({ color: "#6e4129", roughness: 0.62 }),
  skinDk: new THREE.MeshStandardMaterial({ color: "#5e3720", roughness: 0.55 }),
  dhoti: new THREE.MeshStandardMaterial({ color: dhoti, roughness: 0.92 }),
  fold: new THREE.MeshStandardMaterial({ color: new THREE.Color(dhoti).multiplyScalar(0.78), roughness: 0.95 }),
  cloth: new THREE.MeshStandardMaterial({ color: cloth, roughness: 0.85 }),
  clothDk: new THREE.MeshStandardMaterial({ color: new THREE.Color(cloth).multiplyScalar(0.72), roughness: 0.9 }),
  hair: new THREE.MeshStandardMaterial({ color: "#17110d", roughness: 0.75 }),
  eye: new THREE.MeshStandardMaterial({ color: "#f3ede2", roughness: 0.4 }),
  pupil: new THREE.MeshStandardMaterial({ color: "#0d0907", roughness: 0.2 }),
  gold: new THREE.MeshStandardMaterial({ color: "#c99a3a", roughness: 0.35, metalness: 0.8 }),
}), [dhoti, cloth]);

/** An 8th-century stone carver: bare-chested, a dhoti wrapped to the knees with its front pleats, a cloth over one
 * shoulder, a wrapped turban with its tail, a beard and moustache, arm bands; standing at `feet` facing +x turned by
 * `yaw`, reaching both hands to `hands` (world points), `lean` bending the back, `crouch` 0..1 a deep squat. */
const CarverBody: React.FC<{ feet: V3; yaw: number; hands: [V3, V3]; lean: number; crouch: number; dhoti: string; cloth: string }> = ({ feet, yaw, hands, lean, crouch, dhoti, cloth }) => {
  const m = useBodyMats(dhoti, cloth);
  const inv = new THREE.Matrix4().makeRotationY(-yaw);
  const toLocal = (w: V3) => v3(w).sub(v3(feet)).applyMatrix4(inv);
  const c = clamp01(crouch);
  const hipY = 0.92 - c * 0.36;
  const hip = new THREE.Vector3(-0.04 * c, hipY, 0);
  const up = new THREE.Vector3(Math.sin(lean), Math.cos(lean), 0);
  const waist = hip.clone().add(up.clone().multiplyScalar(0.06));
  const chest = waist.clone().add(up.clone().multiplyScalar(0.4));
  const neck = waist.clone().add(up.clone().multiplyScalar(0.5));
  const head = neck.clone().add(new THREE.Vector3(Math.sin(lean * 0.45), Math.cos(lean * 0.45), 0).multiplyScalar(0.15));
  const sh = [-1, 1].map((s) => chest.clone().add(new THREE.Vector3(0, -0.01, s * 0.2)));
  const arms = sh.map((s, i) => reach(s, toLocal(hands[i]!), 0.29, 0.27, new THREE.Vector3(-0.5, -1, (i ? 1 : -1) * 0.6)));
  const legs = [-1, 1].map((s) => {
    const h = hip.clone().add(new THREE.Vector3(0, -0.04, s * 0.1));
    const foot = new THREE.Vector3(s * 0.05 + 0.02, 0.06, s * (0.15 + 0.08 * c));
    const [knee] = reach(h, foot, 0.44, 0.43, new THREE.Vector3(1, 0.1, s * 0.4));
    return { h, knee, foot };
  });
  const tq = new THREE.Quaternion().setFromUnitVectors(UP, up);
  const seg = (a: THREE.Vector3, b: THREE.Vector3, r: number, mat: THREE.Material, r2 = r) => {
    const d = b.clone().sub(a), len = Math.max(1e-4, d.length());
    const q = new THREE.Quaternion().setFromUnitVectors(UP, d.normalize());
    return (
      <group position={arr(a.clone().add(b).multiplyScalar(0.5))} quaternion={q}>
        <mesh castShadow material={mat}><cylinderGeometry args={[r2, r, len, 14]} /></mesh>
      </group>
    );
  };
  const ball = (p: THREE.Vector3, s: V3, mat: THREE.Material, key?: React.Key) => <mesh key={key} geometry={BALL} material={mat} position={arr(p)} scale={s} castShadow />;
  // the cloth over the left shoulder to the right hip, a band across the chest and back
  const sashA = sh[0]!.clone().add(new THREE.Vector3(0, 0.03, 0)), sashB = waist.clone().add(new THREE.Vector3(0, 0.02, 0.15));
  return (
    <group position={feet} rotation-y={yaw}>
      {/* legs: the dhoti over the thighs to the knee in loose folds, bare shins, bare feet */}
      {legs.map((l, i) => (
        <group key={i}>
          {seg(l.h, l.knee, 0.108, m.dhoti, 0.08)}
          {ball(l.knee, [0.07, 0.06, 0.07], m.fold)}
          {seg(l.knee, l.foot.clone().add(new THREE.Vector3(0, 0.03, 0)), 0.056, m.skin, 0.036)}
          {ball(l.foot.clone().add(new THREE.Vector3(0.05, -0.03, 0)), [0.12, 0.035, 0.05], m.skinDk)}
        </group>
      ))}
      <group position={arr(hip)} quaternion={tq}>
        <mesh geometry={WRAP} material={m.dhoti} castShadow />
        {/* the tucked pleats hanging in front, and the knot at the waist */}
        <mesh position={[0.17, -0.2, 0]} rotation-z={0.15} material={m.fold} castShadow><boxGeometry args={[0.04, 0.3, 0.1]} /></mesh>
        <mesh position={[0.17, 0.06, 0.06]} geometry={BALL} material={m.clothDk} scale={[0.035, 0.04, 0.04]} />
      </group>
      {/* the bare torso, the waistband, the shoulder cloth */}
      <group position={arr(waist)} quaternion={tq}>
        <mesh geometry={TORSO} material={m.skin} scale={[0.82, 1, 1.08]} castShadow />
        <mesh position={[0, 0.0, 0]} geometry={TORUS} material={m.cloth} rotation-x={Math.PI / 2} scale={[0.125, 0.15, 0.08]} />
        {[-1, 1].map((s) => <mesh key={s} position={[0.1, 0.33, s * 0.08]} geometry={BALL} material={m.skin} scale={[0.07, 0.06, 0.09]} />)}
      </group>
      {seg(sashA, sashB, 0.024, m.cloth)}
      {seg(sashA.clone().add(new THREE.Vector3(-0.1, -0.04, 0)), sashA.clone().add(new THREE.Vector3(-0.14, -0.3, 0.03)), 0.026, m.clothDk, 0.02)}
      {/* arms: shoulder, upper arm with its band, forearm, a fist round the tool */}
      {arms.map(([elbow, hand], i) => (
        <group key={i}>
          {ball(sh[i]!, [0.062, 0.058, 0.066], m.skin)}
          {seg(sh[i]!, elbow, 0.056, m.skin, 0.042)}
          {ball(elbow, [0.042, 0.042, 0.042], m.skin)}
          {seg(sh[i]!.clone().lerp(elbow, 0.3), sh[i]!.clone().lerp(elbow, 0.38), 0.062, m.gold)}
          {seg(elbow, hand, 0.042, m.skin, 0.032)}
          {ball(hand, [0.048, 0.04, 0.042], m.skin)}
        </group>
      ))}
      {seg(chest, head, 0.05, m.skin)}
      {/* head: face, ears, nose, eyes, beard and moustache, and the wrapped turban (three turns, a crown, the tail) */}
      <group position={arr(head)} rotation-z={-lean * 0.45}>
        {ball(new THREE.Vector3(0, 0, 0), [0.1, 0.12, 0.095], m.skin)}
        {[-1, 1].map((s) => (
          <group key={s}>
            {ball(new THREE.Vector3(0.088, 0.02, s * 0.034), [0.016, 0.012, 0.016], m.eye)}
            {ball(new THREE.Vector3(0.1, 0.02, s * 0.034), [0.008, 0.009, 0.008], m.pupil)}
            {ball(new THREE.Vector3(0.08, 0.045, s * 0.036), [0.012, 0.005, 0.022], m.hair)}
            {ball(new THREE.Vector3(-0.005, 0.0, s * 0.095), [0.018, 0.03, 0.014], m.skinDk)}
          </group>
        ))}
        {ball(new THREE.Vector3(0.1, -0.005, 0), [0.022, 0.03, 0.016], m.skinDk)}
        {ball(new THREE.Vector3(0.05, -0.075, 0), [0.07, 0.06, 0.085], m.hair)}
        {ball(new THREE.Vector3(0.096, -0.04, 0), [0.012, 0.009, 0.045], m.hair)}
        <group position={[-0.005, 0.075, 0]} rotation-z={0.12}>
          <mesh geometry={TORUS} material={m.cloth} rotation-x={Math.PI / 2} scale={[0.108, 0.108, 0.11]} castShadow />
          <mesh geometry={TORUS} material={m.clothDk} position={[0.0, 0.035, 0]} rotation={[Math.PI / 2 + 0.25, 0, 0]} scale={[0.1, 0.1, 0.1]} castShadow />
          <mesh geometry={TORUS} material={m.cloth} position={[0.0, 0.065, 0]} rotation={[Math.PI / 2 - 0.2, 0.15, 0]} scale={[0.085, 0.085, 0.1]} castShadow />
          {ball(new THREE.Vector3(0, 0.07, 0), [0.075, 0.045, 0.075], m.cloth)}
          {seg(new THREE.Vector3(-0.1, 0.02, 0.02), new THREE.Vector3(-0.15, -0.17, 0.04), 0.03, m.clothDk, 0.022)}
        </group>
      </group>
    </group>
  );
};

/** A carver (`CarverBody`) at `feet` facing `yaw` (his front is +x turned by yaw), his left hand holding an
 * iron chisel whose edge rests at `tip` (or `gap` metres short of it), his right hand swinging a wooden mallet by
 * `swing` radians above the strike (0 = the mallet on the chisel's head; use `swingAt` / `hammerAt`). `crouch` 0..1
 * for work low on the rock, `kneel` puts him on one knee (lower hips). A head cloth (pheta) on top. */
export const Carver: React.FC<{ feet: V3; yaw: number; tip: V3; swing: number; gap?: number; crouch?: number; shirt?: string; tilt?: number; cloth?: string }> = ({ feet, yaw, tip, swing, gap = 0, crouch = 0.3, shirt = "#e9dfca", tilt = 0.3, cloth = "#c8562a" }) => {
  const M = useCarverMats();
  const right = new THREE.Vector3(Math.sin(yaw), 0, Math.cos(yaw));
  const T = v3(tip);
  // the chisel points from the hand to the stone, along the line from the carver to the tip, tilted down a little
  const flat = T.clone().sub(v3(feet)).setY(0).normalize();
  const axis = flat.clone().multiplyScalar(1).add(new THREE.Vector3(0, -tilt, 0)).normalize();
  const edge = T.clone().sub(axis.clone().multiplyScalar(gap));
  const back = edge.clone().sub(axis.clone().multiplyScalar(0.26));
  const handL = edge.clone().sub(axis.clone().multiplyScalar(0.15));
  // the mallet head swings on a circle about a pivot behind the chisel's head, on the carver's right
  const C = back.clone().sub(axis.clone().multiplyScalar(0.34)).add(right.clone().multiplyScalar(0.12)).add(new THREE.Vector3(0, -0.05, 0));
  const e0 = back.clone().sub(axis.clone().multiplyScalar(0.06)).sub(C);
  const rho = e0.length();
  e0.normalize();
  const e1 = UP.clone().sub(e0.clone().multiplyScalar(UP.dot(e0))).normalize();
  const head = C.clone().add(e0.clone().multiplyScalar(Math.cos(swing) * rho)).add(e1.clone().multiplyScalar(Math.sin(swing) * rho));
  const handR = C.clone().add(head.clone().sub(C).multiplyScalar(0.18));
  const tangent = e0.clone().multiplyScalar(-Math.sin(swing)).add(e1.clone().multiplyScalar(Math.cos(swing))).normalize();
  const hq = new THREE.Quaternion().setFromUnitVectors(UP, tangent);
  return (
    <group>
      <CarverBody feet={feet} yaw={yaw} hands={[arr(handL), arr(handR)]} crouch={crouch} lean={0.2 + crouch * 0.3} dhoti={shirt} cloth={cloth} />
      {/* the chisel: an iron bar, its bright cutting edge on the stone */}
      <Rod a={arr(back)} b={arr(edge.clone().sub(axis.clone().multiplyScalar(0.03)))} r={0.014} mat={M.iron} />
      <Rod a={arr(edge.clone().sub(axis.clone().multiplyScalar(0.035)))} b={arr(edge)} r={0.01} mat={M.edge} />
      {/* the mallet: handle from the hand, a round wooden head across the swing */}
      <Rod a={arr(handR)} b={arr(head)} r={0.016} mat={M.wood} />
      <mesh geometry={ROD} material={M.head} position={arr(head)} quaternion={hq} scale={[0.055, 0.16, 0.055]} castShadow />
    </group>
  );
};

/** a carver climbing a rope: hands up the rope, feet against the rock; `u` 0..1 how far up from `a` (foot) to `b` (top) */
export const Climber: React.FC<{ a: V3; b: V3; u: number; wall: V3; shirt?: string }> = ({ a, b, u, wall, shirt = "#d9cdb3" }) => {
  const A = v3(a), B = v3(b);
  const at = A.clone().lerp(B, clamp01(u));
  const away = v3(wall).setY(0).normalize().negate();
  const feet = at.clone().add(away.clone().multiplyScalar(0.55));
  const w = v3(wall).setY(0).normalize();
  const yaw = Math.atan2(-w.z, w.x);
  const grip = (h: number) => arr(A.clone().lerp(B, clamp01(u + h / Math.max(1, A.distanceTo(B)))));
  return <CarverBody feet={arr(feet)} yaw={yaw} hands={[grip(1.5), grip(1.2)]} lean={0.5} crouch={0.35} dhoti={shirt} cloth="#b5402a" />;
};

/** a rope from `a` to `b` with a small sag */
export const Rope: React.FC<{ a: V3; b: V3; r?: number; sag?: number }> = ({ a, b, r = 0.03, sag = 0.4 }) => {
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ color: "#a88a5c", roughness: 0.95 }), []);
  const geo = useMemo(() => {
    const A = v3(a), B = v3(b), mid = A.clone().lerp(B, 0.5).add(new THREE.Vector3(0, -sag, 0));
    return new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(A, mid, B), 24, r, 6, false);
  }, [a[0], a[1], a[2], b[0], b[1], b[2], r, sag]);
  return <mesh geometry={geo} material={mat} castShadow />;
};

// ---- chips, scars, dust -------------------------------------------------------------------------------------------------

/** a basalt flake: a broken, irregular lump (an icosahedron pushed about by a fixed hash), flatter than it is wide */
const CHIP = (() => {
  const g = new THREE.IcosahedronGeometry(1, 1);
  const p = g.attributes.position as THREE.BufferAttribute;
  const h = (x: number) => { const v = Math.sin(x * 127.1) * 43758.5453; return v - Math.floor(v); };
  const seen = new Map<string, number>();
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const key = `${x.toFixed(3)},${y.toFixed(3)},${z.toFixed(3)}`;
    let k = seen.get(key);
    if (k === undefined) { k = 0.62 + 0.55 * h(x * 3.1 + y * 7.7 + z * 1.3); seen.set(key, k); }
    p.setXYZ(i, x * k, y * k * 0.75, z * k);
  }
  g.computeVertexNormals();
  return g;
})();
const CHIP_TONES = ["#5b544d", "#6d655c", "#8f857a", "#a59b8e", "#4a443e", "#b3a998"].map((c) => new THREE.Color(c));

/** Basalt chips knocked off by blows landing on `hits` (frames) at `at`: each blow throws `n` chips out along `dir` (a
 * cone of `spread`), on gravity arcs, bouncing once and lying on the floor at `floor` (metres). `freeze`: from that
 * frame the chips' clock runs at `slow` (a held moment: the chips hang in the air). `size` the chip size (m). */
export const ChipBurst: React.FC<{ f: number; at: V3; hits: number[]; dir?: V3; n?: number; spread?: number; speed?: number; floor?: number; freeze?: number; slow?: number; size?: number; seed?: string }> = ({
  f, at, hits, dir = [0, 0.6, 1], n = 14, spread = 0.9, speed = 3.2, floor = 0, freeze, slow = 0.04, size = 0.06, seed = "c",
}) => {
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.85, flatShading: true }), []);
  const ref = useRef<THREE.InstancedMesh>(null);
  const total = Math.max(1, hits.length * n);
  const fe = freeze !== undefined && f > freeze ? freeze + (f - freeze) * slow : f;
  useLayoutEffect(() => {
    const im = ref.current;
    if (!im) return;
    const D = v3(dir).normalize();
    const side = new THREE.Vector3().crossVectors(D, Math.abs(D.y) > 0.9 ? new THREE.Vector3(1, 0, 0) : UP).normalize();
    const up2 = new THREE.Vector3().crossVectors(side, D).normalize();
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), s = new THREE.Vector3(), p = new THREE.Vector3();
    let i = 0;
    hits.forEach((h, j) => {
      for (let c = 0; c < n; c++, i++) {
        const key = `${seed}${j}-${c}`;
        const tt = (fe - h - random(`kd${key}`) * 2) / 30;
        const sz = size * (0.45 + random(`ks${key}`) * 1.1);
        im.setColorAt(i, CHIP_TONES[Math.floor(random(`kc${key}`) * CHIP_TONES.length)]!);
        if (tt < 0 || tt > 6) { m.makeScale(0, 0, 0); im.setMatrixAt(i, m); continue; }
        const a = random(`ka${key}`) * TAU, r = Math.sqrt(random(`kr${key}`)) * spread;
        const v = D.clone().add(side.clone().multiplyScalar(Math.cos(a) * r)).add(up2.clone().multiplyScalar(Math.sin(a) * r)).normalize().multiplyScalar(speed * (0.55 + random(`kv${key}`) * 0.8));
        // flight until the floor, one small bounce, then at rest
        const y0 = at[1] - floor;
        const tl = (v.y + Math.sqrt(Math.max(0, v.y * v.y + 2 * 9.8 * y0))) / 9.8;
        let x: number, y: number, z: number, spin = tt;
        if (tt < tl) {
          x = at[0] + v.x * tt; z = at[2] + v.z * tt; y = at[1] + v.y * tt - 4.9 * tt * tt;
        } else {
          const vb = 0.25 * 9.8 * tl * 0.35, tb = Math.min(tt - tl, (2 * vb) / 9.8);
          const roll = Math.min(tt - tl, 0.5);
          x = at[0] + v.x * (tl + roll * 0.3); z = at[2] + v.z * (tl + roll * 0.3);
          y = floor + sz * 0.5 + Math.max(0, vb * tb - 4.9 * tb * tb);
          spin = tl + roll * 0.4;
        }
        e.set(spin * (5 + random(`kx${key}`) * 9), spin * 7, spin * 4 + c); q.setFromEuler(e);
        p.set(x, y, z); s.set(sz, sz * (0.5 + random(`kh${key}`) * 0.4), sz * (0.7 + random(`kw${key}`) * 0.5));
        m.compose(p, q, s); im.setMatrixAt(i, m);
      }
    });
    im.instanceMatrix.needsUpdate = true;
    if (im.instanceColor) im.instanceColor.needsUpdate = true;
  });
  return <instancedMesh ref={ref} args={[CHIP, mat, total]} castShadow frustumCulled={false} />;
};

/** one basalt chip at `at` (metres), turned by `rot`, `s` across: a chip on its own path (the caller moves it) */
export const Chip: React.FC<{ at: V3; rot?: V3; s?: number; glow?: number }> = ({ at, rot = [0.3, 0.8, 0.1], s = 0.16, glow = 0 }) => {
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ color: "#6a625a", roughness: 0.9, flatShading: true, emissive: "#ff9a3c" }), []);
  mat.emissiveIntensity = glow;
  return <mesh geometry={CHIP} material={mat} position={at} rotation={rot} scale={[s, s * 0.6, s * 0.8]} castShadow />;
};

/** the fresh scar a chip leaves: a lighter, rough hollow on the dark weathered stone at `at`, facing `normal`; `k` 0..1
 * (it appears with the blow); `hit` makes it flash */
export const Scar: React.FC<{ at: V3; normal: V3; s?: number; k: number; f?: number; hit?: number; glow?: number }> = ({ at, normal, s = 0.14, k, f = 0, hit, glow = 0 }) => {
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ color: "#b3a690", roughness: 0.97, flatShading: true, emissive: "#ffb14a" }), []);
  if (k < 0.01) return null;
  mat.emissiveIntensity = 0.6 * kick(f, hit, 12) + glow;
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), v3(normal).normalize());
  return (
    <group position={at} quaternion={q} scale={clamp01(k)}>
      <mesh geometry={CHIP} material={mat} scale={[s, s * 0.7, s * 0.09]} />
    </group>
  );
};

/** a dust puff thrown up by a blow on `hit` at `at` (metres): a few soft balls that swell, rise and fade */
export const Puff: React.FC<{ f: number; at: V3; hit: number; n?: number; size?: number; col?: string; len?: number }> = ({ f, at, hit, n = 9, size = 0.7, col = "#cbbfa9", len = 46 }) => {
  const mats = useMemo(() => Array.from({ length: n }, () => new THREE.SpriteMaterial({ map: softTex(), transparent: true, depthWrite: false, color: col })), [n, col]);
  const u = (f - hit) / len;
  if (u < 0 || u > 1) return null;
  return (
    <group>
      {mats.map((m, i) => {
        const a = random(`pf${i}`) * TAU, r = (0.3 + random(`pr${i}`) * 0.7) * size * (0.4 + 1.6 * Math.sqrt(u));
        const y = at[1] + size * (0.2 + random(`py${i}`) * 0.6) * (0.3 + 1.7 * u);
        const s = size * (0.6 + 1.8 * Math.sqrt(u)) * (0.7 + random(`ps${i}`) * 0.6);
        m.opacity = 0.75 * Math.sin(Math.PI * Math.min(1, u * 1.1)) * (1 - u);
        return <sprite key={i} material={m} position={[at[0] + Math.cos(a) * r, y, at[2] + Math.sin(a) * r]} scale={[s, s, s]} />;
      })}
    </group>
  );
};

// ---- ghost and glow copies -------------------------------------------------------------------------------------------

const GHOST_VS = /* glsl */ `
#include <clipping_planes_pars_vertex>
varying vec3 vN; varying vec3 vW;
void main() {
  vec4 p = vec4(position, 1.0);
  vec3 n = normal;
  #ifdef USE_INSTANCING
    p = instanceMatrix * p;
    n = mat3(instanceMatrix) * n;
  #endif
  vec4 w = modelMatrix * p;
  vW = w.xyz;
  vN = normalize(mat3(modelMatrix) * n);
  vec4 mvPosition = viewMatrix * w;
  gl_Position = projectionMatrix * mvPosition;
  #include <clipping_planes_vertex>
}`;
const GHOST_FS = /* glsl */ `
#include <clipping_planes_pars_fragment>
uniform vec3 uColor; uniform float uOpacity; uniform vec3 uO; uniform float uR; uniform float uW; uniform float uFront; uniform float uFill; uniform float uIn;
varying vec3 vN; varying vec3 vW;
void main() {
  #include <clipping_planes_fragment>
  float d = distance(vW, uO);
  float inside = 1.0 - smoothstep(uR - uW, uR, d);
  float front = uFront * exp(-pow((d - uR) / max(uW * 0.6, 1e-4), 2.0));
  vec3 N = normalize(vN);
  vec3 V = normalize(cameraPosition - vW);
  float rim = pow(1.0 - abs(dot(N, V)), 2.2);
  float lit = 0.45 + 0.55 * max(0.0, dot(N, normalize(vec3(0.6, 0.7, -0.3))));
  float a = uOpacity * (uIn * inside * (uFill * lit + (1.0 - uFill) * 0.15 + 0.85 * rim) + front);
  if (a < 0.004) discard;
  gl_FragColor = vec4(uColor * (0.6 + 0.4 * lit + 1.4 * front), clamp(a, 0.0, 1.0));
}`;

/** Everything drawn inside it (any part of the set, e.g. `<Kailasa …/>`) redrawn as a ghost: see-through stone with
 * bright edges (`fill` 0..1 how solid its faces read), `opacity` 0..1, only within `radius` metres of `origin` (a
 * spreading glow: give the front a bright band with `front`), `through` drawn over what is in front of it (the temple
 * seen inside the uncut hill), `add` additive light laid over the same surfaces (the rock glowing). In metres inside
 * KailasaScale (`scale` the set's metres-to-stage factor). `inside` 0..1 weighs what the spread leaves behind (low: only the
 * moving front shows, a wave of light passing through the stone). No shadows. */
export const GhostCopy: React.FC<{ children: React.ReactNode; color?: string; opacity: number; origin?: V3; radius?: number; edge?: number; front?: number; fill?: number; through?: boolean; add?: boolean; scale?: number; f?: number; hit?: number; inside?: number }> = ({
  children, color = "#ffe3b8", opacity, origin = [0, 0, 0], radius = 1e5, edge = 3, front = 0, fill = 0.3, through = false, add = false, scale = 0.2, f = 0, hit, inside = 1,
}) => {
  const group = useRef<THREE.Group>(null);
  const uniforms = useMemo(() => ({ uColor: { value: new THREE.Color() }, uOpacity: { value: 0 }, uO: { value: new THREE.Vector3() }, uR: { value: 1 }, uW: { value: 1 }, uFront: { value: 0 }, uFill: { value: 0.3 }, uIn: { value: 1 } }), []);
  // one ghost material per original material, so the model's own clipping (what is carved, what is still rock) holds
  const cache = useMemo(() => new Map<THREE.Material, THREE.ShaderMaterial>(), []);
  const ghostOf = (orig: THREE.Material) => {
    let g = cache.get(orig);
    if (!g) {
      g = new THREE.ShaderMaterial({ vertexShader: GHOST_VS, fragmentShader: GHOST_FS, uniforms, transparent: true, depthWrite: false, clipping: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 });
      g.clippingPlanes = orig.clippingPlanes;
      cache.set(orig, g);
    }
    g.depthTest = !through;
    g.blending = add ? THREE.AdditiveBlending : THREE.NormalBlending;
    return g;
  };
  const o = clamp01(opacity) * (1 + 0.6 * kick(f, hit, 14));
  uniforms.uColor.value.set(color);
  uniforms.uOpacity.value = o;
  uniforms.uO.value.set(origin[0] * scale, origin[1] * scale, origin[2] * scale);
  uniforms.uR.value = radius * scale;
  uniforms.uW.value = Math.max(0.01, edge * scale);
  uniforms.uFront.value = front;
  uniforms.uFill.value = fill;
  uniforms.uIn.value = inside;
  for (const g of cache.values()) { g.depthTest = !through; g.blending = add ? THREE.AdditiveBlending : THREE.NormalBlending; }
  useLayoutEffect(() => {
    group.current?.traverse((ob) => {
      const mesh = ob as THREE.Mesh;
      if (!mesh.isMesh) return;
      if (mesh.geometry instanceof THREE.PlaneGeometry) { mesh.visible = false; return; }
      const cur = mesh.material as THREE.Material;
      const orig = (mesh.userData.ghostOrig as THREE.Material | undefined) ?? cur;
      // a mesh whose own material the model has since replaced keeps the new one as its original
      const fresh = cur instanceof THREE.ShaderMaterial && cur.fragmentShader === GHOST_FS ? orig : cur;
      mesh.userData.ghostOrig = fresh;
      mesh.material = ghostOf(fresh);
      mesh.castShadow = false; mesh.receiveShadow = false;
      mesh.renderOrder = through ? 20 : 5;
    });
  });
  if (o < 0.005) return null;
  return <group ref={group}>{children}</group>;
};

// ---- lines --------------------------------------------------------------------------------------------------------------

/** a line along `pts` (metres) drawn from the first point to `k` 0..1 of its length: a glowing seam with a bright head
 * (`chalk`: a matt white chalk line instead), `through` seen through the stone, `hit` makes it surge */
export const GlowPath: React.FC<{ pts: V3[]; k: number; r?: number; color?: string; f?: number; hit?: number; chalk?: boolean; through?: boolean; opacity?: number; head?: boolean }> = ({
  pts, k, r = 0.25, color = "#ffb24a", f = 0, hit, chalk = false, through = false, opacity = 1, head = true,
}) => {
  const key = JSON.stringify(pts);
  const curve = useMemo(() => new THREE.CatmullRomCurve3(pts.map(v3), false, "centripetal"), [key]);
  const rr = Math.round(r * (1 + 1.2 * kick(f, hit, 14)) * 100) / 100;
  const geo = useMemo(() => new THREE.TubeGeometry(curve, Math.max(16, pts.length * 12), rr, 8, false), [curve, rr, pts.length]);
  const mats = useMemo(() => ({
    line: chalk ? new THREE.MeshStandardMaterial({ color: "#f3efe6", roughness: 1, transparent: true }) : new THREE.MeshBasicMaterial({ color, transparent: true, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending }),
    head: new THREE.SpriteMaterial({ map: softTex(), color, transparent: true, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending }),
  }), [chalk, color]);
  const kk = clamp01(k);
  if (kk < 0.005 || opacity < 0.01) return null;
  mats.line.opacity = opacity * (chalk ? 0.95 : 0.85);
  mats.line.depthTest = !through;
  mats.head.depthTest = !through;
  mats.head.opacity = opacity;
  const idx = geo.index ? geo.index.count : 0;
  geo.setDrawRange(0, Math.floor((idx * kk) / 6) * 6);
  const at = curve.getPointAt(kk);
  return (
    <group>
      <mesh geometry={geo} material={mats.line} renderOrder={22} />
      {head && !chalk && kk < 0.995 && <sprite material={mats.head} position={arr(at)} scale={[rr * 9, rr * 9, 1]} renderOrder={23} />}
    </group>
  );
};

/** points along the hill's surface from `a` to `b` (x, z in metres), `lift` above it */
export function onHill(a: [number, number], b: [number, number], n = 24, lift = 0.12): V3[] {
  return Array.from({ length: n + 1 }, (_, i) => {
    const x = a[0] + (b[0] - a[0]) * (i / n), z = a[1] + (b[1] - a[1]) * (i / n);
    return [x, kailasaHill(x, z) + lift, z] as V3;
  });
}

// ---- painted things -----------------------------------------------------------------------------------------------------

const plateTex = new Map<string, THREE.CanvasTexture>();
function paintPlate(text: string, sub: string, bg: string, fg: string) {
  const key = `${text}|${sub}|${bg}|${fg}`;
  const hit = plateTex.get(key);
  if (hit) return hit;
  const c = document.createElement("canvas");
  c.width = 1024; c.height = 440;
  const g = c.getContext("2d")!;
  g.fillStyle = bg; g.fillRect(0, 0, 1024, 440);
  // weathered wood grain
  for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(0,0,0,${0.04 + random(`pg${i}`) * 0.06})`; g.fillRect(0, random(`py${i}`) * 440, 1024, 2 + random(`ph${i}`) * 5); }
  g.strokeStyle = "rgba(0,0,0,0.35)"; g.lineWidth = 14; g.strokeRect(7, 7, 1010, 426);
  g.textAlign = "center"; g.textBaseline = "middle";
  let size = sub ? 210 : 250;
  g.font = `800 ${size}px Poppins, "Noto Sans Devanagari", sans-serif`;
  while (g.measureText(text).width > 900 && size > 60) { size -= 8; g.font = `800 ${size}px Poppins, "Noto Sans Devanagari", sans-serif`; }
  g.fillStyle = fg; g.fillText(text, 512, sub ? 180 : 226);
  if (sub) { g.font = `700 110px Poppins, "Noto Sans Devanagari", sans-serif`; g.fillText(sub, 512, 350); }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  plateTex.set(key, t);
  return t;
}
/** a painted wooden plate at `at` (metres), `w` wide, turned by `ry` (and tipped back by `rx`), with `text` and an
 * optional `sub` line (both props); it drops in with a bounce on `hit` and punches on `punch` */
export const Plate: React.FC<{ at: V3; text: string; sub?: string; w?: number; ry?: number; rx?: number; bg?: string; fg?: string; f: number; hit: number; out?: number; punch?: number }> = ({
  at, text, sub = "", w = 3, ry = 0, rx = 0, bg = "#e9dcc0", fg = "#2a1d12", f, hit, out = 1e9, punch,
}) => {
  const tex = paintPlate(text, sub, bg, fg);
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ map: tex, roughness: 0.75, emissive: "#ffffff", emissiveMap: tex, emissiveIntensity: 0.18 }), [tex]);
  const back = useMemo(() => new THREE.MeshStandardMaterial({ color: "#6b4a2c", roughness: 0.8 }), []);
  if (f < hit) return null;
  const u = f - hit;
  const pop = 1 - Math.exp(-u / 4) * Math.cos(u * 0.6);
  const leave = clamp01((f - out) / 10);
  if (leave >= 1) return null;
  const s = pop * (1 - leave) * (1 + 0.18 * kick(f, punch, 12));
  const h = w * (440 / 1024);
  return (
    <group position={at} rotation={[rx, ry, 0, "YXZ"]} scale={s}>
      <mesh position={[0, 0, -0.04]} material={back} castShadow><boxGeometry args={[w * 1.04, h * 1.06, 0.07]} /></mesh>
      <mesh material={mat}><planeGeometry args={[w, h]} /></mesh>
    </group>
  );
};

/** a surveyor's height pole standing at `base` (metres): red and white bands every metre, rising to `h` metres as `k`
 * goes 0..1, a painted plate with `text` (a prop) at its top facing `ry`; `hit` makes the plate punch */
export const HeightPole: React.FC<{ base: V3; h: number; k: number; text: string; sub?: string; ry?: number; f: number; hit?: number; plateW?: number; r?: number; out?: number }> = ({ base, h, k, text, sub, ry = 0, f, hit, plateW = 7, r = 0.22, out }) => {
  const mats = useMemo(() => ({ red: new THREE.MeshStandardMaterial({ color: "#c8321f", roughness: 0.55 }), white: new THREE.MeshStandardMaterial({ color: "#f1ece2", roughness: 0.55 }) }), []);
  const kk = clamp01(k);
  if (kk < 0.01) return null;
  const top = h * kk;
  const bands = Math.ceil(h);
  return (
    <group position={base}>
      {Array.from({ length: bands }, (_, i) => {
        const y0 = i, y1 = Math.min(i + 1, top);
        if (y1 <= y0) return null;
        return <mesh key={i} geometry={ROD} material={i % 2 ? mats.white : mats.red} position={[0, (y0 + y1) / 2, 0]} scale={[r, y1 - y0, r]} castShadow />;
      })}
      <mesh position={[0, top + 0.25, 0]} material={mats.red}><coneGeometry args={[r * 1.3, 0.5, 10]} /></mesh>
      {kk > 0.98 && <Plate at={[Math.sin(ry) * (r + 0.25), top - 1.4, Math.cos(ry) * (r + 0.25)]} text={text} sub={sub} w={plateW} ry={ry} f={f} hit={Math.max(hit ?? 0, 0)} punch={hit} out={out} bg="#f4d24a" />}
    </group>
  );
};

/** a yellow surveyor's tape from `a` to `b` (metres) run out to `k` 0..1, with a black mark every metre and the reel at
 * `a`; it lies just above the floor */
export const Tape: React.FC<{ a: V3; b: V3; k: number; w?: number; f?: number; hit?: number }> = ({ a, b, k, w = 0.6, f = 0, hit }) => {
  const mats = useMemo(() => ({
    tape: new THREE.MeshStandardMaterial({ color: "#f3c623", roughness: 0.5, emissive: "#6a4d00", emissiveIntensity: 0.25 }),
    tick: new THREE.MeshStandardMaterial({ color: "#1a1a1a", roughness: 0.6 }),
    reel: new THREE.MeshStandardMaterial({ color: "#2f5d9b", roughness: 0.45, metalness: 0.2 }),
  }), []);
  const kk = clamp01(k);
  if (kk < 0.005) return null;
  const A = v3(a), B = v3(b), d = B.clone().sub(A), L = d.length() * kk;
  const yaw = Math.atan2(-d.z, d.x);
  const surge = 1 + 0.5 * kick(f, hit, 12);
  const ticks = Math.floor(L / 2);
  return (
    <group position={a} rotation-y={yaw}>
      <mesh material={mats.tape} position={[L / 2, 0.03, 0]} scale={[L, 0.04, w * surge]} receiveShadow><boxGeometry args={[1, 1, 1]} /></mesh>
      {Array.from({ length: ticks }, (_, i) => <mesh key={i} material={mats.tick} position={[(i + 1) * 2, 0.055, 0]} scale={[0.12, 0.02, w * (i % 5 === 4 ? 0.9 : 0.5)]}><boxGeometry args={[1, 1, 1]} /></mesh>)}
      <mesh material={mats.reel} position={[-0.6, 0.5, 0]} rotation-x={Math.PI / 2} castShadow><cylinderGeometry args={[0.7, 0.7, 0.45, 20]} /></mesh>
      <mesh material={mats.tape} position={[L, 0.12, 0]} scale={[0.15, 0.25, w * 1.3]}><boxGeometry args={[1, 1, 1]} /></mesh>
    </group>
  );
};

/** a ghost bamboo scaffold standing against a wall: poles every `step` metres from x0 to x1 along z = `z`, from `y0` up
 * to `y1`, lashed ledgers every 2 m; it flickers up as `k` goes 0..1 and `gone` 0..1 turns it red and fades it out */
export const GhostScaffold: React.FC<{ x0: number; x1: number; z: number; y0: number; y1: number; k: number; gone?: number; f: number; step?: number; out?: number }> = ({ x0, x1, z, y0, y1, k, gone = 0, f, step = 3, out = 1.4 }) => {
  const mat = useMemo(() => new THREE.MeshBasicMaterial({ color: "#f6e2b0", transparent: true, depthWrite: false, toneMapped: false }), []);
  const kk = clamp01(k), g = clamp01(gone);
  if (kk < 0.01 || g > 0.99) return null;
  const flicker = 0.75 + 0.25 * Math.sin(f * 1.7) * Math.sin(f * 0.43 + 1);
  mat.opacity = 0.55 * kk * flicker * (1 - g);
  mat.color.set(g > 0.01 ? "#ff6a4a" : "#f6e2b0");
  const top = y0 + (y1 - y0) * kk;
  const xs: number[] = [];
  for (let x = x0; x <= x1 + 1e-6; x += step) xs.push(x);
  const rows: number[] = [];
  for (let y = y0 + 2; y <= top; y += 2) rows.push(y);
  const sag = g * 3;
  return (
    <group position={[0, -sag, 0]}>
      {xs.map((x, i) => [0, out].map((dz, j) => <Rod key={`${i}-${j}`} a={[x, y0, z + dz]} b={[x, top, z + dz]} r={0.07} mat={mat} shadow={false} />))}
      {rows.map((y, i) => [0, out].map((dz, j) => <Rod key={`h${i}-${j}`} a={[x0, y, z + dz]} b={[x1, y, z + dz]} r={0.06} mat={mat} shadow={false} />))}
      {rows.filter((_, i) => i % 2 === 0).map((y, i) => xs.map((x, j) => <Rod key={`t${i}-${j}`} a={[x, y, z]} b={[x, y, z + out]} r={0.05} mat={mat} shadow={false} />))}
    </group>
  );
};

/** a warm glow laid on a flat rock top at height `y` over [x0, x1] x [z0, z1] (metres): a soft fill and a bright rim;
 * `k` 0..1, `hit` makes it surge */
export const TopGlow: React.FC<{ x0: number; x1: number; z0: number; z1: number; y: number; k: number; f?: number; hit?: number; color?: string; rim?: number }> = ({ x0, x1, z0, z1, y, k, f = 0, hit, color = "#ffb347", rim = 1 }) => {
  const mats = useMemo(() => ({
    fill: new THREE.MeshBasicMaterial({ color, transparent: true, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending }),
    rim: new THREE.MeshBasicMaterial({ color, transparent: true, depthWrite: false, toneMapped: false }),
  }), [color]);
  const kk = clamp01(k);
  if (kk < 0.01) return null;
  const surge = 1 + kick(f, hit, 14);
  mats.fill.opacity = 0.32 * kk * surge;
  mats.rim.opacity = 0.9 * kk * rim;
  const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, w = x1 - x0, d = z1 - z0, r = 0.18 * surge;
  const corners: [number, number][] = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
  return (
    <group>
      <mesh material={mats.fill} rotation-x={-Math.PI / 2} position={[cx, y + 0.06, cz]} renderOrder={21}><planeGeometry args={[w, d]} /></mesh>
      {corners.map((c, i) => {
        const d = corners[(i + 1) % 4]!;
        return <Rod key={i} a={[c[0], y + 0.1, c[1]]} b={[d[0], y + 0.1, d[1]]} r={r} mat={mats.rim} shadow={false} />;
      })}
    </group>
  );
};

// ---- the hilltop's dressing ---------------------------------------------------------------------------------------------

/** a weathered basalt boulder: an irregular lump, flat-bottomed */
const BOULDER = (() => {
  const g = new THREE.IcosahedronGeometry(1, 2);
  const p = g.attributes.position as THREE.BufferAttribute;
  const h = (x: number) => { const v = Math.sin(x * 91.7) * 43758.5453; return v - Math.floor(v); };
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const k = 0.78 + 0.3 * h(Math.round(x * 50) * 0.37 + Math.round(y * 50) * 1.91 + Math.round(z * 50) * 0.73);
    p.setXYZ(i, x * k * 1.15, Math.max(-0.25, y * k * 0.62), z * k);
  }
  g.computeVertexNormals();
  return g;
})();
const TUFT = new THREE.ConeGeometry(1, 1, 5, 1, true);

/** The bare hilltop round (`x`, `z`) out to `r` metres (on `kailasaHill`, or a flat top at `y` if given): weathered
 * basalt boulders with lighter, sun-bleached tops, cracked slabs, dry grass tufts and pebbles, so a close shot of the
 * hill reads as rock and scrub at its true size. Seeded by `seed`; nothing moves but the grass, which stirs in the wind
 * with `f`. `clear` keeps a ring round the centre free (where the carvers work); `trenches` keeps the cut trenches clear;
 * `cap` the rough rock's level while the block is carved from the top down. */
export const HillDressing: React.FC<{ x: number; z: number; r: number; n?: number; f?: number; y?: number; clear?: number; seed?: string; trenches?: boolean; cap?: number }> = ({ x, z, r, n = 40, f = 0, y, clear = 1.6, seed = "hd", trenches = false, cap = 1e9 }) => {
  const mats = useMemo(() => ({
    rock: new THREE.MeshStandardMaterial({ color: "#36322e", roughness: 0.97 }),
    rockLt: new THREE.MeshStandardMaterial({ color: "#524b44", roughness: 0.97 }),
    grass: new THREE.MeshStandardMaterial({ color: "#b59a5a", roughness: 1, side: THREE.DoubleSide }),
    grassDk: new THREE.MeshStandardMaterial({ color: "#8a7440", roughness: 1, side: THREE.DoubleSide }),
  }), []);
  const items = useMemo(() => Array.from({ length: n }, (_, i) => {
    const a = random(`${seed}a${i}`) * TAU, d = clear + Math.sqrt(random(`${seed}d${i}`)) * (r - clear);
    const px = x + Math.cos(a) * d, pz = z + Math.sin(a) * d;
    const kind = random(`${seed}k${i}`);
    // with the trenches cut, nothing lies over them (a margin either side of each)
    const inTrench = trenches && px > -41.5 && ((Math.abs(pz) > 17.4 && Math.abs(pz) < 23.6) || (px > 35.4 && px < 41.6 && Math.abs(pz) < 23.6));
    return { px, pz, kind: inTrench ? -1 : kind, s: random(`${seed}s${i}`), rot: random(`${seed}r${i}`) * TAU };
  }), [x, z, r, n, clear, seed, trenches]);
  return (
    <group>
      {items.map((it, i) => {
        if (it.kind < 0) return null;
        const gy = y ?? Math.min(cap, kailasaHill(it.px, it.pz));
        if (it.kind < 0.42) {
          // boulders, a few big, most small
          const s = 0.1 + it.s * it.s * 0.5;
          return <mesh key={i} geometry={BOULDER} material={it.s > 0.55 ? mats.rockLt : mats.rock} position={[it.px, gy + s * 0.12, it.pz]} rotation-y={it.rot} scale={[s, s, s * (0.7 + it.s * 0.5)]} castShadow receiveShadow />;
        }
        if (it.kind < 0.62) {
          // a flat cracked slab lying in the surface
          const s = 0.35 + it.s * 0.6;
          return <mesh key={i} geometry={BOULDER} material={mats.rock} position={[it.px, gy - 0.02, it.pz]} rotation-y={it.rot} scale={[s, 0.12, s * 0.7]} receiveShadow />;
        }
        // a dry grass tuft: a few blades leaning out, stirring
        const sway = 0.12 * Math.sin(f * 0.08 + it.rot * 3);
        const hgt = 0.25 + it.s * 0.35;
        return (
          <group key={i} position={[it.px, gy, it.pz]} rotation-y={it.rot}>
            {[0, 1, 2, 3, 4].map((b) => (
              <mesh key={b} geometry={TUFT} material={b % 2 ? mats.grass : mats.grassDk} position={[Math.cos(b * 1.3) * 0.05, hgt / 2, Math.sin(b * 1.3) * 0.05]} rotation={[Math.cos(b * 1.3) * 0.35 + sway, 0, Math.sin(b * 1.3) * 0.35]} scale={[0.02, hgt * (0.7 + 0.1 * b), 0.02]} />
            ))}
          </group>
        );
      })}
    </group>
  );
};

export default {};
