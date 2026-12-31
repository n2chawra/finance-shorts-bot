// Crew (2026-12-31, Why Planes Do That; proposal planes-crew): pilots and flight-deck crew at human scale, 1.8 m tall,
// so a person acts in beat 1 or 2 and gives the aircraft its size. Two people: `FlightCrew` (a pilot in a flight suit,
// helmet with a visor that comes up or down, oxygen mask, gloves) standing, walking, climbing a ladder or seated in a
// cockpit with a hand on the stick and the throttle; and `DeckCrew` (a carrier deck crewman: cranial helmet with ear
// cups and goggles, float vest and jersey in the real role colour) signalling, crouching, pointing, running or bracing
// against jet blast. Faces are readable (eyes, brows, a nose, a mouth) and calm: no faces reacting.
// Units: metres, y up, facing +x, the figure's right side toward +z. Standing figures stand on y = 0 with the feet at
// the origin; a seated `FlightCrew` has its hips at the origin like `daylight/ejection.tsx` `Pilot`, so it drops into the
// same cockpits. Pure functions of their props; no figure or word is drawn here.
import { RoundedBox } from "@react-three/drei";
import React from "react";
import * as THREE from "three";
import type { V3 } from "./core";
import { finish } from "./materials";

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const TAU = Math.PI * 2;

const cache = new Map<string, THREE.Material>();
function mat(color: string, rough = 0.75, metal = 0.02, opts?: { opacity?: number; side?: THREE.Side }): THREE.Material {
  const k = `crew|${color}|${rough}|${metal}|${opts?.opacity ?? 1}|${opts?.side ?? 0}`;
  const hit = cache.get(k);
  if (hit) return hit;
  const m = new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal, side: opts?.side ?? THREE.FrontSide });
  if (opts?.opacity !== undefined && opts.opacity < 1) { m.transparent = true; m.opacity = opts.opacity; }
  const f = finish(m);
  cache.set(k, f);
  return f;
}

const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const mul = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k];
const len = (a: V3) => Math.hypot(a[0], a[1], a[2]);
const norm = (a: V3): V3 => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const mix = (a: V3, b: V3, k: number): V3 => add(a, mul(sub(b, a), k));

/** two-bone reach: the middle joint (elbow, knee) for a limb from `root` to `tip`, bent toward `pole` */
export function bend(root: V3, tip: V3, l1: number, l2: number, pole: V3): V3 {
  const d0 = sub(tip, root);
  const d = Math.min(Math.max(len(d0), 1e-3), l1 + l2 - 1e-3);
  const dir = norm(d0);
  const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
  const p = sub(pole, mul(dir, dot(pole, dir)));
  const perp = len(p) < 1e-4 ? ([0, 0, 1] as V3) : norm(p);
  return add(add(root, mul(dir, a)), mul(perp, h));
}

/** pitch a point forward (top toward +x) by `a` radians about `about` */
function pitch(p: V3, about: V3, a: number): V3 {
  const dx = p[0] - about[0], dy = p[1] - about[1];
  return [about[0] + dx * Math.cos(a) + dy * Math.sin(a), about[1] - dx * Math.sin(a) + dy * Math.cos(a), p[2]];
}

const Seg: React.FC<{ a: V3; b: V3; r: number; m: THREE.Material }> = ({ a, b, r, m }) => {
  const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b);
  const mid = va.clone().add(vb).multiplyScalar(0.5);
  const l = va.distanceTo(vb);
  const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), vb.clone().sub(va).normalize());
  return <mesh position={mid.toArray() as V3} quaternion={quat} castShadow material={m}><capsuleGeometry args={[r, Math.max(0.001, l - r * 2), 4, 10]} /></mesh>;
};

/** joint positions of one pose (figure frame) */
type Joints = {
  pelvis: V3; chest: V3; neck: V3; head: V3;
  shoulder: [V3, V3]; elbow: [V3, V3]; hand: [V3, V3];
  hip: [V3, V3]; knee: [V3, V3]; foot: [V3, V3];
  lean: number;
};
const SIDES = [1, -1] as const; // +1 right (+z), −1 left
type I = 0 | 1;
const pair = <T,>(fn: (i: I) => T): [T, T] => [fn(0), fn(1)];

/** the face under a helmet: skin, two eyes with whites, brows, a nose, a calm mouth (hidden under a mask) */
const Face: React.FC<{ skin: string; mask: boolean; brow?: string }> = ({ skin, mask, brow = "#3a2a20" }) => (
  <group>
    <mesh castShadow material={mat(skin, 0.62)}><sphereGeometry args={[0.105, 24, 18]} /></mesh>
    <mesh position={[0.085, -0.008, 0]} material={mat(skin, 0.62)}><sphereGeometry args={[0.022, 10, 8]} /></mesh>
    {SIDES.map((s) => (
      <group key={s} position={[0.088, 0.022, s * 0.036]}>
        <mesh scale={[0.6, 0.75, 1]} material={mat("#f4f1ea", 0.35)}><sphereGeometry args={[0.019, 12, 10]} /></mesh>
        <mesh position={[0.009, 0, 0]} material={mat("#1b1714", 0.25)}><sphereGeometry args={[0.0105, 10, 8]} /></mesh>
        <mesh position={[0.006, 0.026, 0]} rotation-x={s * 0.08} material={mat(brow, 0.9)}><boxGeometry args={[0.012, 0.007, 0.03]} /></mesh>
      </group>
    ))}
    {!mask && <mesh position={[0.098, -0.05, 0]} material={mat("#8a4a40", 0.7)}><boxGeometry args={[0.008, 0.007, 0.036]} /></mesh>}
  </group>
);

/** the limbs and torso of a pose: suit on the trunk, arms and legs, gloves, boots */
const Limbs: React.FC<{ j: Joints; suit: string; trousers?: string; glove: string; boot: string; chest?: number; skin: string }> = ({ j, suit, trousers, glove, boot, chest = 0.19, skin }) => {
  const sm = mat(suit, 0.88);
  const tm = mat(trousers ?? suit, 0.9);
  const gm = mat(glove, 0.7);
  const bm = mat(boot, 0.55);
  return (
    <group>
      <Seg a={j.pelvis} b={j.chest} r={chest} m={sm} />
      <Seg a={add(j.pelvis, [0, 0.02, 0])} b={add(j.pelvis, [0, -0.04, 0])} r={0.17} m={tm} />
      <Seg a={j.chest} b={j.neck} r={0.06} m={sm} />
      <Seg a={j.neck} b={add(j.head, [0, -0.07, 0])} r={0.055} m={mat(skin, 0.62)} />
      {pair((i) => (
        <group key={i}>
          <Seg a={j.shoulder[i]} b={j.elbow[i]} r={0.058} m={sm} />
          <Seg a={j.elbow[i]} b={j.hand[i]} r={0.05} m={sm} />
          {/* a gloved mitt along the forearm, not a ball */}
          <Seg a={j.hand[i]} b={add(j.hand[i], mul(norm(sub(j.hand[i], j.elbow[i])), 0.09))} r={0.043} m={gm} />
          <Seg a={j.hip[i]} b={j.knee[i]} r={0.085} m={tm} />
          <Seg a={j.knee[i]} b={j.foot[i]} r={0.07} m={tm} />
          <RoundedBox args={[0.27, 0.1, 0.11]} radius={0.035} position={add(j.foot[i], [0.07, -0.03, 0])} castShadow material={bm} />
        </group>
      ))}
    </group>
  );
};

/** a standing pose: `walk` and `run` are gait phases (cycles; animate them with the frame), `crouch`, `lean` 0..1 */
function standing(o: { walk?: number; run?: number; stride?: number; crouch?: number; lean?: number }): Joints {
  const crouch = clamp01(o.crouch ?? 0);
  const running = o.run !== undefined;
  const ph = (running ? o.run : o.walk) ?? 0;
  const moving = (running || o.walk !== undefined) && (o.stride ?? 1) > 0;
  const amp = moving ? (running ? 0.42 : 0.28) * (o.stride ?? 1) : 0;
  const bob = moving ? Math.abs(Math.sin(ph * TAU)) * (running ? 0.05 : 0.025) : 0;
  const lean = (o.lean ?? 0) * 0.35 + (running ? 0.22 : 0) + crouch * 0.45;
  const pelvis: V3 = [-crouch * 0.12, 0.95 - crouch * 0.38 + bob, 0];
  const hip: [V3, V3] = [add(pelvis, [0, -0.05, 0.1]), add(pelvis, [0, -0.05, -0.1])];
  const foot: [V3, V3] = pair((i) => {
    const sw = Math.sin((ph + i * 0.5) * TAU) * amp;
    const lift = moving ? Math.max(0, Math.cos((ph + i * 0.5) * TAU)) * (running ? 0.18 : 0.08) : 0;
    return [sw + crouch * 0.12 * (i ? -1 : 1), 0.08 + lift, SIDES[i] * 0.12] as V3;
  });
  const knee: [V3, V3] = pair((i) => bend(hip[i], foot[i], 0.45, 0.45, [1, 0, 0]));
  const chest = pitch(add(pelvis, [0, 0.47, 0]), pelvis, lean);
  const neck = pitch(add(pelvis, [0, 0.58, 0]), pelvis, lean);
  const head = pitch(add(pelvis, [0.01, 0.71, 0]), pelvis, lean);
  const shoulder: [V3, V3] = pair((i) => pitch(add(pelvis, [0, 0.47, SIDES[i] * 0.21]), pelvis, lean));
  const hand: [V3, V3] = pair((i) => {
    const sw = -Math.sin((ph + i * 0.5) * TAU) * amp * (running ? 0.9 : 0.7);
    return add(shoulder[i], [sw + (running ? 0.12 : 0.02), running ? -0.32 : -0.55, SIDES[i] * 0.04]) as V3;
  });
  const elbow: [V3, V3] = pair((i) => bend(shoulder[i], hand[i], 0.3, 0.28, [-1, -0.2, SIDES[i] * 0.3]));
  return { pelvis, chest, neck, head, shoulder, elbow, hand, hip, knee, foot, lean };
}

/** move both hands toward targets (k 0..1), keeping elbows bent outward */
function reach(j: Joints, targets: [V3 | null, V3 | null], k: [number, number], pole: [V3, V3] = [[-0.4, -0.6, 0.5], [-0.4, -0.6, -0.5]]): Joints {
  const hand = pair((i) => (targets[i] ? mix(j.hand[i], targets[i]!, clamp01(k[i])) : j.hand[i]));
  const elbow = pair((i) => (targets[i] && k[i] > 0 ? bend(j.shoulder[i], hand[i], 0.3, 0.28, pole[i]) : j.elbow[i]));
  return { ...j, hand, elbow };
}

export type FlightCrewProps = {
  /** visor 0 up .. 1 down over the eyes */
  visor?: number;
  /** oxygen mask on (covers the mouth, a hose to the chest) */
  mask?: boolean;
  /** body yaw (radians, + to the figure's left) and head yaw on top of it */
  turn?: number;
  look?: number;
  /** seated in a cockpit, hips at the origin (the kit's cockpits), with `stick`, `throttle`, `pull` */
  seated?: boolean;
  /** seated: 0..1 the right hand on the centre stick; `pull` −1 (forward) .. 1 (back) moves it; `throttle` 0..1 the
   * left hand's throttle lever from idle to full; `controls` draws a stick grip and throttle handle (for a cockpit
   * that has none) */
  stick?: number;
  pull?: number;
  throttle?: number;
  controls?: boolean;
  /** standing: gait phase in cycles (animate with the frame, e.g. f / 18) */
  walk?: number;
  /** standing: ladder phase in cycles: hands go up the rails in turn and the knees lift (a ladder ahead at +x) */
  climb?: number;
  /** colours: flight suit (default sage), helmet (white), visor (smoked), skin */
  suit?: string;
  helmet?: string;
  visorColor?: string;
  skin?: string;
};

/** A pilot at human scale (1.8 m standing): flight suit with a harness and survival vest, gloves, boots, a helmet with
 * the visor up (eyes and brows showing) or down (`visor`), an oxygen mask with its hose (`mask`). Standing on y = 0, or
 * `seated` with the hips at the origin to sit in any of the kit's cockpits: right hand on the stick (`stick`, moved by
 * `pull`), left on the throttle (`throttle`). Use it for "a helmet turning in the canopy", "a hand on the stick",
 * crew walking out to the jet (`walk`) or climbing the ladder (`climb`). */
export const FlightCrew: React.FC<FlightCrewProps> = ({
  visor = 0, mask = false, turn = 0, look = 0, seated = false, stick = 1, pull = 0, throttle = 0.5, controls = false,
  walk, climb, suit = "#6b7357", helmet = "#e9ebe7", visorColor = "#22303d", skin = "#d9a888",
}) => {
  let j: Joints;
  let stickTop: V3 = [0.4, 0.2, 0];
  let throttleTop: V3 = [0.12, 0.28, -0.28];
  if (seated) {
    const pelvis: V3 = [0, 0, 0];
    const lean = -0.12;
    const hip: [V3, V3] = [[0.02, 0, 0.11], [0.02, 0, -0.11]];
    const knee: [V3, V3] = [[0.46, 0.13, 0.13], [0.46, 0.13, -0.13]];
    const foot: [V3, V3] = [[0.6, -0.37, 0.13], [0.6, -0.37, -0.13]];
    const chest = pitch([0, 0.47, 0], pelvis, lean), neck = pitch([0, 0.58, 0], pelvis, lean), head = pitch([0.01, 0.71, 0], pelvis, lean);
    const shoulder: [V3, V3] = [pitch([0, 0.47, 0.21], pelvis, lean), pitch([0, 0.47, -0.21], pelvis, lean)];
    const rest: [V3, V3] = [[0.38, 0.24, 0.2], [0.38, 0.24, -0.2]];
    j = { pelvis, chest, neck, head, shoulder, hip, knee, foot, lean, hand: rest, elbow: [bend(shoulder[0], rest[0], 0.3, 0.28, [-0.3, -1, 0.6]), bend(shoulder[1], rest[1], 0.3, 0.28, [-0.3, -1, -0.6])] };
    stickTop = [0.4 - 0.07 * Math.max(-1, Math.min(1, pull)), 0.2, 0.02];
    throttleTop = [0.06 + 0.14 * clamp01(throttle), 0.27, -0.29];
    j = reach(j, [add(stickTop, [0, 0.03, 0]), add(throttleTop, [0, 0.03, 0])], [stick, 1], [[-0.3, -1, 0.7], [-0.3, -1, -0.7]]);
  } else if (climb !== undefined) {
    j = standing({});
    const c = climb;
    const up = (i: number) => 0.5 + 0.5 * Math.sin((c + i * 0.5) * TAU);
    const lift: V3 = [0, (c % 1) * 0.3, 0];
    j = { ...j, pelvis: add(j.pelvis, lift), chest: add(j.chest, lift), neck: add(j.neck, lift), head: add(j.head, lift),
      shoulder: [add(j.shoulder[0], lift), add(j.shoulder[1], lift)], hip: [add(j.hip[0], lift), add(j.hip[1], lift)] };
    const foot: [V3, V3] = pair((i) => [0.2 + up(i) * 0.08, 0.08 + lift[1] + up(i) * 0.3, SIDES[i] * 0.13] as V3);
    const knee: [V3, V3] = pair((i) => bend(j.hip[i], foot[i], 0.45, 0.45, [1, 0, 0]));
    j = { ...j, foot, knee, elbow: j.elbow, hand: j.hand };
    j = reach(j, [[0.32, 1.55 + lift[1] + up(1) * 0.3, 0.2], [0.32, 1.55 + lift[1] + up(0) * 0.3, -0.2]], [1, 1], [[-0.5, -0.3, 0.8], [-0.5, -0.3, -0.8]]);
  } else {
    j = standing({ walk });
  }
  const vk = clamp01(visor);
  return (
    <group rotation-y={turn}>
      <Limbs j={j} suit={suit} glove="#2b2621" boot="#1c1b1a" skin={skin} />
      {/* harness straps and survival vest over the suit */}
      <group position={j.pelvis} rotation-z={-j.lean}>
        <RoundedBox args={[0.24, 0.34, 0.42]} radius={0.06} position={[0.03, 0.36, 0]} castShadow material={mat("#474f39", 0.85)} />
        {SIDES.map((s) => <RoundedBox key={s} args={[0.05, 0.1, 0.11]} radius={0.02} position={[0.15, 0.3, s * 0.1]} material={mat("#3c4330", 0.85)} />)}
        {SIDES.map((s) => <mesh key={`st${s}`} position={[0.15, 0.4, s * 0.07]} material={mat("#2c3445", 0.8)}><boxGeometry args={[0.012, 0.36, 0.035]} /></mesh>)}
        <mesh position={[0.14, 0.51, 0.13]} material={mat("#c9a43a", 0.5)}><boxGeometry args={[0.03, 0.04, 0.05]} /></mesh>
      </group>
      {/* head, helmet, visor, mask */}
      <group position={j.head} rotation-y={look} rotation-z={-j.lean}>
        <Face skin={skin} mask={mask} />
        <mesh position={[-0.012, 0.018, 0]} castShadow material={mat(helmet, 0.35, 0.05)}><sphereGeometry args={[0.138, 28, 18, 0, TAU, 0, 1.2]} /></mesh>
        <mesh position={[-0.012, 0.018, 0]} castShadow material={mat(helmet, 0.35, 0.05, { side: THREE.DoubleSide })}><sphereGeometry args={[0.138, 28, 12, Math.PI + 0.95, TAU - 1.9, 1.2, 0.9]} /></mesh>
        {/* the visor: a smoked shell that swings down from its cover over the eyes */}
        <group position={[-0.012, 0.018, 0]} rotation-z={(1 - vk) * 1.05}>
          <mesh material={mat(visorColor, 0.08, 0.6, { opacity: 0.92, side: THREE.DoubleSide })}><sphereGeometry args={[0.146, 24, 10, Math.PI - 0.95, 1.9, 1.15, 0.72]} /></mesh>
        </group>
        <RoundedBox args={[0.09, 0.022, 0.15]} radius={0.01} position={[0.05, 0.135, 0]} rotation-z={-0.5} material={mat("#d4d7d1", 0.4)} />
        {mask && (
          <group>
            <mesh position={[0.11, -0.05, 0]} rotation-z={-Math.PI / 2} castShadow material={mat("#4a5048", 0.7)}><coneGeometry args={[0.05, 0.08, 14]} /></mesh>
            {SIDES.map((s) => <mesh key={s} position={[0.06, -0.035, s * 0.085]} rotation-y={s * 0.6} material={mat("#3b3f3a", 0.7)}><boxGeometry args={[0.1, 0.012, 0.01]} /></mesh>)}
          </group>
        )}
      </group>
      {mask && <Seg a={add(j.head, [0.13, -0.09, 0])} b={add(j.chest, [0.17, -0.05, 0.08])} r={0.02} m={mat("#2b2d2f", 0.6)} />}
      {seated && controls && (
        <group>
          <Seg a={[0.42, -0.25, 0.02]} b={stickTop} r={0.018} m={mat("#2a2a2a", 0.5, 0.4)} />
          <RoundedBox args={[0.05, 0.09, 0.045]} radius={0.015} position={add(stickTop, [0, 0.04, 0])} material={mat("#1c1c1c", 0.6)} />
          <mesh position={[0.12, 0.17, -0.3]} material={mat("#3a3f3a", 0.6, 0.3)}><boxGeometry args={[0.32, 0.03, 0.06]} /></mesh>
          <RoundedBox args={[0.06, 0.08, 0.05]} radius={0.015} position={add(throttleTop, [0, 0.0, 0])} material={mat("#1c1c1c", 0.6)} />
        </group>
      )}
    </group>
  );
};

/** Flight-deck jersey colours (US Navy): yellow directs aircraft, green runs catapults and arresting gear, purple
 * fuels ("grapes"), red handles ordnance and crash crews, white is safety and medical, blue moves aircraft and
 * chocks, brown is the plane captain. */
export const DECK_JERSEY = {
  yellow: "#f2c419", green: "#3f8f4a", purple: "#6c3f99", red: "#c8322b", white: "#eeeeea", blue: "#2f5fb3", brown: "#6e4a2c",
} as const;
export type DeckRole = keyof typeof DECK_JERSEY;

export type DeckCrewProps = {
  /** jersey, vest and cranial colour by role (`DECK_JERSEY`) */
  role?: DeckRole;
  /** the frame, for the signal's wave */
  f?: number;
  /** 0..1: both arms up and beckoning, the director's "come ahead" (waving on `f`) */
  signal?: number;
  /** 0..1 crouched low (a catapult shooter's launch pose with `point`) */
  crouch?: number;
  /** 0..1 the right arm points ahead (+x, down the deck) */
  point?: number;
  /** gait phase in cycles (animate with the frame): running across the deck */
  run?: number;
  /** 0..1 leaning into jet blast, the left forearm across the face */
  brace?: number;
  /** goggles down over the eyes (default up on the cranial) */
  goggles?: boolean;
  turn?: number;
  look?: number;
  skin?: string;
};

/** A carrier flight-deck crewman at human scale (1.8 m): cranial helmet with ear cups and goggles, float vest with
 * reflective bands over a jersey in the role's colour (`role`: yellow, green, purple, red, white, blue, brown), dark
 * trousers, boots. Poses: `signal` (arms up beckoning an aircraft ahead), `crouch` with `point` (the launch signal),
 * `run`, `brace` (leaning into jet blast). Stands on y = 0, facing +x. Use it beside a jet on a deck for size, or as
 * the person acting in beat 1 or 2. */
export const DeckCrew: React.FC<DeckCrewProps> = ({ role = "yellow", f = 0, signal = 0, crouch = 0, point = 0, run, brace = 0, goggles = false, turn = 0, look = 0, skin = "#c99474" }) => {
  const col = DECK_JERSEY[role];
  const b = clamp01(brace);
  let j = standing({ run, crouch, lean: b * 0.9 });
  const sg = clamp01(signal);
  if (sg > 0) {
    const wave = Math.sin((f / 14) * TAU) * 0.5 + 0.5;
    j = reach(j, [add(j.shoulder[0], [0.08 - wave * 0.16, 0.4 - wave * 0.08, 0.14]), add(j.shoulder[1], [0.08 - wave * 0.16, 0.4 - wave * 0.08, -0.14])], [sg, sg], [[-0.2, -0.4, 1], [-0.2, -0.4, -1]]);
  }
  if (point > 0) j = reach(j, [add(j.shoulder[0], [0.56, 0.02, 0.06]), null], [point, 0], [[0, -1, 0.5], [0, -1, -0.5]]);
  if (b > 0) j = reach(j, [null, add(j.head, [0.17, -0.02, -0.02])], [0, b], [[0.2, -1, -0.8], [0.2, -1, -0.8]]);
  const reflect = mat("#e6e8e0", 0.25, 0.3);
  return (
    <group rotation-y={turn}>
      <Limbs j={j} suit={col} trousers="#2c3140" glove="#2a2a28" boot="#1d1c1b" chest={0.18} skin={skin} />
      {/* the float vest: thicker than the jersey, two reflective bands, a collar */}
      <group position={j.pelvis} rotation-z={-j.lean}>
        <RoundedBox args={[0.34, 0.36, 0.46]} radius={0.08} position={[0, 0.38, 0]} castShadow material={mat(col, 0.8)} />
        {[0.3, 0.44].map((y) => <mesh key={y} position={[0, y, 0]} material={reflect}><boxGeometry args={[0.35, 0.025, 0.47]} /></mesh>)}
        <RoundedBox args={[0.2, 0.06, 0.36]} radius={0.025} position={[-0.02, 0.57, 0]} material={mat(col, 0.8)} />
      </group>
      <group position={j.head} rotation-y={look} rotation-z={-j.lean}>
        <Face skin={skin} mask={false} />
        {/* the cranial: a padded shell in the jersey colour with a reflective band, ear cups, goggles */}
        <mesh position={[-0.015, 0.025, 0]} castShadow material={mat(col, 0.7)}><sphereGeometry args={[0.122, 24, 14, 0, TAU, 0, 1.25]} /></mesh>
        <mesh position={[-0.015, 0.06, 0]} rotation-x={Math.PI / 2} material={reflect}><torusGeometry args={[0.114, 0.008, 6, 28]} /></mesh>
        {SIDES.map((s) => (
          <group key={s}>
            <mesh position={[-0.01, -0.01, s * 0.11]} rotation-x={Math.PI / 2} castShadow material={mat("#2a2c2e", 0.6)}><cylinderGeometry args={[0.048, 0.048, 0.04, 18]} /></mesh>
            <mesh position={goggles ? [0.095, 0.022, s * 0.036] : [0.06, 0.1, s * 0.036]} rotation-z={goggles ? Math.PI / 2 : 1.1} material={mat("#7aa9c8", 0.1, 0.4, { opacity: 0.75 })}><cylinderGeometry args={[0.026, 0.026, 0.02, 16]} /></mesh>
          </group>
        ))}
        <group position={goggles ? [-0.005, 0.022, 0] : [-0.015, 0.09, 0]} rotation-z={goggles ? 0 : -0.25}><mesh rotation-x={Math.PI / 2} material={mat("#1f1f1f", 0.8)}><torusGeometry args={goggles ? [0.112, 0.007, 6, 28] : [0.118, 0.007, 6, 28]} /></mesh></group>
      </group>
    </group>
  );
};

export default {};
