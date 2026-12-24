// Body (2026-12-24, for v-20261224-81, Body Opened Up's first Short: what a hiccup is): the see-inside glass body kit.
// An anonymous translucent glass figure on deep blue (no face detail, no sexual detail) with warm red and pink organs lit
// from inside, built in metres, standing on y = 0 and facing +z (the viewer's side), its left on +x.
//
//   `GlassBody`     the figure: head, neck, a lathed torso with shoulders and hips, arms and legs, all glass (`k` fades it,
//                   `breath` 0..1 swells the chest, `jolt` 0..1 a hiccup's jerk of the chest)
//   `Lungs`         two lungs shaped as in OpenStax A&P fig. 22.12: a narrow apex at the collarbone, a broad concave base on
//                   the diaphragm, the left one smaller with its cardiac notch; `fill` 0..1 swells them, `lit` glows
//   `Diaphragm`     the dome of muscle under the lungs (OpenStax fig. 11.21): two domes, the right a little higher, a central
//                   tendon dip, radial muscle fibres from the rim to the tendon; `kick` 0..1 flattens and lowers it (the
//                   hiccup's contraction), `lit` gold (a nerve signal reaching it), `beat` a heart above it (small, beating)
//   `Airway`        the windpipe with its C-shaped cartilage rings, the voice box on top and the two main bronchi into the
//                   lungs; `see` the cords inside the voice box, `shut` 0..1 closes them
//   `VocalCords`    the voice box seen from above, big (any size): the two vocal folds round the glottis, hinged at the front
//                   (the thyroid end) and swung by the arytenoids at the back; `shut` 0..1 swings them together, `flash`
//                   0..1 a gold flash on the closing edge, `bulge` 0..1 the closed folds pushed up by air underneath
//   `FoodPipe`      the oesophagus behind the windpipe from the throat down through the diaphragm into the stomach;
//                   `stomach` 0..1 fills and stretches the stomach (a J-shaped bag, fundus up under the left dome),
//                   `cut` 0..1 opens the top of the pipe as a cut-away, `balloon` 0..1 inflates a small balloon in its top
//   `Nerve`         a nerve as a thin gold cable along points (`VAGUS`, `PHRENIC_L`, `PHRENIC_R`, or your own), `draw` 0..1
//                   draws it on from its start, `lit` glows it, `spark` u 0..1 a bright bead travelling along it (-1 none)
//   `GlassBrain`    the brain in the head as a pink glass shell with folds, the brainstem under it and the hiccup centre
//                   spot on the brainstem (`spot` 0..1 lights it, `rings` 0..1 rings spreading from it)
//   `BodyAir`       round blue air dots streaming along a path (`flow` 0..1 how far, `pile` 0..1 bunch at the far end)
//   `SoundRings`    rings bursting out from a point on a word (`start`)
//   `BODY`          layout points (head, brainstem, larynx, carina, stomach, diaphragm centre, …) for anchors and labels
//   `nervePoint(points, u)`  a point along a nerve
// Pure functions of their props (frames): no clocks, no Math.random. No figures or lettering are drawn here.
import React from "react";
import * as THREE from "three";
import { rnd, type V3 } from "./core";
import { glow, mat, xray } from "./Proc";

type Group = React.JSX.IntrinsicElements["group"];
const TAU = Math.PI * 2;
const c01 = (x: number) => Math.min(1, Math.max(0, x));
const q = (x: number, n = 10) => Math.round(c01(x) * n) / n;
const V = (p: V3) => new THREE.Vector3(p[0], p[1], p[2]);

/** The body's colours: deep blue room, warm organs, gold nerve signals, icy blue air. */
export const BODYC = {
  bgTop: "#0d1d44", bgBottom: "#030713", glass: "#9fd4ff", rim: "#bfe6ff",
  muscle: "#c8333d", muscleLit: "#ff6a5a", tendon: "#f2c9b8", lung: "#d9667c", lungDeep: "#a8405a",
  pink: "#f4a3b5", cord: "#efc9c0", nerve: "#ffc24a", air: "#8fd8ff", stomach: "#e8838a", heart: "#d0283a",
  gold: "#ffc24a",
};

/** Layout points (metres; the figure 1.75 m tall facing +z). */
export const BODY = {
  head: [0, 1.62, 0] as V3,
  brain: [0, 1.66, -0.005] as V3,
  brainstem: [0, 1.565, -0.03] as V3,
  larynx: [0, 1.47, 0.035] as V3,
  cords: [0, 1.475, 0.035] as V3,
  carina: [0, 1.29, 0.015] as V3,
  lungL: [0.08, 1.22, 0] as V3,
  lungR: [-0.08, 1.23, 0] as V3,
  diaphragm: [0, 1.085, 0] as V3,
  heart: [0.025, 1.16, 0.035] as V3,
  stomach: [0.06, 1.0, 0.01] as V3,
  esoTop: [0, 1.445, 0.0] as V3,
  chest: [0, 1.2, 0] as V3,
  neck: [0, 1.5, 0] as V3,
  torso: [0, 1.18, 0] as V3,
};

// ---------------------------------------------------------------------------------------------------------------
// geometry helpers (cached by key: the same props make the same mesh, never a new one per frame)

const geoCache = new Map<string, THREE.BufferGeometry>();
function cached<T extends THREE.BufferGeometry>(key: string, make: () => T): T {
  let g = geoCache.get(key);
  if (!g) { g = make(); geoCache.set(key, g); }
  return g as T;
}

/** A tube along points whose radius changes along it (`r(u)`), closed at both ends. */
export function varTube(points: V3[], r: (u: number) => number, seg = 64, radial = 20): THREE.BufferGeometry {
  const curve = new THREE.CatmullRomCurve3(points.map(V));
  const frames = curve.computeFrenetFrames(seg, false);
  const pos: number[] = [], idx: number[] = [];
  for (let i = 0; i <= seg; i++) {
    const u = i / seg, c = curve.getPointAt(u), n = frames.normals[i]!, b = frames.binormals[i]!;
    const rr = Math.max(0.0005, r(u));
    for (let j = 0; j <= radial; j++) {
      const a = (j / radial) * TAU;
      pos.push(c.x + rr * (Math.cos(a) * n.x + Math.sin(a) * b.x), c.y + rr * (Math.cos(a) * n.y + Math.sin(a) * b.y), c.z + rr * (Math.cos(a) * n.z + Math.sin(a) * b.z));
    }
  }
  for (let i = 0; i < seg; i++) for (let j = 0; j < radial; j++) {
    const a = i * (radial + 1) + j, b2 = a + radial + 1;
    idx.push(a, b2, a + 1, b2, b2 + 1, a + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/** A point along a polyline-curve (CatmullRom through the points) at u 0..1. */
export function nervePoint(points: V3[], u: number): V3 {
  const p = new THREE.CatmullRomCurve3(points.map(V)).getPointAt(c01(u));
  return [p.x, p.y, p.z];
}

// ---------------------------------------------------------------------------------------------------------------
// the glass figure

const TORSO_PROFILE: [number, number][] = [
  [0.0, 0.9], [0.15, 0.9], [0.17, 0.95], [0.16, 1.02], [0.14, 1.08], [0.145, 1.16], [0.16, 1.26], [0.17, 1.34], [0.185, 1.4],
  [0.16, 1.43], [0.07, 1.455], [0.0, 1.46],
];

export type GlassBodyProps = Group & { k?: number; breath?: number; jolt?: number; f?: number; color?: string };
/** The anonymous glass figure (see the file head). Smooth, faceless, no sexual detail. */
export const GlassBody: React.FC<GlassBodyProps> = ({ k = 1, breath = 0, jolt = 0, f = 0, color = BODYC.glass, ...g }) => {
  if (k <= 0.02) return null;
  const shell = xray(color, q(0.32 * k, 20));
  const skin = mat("glass", color, { transparent: true, opacity: q(0.08 * k, 50), roughness: 0.08, depthWrite: false });
  const torso = cached("torso", () => {
    const lg = new THREE.LatheGeometry(TORSO_PROFILE.map(([r, y]) => new THREE.Vector2(r, y)), 48);
    lg.scale(1, 1, 0.62);
    return lg;
  });
  const sw = 1 + 0.025 * breath + 0.018 * Math.sin(f * 0.07);
  const jy = -0.012 * jolt;
  const limb = (key: string, a: V3, b: V3, r0: number, r1: number) => cached(`limb-${key}`, () => varTube([a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], b], (u) => r0 + (r1 - r0) * u, 24, 16));
  const parts: THREE.BufferGeometry[] = [
    limb("armL", [0.19, 1.4, 0], [0.25, 0.92, 0.02], 0.045, 0.032), limb("armR", [-0.19, 1.4, 0], [-0.25, 0.92, 0.02], 0.045, 0.032),
    limb("legL", [0.085, 0.92, 0], [0.1, 0.06, 0.01], 0.075, 0.042), limb("legR", [-0.085, 0.92, 0], [-0.1, 0.06, 0.01], 0.075, 0.042),
    limb("neck", [0, 1.44, -0.01], [0, 1.56, -0.005], 0.052, 0.048),
  ];
  return (
    <group {...g}>
      <group position={[0, jy, 0]} scale={[sw, 1, sw]}>
        <mesh geometry={torso} material={shell} renderOrder={5} userData={{ noClip: true }} />
        <mesh geometry={torso} material={skin} renderOrder={4} />
      </group>
      {parts.map((pg, i) => <mesh key={i} geometry={pg} material={shell} renderOrder={5} userData={{ noClip: true }} />)}
      <mesh position={BODY.head} scale={[0.092, 0.118, 0.105]} material={shell} renderOrder={5} userData={{ noClip: true }}><sphereGeometry args={[1, 40, 28]} /></mesh>
      <mesh position={BODY.head} scale={[0.092, 0.118, 0.105]} material={skin} renderOrder={4}><sphereGeometry args={[1, 40, 28]} /></mesh>
    </group>
  );
};

// ---------------------------------------------------------------------------------------------------------------
// lungs

function lungGeometry(side: 1 | -1): THREE.BufferGeometry {
  // a sphere reshaped: narrow apex, broad base hollowed over the dome, the inner (medial) face flattened, the left one
  // with a cardiac notch on its inner lower front
  const g = new THREE.SphereGeometry(1, 40, 30);
  const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const t = (y + 1) / 2;                                // 0 base .. 1 apex
    const w = 0.42 + 0.58 * Math.sqrt(Math.max(0, 1 - t * 0.92));
    x *= w; z *= w * 0.95;
    if (x * side < -0.15) x = side * (-0.15 + (x * side + 0.15) * 0.35);     // the flat medial face
    if (y < -0.55) y = -0.55 - (y + 0.55) * 0.25 + 0.25 * (1 - x * x);       // the concave base on the dome
    if (side === 1 && x < 0.05 && z > 0.2 && y < -0.05) x += 0.18 * (z - 0.2) * (1 - (y + 0.05));  // cardiac notch
    p.setXYZ(i, x * 0.06, y * 0.12, z * 0.055);
  }
  g.computeVertexNormals();
  return g;
}

export type LungsProps = Group & { fill?: number; lit?: number; f?: number; jolt?: number };
export const Lungs: React.FC<LungsProps> = ({ fill = 0, lit = 0, f = 0, jolt = 0, ...g }) => {
  const L = cached("lungL", () => lungGeometry(1)), R = cached("lungR", () => lungGeometry(-1));
  const breathe = 1 + 0.03 * Math.sin(f * 0.07) + 0.08 * fill;
  const m = mat("glossy", BODYC.lung, { emissive: BODYC.lungDeep, emissiveIntensity: q(0.06 + 0.4 * lit, 20), transparent: true, opacity: 0.8, roughness: 0.55 });
  const lobeLine = glow(BODYC.lungDeep, 0.5);
  const dy = -0.01 * jolt;
  return (
    <group {...g}>
      {([[L, BODY.lungL, 1], [R, BODY.lungR, -1]] as const).map(([geo, at, s], i) => (
        <group key={i} position={[at[0], at[1] + dy, at[2]]} scale={[breathe, 1 + 0.05 * fill, breathe]}>
          <mesh geometry={geo} material={m} castShadow />
          {/* the fissures between the lobes, a thin darker seam across the front */}
          <mesh position={[s * 0.01, -0.01, 0.045]} rotation={[0.2, 0, s * 0.5]} material={lobeLine}><torusGeometry args={[0.05, 0.0014, 6, 24, Math.PI * 0.8]} /></mesh>
        </group>
      ))}
    </group>
  );
};

// ---------------------------------------------------------------------------------------------------------------
// diaphragm

function diaphragmGeometry(kick: number): THREE.BufferGeometry {
  const N = 44, a = 0.15, b = 0.1;
  const pos: number[] = [], col: number[] = [], idx: number[] = [];
  const red = new THREE.Color(BODYC.muscle), ten = new THREE.Color(BODYC.tendon), tmp = new THREE.Color();
  for (let i = 0; i <= N; i++) for (let j = 0; j <= N; j++) {
    const r = i / N, th = (j / N) * TAU;
    const x = a * r * Math.cos(th), z = b * r * Math.sin(th);
    // two domes (right, -x, a little higher) over a shallow central tendon
    const domeL = Math.exp(-(((x - 0.065) / 0.07) ** 2 + (z / 0.07) ** 2));
    const domeR = 1.12 * Math.exp(-(((x + 0.065) / 0.07) ** 2 + (z / 0.07) ** 2));
    // a parachute, not a plate: high domes whose sides fall steeply to the rim, and a skirt running down the ribs
    const rim = Math.pow(Math.max(0, 1 - r * r), 0.55);
    const skirt = c01((r - 0.82) / 0.18) ** 2;
    const h = 0.085 * rim * (0.3 + 0.7 * Math.max(domeL, domeR)) * (1 - 0.72 * kick) - 0.03 * skirt;
    pos.push(x, h - 0.035 * kick * rim, z);
    // muscle fibres: radial stripes from the rim into the pale central tendon
    const tendon = c01(1 - r / 0.32);
    const stripe = 0.82 + 0.18 * Math.cos(th * 46);
    tmp.copy(red).multiplyScalar(stripe).lerp(ten, tendon);
    col.push(tmp.r, tmp.g, tmp.b);
  }
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
    const p0 = i * (N + 1) + j, p1 = p0 + N + 1;
    idx.push(p0, p1, p0 + 1, p1, p1 + 1, p0 + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

export type DiaphragmProps = Group & { kick?: number; lit?: number; f?: number; beat?: boolean; hit?: number };
/** The diaphragm at BODY.diaphragm (the group's origin is its rim's centre). */
export const Diaphragm: React.FC<DiaphragmProps> = ({ kick = 0, lit = 0, f = 0, beat = true, hit, ...g }) => {
  const kq = q(kick, 24);
  const geo = cached(`dia-${kq}`, () => diaphragmGeometry(kq));
  const m = mat("glossy", "#ffffff", { vertexColors: true, roughness: 0.5, emissive: lit > 0.02 ? BODYC.gold : BODYC.muscle, emissiveIntensity: q(0.08 + 0.9 * lit, 20), side: THREE.DoubleSide, clearcoat: 0.5, transparent: true, opacity: 0.84 });
  const sq = hit !== undefined && f >= hit && f < hit + 10 ? 1 + 0.05 * (1 - (f - hit) / 10) : 1;
  const hb = 1 + 0.06 * Math.max(0, Math.sin(f * 0.42)) ** 6;
  return (
    <group position={BODY.diaphragm} {...g}>
      <group scale={[sq, 1 / sq, sq]}>
        <mesh geometry={geo} material={m} castShadow receiveShadow />
        {/* the rim where it joins the ribs and spine, a thicker muscle band */}
        <mesh position={[0, -0.03, 0]} rotation-x={Math.PI / 2} scale={[1, 0.667, 1]} material={mat("glossy", BODYC.muscle, { emissive: BODYC.muscle, emissiveIntensity: 0.25 })}><torusGeometry args={[0.15, 0.006, 8, 64]} /></mesh>
        {/* the food pipe's opening and the big vessels' openings through it */}
        <mesh position={[0.02, 0.05 * (1 - 0.72 * kick), -0.03]} rotation-x={-Math.PI / 2} material={mat("glossy", "#7a1f28")}><circleGeometry args={[0.009, 20]} /></mesh>
      </group>
      {beat && (
        // the heart sitting on the dome: a cone-shaped muscle, its apex down and to the body's left, the two atria and the
        // aorta's arch on top (not a ball), beating
        <group position={[BODY.heart[0], BODY.heart[1] - BODY.diaphragm[1] - 0.03 * kick, BODY.heart[2]]} rotation={[0.25, 0.2, 0.55]} scale={hb}>
          <mesh scale={[0.034, 0.04, 0.03]} material={mat("glossy", BODYC.heart, { emissive: "#7a0f1c", emissiveIntensity: 0.3, transparent: true, opacity: 0.85, clearcoat: 0.7, roughness: 0.35 })}>
            <sphereGeometry args={[1, 28, 20]} />
          </mesh>
          <mesh position={[0, -0.042, 0.002]} rotation-z={Math.PI} material={mat("glossy", BODYC.heart, { emissive: "#7a0f1c", emissiveIntensity: 0.3, transparent: true, opacity: 0.85, roughness: 0.35 })}>
            <coneGeometry args={[0.027, 0.04, 24, 1, true]} />
          </mesh>
          {[1, -1].map((s2) => (
            <mesh key={s2} position={[s2 * 0.017, 0.032, -0.006]} scale={[0.017, 0.014, 0.016]} material={mat("glossy", "#b4283a", { emissive: "#5c0a18", emissiveIntensity: 0.25, transparent: true, opacity: 0.85 })}>
              <sphereGeometry args={[1, 18, 12]} />
            </mesh>
          ))}
          <mesh position={[0.004, 0.045, -0.004]} rotation-z={0.2} material={mat("glossy", "#e0566a", { emissive: "#7a1f28", emissiveIntensity: 0.25 })}>
            <torusGeometry args={[0.012, 0.0045, 10, 20, Math.PI]} />
          </mesh>
        </group>
      )}
    </group>
  );
};

// ---------------------------------------------------------------------------------------------------------------
// airway

const TRACHEA: V3[] = [[0, 1.455, 0.032], [0, 1.4, 0.03], [0, 1.34, 0.022], [0, BODY.carina[1], BODY.carina[2]]];
const BRONCHUS_L: V3[] = [BODY.carina, [0.03, 1.27, 0.012], [0.06, 1.24, 0.008]];
const BRONCHUS_R: V3[] = [BODY.carina, [-0.028, 1.275, 0.012], [-0.055, 1.25, 0.008]];
export const AIRWAY = { trachea: TRACHEA, bronchusL: BRONCHUS_L, bronchusR: BRONCHUS_R, mouth: [0, 1.585, 0.085] as V3 };

export type AirwayProps = Group & { lit?: number; shut?: number; f?: number };
export const Airway: React.FC<AirwayProps> = ({ lit = 0, shut = 0, f = 0, ...g }) => {
  const tube = cached("trachea", () => varTube(TRACHEA, () => 0.0095, 40, 18));
  const bl = cached("bronL", () => varTube(BRONCHUS_L, (u) => 0.008 - 0.003 * u, 20, 14));
  const br = cached("bronR", () => varTube(BRONCHUS_R, (u) => 0.0085 - 0.003 * u, 20, 14));
  const wall = mat("glossy", BODYC.pink, { transparent: true, opacity: 0.5, emissive: BODYC.pink, emissiveIntensity: q(0.04 + 0.5 * lit, 20), depthWrite: false });
  const ring = mat("glossy", "#f7e7e3", { roughness: 0.35, emissive: "#f7e7e3", emissiveIntensity: 0.12 });
  const rings = Array.from({ length: 12 }, (_, i) => nervePoint(TRACHEA, 0.08 + i * 0.075));
  return (
    <group {...g}>
      <mesh geometry={tube} material={wall} />
      <mesh geometry={bl} material={wall} />
      <mesh geometry={br} material={wall} />
      {/* C-shaped cartilage rings, open at the back where the food pipe lies */}
      {rings.map((p, i) => <mesh key={i} position={p} rotation={[Math.PI / 2, 0, Math.PI / 2 + 0.6]} material={ring}><torusGeometry args={[0.0102, 0.0016, 6, 20, TAU * 0.8]} /></mesh>)}
      {/* the voice box: the thyroid cartilage's shield in front, the cricoid ring under it */}
      <group position={BODY.larynx}>
        <mesh position={[0, 0.006, 0.006]} scale={[0.024, 0.022, 0.018]} material={xray("#ffd9cf", 0.9)} userData={{ noClip: true }}><sphereGeometry args={[1, 24, 18, 0, TAU, 0, Math.PI * 0.75]} /></mesh>
        <mesh position={[0, -0.016, 0]} rotation-x={Math.PI / 2} material={ring}><torusGeometry args={[0.011, 0.0028, 8, 24]} /></mesh>
        <group position={[0, 0.004, 0]} scale={0.022}><VocalCords shut={shut} f={f} /></group>
      </group>
    </group>
  );
};

// ---------------------------------------------------------------------------------------------------------------
// vocal cords, from above (unit size: the opening about 1 across; front toward +z)

export type VocalCordsProps = Group & { shut?: number; flash?: number; bulge?: number; f?: number; lit?: number };
/** The voice box from above: the ring of its wall, the two vocal folds from the front commissure (+z) back to the
 * arytenoid cartilages (-z), swung shut by `shut`; the glottis between them shows dark (the windpipe below). */
export const VocalCords: React.FC<VocalCordsProps> = ({ shut = 0, flash = 0, bulge = 0, f = 0, lit = 0, ...g }) => {
  const open = 1 - c01(shut);
  // each fold's angle off the midline at the front hinge (a V open at the back, as in a laryngoscope view), breathing a little
  const swing = 0.3 * open + 0.015 * Math.sin(f * 0.21) * open;
  const L = 0.95, HZ = 0.16;                                   // fold length; the front hinge (anterior commissure) at z = HZ
  // a vocal fold: a rounded, lens-shaped cord along -z from the hinge, thickest in its middle, its inner edge straight
  const fold = cached("vfold2", () => {
    const g2 = varTube([[0.02, 0, 0], [0.05, 0, -0.3], [0.055, 0, -0.62], [0.04, 0, -L]], (u) => 0.018 + 0.05 * Math.sin(Math.PI * Math.min(1, u * 1.05)), 48, 20);
    g2.scale(1, 0.62, 1);
    return g2;
  });
  // the false fold (ventricular band) beside it: wider, flatter, pinker, a little higher and further out
  const band = cached("vband2", () => {
    const g2 = varTube([[0.1, 0, 0.02], [0.2, 0, -0.32], [0.22, 0, -0.66], [0.17, 0, -L - 0.02]], (u) => 0.03 + 0.06 * Math.sin(Math.PI * u), 40, 18);
    g2.scale(1, 0.5, 1);
    return g2;
  });
  // the glottis: a triangle from the hinge to the two back ends (unit, scaled by the swing)
  const tri = cached("glottis2", () => {
    const sh = new THREE.Shape();
    sh.moveTo(0, 0); sh.lineTo(1, 1); sh.quadraticCurveTo(0, 1.08, -1, 1); sh.lineTo(0, 0);
    const sg = new THREE.ShapeGeometry(sh, 16);
    sg.rotateX(-Math.PI / 2);                                  // shape y → -z
    return sg;
  });
  const cord = mat("glossy", "#f6ece6", { roughness: 0.18, clearcoat: 1, emissive: flash > 0.02 ? BODYC.gold : "#c98a86", emissiveIntensity: q(0.04 + 1.4 * flash + 0.35 * lit, 20) });
  const edge = mat("glossy", "#e6a7a7", { roughness: 0.3, emissive: "#a24860", emissiveIntensity: 0.15 });
  const bandM = mat("glossy", "#d9768a", { roughness: 0.42, clearcoat: 0.5, emissive: "#8f3550", emissiveIntensity: 0.25 });
  const flesh = mat("glossy", "#c95d74", { roughness: 0.5, emissive: "#7a2440", emissiveIntensity: 0.3 });
  const wallM = mat("glossy", BODYC.pink, { roughness: 0.45, emissive: "#a24860", emissiveIntensity: 0.3 });
  const deep = mat("glossy", "#14040a", { roughness: 0.95 });
  const ary = mat("glossy", "#efb2ad", { roughness: 0.38, clearcoat: 0.6, emissive: "#a24860", emissiveIntensity: 0.22 });
  const up = 0.05 * bulge;
  const sx = Math.sin(swing) * L, cz = Math.cos(swing) * L;
  const lining = cached("vlining", () => {
    const pr = [[0.36, -0.03], [0.46, -0.01], [0.55, 0.03], [0.62, 0.09], [0.68, 0.16], [0.72, 0.2], [0.75, 0.19], [0.77, 0.14]].map(([r, y]) => new THREE.Vector2(r!, y!));
    return new THREE.LatheGeometry(pr, 64);
  });
  const aeFold = cached("vaefold", () => varTube([[0.12, 0.16, 0.3], [0.32, 0.18, 0.12], [0.45, 0.16, -0.25], [0.38, 0.12, -0.8], [0.18, 0.09, -0.98]], (u) => 0.028 + 0.018 * Math.sin(Math.PI * u), 48, 14));
  const liningM = mat("glossy", "#e9899e", { roughness: 0.45, clearcoat: 0.4, emissive: "#9a3a58", emissiveIntensity: 0.28, side: THREE.DoubleSide });
  const epi = mat("glossy", "#f3c1bd", { roughness: 0.35, clearcoat: 0.6, emissive: "#a24860", emissiveIntensity: 0.2, side: THREE.DoubleSide });
  return (
    <group {...g}>
      {/* the dark windpipe far below */}
      <mesh position={[0, -0.14, -0.45]} rotation-x={-Math.PI / 2} material={deep}><circleGeometry args={[0.62, 40]} /></mesh>
      {/* the pink lining round the folds (the floor of the voice box) */}
      <mesh position={[0, -0.035, -0.45]} rotation-x={-Math.PI / 2} scale={[1, 1.25, 1]} material={flesh}><circleGeometry args={[0.5, 48]} /></mesh>
      {/* the glottis: the dark V-shaped gap between the folds, the windpipe showing through it; it closes to a line */}
      {sx > 0.004 && <mesh position={[0, -0.02, HZ]} scale={[sx + 0.03 * open, 1, cz]} geometry={tri} material={deep} />}
      {/* the wall of the voice box round it all */}
      {/* the lining of the voice box: a funnel narrowing from its rim down to the folds, soft ridges round it */}
      <mesh position={[0, 0, -0.45]} scale={[1, 1, 1.25]} geometry={lining} material={liningM} />
      {/* the epiglottis at the front: a curled leaf standing over the hinge */}
      <mesh position={[0, 0.12, 0.3]} rotation-x={-0.35} scale={[0.42, 0.26, 0.1]} material={epi}><sphereGeometry args={[1, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.55]} /></mesh>
      {/* the aryepiglottic folds: the ridges from the epiglottis back round to the arytenoids */}
      {[1, -1].map((s) => <mesh key={`ae${s}`} geometry={aeFold} material={wallM} scale={[s, 1, 1]} />)}
      {[1, -1].map((s) => (
        <group key={s} position={[0, 0, HZ]} rotation-y={-s * swing * 0.6}>
          <group scale={[s, 1, 1]}><mesh position={[0, 0.03, 0]} geometry={band} material={bandM} /></group>
        </group>
      ))}
      {[1, -1].map((s) => (
        <group key={`f${s}`} position={[0, up + 0.02 + 0.04 * bulge * (1 - open), HZ]} rotation-y={-s * swing}>
          <group scale={[s, 1, 1]}>
            <mesh geometry={fold} material={cord} castShadow />
            {/* a thin pink line where the fold meets the lining */}
            <mesh position={[0.045, -0.02, -0.5]} scale={[0.012, 0.01, 0.42]} material={edge}><sphereGeometry args={[1, 10, 8]} /></mesh>
          </group>
        </group>
      ))}
      {/* the arytenoid cartilages at the back ends of the folds, gliding in as they close */}
      {[1, -1].map((s) => (
        <mesh key={`a${s}`} position={[s * (sx + 0.09), 0.05, HZ - cz - 0.05]} scale={[0.13, 0.11, 0.12]} material={ary}><sphereGeometry args={[1, 20, 14]} /></mesh>
      ))}
      {/* the front hinge, under the epiglottis' edge */}
      <mesh position={[0, 0.02, HZ + 0.03]} scale={[0.07, 0.05, 0.05]} material={ary}><sphereGeometry args={[1, 14, 10]} /></mesh>
      {flash > 0.02 && <mesh position={[0, 0.07 + up, HZ - L / 2]} material={glow(BODYC.gold, q(0.8 * flash, 20))} userData={{ noClip: true }}><boxGeometry args={[0.03 + 0.12 * flash, 0.02, L]} /></mesh>}
    </group>
  );
};

// ---------------------------------------------------------------------------------------------------------------
// food pipe and stomach

const ESOPHAGUS: V3[] = [[0, 1.455, -0.0], [0, 1.4, -0.006], [0.004, 1.3, -0.01], [0.01, 1.2, -0.02], [0.022, 1.11, -0.03], [0.035, 1.07, -0.025]];
const STOMACH: V3[] = [[0.035, 1.07, -0.025], [0.07, 1.06, -0.015], [0.085, 1.02, 0.0], [0.075, 0.97, 0.015], [0.045, 0.945, 0.02], [0.01, 0.955, 0.02], [-0.02, 0.975, 0.015]];
export const GUT = { esophagus: ESOPHAGUS, stomach: STOMACH };

export type FoodPipeProps = Group & { stomach?: number; cut?: number; balloon?: number; lit?: number; f?: number };
export const FoodPipe: React.FC<FoodPipeProps> = ({ stomach = 0, cut = 0, balloon = 0, lit = 0, f = 0, ...g }) => {
  const sq = q(stomach, 16);
  const pipe = cached("eso", () => varTube(ESOPHAGUS, () => 0.0075, 48, 16));
  const bag = cached(`stomach-${sq}`, () => varTube(STOMACH, (u) => {
    const base = 0.012 + 0.026 * Math.sin(Math.PI * Math.min(1, u * 1.15)) * (1 - 0.35 * u);
    return base * (1 + 0.95 * sq) + 0.002;
  }, 48, 22));
  const wall = mat("glossy", BODYC.stomach, { transparent: true, opacity: 0.78, emissive: "#8d2e3c", emissiveIntensity: q(0.08 + 0.5 * lit, 20), roughness: 0.45, clearcoat: 0.6 });
  const pipeM = mat("glossy", "#e79aa2", { transparent: true, opacity: q(0.75 * (1 - 0.6 * cut), 20), emissive: "#8d2e3c", emissiveIntensity: 0.2, depthWrite: false });
  const rugae = Array.from({ length: 7 }, (_, i) => nervePoint(STOMACH, 0.18 + i * 0.1));
  const bp = nervePoint(ESOPHAGUS, 0.04);
  const br = 0.002 + 0.011 * c01(balloon);
  return (
    <group {...g}>
      <mesh geometry={pipe} material={pipeM} />
      <mesh geometry={bag} material={wall} castShadow />
      {/* folds of the stomach lining, seen through its wall */}
      {rugae.map((p, i) => <mesh key={i} position={p} rotation={[0.4, i * 0.5, 1.1]} material={glow("#ffb3ba", 0.35)}><torusGeometry args={[0.016 * (1 + 0.4 * sq), 0.0012, 4, 18, Math.PI]} /></mesh>)}
      {cut > 0.02 && <mesh position={[bp[0], bp[1] - 0.015, bp[2] + 0.006]} material={glow("#ffd6dc", q(0.5 * cut, 20))} userData={{ noClip: true }}><boxGeometry args={[0.0012, 0.05 * cut, 0.0012]} /></mesh>}
      {balloon > 0.01 && (
        <group position={[bp[0], bp[1] - 0.01, bp[2]]}>
          {/* a thin latex balloon on its catheter: pale, see-through, a soft sheen (no glow that blooms into haze) */}
          <mesh scale={[br, br * 1.45, br]} material={mat("glossy", "#cfe9ff", { transparent: true, opacity: 0.72, emissive: "#5d8fd0", emissiveIntensity: 0.18, clearcoat: 1, roughness: 0.12 })}><sphereGeometry args={[1, 24, 16]} /></mesh>
          <mesh position={[0, br * 1.45 + 0.02, 0]} material={mat("glossy", "#f4f6f8", { roughness: 0.3 })}><cylinderGeometry args={[0.0011, 0.0011, 0.04, 8]} /></mesh>
        </group>
      )}
    </group>
  );
};

// ---------------------------------------------------------------------------------------------------------------
// nerves

/** The left vagus nerve: from the brainstem down the neck beside the food pipe to the stomach (simplified). */
export const VAGUS: V3[] = [[0.008, 1.56, -0.03], [0.022, 1.5, -0.012], [0.024, 1.42, -0.008], [0.02, 1.3, -0.016], [0.018, 1.19, -0.024], [0.03, 1.1, -0.028], [0.06, 1.05, -0.012]];
/** The phrenic nerves: from the neck (spinal roots C3 to C5) down over the heart's sides to the diaphragm's domes. */
export const PHRENIC_L: V3[] = [[0.012, 1.56, -0.035], [0.034, 1.5, -0.01], [0.045, 1.42, 0.01], [0.05, 1.3, 0.03], [0.058, 1.19, 0.04], [0.065, 1.13, 0.03]];
export const PHRENIC_R: V3[] = [[-0.012, 1.56, -0.035], [-0.034, 1.5, -0.01], [-0.045, 1.42, 0.01], [-0.052, 1.3, 0.025], [-0.06, 1.2, 0.03], [-0.066, 1.14, 0.025]];

export type NerveProps = { points: V3[]; draw?: number; lit?: number; spark?: number; r?: number; color?: string; id: string };
export const Nerve: React.FC<NerveProps> = ({ points, draw = 1, lit = 0, spark = -1, r = 0.0022, color = BODYC.nerve, id }) => {
  if (draw <= 0.01) return null;
  const dq = q(draw, 20);
  const geo = cached(`nerve-${id}-${dq}`, () => {
    const pts = Array.from({ length: 30 }, (_, i) => nervePoint(points, (i / 29) * dq));
    return varTube(pts, () => r, 48, 8);
  });
  const m = mat("glossy", "#f0d79a", { emissive: color, emissiveIntensity: q(0.35 + 1.6 * lit, 20), roughness: 0.4 });
  const sp = spark >= 0 && spark <= dq ? nervePoint(points, spark) : null;
  const tail = sp ? [0.03, 0.06, 0.09].map((d) => nervePoint(points, Math.max(0, spark - d))) : [];
  return (
    <group>
      <mesh geometry={geo} material={m} userData={{ noClip: true }} />
      {sp && <mesh position={sp} material={glow("#fff1b8", 1)} userData={{ noClip: true }}><sphereGeometry args={[r * 4.6, 16, 12]} /></mesh>}
      {sp && <mesh position={sp} material={glow(color, 0.35)} userData={{ noClip: true }}><sphereGeometry args={[r * 9, 16, 12]} /></mesh>}
      {tail.map((p, i) => <mesh key={i} position={p} material={glow(color, q(0.8 - i * 0.25, 20))} userData={{ noClip: true }}><sphereGeometry args={[r * (2.6 - i * 0.5), 12, 8]} /></mesh>)}
    </group>
  );
};

// ---------------------------------------------------------------------------------------------------------------
// brain

export type GlassBrainProps = Group & { spot?: number; rings?: number; f?: number };
/** the folds (gyri): winding ridges over a hemisphere's outer surface, front to back (not rings); made once */
let GYRI: THREE.BufferGeometry[] | null = null;
function gyriGeometry(): THREE.BufferGeometry[] {
  if (GYRI) return GYRI;
  GYRI = Array.from({ length: 10 }, (_, k) => {
    const lat = -0.85 + k * 0.22, ph = rnd("gyri", k) * TAU, amp = 0.1 + 0.06 * rnd("gyri", k + 20), wig = 5 + Math.round(3 * rnd("gyri", k + 40));
    const pts: V3[] = Array.from({ length: 28 }, (_, i) => {
      const u = i / 27, a = -1.35 + 2.7 * u, b = lat + amp * Math.sin(wig * Math.PI * u + ph);
      return [1.03 * 0.036 * Math.cos(a) * Math.cos(b), 1.03 * 0.05 * Math.sin(b), 1.03 * 0.08 * Math.sin(a) * Math.cos(b)];
    });
    return varTube(pts, (u) => 0.0026 * (0.5 + 0.5 * Math.sin(Math.PI * u)) + 0.0008, 80, 6);
  });
  return GYRI;
}
export const GlassBrain: React.FC<GlassBrainProps> = ({ spot = 0, rings = 0, f = 0, ...g }) => {
  const shell = xray("#ffb6c8", 0.9);
  const folds = mat("glossy", "#f39ab0", { transparent: true, opacity: 0.6, emissive: "#b04a68", emissiveIntensity: 0.35, depthWrite: false });
  const stem = mat("glossy", "#f2b0bc", { emissive: "#b04a68", emissiveIntensity: q(0.3 + 0.4 * spot, 20), roughness: 0.35 });
  const gyri = gyriGeometry();
  return (
    <group {...g}>
      {[1, -1].map((s) => (
        <group key={s} position={[BODY.brain[0] + s * 0.034, BODY.brain[1], BODY.brain[2]]}>
          <mesh scale={[0.036, 0.05, 0.08]} material={shell} userData={{ noClip: true }}><sphereGeometry args={[1, 28, 20]} /></mesh>
          <group scale={[s, 1, 1]}>{gyri.map((gy, i) => <mesh key={i} geometry={gy} material={folds} />)}</group>
        </group>
      ))}
      {/* the cerebellum at the back, the brainstem going down into the neck */}
      <mesh position={[0, 1.6, -0.06]} scale={[0.05, 0.025, 0.03]} material={shell} userData={{ noClip: true }}><sphereGeometry args={[1, 24, 16]} /></mesh>
      <mesh position={[0, 1.585, -0.03]} rotation-x={0.25} material={stem}><cylinderGeometry args={[0.011, 0.008, 0.07, 18]} /></mesh>
      {spot > 0.02 && <mesh position={BODY.brainstem} material={glow("#fff1b8", q(spot, 20))} userData={{ noClip: true }}><sphereGeometry args={[0.008 + 0.003 * Math.sin(f * 0.4) * spot, 16, 12]} /></mesh>}
      {spot > 0.02 && <mesh position={BODY.brainstem} material={glow(BODYC.gold, q(0.4 * spot, 20))} userData={{ noClip: true }}><sphereGeometry args={[0.016 + 0.004 * Math.sin(f * 0.4) * spot, 16, 12]} /></mesh>}
      {rings > 0.02 && [0, 1, 2].map((i) => {
        const t = ((f * 0.03 + i / 3) % 1);
        return <mesh key={i} position={BODY.brainstem} rotation-y={Math.PI / 2} material={glow(BODYC.gold, q((1 - t) * rings, 20))} userData={{ noClip: true }}><ringGeometry args={[0.008 + 0.035 * t, 0.0105 + 0.035 * t, 32]} /></mesh>;
      })}
    </group>
  );
};

// ---------------------------------------------------------------------------------------------------------------
// air and sound

export type BodyAirProps = { path: V3[]; flow: number; f: number; n?: number; pile?: number; r?: number; spread?: number; color?: string; seed?: string; speed?: number };
/** Round air dots moving along `path`: `flow` 0..1 how far the stream has reached, `pile` bunches them at its end. */
export const BodyAir: React.FC<BodyAirProps> = ({ path, flow, f, n = 40, pile = 0, r = 0.0016, spread = 0.006, color = BODYC.air, seed = "air", speed = 0.02 }) => {
  if (flow <= 0.01) return null;
  const m = glow(color, 0.9);
  return (
    <group>
      {Array.from({ length: n }, (_, i) => {
        let u = (rnd(seed, i) + f * speed * (1 - 0.85 * pile)) % 1;
        u = u * flow;
        if (pile > 0) u = u * (1 - pile) + pile * (0.92 + 0.08 * rnd(seed, i + 200)) * flow;
        const p = nervePoint(path, u);
        const o: V3 = [(rnd(seed, i + 50) - 0.5) * spread, (rnd(seed, i + 90) - 0.5) * spread * 0.5, (rnd(seed, i + 130) - 0.5) * spread];
        return <mesh key={i} position={[p[0] + o[0], p[1] + o[1], p[2] + o[2]]} material={m} userData={{ noClip: true }}><sphereGeometry args={[r, 10, 8]} /></mesh>;
      })}
    </group>
  );
};

export type SoundRingsProps = { at: V3; start: number; f: number; size?: number; color?: string; facing?: V3 };
/** Three rings bursting out from `at` from frame `start` over a second (a sound or a shock), facing +z by default. */
export const SoundRings: React.FC<SoundRingsProps> = ({ at, start, f, size = 0.06, color = BODYC.gold }) => {
  const t0 = f - start;
  if (t0 < 0 || t0 > 36) return null;
  return (
    <group position={at}>
      {[0, 1, 2].map((i) => {
        const t = c01((t0 - i * 5) / 26);
        if (t <= 0 || t >= 1) return null;
        const r = size * (0.15 + t);
        return <mesh key={i} material={glow(color, q(0.85 * (1 - t), 20))} userData={{ noClip: true }}><ringGeometry args={[r, r + size * 0.06, 48]} /></mesh>;
      })}
    </group>
  );
};
