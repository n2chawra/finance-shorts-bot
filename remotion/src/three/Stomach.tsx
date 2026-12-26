// Stomach (2026-12-26, for v-20261226-81, Body Opened Up: why the stomach does not digest itself): the stomach cut open
// and its lining in cross-section, after OpenStax Anatomy & Physiology 2e, 23.4 (figs 23.14-23.15): a J-shaped bag (the
// fundus bulging up beside the oesophagus, the body, the narrowing antrum, the pylorus into the duodenum) whose lining
// lies in folds (rugae); the lining is a sheet of tall surface cells locked edge to edge, dotted with gastric pits that
// lead down into glands (parietal cells pour the acid), stem cells at the neck of each pit, and a thick coat of
// bicarbonate-rich mucus over it all. Illustrations, not to scale. Pure functions of their props: no clocks, no
// Math.random, no figures or lettering.
//
//   `GlassStomach`  the whole stomach in its own units (about 1.5 tall, centred on the origin, facing +z): `open` 0..1
//                   cuts the front half away so the folded inner wall and the acid show, `churn` 0..1 runs the
//                   squeezing wave down the wall, `acid` 0..1 the pool of juice, `splash` the frame acid bursts against the
//                   wall at `STOMACH.splash`, `lit` warms the wall, `renew` 0..1 a bright wave of new lining sweeping from
//                   the top to the pylorus, `ulcer` 0..1 a sore at `STOMACH.ulcer`, `food` 0..1 a morsel of meat dissolving
//   `StomachWall`   a block of the wall cut through (its own units: 2.4 wide along x, 0.9 deep along z, surface at y = 0,
//                   the inside of the stomach above it): muscle and submucosa below, glands under three pits, the surface
//                   cells, the mucus coat; `mucus` 0..1 its thickness, `bicarb` 0..1 the blue bicarbonate in it, `rain`
//                   0..1 acid drops falling on it, `cancel` 0..1 drops neutralised in the mucus, `seal` 0..1 gold seals
//                   between the cells, `leak` the frame one drop tries the gap and bounces, `pour` 0..1 the glands pouring
//                   acid, `thin` 0..1 the mucus wearing thin at `WALL.spot`, `burn` 0..1 cells there scorched, `stem` 0..1
//                   stem cells glowing and dividing, `renew` 0..1 new cells climbing out of the pits as old ones shed,
//                   `ulcer` 0..1 a sore worn into the wall at `WALL.spot`
//   `Morsel`        a lump of meat (lumpy, marbled) that shrinks and sheds bits on `eat`
//   `ProteinChain`  a chain of beads (a protein) that an enzyme blob rides and cuts into pieces on `cut`
//   `Germ`          a small spiral rod with tail threads (a bacterium), wriggling
//   `Pill`          a two-colour capsule, no marks
//   `PhStrip`       a glass gauge with the pH colour bands, a glowing marker at `mark` 0..1 (0 = most acidic)
//   `STOMACH`, `WALL`  layout points for anchors and labels
import React, { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { rnd, type V3 } from "./core";
import { glow, mat } from "./Proc";

type Group = React.JSX.IntrinsicElements["group"];
const TAU = Math.PI * 2;
const c01 = (x: number) => Math.min(1, Math.max(0, x));
const q = (x: number, n = 10) => Math.round(c01(x) * n) / n;
const smooth = (x: number) => { const t = c01(x); return t * t * (3 - 2 * t); };
/** how hard a piece is reacting to its word(s): a quick rise on the frame and a 14-frame settle */
export function hitK(f: number, hit?: number | number[]): number {
  const list = hit === undefined ? [] : Array.isArray(hit) ? hit : [hit];
  let k = 0;
  for (const h of list) { const d = f - h; if (d >= 0 && d < 18) k = Math.max(k, d < 3 ? d / 3 : 1 - (d - 3) / 15); }
  return k;
}

/** acid lit from inside but still green-gold on screen (the shared `glow` at full strength blooms it to white) */
const acidM = (o = 1) => mat("white", STOMC.acid, { emissive: STOMC.acidGlow, emissiveIntensity: 0.75, roughness: 1, metalness: 0, transparent: o < 1, opacity: o });
/** unlit, coloured per instance (an emissive white material turned every instance white whatever its colour) */
const tintM = new THREE.MeshBasicMaterial({ color: "#ffffff" });

export const STOMC = {
  wall: "#e8838a", wallDeep: "#b9485a", inner: "#f39aa5", muscle: "#b8303c", sub: "#f1b7b0", acid: "#c8e04a", acidGlow: "#e9ff7a",
  mucus: "#cfeaff", bicarb: "#5fb4ff", seal: "#ffc24a", stem: "#ffd2a8", fresh: "#ffb4c2", burnt: "#4a1a1e", ulcer: "#7a1f2c", meat: "#b5525a",
};

// ---------------------------------------------------------------------------------------------------------------
// the whole stomach

/** the stomach's centreline, from the cardia (where the food pipe enters) over the fundus, down the body, round the
 * antrum to the pylorus and the start of the duodenum */
const LINE: V3[] = [[0.12, 0.42, 0], [-0.08, 0.5, 0], [-0.25, 0.32, 0], [-0.27, 0.02, 0], [-0.18, -0.3, 0], [0.04, -0.5, 0], [0.3, -0.48, 0], [0.48, -0.32, 0], [0.58, -0.18, 0]];
const ESO: V3[] = [[0.3, 0.98, -0.02], [0.26, 0.74, -0.01], [0.18, 0.55, 0], [0.12, 0.42, 0]];
const DUO: V3[] = [[0.58, -0.18, 0], [0.7, -0.08, 0], [0.82, -0.16, 0.01], [0.86, -0.36, 0.02]];
/** radius along LINE: the fundus and body wide, the antrum narrowing, the pylorus a ring */
const RAD = (u: number) => {
  const body = 0.2 + 0.07 * Math.sin(Math.PI * c01(u / 0.62));
  const neck = u < 0.08 ? 0.75 + 0.25 * (u / 0.08) : 1;
  const tail = u > 0.62 ? 1 - 0.72 * smooth((u - 0.62) / 0.38) : 1;
  return body * neck * tail;
};
const curveLine = new THREE.CatmullRomCurve3(LINE.map((p) => new THREE.Vector3(...p)));
const ZV = new THREE.Vector3(0, 0, 1);
/** the in-plane direction across the tube at u (the curves lie near z = 0, so depth is always +z) */
function sideAt(curve: THREE.Curve<THREE.Vector3>, u: number) {
  return curve.getTangentAt(u).clone().cross(ZV).normalize();
}
/** a point on the stomach's wall: u along it, a angle round it (0 = facing +z, the viewer), s 1 = on the wall */
export function stomachPoint(u: number, a: number, s = 1): V3 {
  const c = curveLine.getPointAt(c01(u)), side = sideAt(curveLine, c01(u));
  const r = RAD(u) * s;
  // a = 0 faces +z (the viewer), a = PI the back wall
  const cx = Math.sin(a), cz = Math.cos(a);
  return [c.x + r * cx * side.x, c.y + r * cx * side.y, c.z + r * cz];
}

/** the sore faces the middle of the tube (into the stomach) */
const ULCER_AT = stomachPoint(0.6, Math.PI * 0.82, 0.85);
const ULCER_Q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), curveLine.getPointAt(0.6).clone().sub(new THREE.Vector3(...ULCER_AT)).normalize());
export const STOMACH = {
  cardia: [0.12, 0.42, 0] as V3,
  fundus: [-0.1, 0.42, 0] as V3,
  body: [-0.2, 0.0, 0] as V3,
  antrum: [0.2, -0.45, 0] as V3,
  pylorus: [0.58, -0.18, 0] as V3,
  /** the inner wall where acid splashes (back wall of the body) */
  splash: stomachPoint(0.3, Math.PI * 0.95, 0.96),
  /** the sore on the inner wall (lesser curve side of the antrum) */
  ulcer: stomachPoint(0.6, Math.PI * 0.82, 0.85),
  /** the patch of wall the dive goes into */
  patch: stomachPoint(0.36, Math.PI * 1.05, 0.97),
  centre: [0.05, 0.02, 0] as V3,
  food: [-0.12, -0.18, -0.02] as V3,
};

const geo = new Map<string, THREE.BufferGeometry>();
function cached(key: string, make: () => THREE.BufferGeometry) {
  let g = geo.get(key);
  if (!g) { g = make(); geo.set(key, g); }
  return g;
}

/** a tube along LINE (or any curve) over an arc of angles, with bumps for the folds, squeezed by a travelling wave */
function wallGeo(points: V3[], r: (u: number) => number, a0: number, a1: number, phase: number, folds: number, inward: boolean, seg = 80, radial = 40, u1 = 1) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
  const pos: number[] = [], idx: number[] = [], uv: number[] = [];
  for (let i = 0; i <= seg; i++) {
    const u = (i / seg) * u1, c = curve.getPointAt(u), n = sideAt(curve, u), b = ZV;
    const squeeze = 1 - 0.07 * Math.max(0, Math.sin(TAU * (u * 1.6 - phase))) * smooth(u / 0.3);
    for (let j = 0; j <= radial; j++) {
      const a = a0 + (a1 - a0) * (j / radial);
      // rugae: folds running along the stomach, wavy along u
      const fold = folds * (0.5 + 0.5 * Math.cos(a * 11 + 0.9 * Math.sin(u * 9)));
      const rr = Math.max(0.002, r(u) * squeeze * (1 - fold));
      const cx = Math.sin(a), cz = Math.cos(a);
      pos.push(c.x + rr * (cx * n.x + cz * b.x), c.y + rr * (cx * n.y + cz * b.y), c.z + rr * (cx * n.z + cz * b.z));
      uv.push(u, j / radial);
    }
  }
  for (let i = 0; i < seg; i++) for (let j = 0; j < radial; j++) {
    const a = i * (radial + 1) + j, b2 = a + radial + 1;
    if (inward) idx.push(a, a + 1, b2, b2, a + 1, b2 + 1); else idx.push(a, b2, a + 1, b2, b2 + 1, a + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/** a ring band (the cut edge) between the inner and outer wall at one angle, along the whole length */
function edgeGeo(a: number, inner: number, outer: number, seg = 80) {
  const pos: number[] = [], idx: number[] = [];
  for (let i = 0; i <= seg; i++) {
    const u = i / seg;
    const pi = stomachPoint(u, a, inner), po = stomachPoint(u, a, outer);
    pos.push(...pi, ...po);
  }
  for (let i = 0; i < seg; i++) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

export type GlassStomachProps = Group & {
  f?: number; open?: number; churn?: number; acid?: number; splash?: number; lit?: number; renew?: number; ulcer?: number; food?: number;
  /** frame(s) of the spoken word(s) the stomach reacts to: it squeezes in and its wall flares */
  hit?: number | number[];
};

export const GlassStomach: React.FC<GlassStomachProps> = ({ f = 0, open = 1, churn = 0.6, acid = 0.8, splash = -1, lit = 0, renew = -1, ulcer = 0, food = -1, hit, ...g }) => {
  const hk = hitK(f, hit);
  lit = lit + 0.5 * hk;
  const phase = churn > 0.01 ? Math.round(((f * 0.012 * churn) % 1) * 24) / 24 : 0;
  // the front half is cut away when open: the back half (angles PI/2..3PI/2) is the inner wall the viewer looks at
  const cutA = (Math.PI / 2) * smooth(open);
  const backGeo = cached(`st-back-${phase}-${q(open, 8)}`, () => wallGeo(LINE, RAD, cutA, TAU - cutA, phase, 0.11, true));
  const outerGeo = cached(`st-out-${phase}-${q(open, 8)}`, () => wallGeo(LINE, (u) => RAD(u) * 1.09, cutA, TAU - cutA, phase, 0, false));
  const ghostGeo = cached(`st-ghost-${phase}`, () => wallGeo(LINE, (u) => RAD(u) * 1.09, -Math.PI / 2, Math.PI / 2, phase, 0, false, 60, 20));
  const esoGeo = cached("st-eso", () => wallGeo(ESO, (u) => 0.055 + 0.03 * smooth((u - 0.6) / 0.4), 0, TAU, 0, 0, false, 30, 20));
  const duoGeo = cached("st-duo", () => wallGeo(DUO, () => 0.055, 0, TAU, 0, 0, false, 30, 20));
  const pool = cached(`st-pool-${q(acid, 10)}-${phase}`, () => wallGeo(LINE.slice(4), (u) => RAD(0.45 + 0.55 * u) * 0.86 * (0.3 + 0.7 * acid), Math.PI * 0.62, Math.PI * 1.38, phase, 0, true, 60, 24));
  const edges = useMemo(() => (open > 0.05 ? [edgeGeo(cutA, 0.93, 1.09), edgeGeo(TAU - cutA, 0.93, 1.09)] : []), [cutA, open]);

  const innerM = mat("glossy", STOMC.inner, { emissive: "#a03246", emissiveIntensity: q(0.18 + 0.5 * lit, 20), roughness: 0.38, clearcoat: 0.8, side: THREE.DoubleSide });
  const outerM = mat("glossy", STOMC.wall, { side: THREE.DoubleSide, transparent: true, opacity: 0.85, emissive: "#8d2e3c", emissiveIntensity: q(0.12 + 0.3 * lit, 20), roughness: 0.45, clearcoat: 0.5 });
  const ghostM = mat("glass", "#ffc6cc", { transparent: true, opacity: q(0.16 * (1 - open) + 0.06, 50), depthWrite: false });
  const edgeM = mat("glossy", STOMC.muscle, { emissive: "#6a1420", emissiveIntensity: 0.25, roughness: 0.6, side: THREE.DoubleSide });
  const poolM = mat("glossy", STOMC.acid, { transparent: true, opacity: q(0.5 * acid, 20), emissive: "#7f9a12", emissiveIntensity: 0.55, roughness: 0.15, clearcoat: 1, depthWrite: false, side: THREE.DoubleSide });

  // bubbles rising through the acid
  const bubbles = acid > 0.05 ? Array.from({ length: 34 }, (_, i) => {
    const u = 0.3 + 0.55 * rnd("stb", i);
    const a = Math.PI * (0.7 + 0.6 * rnd("sta", i));
    const life = (rnd("stl", i) + f * (0.006 + 0.006 * rnd("sts", i))) % 1;
    const p = stomachPoint(u, a, 0.35 + 0.5 * life);
    return { p: [p[0], p[1] + 0.12 * life, p[2]] as V3, r: 0.006 + 0.01 * rnd("str", i), o: 1 - life };
  }) : [];

  // the splash: droplets fly off the wall and fall back
  const sp = splash >= 0 ? (f - splash) / 26 : -1;
  const drops = sp >= 0 && sp < 1.4 ? Array.from({ length: 26 }, (_, i) => {
    const t = Math.min(1.4, sp);
    const dir: V3 = [(rnd("spx", i) - 0.5) * 0.9, 0.5 + 0.7 * rnd("spy", i), 0.5 + 0.6 * rnd("spz", i)];
    const s = STOMACH.splash;
    return { p: [s[0] + dir[0] * 0.32 * t, s[1] + dir[1] * 0.32 * t - 0.4 * t * t, s[2] + dir[2] * 0.3 * t] as V3, r: 0.008 + 0.012 * rnd("spr", i) * (1 - t / 1.6) };
  }) : [];
  const flash = sp >= 0 && sp < 0.5 ? 1 - sp / 0.5 : 0;

  // the renewal wave: a bright band of new lining sweeping from the top to the pylorus
  const band = renew >= 0 ? c01(renew) : -1;
  const freshM = mat("glossy", STOMC.fresh, { emissive: "#ff6f8e", emissiveIntensity: 0.55, roughness: 0.3, clearcoat: 1, side: THREE.DoubleSide, transparent: true, opacity: 0.92 });
  const ulc = c01(ulcer);
  return (
    <group {...g}>
     <group scale={[1 - 0.035 * hk, 1 + 0.02 * hk, 1 - 0.035 * hk]}>
      <mesh geometry={backGeo} material={innerM} receiveShadow />
      <mesh geometry={outerGeo} material={outerM} castShadow />
      <mesh geometry={ghostGeo} material={ghostM} renderOrder={6} />
      {edges.map((e, i) => <mesh key={i} geometry={e} material={edgeM} />)}
      <mesh geometry={esoGeo} material={outerM} />
      <mesh geometry={duoGeo} material={outerM} />
      {/* the pyloric ring: a band of muscle round the way out */}
      <mesh position={STOMACH.pylorus} rotation={[0, 0, -0.85]} material={edgeM}><torusGeometry args={[0.06, 0.018, 10, 28]} /></mesh>
      {acid > 0.02 && <mesh geometry={pool} material={poolM} renderOrder={7} />}
      {bubbles.map((b, i) => <mesh key={i} position={b.p} material={acidM(q(0.6 * b.o * acid, 10))} userData={{ noClip: true }}><sphereGeometry args={[b.r, 10, 8]} /></mesh>)}
      {drops.map((d, i) => <mesh key={`d${i}`} position={d.p} material={acidM(0.9)} userData={{ noClip: true }}><sphereGeometry args={[Math.max(0.002, d.r), 10, 8]} /></mesh>)}
      {flash > 0.02 && <mesh position={STOMACH.splash} material={acidM(q(0.45 * flash, 10))} userData={{ noClip: true }}><sphereGeometry args={[0.03 + 0.05 * (1 - flash), 16, 12]} /></mesh>}
      {band > 0.01 && <mesh geometry={cached(`st-new-${q(band, 30)}-${phase}`, () => wallGeo(LINE, (u) => RAD(u) * 0.975, Math.PI * 0.55, Math.PI * 1.45, phase, 0.11, true, 60, 30, Math.max(0.02, q(band, 30))))} material={freshM} renderOrder={5} />}
      {band > 0.01 && band < 0.99 && <mesh geometry={cached(`st-front-${q(band, 30)}`, () => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 24 }, (_, j) => new THREE.Vector3(...stomachPoint(q(band, 30), Math.PI * (0.56 + 0.88 * (j / 23)), 0.96)))), 48, 0.012, 8, false))} material={glow(STOMC.fresh, 0.95)} userData={{ noClip: true }} />}
      {band >= 0 && band < 1 && Array.from({ length: 9 }, (_, j) => {
        const a = Math.PI * (0.62 + 0.76 * (j / 8));
        const p = stomachPoint(band, a, 0.9);
        return <mesh key={`b${j}`} position={p} material={glow(STOMC.fresh, 0.75)} userData={{ noClip: true }}><sphereGeometry args={[0.028, 12, 10]} /></mesh>;
      })}
      {band >= 0 && Array.from({ length: 22 }, (_, j) => {
        // the lining already renewed glows faintly behind the band
        const u = (j / 21) * Math.min(1, band);
        const p = stomachPoint(u, Math.PI * (0.7 + 0.6 * rnd("rn", j)), 0.91);
        return <mesh key={`r${j}`} position={p} material={glow(STOMC.fresh, 0.35)} userData={{ noClip: true }}><sphereGeometry args={[0.018, 10, 8]} /></mesh>;
      })}
      {ulc > 0.02 && (
        <group position={STOMACH.ulcer} quaternion={ULCER_Q}>
          {/* a crater dug into the wall: a raw red bowl sunk behind the surface, a swollen pale rim round it */}
          <mesh position={[0, 0, 0.004]} rotation-x={-Math.PI / 2} scale={[0.085 * ulc, 0.035 * ulc, 0.07 * ulc]} material={mat("glossy", STOMC.ulcer, { emissive: "#7a1020", emissiveIntensity: 0.45, roughness: 0.55, side: THREE.DoubleSide })}><sphereGeometry args={[1, 28, 18, 0, TAU, 0, Math.PI / 2]} /></mesh>
          <mesh position={[0, 0, 0.002]} scale={[0.082 * ulc, 0.067 * ulc, 1]} material={mat("glossy", "#8e1426", { emissive: "#7a1020", emissiveIntensity: 0.55, roughness: 0.45, side: THREE.DoubleSide })}><circleGeometry args={[1, 40]} /></mesh>
          <mesh position={[0, 0, 0.004]} scale={[0.05 * ulc, 0.04 * ulc, 1]} material={mat("glossy", "#5e0a18", { emissive: "#4a0812", emissiveIntensity: 0.4, roughness: 0.6, side: THREE.DoubleSide })}><circleGeometry args={[1, 32]} /></mesh>
          <mesh scale={[1, 0.82, 1]} material={mat("glossy", "#f6b0a8", { emissive: "#c2405a", emissiveIntensity: 0.35, roughness: 0.4 })}><torusGeometry args={[0.086 * ulc, 0.009 * ulc, 10, 40]} /></mesh>
        </group>
      )}
      {food >= 0 && food < 1 && <Morsel position={STOMACH.food} scale={0.13} eat={food} f={f} />}
     </group>
    </group>
  );
};

// ---------------------------------------------------------------------------------------------------------------
// the morsel of meat

export const Morsel: React.FC<Group & { eat?: number; f?: number }> = ({ eat = 0, f = 0, ...g }) => {
  const k = 1 - 0.75 * smooth(eat);
  // a smooth lump (indexed sphere, so its normals are soft) marbled with streaks of fat in its vertex colours
  const lump = cached("morsel2", () => {
    const s = new THREE.SphereGeometry(1, 48, 32);
    const p = s.attributes.position as THREE.BufferAttribute;
    const col = new Float32Array(p.count * 3);
    const red = new THREE.Color("#b23a46"), dark = new THREE.Color("#7c2430"), fatC = new THREE.Color("#f2d6c4"), c = new THREE.Color();
    for (let i = 0; i < p.count; i++) {
      const v = new THREE.Vector3(p.getX(i), p.getY(i), p.getZ(i));
      const n = 1 + 0.16 * Math.sin(v.x * 4.1 + v.y * 2.3) + 0.1 * Math.sin(v.z * 6.2 - v.x * 3.1) + 0.04 * Math.sin(v.y * 11 + v.z * 7);
      v.multiplyScalar(n); v.x *= 1.25; v.y *= 0.72;
      p.setXYZ(i, v.x, v.y, v.z);
      const marble = Math.sin(v.x * 5 + 2.2 * Math.sin(v.y * 6 + v.z * 3));
      c.copy(red).lerp(dark, 0.5 + 0.5 * Math.sin(v.z * 4 + v.y * 3));
      if (marble > 0.82) c.lerp(fatC, Math.min(1, (marble - 0.82) / 0.12));
      col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
    }
    s.setAttribute("color", new THREE.BufferAttribute(col, 3));
    s.computeVertexNormals();
    return s;
  });
  const meat = mat("glossy", "#ffffff", { vertexColors: true, roughness: 0.5, clearcoat: 0.45, emissive: "#4a1018", emissiveIntensity: 0.18 });
  return (
    <group {...g}>
      <group scale={k} rotation={[0.3, f * 0.01, 0.2]}>
        <mesh geometry={lump} material={meat} castShadow />
      </group>
      {eat > 0.02 && Array.from({ length: 16 }, (_, i) => {
        // acid fizzing on the meat: bubbles that start on its surface and rise
        const t = (rnd("mz", i) + f * 0.025) % 1;
        const a = rnd("mza", i) * TAU;
        const r = k * (1.05 + 0.2 * t);
        return <mesh key={`z${i}`} position={[r * 1.2 * Math.cos(a), k * 0.5 * Math.sin(a * 3) + 1.4 * t, r * Math.sin(a)]} material={acidM(q(0.85 * (1 - t), 10))} userData={{ noClip: true }}><sphereGeometry args={[0.07 * (1 - 0.5 * t), 10, 8]} /></mesh>;
      })}
      {eat > 0.02 && Array.from({ length: 14 }, (_, i) => {
        const t = ((rnd("mb", i) + eat * 1.6) % 1);
        const a = rnd("ma", i) * TAU;
        const r = 1.1 + 1.6 * t;
        return <mesh key={i} position={[r * Math.cos(a), 0.4 * Math.sin(a * 2) + 0.6 * t, r * Math.sin(a)]} material={mat("glossy", STOMC.meat, { roughness: 0.6, transparent: true, opacity: q(1 - t, 10) })}><sphereGeometry args={[0.1 * (1 - 0.7 * t), 8, 6]} /></mesh>;
      })}
    </group>
  );
};

// ---------------------------------------------------------------------------------------------------------------
// the wall in cross-section

const W = 2.4, D = 0.9;
const CELL_W = 0.075, CELL_H = 0.2;
/** pits along x (their centres) and the spot where the mucus wears thin and the sore forms */
const PITS = [-0.8, 0, 0.8];
export const WALL = {
  pits: PITS,
  spot: [0.4, 0, 0.1] as V3,
  surface: [0, CELL_H, 0] as V3,
  /** the top of the mucus at full thickness */
  mucusTop: [0, CELL_H + 0.26, 0] as V3,
  gland: [0, -0.4, 0.2] as V3,
  stem: [0, -0.1, 0.3] as V3,
  muscle: [0, -1.0, 0.3] as V3,
  lumen: [0, 0.9, 0] as V3,
  pit: (i: number): V3 => [PITS[i] ?? 0, 0, 0],
};

type Inst = { p: V3; s: V3; r?: V3; c?: string };
/** an instanced mesh whose matrices and colours are set from the list each render (pure function of the props) */
const Instances: React.FC<{ list: Inst[]; geometry: THREE.BufferGeometry; material: THREE.Material; shadow?: boolean }> = ({ list, geometry, material, shadow }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  const tmp = useMemo(() => new THREE.Object3D(), []);
  const col = useMemo(() => new THREE.Color(), []);
  useLayoutEffect(() => {
    const m = ref.current;
    if (!m) return;
    list.forEach((it, i) => {
      tmp.position.set(...it.p);
      tmp.rotation.set(...(it.r ?? [0, 0, 0]));
      tmp.scale.set(...it.s);
      tmp.updateMatrix();
      m.setMatrixAt(i, tmp.matrix);
      m.setColorAt(i, col.set(it.c ?? "#ffffff"));
    });
    m.count = list.length;
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  });
  if (!list.length) return null;
  return <instancedMesh key={list.length} ref={ref} args={[geometry, material, list.length]} castShadow={shadow} receiveShadow frustumCulled={false} />;
};

const cellGeo = cached("cell", () => new THREE.CapsuleGeometry(0.5, 1.4, 4, 10));
const ballGeo = cached("ball", () => new THREE.SphereGeometry(1, 12, 10));
const boxGeo = cached("box", () => new THREE.BoxGeometry(1, 1, 1));

export type StomachWallProps = Group & {
  f?: number; mucus?: number; bicarb?: number; rain?: number; cancel?: number; seal?: number; leak?: number; pour?: number; thin?: number;
  burn?: number; stem?: number; renew?: number; ulcer?: number; layers?: number;
  /** frame(s) of the spoken word(s) the wall reacts to: the surface cells bounce up in a wave and the gel quivers */
  hit?: number | number[];
};

const lerpC = (a: string, b: string, t: number) => "#" + new THREE.Color(a).lerp(new THREE.Color(b), c01(t)).getHexString();

export const StomachWall: React.FC<StomachWallProps> = ({
  f = 0, mucus = 1, bicarb = 0, rain = 0, cancel = 0, seal = 0, leak = -1, pour = 0, thin = 0, burn = 0, stem = 0, renew = 0, ulcer = 0, layers = 1, hit, ...g
}) => {
  const hk = hitK(f, hit);
  const spot = WALL.spot;
  const ulc = c01(ulcer);
  // the surface cells: rows along z, columns along x, a dip at every pit
  const cells: Inst[] = [];
  const shedding: Inst[] = [];
  const cols = Math.round(W / CELL_W), rows = 10;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const x = -W / 2 + CELL_W * (c + 0.5), z = -D / 2 + (D / rows) * (r + 0.5);
    const near = Math.min(...PITS.map((px) => Math.abs(px - x)));
    if (near < 0.055 && Math.abs(z) < 0.06) continue; // the pit's mouth
    const ds = Math.hypot(x - spot[0], z - spot[2]);
    if (ulc > 0.02 && ds < 0.24 * ulc) continue; // worn away by the sore
    const dip = near < 0.14 ? -0.08 * (1 - near / 0.14) * (Math.abs(z) < 0.2 ? 1 : 0.3) : 0;
    // renewal: the front of new cells moves out from each pit; the old cell there lifts off
    const front = renew * 0.55;
    const isNew = renew > 0 && near < front;
    const shedK = renew > 0 && near < front ? c01((front - near) / 0.22) : 0;
    const wob = 0.004 * Math.sin(f * 0.08 + c * 0.7 + r) + 0.02 * hk * (0.5 + 0.5 * Math.sin(c * 0.5 - r * 0.3));
    const burnK = burn * c01(1.4 - ds / 0.26) * (isNew ? 0 : 1);
    let color = lerpC(STOMC.inner, STOMC.burnt, burnK);
    if (isNew) color = lerpC(STOMC.fresh, STOMC.inner, c01((front - near) / 0.3));
    const h = CELL_H * (1 - 0.4 * burnK);
    const p: V3 = [x, dip + h / 2 + wob, z];
    if (shedK > 0.02 && shedK < 0.98 && (c + r) % 2 === 0) {
      const sk = smooth(shedK);
      shedding.push({ p: [x + 0.03 * Math.sin(c + r) * sk, dip + h + 0.05 + 0.55 * sk, z + 0.08 * sk], s: [CELL_W * 0.46 * (1 - 0.5 * sk), h * 0.36 * (1 - 0.5 * sk), CELL_W * 0.46 * (1 - 0.5 * sk)], r: [2.2 * sk + 0.3 * Math.sin(c), 0.4 * r, 1.6 * sk], c: lerpC(STOMC.inner, STOMC.burnt, burn * 0.8) });
    }
    cells.push({ p, s: [CELL_W * 0.47, h * 0.36, (D / rows) * 0.47], c: color });
  }
  // the glands under each pit: a column of cells with parietal cells that glow when they pour
  const glandCells: Inst[] = [];
  const parietal: Inst[] = [];
  const stems: Inst[] = [];
  const climbers: Inst[] = [];
  PITS.forEach((px, i) => {
    for (let k = 0; k < 8; k++) {
      const y = -0.06 - k * 0.07;
      for (const side of [-1, 1]) glandCells.push({ p: [px + side * 0.05, y, 0], s: [0.028, 0.034, 0.05], c: STOMC.sub });
      if (k >= 2 && k % 2 === 0) for (const side of [-1, 1]) {
        const lit = pour * (0.6 + 0.4 * Math.sin(f * 0.25 + k + i));
        parietal.push({ p: [px + side * 0.085, y, 0.02], s: [0.032, 0.032, 0.032], c: lerpC("#e9b37e", STOMC.acidGlow, lit) });
      }
    }
    // stem cells at the neck of the pit; dividing: one becomes two that slide apart
    const cyc = (f * 0.02 + i * 0.33) % 1;
    const split = stem > 0 ? 0.035 * smooth(cyc * 1.4) : 0;
    for (const side of [-1, 1]) stems.push({ p: [px + side * (0.05 + split), -0.1, 0.03], s: [0.03 + 0.008 * stem, 0.03 + 0.008 * stem, 0.03 + 0.008 * stem], c: lerpC("#f1c4b8", STOMC.stem, stem) });
    // new cells climbing the pit wall to the surface
    if (renew > 0) for (let k = 0; k < 4; k++) {
      const t = ((k / 4 + f * 0.012) % 1);
      for (const side of [-1, 1]) climbers.push({ p: [px + side * 0.05, -0.1 + 0.3 * t, 0.07], s: [0.03, 0.034, 0.032], c: STOMC.fresh });
    }
  });
  // mucus thickness: worn thin at the spot
  const mt = 0.26 * mucus;
  const mucusGeo = cached(`mslab-${q(mucus, 20)}-${q(thin, 10)}-${Math.round(f / 3) % 40}-${q(hk, 5)}`, () => {
    // a slab, not a sheet: its top waves and wears thin, its bottom sits on the cell tops, its cut sides show its depth
    const nx = 60, nz = 18;
    const gg = new THREE.BoxGeometry(W, 1, D, nx, 1, nz);
    const pp = gg.attributes.position as THREE.BufferAttribute;
    const ph = (Math.round(f / 3) % 40) / 40;
    for (let i = 0; i < pp.count; i++) {
      const x = pp.getX(i), z = pp.getZ(i);
      if (pp.getY(i) < 0) { pp.setY(i, CELL_H * 0.75); continue; }
      const ds = Math.hypot(x - spot[0], z - spot[2]);
      const wear = 1 - 0.97 * thin * c01(1.3 - ds / 0.34);
      const wave = (0.012 + 0.02 * hk) * Math.sin(x * 7 + TAU * ph) + 0.008 * Math.sin(z * 9 - TAU * ph);
      pp.setY(i, CELL_H + Math.max(0.01, mt * wear + wave * mucus));
    }
    gg.computeVertexNormals();
    return gg;
  });
  const mucusM = mat("glossy", STOMC.mucus, { transparent: true, opacity: q(0.42 * c01(mucus * 3), 20), emissive: "#4c86c8", emissiveIntensity: 0.25, roughness: 0.08, clearcoat: 1, depthWrite: false, side: THREE.FrontSide });
  // bicarbonate: blue specks inside the mucus, drifting
  const bic: Inst[] = bicarb > 0.02 ? Array.from({ length: 140 }, (_, i) => {
    const x = (rnd("bx", i) - 0.5) * W * 0.96, z = (rnd("bz", i) - 0.5) * D * 0.9;
    const ds = Math.hypot(x - spot[0], z - spot[2]);
    const wear = 1 - 0.97 * thin * c01(1.3 - ds / 0.34);
    const y = CELL_H + 0.02 + (mt * wear - 0.03) * rnd("by", i) + 0.01 * Math.sin(f * 0.05 + i);
    return { p: [x, y, z] as V3, s: [0.012 * bicarb, 0.012 * bicarb, 0.012 * bicarb] as V3, c: STOMC.bicarb };
  }).filter((b) => b.p[1] > CELL_H + 0.015) : [];
  // acid drops falling from the inside of the stomach
  const drops: Inst[] = [];
  const fizz: Inst[] = [];
  if (rain > 0.02) {
    const n = Math.round(46 * rain);
    for (let i = 0; i < n; i++) {
      const x = (rnd("ax", i) - 0.5) * W * 0.9, z = (rnd("az", i) - 0.5) * D * 0.8;
      const ds = Math.hypot(x - spot[0], z - spot[2]);
      const wear = 1 - 0.97 * thin * c01(1.3 - ds / 0.34);
      const top = CELL_H + mt * wear;
      const per = 70 + 40 * rnd("ap", i);
      const t = ((f + rnd("ao", i) * per) % per) / per; // 0 at the top, 1 deep in the mucus
      const y = 1.3 - (1.3 - top + 0.06) * Math.min(1, t * 1.25);
      const into = c01((t * 1.25 - 1) / 0.25);
      const neutral = cancel * c01(mucus * 2) * (wear > 0.4 ? 1 : 0);
      const color = lerpC(STOMC.acid, STOMC.bicarb, neutral * into);
      const s = 0.02 * (1 - 0.8 * neutral * into);
      drops.push({ p: [x, y, z], s: [s, s * 1.3, s], c: color });
      if (neutral > 0.1 && into > 0.05 && into < 0.9) fizz.push({ p: [x + 0.02 * Math.sin(i), y + 0.03 * into, z], s: [0.008, 0.008, 0.008], c: "#e8f6ff" });
    }
  }
  // the one drop that tries to slip between two cells and bounces off the seal
  const lk = leak >= 0 ? (f - leak) / 30 : -1;
  const leakDrop: V3 | null = lk >= 0 && lk < 1.2 ? [-0.4 + CELL_W / 2, lk < 0.55 ? CELL_H + 0.3 - 0.3 * (lk / 0.55) : CELL_H + 0.25 * Math.sin(Math.PI * Math.min(1, (lk - 0.55) / 0.6)), 0.3] : null;
  const sealHit = lk >= 0.5 && lk < 0.8 ? 1 - Math.abs(lk - 0.6) / 0.2 : 0;
  // gold seals between neighbouring cells (a lattice of thin bars on the cells' sides near the top)
  const seals: Inst[] = [];
  if (seal > 0.02) {
    for (let c = 1; c < cols; c++) {
      const x = -W / 2 + CELL_W * c;
      if (Math.min(...PITS.map((px) => Math.abs(px - x))) < 0.06) continue;
      seals.push({ p: [x, CELL_H * 0.88, 0], s: [0.006, 0.02, D * 0.98], c: STOMC.seal });
    }
    for (let r = 1; r < rows; r++) seals.push({ p: [0, CELL_H * 0.88, -D / 2 + (D / rows) * r], s: [W * 0.98, 0.02, 0.006], c: STOMC.seal });
  }
  const sealM = glow(STOMC.seal, q(0.25 + 0.7 * seal + 0.3 * sealHit, 10));
  const cellM = mat("glossy", "#ffffff", { roughness: 0.4, clearcoat: 0.6, emissive: "#5a1824", emissiveIntensity: q(0.22 + 0.35 * hk, 20) });
  const lay = c01(layers);
  return (
    <group {...g}>
      {/* deep layers: the submucosa with its vessels, then the muscle */}
      {lay > 0.02 && (
        <group>
          <mesh position={[0, -0.75, 0]} material={mat("glossy", STOMC.sub, { roughness: 0.6, emissive: "#6b2a30", emissiveIntensity: 0.12 })}><boxGeometry args={[W, 0.3, D]} /></mesh>
          {[-0.75, 0.15, 0.9].map((x, i) => <mesh key={i} position={[x, -0.76, 0.05]} rotation-x={Math.PI / 2} material={mat("glossy", "#c42638", { emissive: "#6a0c18", emissiveIntensity: 0.3 })}><cylinderGeometry args={[0.04, 0.04, D * 1.01, 14]} /></mesh>)}
          <mesh position={[0, -1.12, 0]} material={mat("glossy", STOMC.muscle, { roughness: 0.55, emissive: "#4a0a12", emissiveIntensity: 0.2 })}><boxGeometry args={[W, 0.44, D]} /></mesh>
          {Array.from({ length: 12 }, (_, i) => <mesh key={`m${i}`} position={[-W / 2 + 0.1 + i * 0.2, -1.12, D / 2 + 0.002]} material={mat("glossy", "#d14652", { roughness: 0.5 })}><boxGeometry args={[0.012, 0.4, 0.004]} /></mesh>)}
          {/* the lamina under the glands */}
          <mesh position={[0, -0.32, 0]} material={mat("glossy", "#f6c9c0", { transparent: true, opacity: 0.9, roughness: 0.6 })}><boxGeometry args={[W, 0.56, D]} /></mesh>
        </group>
      )}
      {/* the glands: dark pit shafts and their cells, seen on the cut face */}
      {PITS.map((px, i) => (
        <group key={i}>
          <mesh position={[px, -0.26, D / 2 + 0.004]} material={mat("glossy", "#5a1a26", { roughness: 0.7 })}><boxGeometry args={[0.07, 0.56, 0.006]} /></mesh>
          {pour > 0.05 && Array.from({ length: 6 }, (_, k) => {
            const t = ((k / 6 + f * 0.02) % 1);
            return <mesh key={k} position={[px, -0.5 + 0.7 * t, D / 2 + 0.03]} material={acidM(q(0.9 * pour * (1 - 0.6 * t), 10))} userData={{ noClip: true }}><sphereGeometry args={[0.016, 10, 8]} /></mesh>;
          })}
        </group>
      ))}
      <group position={[0, 0, D / 2 - 0.02]}>
        <Instances list={glandCells} geometry={ballGeo} material={cellM} />
        <Instances list={parietal} geometry={ballGeo} material={tintM} />
        <Instances list={stems} geometry={ballGeo} material={tintM} />
        <Instances list={climbers} geometry={ballGeo} material={mat("glossy", "#ffffff", { roughness: 0.35, clearcoat: 0.8, emissive: "#ff6f8f", emissiveIntensity: 0.45 })} />
      </group>
      {/* the surface cells, locked edge to edge */}
      <Instances list={cells} geometry={cellGeo} material={cellM} shadow />
      <Instances list={shedding} geometry={cellGeo} material={cellM} />
      <Instances list={seals} geometry={boxGeo} material={sealM} />
      {/* the mucus coat and the bicarbonate in it */}
      {mucus > 0.02 && <mesh geometry={mucusGeo} material={mucusM} renderOrder={8} />}
      <Instances list={bic} geometry={ballGeo} material={glow(STOMC.bicarb, 0.9)} />
      <Instances list={drops} geometry={ballGeo} material={tintM} />
      <Instances list={fizz} geometry={ballGeo} material={glow("#e8f6ff", 0.8)} />
      {leakDrop && <mesh position={leakDrop} material={acidM(1)} userData={{ noClip: true }}><sphereGeometry args={[0.03, 14, 10]} /></mesh>}
      {sealHit > 0.05 && <mesh position={[-0.4 + CELL_W / 2, CELL_H * 0.9, 0.3]} material={glow(STOMC.seal, q(sealHit, 10))} userData={{ noClip: true }}><sphereGeometry args={[0.05 * sealHit + 0.01, 14, 10]} /></mesh>}
      {/* the sore: a shallow crater worn into the wall, its rim inflamed */}
      {ulc > 0.02 && (
        <group position={[spot[0], CELL_H * 0.2, spot[2]]}>
          <mesh scale={[0.25 * ulc, 0.16 * ulc, 0.25 * ulc]} material={mat("glossy", STOMC.ulcer, { emissive: "#9a1626", emissiveIntensity: 0.55, roughness: 0.75, side: THREE.DoubleSide })}><sphereGeometry args={[1, 28, 16, 0, TAU, Math.PI / 2, Math.PI / 2]} /></mesh>
          <mesh position={[0, CELL_H * 0.25, 0]} rotation-x={Math.PI / 2} scale={[1, 1, 2.2]} material={mat("glossy", "#a8243a", { emissive: "#c0283a", emissiveIntensity: q(0.45 * ulc, 10), roughness: 0.7 })}><torusGeometry args={[0.24 * ulc, 0.03, 10, 40]} /></mesh>
        </group>
      )}
    </group>
  );
};

// ---------------------------------------------------------------------------------------------------------------
// small things

/** A protein as a chain of beads; an enzyme blob rides it and `cut` 0..1 breaks it into three drifting pieces. */
export const ProteinChain: React.FC<Group & { cut?: number; f?: number; ride?: number }> = ({ cut = 0, f = 0, ride = 0, ...g }) => {
  const n = 18, k = smooth(cut);
  const beads = Array.from({ length: n }, (_, i) => {
    const piece = i < 6 ? -1 : i < 12 ? 0 : 1;
    const x = (i - n / 2) * 0.1 + piece * 0.18 * k;
    const y = 0.06 * Math.sin(i * 0.9 + f * 0.05) + piece * 0.08 * k * (piece === 0 ? -1 : 1);
    return { p: [x, y, 0.03 * Math.cos(i * 1.3)] as V3, c: i % 3 === 0 ? "#ff9f6e" : i % 3 === 1 ? "#ffcf7a" : "#f27c8f" };
  });
  const ex = -0.9 + 1.2 * c01(ride);
  return (
    <group {...g}>
      {beads.map((b, i) => <mesh key={i} position={b.p} material={mat("glossy", b.c, { roughness: 0.3, clearcoat: 0.8, emissive: b.c, emissiveIntensity: 0.15 })}><sphereGeometry args={[0.05, 14, 10]} /></mesh>)}
      {ride > 0 && (
        <group position={[ex, 0.13, 0]} rotation-z={0.2 * Math.sin(f * 0.2)}>
          {/* the enzyme: a teal blob with a cleft that closes on the chain */}
          <mesh scale={[0.11, 0.09, 0.09]} material={mat("glossy", "#4fd1c5", { roughness: 0.3, clearcoat: 0.8, emissive: "#1d6b66", emissiveIntensity: 0.3 })}><sphereGeometry args={[1, 20, 14, 0.4, TAU - 0.8]} /></mesh>
        </group>
      )}
    </group>
  );
};

/** A bacterium: a short spiral rod with a few tail threads, wriggling. */
export const Germ: React.FC<Group & { f?: number; k?: number }> = ({ f = 0, k = 1, scale = 1, ...g }) => {
  const body = cached("germ", () => {
    const pts = Array.from({ length: 30 }, (_, i) => { const t = i / 29; return new THREE.Vector3((t - 0.5) * 0.5, 0.04 * Math.sin(t * TAU * 2), 0.04 * Math.cos(t * TAU * 2)); });
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, 0.035, 12, false);
  });
  if (k <= 0.02) return null;
  return (
    <group {...g} scale={(typeof scale === "number" ? scale : 1) * k} rotation-z={0.15 * Math.sin(f * 0.15)}>
      <mesh geometry={body} material={mat("glossy", "#8fd16a", { roughness: 0.35, clearcoat: 0.7, emissive: "#2f5a18", emissiveIntensity: 0.3 })} />
      {[0, 1, 2].map((i) => {
        const pts = Array.from({ length: 12 }, (_, j) => new THREE.Vector3(0.25 + j * 0.03, 0.02 * Math.sin(j * 1.1 + f * 0.4 + i * 2), (i - 1) * 0.025 + 0.015 * Math.cos(j + f * 0.3)));
        return <mesh key={i} material={mat("glossy", "#cfe9a8", { roughness: 0.5 })}><tubeGeometry args={[new THREE.CatmullRomCurve3(pts), 16, 0.005, 6, false]} /></mesh>;
      })}
    </group>
  );
};

/** One big drop of acid (green-gold, lit from inside): `neutral` 0..1 turns it bicarbonate blue and shrinks it to
 * nothing, `ring` 0..1 a fizz ring spreading where it is cancelled. Pure of its props. */
export const AcidDrop: React.FC<Group & { neutral?: number; ring?: number; k?: number }> = ({ neutral = 0, ring = -1, k = 1, ...g }) => {
  const n = c01(neutral), sz = k * (1 - 0.9 * smooth(n));
  return (
    <group {...g}>
      {sz > 0.02 && <mesh scale={[sz, sz * 1.25, sz]} material={mat("white", lerpC(STOMC.acid, STOMC.bicarb, q(n, 10)), { emissive: lerpC(STOMC.acidGlow, STOMC.bicarb, q(n, 10)), emissiveIntensity: 0.7, roughness: 0.3, clearcoat: 1 })}><sphereGeometry args={[0.03, 16, 12]} /></mesh>}
      {ring >= 0 && ring < 1 && <mesh rotation-x={Math.PI / 2} material={glow("#bfe3ff", q(0.7 * (1 - ring), 10))} userData={{ noClip: true }}><torusGeometry args={[0.02 + 0.07 * smooth(ring), 0.004, 8, 30]} /></mesh>}
      {ring >= 0 && ring < 1 && Array.from({ length: 6 }, (_, i) => {
        const a = (i / 6) * TAU, r = 0.02 + 0.06 * ring;
        return <mesh key={i} position={[r * Math.cos(a), 0.05 * ring, r * Math.sin(a)]} material={glow("#e8f6ff", q(0.8 * (1 - ring), 10))} userData={{ noClip: true }}><sphereGeometry args={[0.006, 8, 6]} /></mesh>;
      })}
    </group>
  );
};

/** A plain two-colour capsule. */
export const Pill: React.FC<Group & { k?: number }> = ({ k = 1, scale = 1, ...g }) =>
  k <= 0.02 ? null : (
    <group {...g} scale={(typeof scale === "number" ? scale : 1) * k}>
      <mesh position={[0, 0.09, 0]} material={mat("glossy", "#f4f6fb", { roughness: 0.2, clearcoat: 1 })}><capsuleGeometry args={[0.07, 0.11, 8, 18]} /></mesh>
      <mesh position={[0, -0.04, 0]} material={mat("glossy", "#5b8cff", { roughness: 0.2, clearcoat: 1 })}><capsuleGeometry args={[0.072, 0.1, 8, 18]} /></mesh>
    </group>
  );

/** A pH gauge: a glass rod with the colour bands from red (most acidic, bottom) to blue, and a glowing marker. */
export const PhStrip: React.FC<Group & { mark?: number; k?: number; f?: number }> = ({ mark = 0, k = 1, f = 0, ...g }) => {
  if (k <= 0.02) return null;
  const bands = ["#e8302f", "#f2652b", "#f7a12d", "#f5d33a", "#b9dc3c", "#5fc657", "#3fb6a0", "#3b8fd8", "#4b5fd0", "#6a4bc4"];
  return (
    <group {...g} scale={[k, k, k]}>
      {bands.map((c, i) => <mesh key={i} position={[0, -0.45 + i * 0.1, 0]} material={mat("glossy", c, { emissive: c, emissiveIntensity: 0.35, roughness: 0.3 })}><boxGeometry args={[0.12, 0.098, 0.03]} /></mesh>)}
      <mesh material={mat("glass", "#e8f6ff", { transparent: true, opacity: 0.12, depthWrite: false })}><boxGeometry args={[0.16, 1.04, 0.06]} /></mesh>
      <group position={[0.11, -0.45 + c01(mark) * 0.9, 0.02]}>
        <mesh rotation-z={-Math.PI / 2} material={glow("#ffffff", 0.95)} userData={{ noClip: true }}><coneGeometry args={[0.035, 0.07, 3]} /></mesh>
        <mesh position={[0.02, 0, 0]} material={acidM(q(0.4 + 0.3 * Math.sin(f * 0.2), 10))} userData={{ noClip: true }}><sphereGeometry args={[0.03, 12, 10]} /></mesh>
      </group>
    </group>
  );
};
