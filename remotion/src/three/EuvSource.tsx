// EuvSource (2026-12-26, for v-20261226-21, how ASML's EUV light source works): the source vessel cut open toward +z,
// plasma point at the origin, the optical axis along +y. After ASML's "Light and lasers" page: molten tin droplets leave
// a droplet generator and fly across the vessel; a weak pre-pulse flattens each one into a pancake, the main CO2 pulse
// turns the pancake into a plasma that shines EUV light; a big concave multilayer collector below the plasma gathers it
// and focuses it up to the intermediate focus, where it leaves the vessel toward the scanner. The CO2 laser comes up
// from below through the hole in the collector's centre. Scene units (~metres): the vessel is 2.8 across.
//   `EuvVessel`    the vessel (shell, flanges, bolts, viewports, collector, droplet generator, catcher, exit cone,
//                  laser port, pipes, cables, stand); the light cone and rays live here too
//   `TinDrop`      one tin droplet: round liquid -> pancake -> plasma ball with sparks -> fading specks (`state` 0..3)
//   `DropStream`   the line of drops from the nozzle to the plasma point, advancing with the frame
//   `LaserPulse`   a laser beam drawn on from a start to a target, weak red pre-pulse or thick main pulse, impact flare
//   `EUV`, `euvPoint(name)`, `euvDrops(...)`  the shared layout, named points, the stream's drop positions
// Pure functions of their props (`f` frames): no clocks, no Math.random. No figures or words drawn here.
// An illustration: the drop is drawn hugely oversized, EUV light (invisible) is drawn violet, the CO2 laser red-orange.
import React, { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { glowTexture, rnd, type V3 } from "./core";
import { glow, mat } from "./Proc";
import { BevelGeometry } from "./Bevel";
import { Dots3D } from "./Face3D";
import { punch } from "./Turbofan";
import { finish } from "./materials";
import { canvasTexture } from "./textures";

const c01 = (x: number) => Math.min(1, Math.max(0, x));
const q = (x: number, n = 20) => Math.round(c01(x) * n) / n;
const frac = (x: number) => x - Math.floor(x);
const wrapPi = (a: number) => frac((a + Math.PI) / (Math.PI * 2)) * Math.PI * 2 - Math.PI;
const smooth = (a: number, b: number, x: number) => {
  const t = c01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const TAU = Math.PI * 2;
const DS = THREE.DoubleSide;
const sh = { castShadow: true, receiveShadow: true } as const;
const UP = new THREE.Vector3(0, 1, 0);
const v3 = (p: V3) => new THREE.Vector3(...p);
const addS = (a: V3, d: V3, s: number): V3 => [a[0] + d[0] * s, a[1] + d[1] * s, a[2] + d[2] * s];

// ---- layout -----------------------------------------------------------------------------------------------------------

/** EUV light's on-screen colour (violet), its hot core, the CO2 laser's pre-pulse and main-pulse colours, tin. */
export const EUV_COLORS = {
  euv: "#b48cff",
  euvHot: "#efe4ff",
  pre: "#ff2f2f",
  main: "#ff6a1a",
  tin: "#d3d7dd",
} as const;

/** The collector: an ellipsoid of revolution about y with one focus at the plasma (origin) and the other at the
 * intermediate focus (IF), so every ray from the plasma bounces to the IF. */
const IF_Y = 2.6;
const EC = IF_Y / 2, EA = 2.2, EB = Math.sqrt(EA * EA - EC * EC);
const mirrorY = (r: number) => EC - EA * Math.sqrt(Math.max(0, 1 - (r * r) / (EB * EB)));
const MIRROR_R = 1.0, HOLE_R = 0.14;

const NOZ: V3 = [-1.15, 0.3, 0];
const DLEN = Math.hypot(NOZ[0], NOZ[1]);
/** Unit direction the drops fly in (nozzle tip -> plasma point and on to the catcher). */
const DDIR: V3 = [-NOZ[0] / DLEN, -NOZ[1] / DLEN, 0];
const BACK: V3 = [-DDIR[0], -DDIR[1], 0];
const CATCH: V3 = addS([0, 0, 0], DDIR, 1.1);

/** The source's layout (scene units; plasma at the origin, optical axis +y, the cut opens +z). */
export const EUV = {
  plasma: [0, 0, 0] as V3,
  /** the droplet generator's nozzle tip and the unit direction the drops fly in */
  nozzle: NOZ,
  dropDir: DDIR,
  /** distance from the nozzle tip to the plasma point */
  dropRun: DLEN,
  /** the catcher's mouth, on the drops' line past the plasma */
  catcher: CATCH,
  /** the collector mirror: its centre (the vertex, at the hole), radius, rim height, hole radius */
  collector: [0, mirrorY(0), 0] as V3,
  collectorR: MIRROR_R,
  collectorRimY: mirrorY(MIRROR_R),
  holeR: HOLE_R,
  /** the intermediate focus, where the light leaves the vessel; `out` the top of the exit tube */
  exit: [0, IF_Y, 0] as V3,
  out: [0, 3.14, 0] as V3,
  /** the CO2 laser's window under the vessel (the beam comes up the axis from below it) */
  laserIn: [0, -2.0, 0] as V3,
  vesselR: 1.4,
  flangeY: 0.85,
  bottomY: -1.42,
  /** the stand's feet: lower the stage's floor to here (`floor={{ y: EUV.floorY }}`) */
  floorY: -2.3,
  size: { w: 4.5, h: 5.45, d: 3.0 },
};

/** Named points for cameras, labels and pointers. */
export type EuvPoint =
  | "plasma" | "nozzle" | "generator" | "heater" | "catcher" | "collector" | "collectorRim" | "hole" | "exit" | "out"
  | "laserIn" | "vessel" | "flange" | "cone" | "viewport" | "plate" | "pump" | "valve";

/** A named point on the source (scene units, plasma at the origin). */
export function euvPoint(name: EuvPoint): V3 {
  switch (name) {
    case "plasma": return [0, 0, 0];
    case "nozzle": return NOZ;
    case "generator": return addS(NOZ, BACK, 0.7);
    case "heater": return addS(NOZ, BACK, 0.72);
    case "catcher": return CATCH;
    case "collector": return EUV.collector;
    case "collectorRim": return [MIRROR_R, EUV.collectorRimY, 0];
    case "hole": return [0, mirrorY(0) - 0.05, 0];
    case "exit": return EUV.exit;
    case "out": return EUV.out;
    case "laserIn": return EUV.laserIn;
    case "vessel": return [0, 0.45, 0];
    case "flange": return [-EUV.vesselR - 0.06, EUV.flangeY, 0];
    case "cone": return [0, 1.25, 0];
    case "viewport": return polar(2.35, 0.3, 1.47);
    case "plate": return polar(-2.0, -0.55, 1.42);
    case "pump": return [2.1, -1.95, -0.8];
    case "valve": return [0, 2.7, 0];
  }
}
function polar(phi: number, y: number, r: number): V3 {
  return [Math.sin(phi) * r, y, Math.cos(phi) * r];
}

// ---- caches and shared pieces -----------------------------------------------------------------------------------------

const geos = new Map<string, THREE.BufferGeometry>();
function geo(key: string, make: () => THREE.BufferGeometry): THREE.BufferGeometry {
  let g = geos.get(key);
  if (!g) { g = make(); geos.set(key, g); }
  return g;
}
const curves = new Map<string, THREE.CatmullRomCurve3>();
function curveOf(id: string, pts: V3[]): THREE.CatmullRomCurve3 {
  let c = curves.get(id);
  if (!c) { c = new THREE.CatmullRomCurve3(pts.map(v3), false, "centripetal"); curves.set(id, c); }
  return c;
}
const mats = new Map<string, THREE.Material>();
function cached<M extends THREE.Material>(key: string, make: () => M): M {
  let m = mats.get(key) as M | undefined;
  if (!m) { m = make(); mats.set(key, m); }
  return m;
}
/** An additive light material, colour pushed past white by `hot` so bloom catches it (opacity snapped). */
function light(color: string, opacity: number, hot = 1): THREE.Material {
  const o = q(opacity), h = Math.round(hot * 10) / 10;
  return cached(`l|${color}|${o}|${h}`, () => new THREE.MeshBasicMaterial({
    color: new THREE.Color(color).multiplyScalar(h), transparent: true, opacity: o, blending: THREE.AdditiveBlending,
    depthWrite: false, toneMapped: false, side: DS, fog: false,
  }));
}
/** The collector's multilayer coating: a gold-violet iridescent mirror, glowing violet with `lit`. */
function multilayer(lit: number): THREE.Material {
  const l = q(lit, 20);
  return cached(`ml|${l}`, () => finish(new THREE.MeshPhysicalMaterial({
    color: "#cfa968", metalness: 1, roughness: 0.1, iridescence: 1, iridescenceIOR: 2.1, iridescenceThicknessRange: [260, 820],
    clearcoat: 0.6, clearcoatRoughness: 0.05, side: DS, emissive: EUV_COLORS.euv, emissiveIntensity: 0.05 + 0.85 * l,
  }), "chrome"));
}
/** Molten tin: a liquid mirror, warming violet as it becomes plasma (`heat` 0..1). */
function tinMat(heat = 0): THREE.Material {
  const h = q(heat, 20);
  return cached(`tin|${h}`, () => finish(new THREE.MeshPhysicalMaterial({
    // roughness 0.3 (was 0.07): a mirror-sharp drop showed the studio's softboxes as white glyphs; a touch of
    // roughness gives molten tin's smooth sheen and soft highlights instead (animator, v-20261226-21)
    color: EUV_COLORS.tin, metalness: 1, roughness: 0.3, clearcoat: 0.5, clearcoatRoughness: 0.2, envMapIntensity: 0.75,
    emissive: h > 0 ? EUV_COLORS.euvHot : "#000000", emissiveIntensity: h * 3,
  }), h > 0.3 ? "none" : "chrome"));
}

const unitHex = () => geo("unitHex", () => new THREE.CylinderGeometry(1, 1, 1, 6));
const unitBox = () => geo("unitBox", () => new THREE.BoxGeometry(1, 1, 1));
const unitBall = () => geo("unitBall", () => new THREE.SphereGeometry(1, 24, 16));

/** Snap the cut to 20 steps (geometry is rebuilt at most that often) and turn it into a gap angle centred on +z. */
const gapOf = (cut: number) => Math.PI * q(cut);
const inGap = (phi: number, gap: number, margin = 0.02) => gap > 0 && Math.abs(wrapPi(phi)) < gap / 2 + margin;

/** A surface of revolution about y from [radius, y] points, the +z wedge `gap` cut away. */
const Lathe: React.FC<{ id: string; pts: [number, number][]; gap?: number; material: THREE.Material; seg?: number; at?: V3; shadow?: boolean }> = ({ id, pts, gap = 0, material, seg = 96, at, shadow = true }) => {
  const gk = Math.round(gap * 1000) / 1000;
  const g = geo(`lathe|${id}|${gk}|${seg}`, () => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(Math.max(1e-4, r), y)), seg, gk / 2, TAU - gk));
  return <mesh position={at} geometry={g} material={material} {...(shadow ? sh : {})} />;
};

/** A thick solid of revolution: the `outer` and `inner` walls (both [r, y] from one end to the other), the two end
 * strips, and flat caps on the faces the cut leaves (so the wall shows its thickness). */
const Solid: React.FC<{ id: string; outer: [number, number][]; inner: [number, number][]; gap: number; out: THREE.Material; inn?: THREE.Material; cap: THREE.Material; seg?: number }> = ({ id, outer, inner, gap, out, inn, cap, seg = 96 }) => {
  const capG = geo(`cap|${id}`, () => {
    const s = new THREE.Shape();
    [...outer, ...[...inner].reverse()].forEach(([r, y], i) => (i === 0 ? s.moveTo(r, y) : s.lineTo(r, y)));
    return new THREE.ShapeGeometry(s);
  });
  const g2 = gap > 0.001 ? Math.round(gap * 1000) / 1000 : 0;
  return (
    <group>
      <Lathe id={`${id}o`} pts={outer} gap={gap} material={out} seg={seg} />
      <Lathe id={`${id}i`} pts={inner} gap={gap} material={inn ?? out} seg={seg} />
      <Lathe id={`${id}a`} pts={[inner[0]!, outer[0]!]} gap={gap} material={cap} seg={seg} />
      <Lathe id={`${id}b`} pts={[outer[outer.length - 1]!, inner[inner.length - 1]!]} gap={gap} material={cap} seg={seg} />
      {g2 > 0 && [g2 / 2, -g2 / 2].map((phi) => <mesh key={phi} rotation-y={phi - Math.PI / 2} geometry={capG} material={cap} {...sh} />)}
    </group>
  );
};

/** A horizontal ring (torus about y) at `at`, the +z wedge `gap` cut away. */
const HRing: React.FC<{ at: V3; R: number; tube: number; gap?: number; material: THREE.Material }> = ({ at, R, tube, gap = 0, material }) => {
  const arc = TAU - Math.round(gap * 1000) / 1000;
  const g = geo(`tor|${R}|${tube}|${arc.toFixed(3)}`, () => new THREE.TorusGeometry(R, tube, 10, 72, arc));
  return (
    <group position={at} rotation-y={-(Math.PI / 2 + (TAU - arc) / 2)}>
      <mesh rotation-x={Math.PI / 2} geometry={g} material={material} {...sh} />
    </group>
  );
};

/** One instanced draw of many copies of a geometry. A fixed `count` keeps the mesh mounted while the copies move. */
const Inst: React.FC<{ g: THREE.BufferGeometry; m: THREE.Material; xs: THREE.Matrix4[]; count?: number; shadow?: boolean }> = ({ g, m, xs, count, shadow = true }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  const n = count ?? xs.length;
  useLayoutEffect(() => {
    const im = ref.current;
    if (!im) return;
    const zero = new THREE.Matrix4().makeScale(0, 0, 0);
    for (let i = 0; i < n; i++) im.setMatrixAt(i, xs[i] ?? zero);
    im.instanceMatrix.needsUpdate = true;
  });
  if (n === 0) return null;
  return <instancedMesh key={n} ref={ref} args={[g, m, n]} frustumCulled={false} castShadow={shadow} receiveShadow={shadow} />;
};

/** Bolt heads round a ring: centre `at`, radius R, n bolts, the ring's axis `normal` (default +y); bolts inside the
 * +z cutaway `gap` are left out (only for rings about y). */
function boltRing(out: THREE.Matrix4[], at: V3, R: number, n: number, opt: { normal?: V3; gap?: number; s?: number } = {}): void {
  const s = opt.s ?? 0.016;
  const qn = new THREE.Quaternion();
  if (opt.normal) qn.setFromUnitVectors(UP, v3(opt.normal).normalize());
  const gap = opt.normal ? 0 : opt.gap ?? 0;
  const c = v3(at);
  for (let i = 0; i < n; i++) {
    const a = ((i + 0.5) / n) * TAU;
    if (inGap(a, gap)) continue;
    const p = new THREE.Vector3(Math.sin(a) * R, 0, Math.cos(a) * R).applyQuaternion(qn).add(c);
    out.push(new THREE.Matrix4().compose(p, qn, new THREE.Vector3(s, s * 0.9, s)));
  }
}

/** A pipe along a smooth path, with a bolted flange at each end that asks for one. */
const Pipe: React.FC<{ id: string; pts: V3[]; r: number; material: THREE.Material; flangeM?: THREE.Material; flanges?: [boolean, boolean] }> = ({ id, pts, r, material, flangeM, flanges = [true, true] }) => {
  const c = curveOf(id, pts);
  const g = geo(`tube|${id}|${r}`, () => new THREE.TubeGeometry(c, Math.max(24, Math.round(c.getLength() * 40)), r, 14, false));
  const ends = useMemo(() => [0, 1].map((u) => {
    const p = c.getPointAt(u);
    return { p: [p.x, p.y, p.z] as V3, qn: new THREE.Quaternion().setFromUnitVectors(UP, c.getTangentAt(u)) };
  }), [c]);
  const fg = geo(`flange|${r}`, () => new THREE.CylinderGeometry(r * 1.7, r * 1.7, Math.max(0.02, r * 0.4), 24));
  return (
    <group>
      <mesh geometry={g} material={material} {...sh} />
      {flangeM && ends.map((e, i) => flanges[i] && <mesh key={i} position={e.p} quaternion={e.qn} geometry={fg} material={flangeM} {...sh} />)}
    </group>
  );
};
function pipeBolts(out: THREE.Matrix4[], id: string, pts: V3[], r: number, flanges: [boolean, boolean] = [true, true]): void {
  const c = curveOf(id, pts);
  [0, 1].forEach((u, i) => {
    if (!flanges[i]) return;
    const p = c.getPointAt(u), t = c.getTangentAt(u);
    boltRing(out, [p.x, p.y, p.z], r * 1.42, Math.max(6, Math.round(r * 90)), { normal: [t.x, t.y, t.z], s: Math.max(0.008, r * 0.16) });
  });
}

/** A cylinder from a to b (radius r). */
const Seg: React.FC<{ a: V3; b: V3; r: number; material: THREE.Material; seg?: number }> = ({ a, b, r, material, seg = 12 }) => {
  const A = v3(a), B = v3(b);
  const d = B.clone().sub(A);
  const L = d.length();
  if (L < 1e-4) return null;
  const qn = new THREE.Quaternion().setFromUnitVectors(UP, d.normalize());
  const m = A.clone().add(B).multiplyScalar(0.5);
  return <mesh position={[m.x, m.y, m.z]} quaternion={qn} scale={[r, L, r]} geometry={geo(`rod${seg}`, () => new THREE.CylinderGeometry(1, 1, 1, seg, 1, true))} material={material} />;
};

/** A soft round glow (a sprite), for flares, the plasma halo and the nozzle tip. */
const Halo: React.FC<{ at?: V3; s: number; color: string; opacity: number }> = ({ at, s, color, opacity }) =>
  opacity > 0.01 && s > 1e-4 ? (
    <sprite position={at} scale={[s, s, s]}>
      <spriteMaterial map={glowTexture()} color={color} transparent opacity={q(opacity)} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} fog={false} />
    </sprite>
  ) : null;

// ---- the vessel -------------------------------------------------------------------------------------------------------

const SHELL_OUT: [number, number][] = [[0.2, -1.42], [0.6, -1.4], [1.0, -1.34], [1.28, -1.25], [1.4, -1.12], [1.4, -0.2], [1.4, 0.85], [1.0, 1.42], [0.6, 1.98], [0.26, 2.45], [0.26, 2.6]];
const SHELL_IN: [number, number][] = [[0.2, -1.36], [0.59, -1.34], [0.97, -1.28], [1.23, -1.2], [1.34, -1.09], [1.34, -0.2], [1.34, 0.83], [0.95, 1.38], [0.56, 1.95], [0.2, 2.45], [0.2, 2.6]];
const innerConeR = (y: number) => 1.34 - 0.7037 * (y - 0.83);
const rect = (r0: number, r1: number, y0: number, y1: number): { outer: [number, number][]; inner: [number, number][] } => ({
  outer: [[r1, y0], [r1, y1]],
  inner: [[r0, y0], [r0, y1]],
});
const FLANGE_MID = rect(1.39, 1.53, 0.79, 0.91);
const FLANGE_LOW = rect(1.39, 1.5, -1.17, -1.07);
const FLANGE_NECK = rect(0.2, 0.36, 2.55, 2.62);
const PORT_TUBE = { outer: [[0.2, -1.97], [0.2, -1.41]] as [number, number][], inner: [[0.15, -1.97], [0.15, -1.36]] as [number, number][] };
const PORT_FLANGE = rect(0.15, 0.3, -2.03, -1.95);
const EXIT_TUBE = { outer: [[0.2, 2.78], [0.2, 3.1]] as [number, number][], inner: [[0.16, 2.78], [0.16, 3.1]] as [number, number][] };
const EXIT_FLANGE = rect(0.16, 0.3, 3.08, 3.14);

/** The collector: front (the coating) from the hole to the rim, and the substrate behind it as a closed profile. */
const MIRROR_FRONT: [number, number][] = Array.from({ length: 33 }, (_, i) => {
  const r = HOLE_R + ((MIRROR_R - HOLE_R) * i) / 32;
  return [r, mirrorY(r)] as [number, number];
});
const MIRROR_BACK: [number, number][] = [
  ...MIRROR_FRONT.map(([r, y]) => [r, y - 0.008] as [number, number]),
  [MIRROR_R + 0.03, mirrorY(MIRROR_R) - 0.01], [MIRROR_R + 0.03, mirrorY(MIRROR_R) - 0.1],
  ...[...MIRROR_FRONT].reverse().map(([r, y]) => [r, y - 0.11] as [number, number]),
  [HOLE_R, mirrorY(HOLE_R) - 0.008],
];

const VIEWPORTS: [number, number][] = [[0.62, 0.2], [-0.62, 0.2], [2.35, 0.3], [-2.35, 0.3], [Math.PI, -0.45], [-1.25, -0.62], [1.3, -0.66]];
const SENSORS: [number, number][] = [[Math.PI - 0.55, 0.42], [Math.PI + 0.62, -0.25]];
const LEGS: number[] = [0.85, -0.85, 2.3, -2.3];

// pipes and cables outside (behind the cut plane or at the sides)
const H2_LINE: V3[] = [[1.95, -2.3, -0.55], [1.78, -1.0, -0.6], [1.62, 0.55, -0.62], [1.12, 1.48, -0.62], [0.62, 1.98, -0.44]];
const WATER_A: V3[] = [[0.55, -2.3, -1.05], [0.5, -1.75, -0.88], [0.36, -1.42, -0.5]];
const WATER_B: V3[] = [[-0.55, -2.3, -1.05], [-0.5, -1.75, -0.88], [-0.36, -1.42, -0.5]];
const VAC_LINE: V3[] = [[1.3, 0.3, -0.52], [1.82, 0.3, -0.72], [2.08, -0.25, -0.8], [2.1, -1.7, -0.8]];
const GEN_END = addS(NOZ, BACK, 1.1);
const TIN_FEED: V3[] = [[GEN_END[0] - 0.02, GEN_END[1] + 0.05, -0.02], [GEN_END[0] - 0.18, GEN_END[1] + 0.3, -0.12], [-2.15, 1.45, -0.5], [-1.5, 1.68, -0.98], [-0.9, 2.3, -0.92]];
const CABLE_A: V3[] = [[GEN_END[0] + 0.02, GEN_END[1] - 0.06, 0.06], [GEN_END[0] - 0.25, GEN_END[1] - 0.35, 0.0], [-2.1, -1.6, -0.7], [-1.85, -2.29, -0.9]];
const CABLE_B: V3[] = [[GEN_END[0] + 0.04, GEN_END[1] - 0.04, -0.06], [GEN_END[0] - 0.2, GEN_END[1] - 0.4, -0.12], [-2.02, -1.55, -0.85], [-1.7, -2.29, -1.0]];
const DRAIN: V3[] = [addS(CATCH, DDIR, 0.86), [CATCH[0] + DDIR[0] * 0.86 + 0.05, -1.4, 0.0], [1.95, -2.29, 0.05]];

/** Tin-debris vanes on the cone's inner wall (thin radial plates), the cut's wedge left out. */
function vanes(gap: number): THREE.Matrix4[] {
  const out: THREE.Matrix4[] = [];
  const y0 = 1.05, y1 = 2.25, depth = 0.06;
  const ra = innerConeR(y0) - depth / 2, rb = innerConeR(y1) - depth / 2;
  const len = Math.hypot(y1 - y0, rb - ra);
  const e = new THREE.Euler(), qq = new THREE.Quaternion();
  for (let j = 0; j < 40; j++) {
    const phi = ((j + 0.5) / 40) * TAU;
    if (inGap(phi, gap, 0.05)) continue;
    e.set(Math.atan2(rb - ra, y1 - y0), phi, 0, "YXZ");
    qq.setFromEuler(e);
    const rm = (ra + rb) / 2, ym = (y0 + y1) / 2;
    out.push(new THREE.Matrix4().compose(new THREE.Vector3(Math.sin(phi) * rm, ym, Math.cos(phi) * rm), qq, new THREE.Vector3(0.008, len, depth)));
  }
  return out;
}

/** The rays: from the plasma out to points on the collector, and from there up to the IF. */
const RAY_PHIS = [-Math.PI / 2, Math.PI / 2, 2.35, -2.35, Math.PI];
const RAY_RS = [0.36, 0.66, 0.94];
const RAY_HITS: V3[] = RAY_PHIS.flatMap((phi) => RAY_RS.map((r) => polar(phi, mirrorY(r), r)));

export type EuvVesselProps = {
  /** 0..1 the near (+z) half of the shell, flanges and front legs cut away */
  cut?: number;
  /** 0..1 the collector's coating glowing violet (it is gathering light) */
  mirrorLit?: number;
  /** 0..1 the reflected light cone from the collector up to the exit (grows up from the mirror, then the beam leaves) */
  cone?: number;
  /** 0..1 rays from the plasma fanning out to the mirror (first half), then bouncing to the exit (second half) */
  rays?: number;
  /** 0..1 the droplet generator's heater bands and nozzle tip glowing */
  nozzleGlow?: number;
  /** a plain blank plate on the shell (no words on it) */
  plate?: boolean;
  /** the dark plinth under the stand (default on) */
  base?: boolean;
  /** frame, for flicker and `hit` punches */
  f?: number;
  hit?: number[];
};

/** The EUV source vessel, plasma point at the origin, optical axis +y, cut open toward +z. */
export const EuvVessel: React.FC<EuvVesselProps> = ({ cut = 0, mirrorLit = 0, cone = 0, rays = 0, nozzleGlow = 0, plate = true, base = true, f = 0, hit }) => {
  const gap = gapOf(cut);
  const k = 1 + 0.02 * punch(f, hit);
  const ng = q(nozzleGlow);

  const shellOut = mat("brushed", "#cfd3d9", { side: DS, roughness: 0.36 });
  const shellIn = mat("brushed", "#767b84", { side: DS, roughness: 0.5 });
  const cutM = mat("brushed", "#aab0b9", { side: DS, roughness: 0.3 });
  const flangeM = mat("brushed", "#dfe2e6", { side: DS, roughness: 0.28 });
  const boltM = mat("solder", "#d9dce1");
  const darkM = mat("blackPlastic", "#2a2e36");
  const standM = mat("brushed", "#4a505a", { roughness: 0.5 });
  const pipeM = mat("aluminium", "#aeb4bd", { roughness: 0.5 });
  const waterM = mat("copper", "#c27a48");
  const cableM = mat("rubber", "#1f2126");
  const cableHot = mat("rubber", "#b8561c");
  const heaterM = mat("copper", "#c9844c", ng > 0.02 ? { emissive: "#ff6a1a", emissiveIntensity: 1.6 * ng } : undefined);
  const glassM = mat("glass", "#cfe6ff");
  const backlit = glow("#7fb4ff", 0.35);

  const bolts = useMemo(() => {
    const out: THREE.Matrix4[] = [];
    boltRing(out, [0, 0.92, 0], 1.47, 56, { gap, s: 0.02 });
    boltRing(out, [0, 0.78, 0], 1.47, 56, { gap, s: 0.02 });
    boltRing(out, [0, -1.06, 0], 1.45, 44, { gap, s: 0.018 });
    boltRing(out, [0, 2.63, 0], 0.3, 12, { gap, s: 0.014 });
    boltRing(out, [0, 3.15, 0], 0.25, 10, { gap, s: 0.013 });
    boltRing(out, [0, -2.04, 0], 0.25, 10, { gap, s: 0.013 });
    VIEWPORTS.forEach(([phi, y]) => {
      if (inGap(phi, gap, 0.16)) return;
      boltRing(out, polar(phi, y, 1.48), 0.105, 8, { normal: polar(phi, 0, 1), s: 0.012 });
    });
    boltRing(out, addS(NOZ, BACK, 0.37), 0.17, 10, { normal: BACK, s: 0.013 });
    boltRing(out, addS(NOZ, BACK, 1.11), 0.095, 6, { normal: BACK, s: 0.011 });
    boltRing(out, addS(CATCH, DDIR, 0.46), 0.15, 10, { normal: DDIR, s: 0.013 });
    pipeBolts(out, "euvVac", VAC_LINE, 0.11);
    pipeBolts(out, "euvH2", H2_LINE, 0.035, [false, true]);
    return out;
  }, [gap]);
  const vaneXs = useMemo(() => vanes(gap), [gap]);

  // the light
  const cn = q(cone);
  const rk = c01(rays);
  const rimY = mirrorY(MIRROR_R);
  const coneTop = rimY + (IF_Y - rimY) * cn;
  const coneR = MIRROR_R * (1 - cn);
  const out = q(c01((cone - 0.8) / 0.2));
  const flick = 0.9 + 0.1 * Math.sin(f * 1.3) * Math.sin(f * 0.47 + 2);

  return (
    <group scale={[k, k, k]}>
      {/* the shell: body, bottom dish and the cone up to the exit neck */}
      <Solid id="euvShell" outer={SHELL_OUT} inner={SHELL_IN} gap={gap} out={shellOut} inn={shellIn} cap={cutM} seg={112} />
      <Solid id="euvFlMid" {...FLANGE_MID} gap={gap} out={flangeM} cap={cutM} seg={112} />
      <Solid id="euvFlLow" {...FLANGE_LOW} gap={gap} out={flangeM} cap={cutM} seg={112} />
      <Solid id="euvFlNeck" {...FLANGE_NECK} gap={gap} out={flangeM} cap={cutM} seg={48} />
      <HRing at={[0, -0.2, 0]} R={1.41} tube={0.022} gap={gap} material={flangeM} />
      <HRing at={[0, 0.35, 0]} R={1.41} tube={0.015} gap={gap} material={flangeM} />
      <HRing at={[0, 1.62, 0]} R={0.86} tube={0.02} gap={gap} material={flangeM} />
      <Inst g={unitBox()} m={shellIn} xs={vaneXs} />
      {/* viewports: a boss, a window outside, a faintly lit glass inside */}
      {VIEWPORTS.map(([phi, y], i) => inGap(phi, gap, 0.16) ? null : (
        <group key={i} position={[0, y, 0]} rotation-y={phi}>
          <mesh position={[0, 0, 1.43]} rotation-x={Math.PI / 2} material={flangeM} {...sh}><cylinderGeometry args={[0.13, 0.13, 0.07, 28]} /></mesh>
          <mesh position={[0, 0, 1.467]} material={glassM}><circleGeometry args={[0.075, 28]} /></mesh>
          <mesh position={[0, 0, 1.466]} material={darkM}><ringGeometry args={[0.075, 0.09, 28]} /></mesh>
          <mesh position={[0, 0, 1.336]} rotation-y={Math.PI} material={backlit}><circleGeometry args={[0.075, 28]} /></mesh>
        </group>
      ))}
      {/* two EUV sensors on the inner back wall, looking at the plasma */}
      {SENSORS.map(([phi, y], i) => {
        const p = polar(phi, y, 1.27);
        const qn = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), v3(p).negate().normalize());
        return (
          <group key={i} position={p} quaternion={qn}>
            <mesh material={darkM} {...sh}><BevelGeometry args={[0.11, 0.11, 0.13]} radius={0.013} /></mesh>
            <mesh position={[0, 0, 0.07]} rotation-x={Math.PI / 2} material={flangeM}><cylinderGeometry args={[0.03, 0.035, 0.03, 18]} /></mesh>
            <mesh position={[0, 0, 0.087]} material={glow("#7fe0ff", 0.8)}><circleGeometry args={[0.02, 16]} /></mesh>
          </group>
        );
      })}
      {/* the plain plate */}
      {plate && !inGap(-2.0, gap, 0.3) && (
        <group position={[0, -0.55, 0]} rotation-y={-2.0}>
          <mesh position={[0, 0, 1.408]} material={mat("brushed", "#e4e6ea", { roughness: 0.25 })}><boxGeometry args={[0.46, 0.26, 0.012]} /></mesh>
          {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sy], i) => (
            <mesh key={i} position={[sx! * 0.2, sy! * 0.1, 1.416]} rotation-x={Math.PI / 2} material={boltM}><cylinderGeometry args={[0.009, 0.009, 0.006, 10]} /></mesh>
          ))}
        </group>
      )}

      {/* the collector: multilayer coating, substrate, rim ring, hydrogen ring round the hole, struts and water lines */}
      <Lathe id="euvMirror" pts={MIRROR_FRONT} material={multilayer(mirrorLit)} seg={128} />
      <Lathe id="euvMirrorBack" pts={MIRROR_BACK} material={mat("brushed", "#8c929b", { side: DS, roughness: 0.4 })} seg={128} />
      <HRing at={[0, rimY - 0.05, 0]} R={MIRROR_R + 0.04} tube={0.035} material={mat("brushed", "#c3c8cf", { roughness: 0.3 })} />
      <HRing at={[0, mirrorY(HOLE_R) + 0.005, 0]} R={HOLE_R + 0.025} tube={0.014} material={mat("brushed", "#dfe2e6", { roughness: 0.25 })} />
      <Lathe id="euvHole" pts={[[HOLE_R - 0.005, mirrorY(HOLE_R) - 0.12], [HOLE_R - 0.005, mirrorY(HOLE_R) + 0.002]]} material={darkM} seg={40} />
      {[Math.PI, Math.PI - 1.05, Math.PI + 1.05].map((phi, i) => (
        <Seg key={i} a={polar(phi, mirrorY(0.72) - 0.1, 0.72)} b={polar(phi, -1.31, 0.95)} r={0.035} material={standM} />
      ))}
      {[Math.PI - 0.5, Math.PI + 0.5].map((phi, i) => (
        <Seg key={i} a={polar(phi, mirrorY(0.45) - 0.11, 0.45)} b={polar(phi, -1.35, 0.5)} r={0.018} material={waterM} />
      ))}
      {mirrorLit > 0.05 && <pointLight position={[0, rimY + 0.2, 0.2]} intensity={2.5 * q(mirrorLit)} distance={2.4} color={EUV_COLORS.euv} />}

      {/* the droplet generator on the upper -x wall: tip, nozzle, wall boss and flange, bellows, barrel with heater bands, end cap */}
      <group position={NOZ} quaternion={new THREE.Quaternion().setFromUnitVectors(UP, v3(BACK))}>
        <mesh position={[0, 0.05, 0]} material={mat("brushed", "#d9dce1", { roughness: 0.2 })} {...sh}><cylinderGeometry args={[0.045, 0.012, 0.1, 24]} /></mesh>
        <mesh position={[0, 0.18, 0]} material={mat("brushed", "#b9bec6", { roughness: 0.3 })} {...sh}><cylinderGeometry args={[0.055, 0.05, 0.16, 24]} /></mesh>
        <mesh position={[0, 0.29, 0]} material={flangeM} {...sh}><cylinderGeometry args={[0.14, 0.14, 0.12, 32]} /></mesh>
        <mesh position={[0, 0.37, 0]} material={flangeM} {...sh}><cylinderGeometry args={[0.2, 0.2, 0.04, 36]} /></mesh>
        {[0.4, 0.425, 0.45].map((y) => <mesh key={y} position={[0, y, 0]} rotation-x={Math.PI / 2} material={pipeM}><torusGeometry args={[0.1, 0.014, 8, 28]} /></mesh>)}
        <mesh position={[0, 0.74, 0]} material={mat("brushed", "#9aa1ab", { roughness: 0.36 })} {...sh}><cylinderGeometry args={[0.095, 0.095, 0.56, 32]} /></mesh>
        {[0.57, 0.73, 0.89].map((y) => <mesh key={y} position={[0, y, 0]} material={heaterM} {...sh}><cylinderGeometry args={[0.106, 0.106, 0.07, 32]} /></mesh>)}
        <mesh position={[0, 1.06, 0]} material={flangeM} {...sh}><cylinderGeometry args={[0.125, 0.125, 0.08, 32]} /></mesh>
        <mesh position={[0.12, 0.5, 0]} material={darkM} {...sh}><BevelGeometry args={[0.08, 0.12, 0.09]} radius={0.01} /></mesh>
        <mesh position={[-0.11, 0.66, 0.0]} material={darkM} {...sh}><BevelGeometry args={[0.06, 0.2, 0.07]} radius={0.008} /></mesh>
        {ng > 0.02 && <mesh position={[0, 0.0, 0]} material={glow("#ffb070", 0.95)}><sphereGeometry args={[0.014, 14, 10]} /></mesh>}
      </group>
      <Halo at={NOZ} s={0.18 * ng} color="#ff9a50" opacity={0.8 * ng} />
      {ng > 0.05 && <pointLight position={addS(NOZ, DDIR, 0.06)} intensity={0.6 * ng} distance={0.7} color="#ff9a50" />}
      <Pipe id="euvTin" pts={TIN_FEED} r={0.022} material={pipeM} flangeM={flangeM} flanges={[false, true]} />
      <Pipe id="euvCabA" pts={CABLE_A} r={0.016} material={cableM} />
      <Pipe id="euvCabB" pts={CABLE_B} r={0.013} material={cableHot} />

      {/* the droplet catcher opposite: funnel, tube, wall boss and flange, pot with heater band, drain */}
      <group position={CATCH} quaternion={new THREE.Quaternion().setFromUnitVectors(UP, v3(DDIR))}>
        <mesh position={[0, 0.06, 0]} material={mat("brushed", "#c9cdd3", { side: DS, roughness: 0.28 })} {...sh}><cylinderGeometry args={[0.045, 0.085, 0.12, 28, 1, true]} /></mesh>
        <mesh position={[0, 0.002, 0]} rotation-x={Math.PI / 2} material={flangeM}><torusGeometry args={[0.085, 0.008, 8, 28]} /></mesh>
        <mesh position={[0, 0.27, 0]} material={mat("brushed", "#a6acb5", { roughness: 0.32 })} {...sh}><cylinderGeometry args={[0.045, 0.045, 0.3, 20]} /></mesh>
        <mesh position={[0, 0.39, 0]} material={flangeM} {...sh}><cylinderGeometry args={[0.13, 0.13, 0.1, 32]} /></mesh>
        <mesh position={[0, 0.46, 0]} material={flangeM} {...sh}><cylinderGeometry args={[0.18, 0.18, 0.04, 36]} /></mesh>
        <mesh position={[0, 0.66, 0]} material={mat("brushed", "#9aa1ab", { roughness: 0.36 })} {...sh}><cylinderGeometry args={[0.15, 0.15, 0.36, 32]} /></mesh>
        <mesh position={[0, 0.66, 0]} material={heaterM} {...sh}><cylinderGeometry args={[0.158, 0.158, 0.06, 32]} /></mesh>
        <mesh position={[0, 0.86, 0]} material={flangeM} {...sh}><cylinderGeometry args={[0.165, 0.165, 0.04, 32]} /></mesh>
      </group>
      <Pipe id="euvDrain" pts={DRAIN} r={0.02} material={pipeM} />

      {/* the exit: intermediate-focus aperture, gate valve, exit tube */}
      <mesh position={[0, IF_Y + 0.003, 0]} rotation-x={-Math.PI / 2} material={cn > 0.05 ? glow(EUV_COLORS.euv, q(0.3 + 0.6 * cn)) : darkM}><ringGeometry args={[0.1, 0.19, 40]} /></mesh>
      <mesh position={[0, 2.705, -0.14]} material={mat("brushed", "#9ca3ad", { roughness: 0.36 })} {...sh}><BevelGeometry args={[0.86, 0.16, 0.28]} radius={0.019} /></mesh>
      {cut < 0.5 && <mesh position={[0, 2.705, 0.14]} material={mat("brushed", "#9ca3ad", { roughness: 0.36 })} {...sh}><BevelGeometry args={[0.86, 0.16, 0.28]} radius={0.019} /></mesh>}
      <mesh position={[0.56, 2.705, 0]} rotation-z={Math.PI / 2} material={darkM} {...sh}><cylinderGeometry args={[0.06, 0.06, 0.26, 20]} /></mesh>
      <Solid id="euvExit" {...EXIT_TUBE} gap={gap} out={shellOut} inn={shellIn} cap={cutM} seg={48} />
      <Solid id="euvExitFl" {...EXIT_FLANGE} gap={gap} out={flangeM} cap={cutM} seg={48} />

      {/* the CO2 laser's port under the collector: tube, flange, window */}
      <Solid id="euvPort" {...PORT_TUBE} gap={gap} out={shellOut} inn={shellIn} cap={cutM} seg={48} />
      <Solid id="euvPortFl" {...PORT_FLANGE} gap={gap} out={flangeM} cap={cutM} seg={48} />
      <mesh position={[0, -2.0, 0]} rotation-x={-Math.PI / 2} material={glassM}><circleGeometry args={[0.15, 32]} /></mesh>

      {/* outside: vacuum line to a pump, hydrogen line, collector cooling water */}
      <Pipe id="euvVac" pts={VAC_LINE} r={0.11} material={pipeM} flangeM={flangeM} />
      <mesh position={[2.1, -1.95, -0.8]} material={mat("brushed", "#c6cbd2", { roughness: 0.3 })} {...sh}><cylinderGeometry args={[0.2, 0.2, 0.42, 32]} /></mesh>
      <mesh position={[2.1, -1.72, -0.8]} material={flangeM} {...sh}><cylinderGeometry args={[0.23, 0.23, 0.04, 32]} /></mesh>
      <mesh position={[2.1, -2.23, -0.8]} material={darkM} {...sh}><BevelGeometry args={[0.5, 0.14, 0.5]} radius={0.017} /></mesh>
      <Pipe id="euvH2" pts={H2_LINE} r={0.035} material={pipeM} flangeM={flangeM} flanges={[false, true]} />
      <Pipe id="euvWaterA" pts={WATER_A} r={0.022} material={waterM} />
      <Pipe id="euvWaterB" pts={WATER_B} r={0.022} material={waterM} />

      {/* the stand: four legs and feet (the front two go with the cut), a plinth */}
      {LEGS.map((phi, i) => (cut >= 0.5 && Math.abs(phi) < 1.5) ? null : (
        <group key={i}>
          <mesh position={polar(phi, -1.73, 1.32)} rotation-y={phi} material={standM} {...sh}><BevelGeometry args={[0.13, 1.12, 0.13]} radius={0.016} /></mesh>
          <mesh position={polar(phi, -2.27, 1.32)} rotation-y={phi} material={standM} {...sh}><BevelGeometry args={[0.26, 0.06, 0.26]} radius={0.008} /></mesh>
          <mesh position={polar(phi, -1.2, 1.36)} rotation-y={phi} material={standM} {...sh}><BevelGeometry args={[0.18, 0.1, 0.16]} radius={0.012} /></mesh>
        </group>
      ))}
      {base && <mesh position={[0, EUV.floorY - 0.04, -0.2]} material={mat("ceramic", "#2a2f38")} receiveShadow><BevelGeometry args={[5.0, 0.08, 3.2]} radius={0.03} /></mesh>}

      <Inst g={unitHex()} m={boltM} xs={bolts} />
      {cut > 0.05 && <pointLight position={[0.2, 0.8, 0.9]} intensity={1.4 * q(cut)} distance={3.2} color="#cfdcff" />}

      {/* the reflected light cone, mirror to exit, and the beam leaving the IF */}
      {cn > 0.02 && (
        <group>
          <Lathe id={`euvCone${cn}`} pts={[[MIRROR_R * 0.98, rimY + 0.01], [coneR, coneTop]]} material={light(EUV_COLORS.euv, 0.1 * cn * flick, 1.5)} seg={72} shadow={false} />
          <Lathe id={`euvConeIn${cn}`} pts={[[MIRROR_R * 0.5, mirrorY(0.5) + 0.01], [coneR * 0.5, rimY + (coneTop - rimY)]]} material={light(EUV_COLORS.euvHot, 0.07 * cn * flick, 1.3)} seg={48} shadow={false} />
          {out > 0.02 && <Lathe id="euvOut" pts={[[0.005, IF_Y], [0.15, 3.25]]} material={light(EUV_COLORS.euv, 0.45 * out, 2)} seg={40} shadow={false} />}
          {out > 0.02 && <Halo at={EUV.exit} s={0.5 * out} color={EUV_COLORS.euv} opacity={0.8 * out} />}
        </group>
      )}
      {/* the rays: out from the plasma to the mirror, then up to the IF */}
      {rk > 0.01 && RAY_HITS.map((h, i) => {
        const a = c01(rk * 2), b = c01(rk * 2 - 1);
        const m = light(EUV_COLORS.euvHot, 0.75, 2.2);
        return (
          <group key={i}>
            <Seg a={[0, 0, 0]} b={[h[0] * a, h[1] * a, h[2] * a]} r={0.007} material={m} seg={6} />
            {b > 0.01 && <Seg a={h} b={[h[0] + (0 - h[0]) * b, h[1] + (IF_Y - h[1]) * b, h[2] + (0 - h[2]) * b]} r={0.007} material={light(EUV_COLORS.euv, 0.8, 2)} seg={6} />}
          </group>
        );
      })}
    </group>
  );
};

// ---- the droplet ------------------------------------------------------------------------------------------------------

/** A unit sphere with one morph target: the flattened pancake (wide, thin, a slightly thicker crinkled rim). */
function dropGeometry(seed: string): THREE.BufferGeometry {
  return geo(`drop|${seed}`, () => {
    const g = new THREE.SphereGeometry(1, 96, 56);
    const p = g.attributes.position as THREE.BufferAttribute;
    const a = rnd(seed, 1) * TAU, b = rnd(seed, 2) * TAU, c = rnd(seed, 3) * TAU, d = rnd(seed, 4) * TAU;
    const flat = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      const rho = Math.hypot(x, z);
      const th = Math.atan2(z, x);
      const R = 2.7 * (1 + 0.045 * Math.sin(7 * th + a) + 0.03 * Math.sin(13 * th + b) + 0.012 * Math.sin(19 * th + c));
      const rr = R * Math.pow(rho, 0.6);
      const rim = smooth(0.75, 0.97, rho);
      const yy = y * (0.13 + 0.22 * rim) + 0.05 * Math.sin(9 * th + d) * Math.pow(rho, 6);
      const s = rho > 1e-6 ? rr / rho : 0;
      flat[i * 3] = x * s; flat[i * 3 + 1] = yy; flat[i * 3 + 2] = z * s;
    }
    const tmp = new THREE.BufferGeometry();
    tmp.setIndex(g.index);
    tmp.setAttribute("position", new THREE.BufferAttribute(flat, 3));
    tmp.computeVertexNormals();
    g.morphAttributes.position = [new THREE.BufferAttribute(flat, 3)];
    g.morphAttributes.normal = [tmp.attributes.normal as THREE.BufferAttribute];
    g.morphTargetsRelative = false;
    return g;
  });
}

export type TinDropProps = {
  /** 0 round liquid; 0..1 squashing into the pancake (1 flat); 1..2 bursting into plasma (2 a blazing violet-white
   * ball with sparks); 2..3 the plasma fading to drifting specks (3 gone) */
  state: number;
  /** the round drop's radius (scene units; the pancake is ~2.7× wider, the burst reaches ~10×) */
  size?: number;
  /** where it is (default the plasma point) */
  at?: V3;
  /** its rotation: a number tilts it about x (0: the pancake lies flat in x-z, seen edge-on from +z, facing the laser
   * coming up +y; π/2: face-on to a +z camera), or an euler [x, y, z] */
  face?: number | V3;
  /** frame, for the liquid wobble and the plasma flicker (default 0: a still seeded shape) */
  f?: number;
  seed?: string;
  /** the plasma's point light on the mirror and walls (default on) */
  light?: boolean;
};

/** One tin droplet through the pre-pulse and the main pulse. */
export const TinDrop: React.FC<TinDropProps> = ({ state, size = 0.05, at = [0, 0, 0], face = 0, f = 0, seed = "tin", light: lamp = true }) => {
  const s = Math.max(0, Math.min(3, state));
  const squash = c01(s);
  const e = c01(s - 1); // the burst
  const g = c01(s - 2); // the fade
  const rot: V3 = typeof face === "number" ? [face, 0, 0] : face;
  const ph = rnd(seed, 9) * TAU;
  const wob = 0.055 * (1 - squash) * (1 - e);
  const wx = 1 + wob * Math.sin(f * 0.83 + ph), wy = 1 - wob * Math.sin(f * 0.83 + ph + 0.7), wz = 1 + wob * Math.sin(f * 0.61 + ph * 1.7);
  const ease = 1 - Math.pow(1 - e, 2.2);
  // the disc grows a little and shrinks into the ball as it bursts; gone by e = 0.45
  const discS = e < 0.45 ? 1 + 0.25 * e - (e / 0.45) * 0.9 : 0;
  const bright = Math.min(1, e / 0.12) * (1 - g);
  const flick = 1 + 0.08 * Math.sin(f * 2.3 + ph) * Math.sin(f * 0.9 + 1.3);
  const coreR = size * (0.45 + 0.8 * ease) * (1 - 0.7 * g) * flick;
  const geom = dropGeometry(seed);
  const ref = useRef<THREE.Mesh>(null);
  useLayoutEffect(() => {
    const m = ref.current;
    if (!m) return;
    if (!m.morphTargetInfluences) m.updateMorphTargets();
    if (m.morphTargetInfluences) m.morphTargetInfluences[0] = squash;
  });

  const sparks = useMemo(() => Array.from({ length: 96 }, (_, i) => {
    const u = rnd(seed, 100 + i) * 2 - 1, a = rnd(seed, 200 + i) * TAU;
    const r = Math.sqrt(1 - u * u);
    // flatter spray: the burst comes off the pancake's rim more than its faces
    return { dir: [Math.cos(a) * r, u * 0.55, Math.sin(a) * r] as V3, v: 0.55 + 0.9 * rnd(seed, 300 + i) };
  }), [seed]);
  const specks = useMemo(() => Array.from({ length: 90 }, (_, i) => {
    const u = rnd(seed, 400 + i) * 2 - 1, a = rnd(seed, 500 + i) * TAU;
    const r = Math.sqrt(1 - u * u);
    return { dir: [Math.cos(a) * r, u, Math.sin(a) * r] as V3, v: 0.25 + 0.6 * rnd(seed, 600 + i) };
  }), [seed]);
  const t = c01((s - 1) / 2); // over the whole burst and fade
  const spread = 1 - Math.pow(1 - t, 2.4);
  const sparkPts = e > 0.02 ? sparks.map(({ dir, v }) => addS([0, 0, 0], dir, size * (1.2 + 9 * spread * v))) : [];
  const speckPts = e > 0.4 ? specks.map(({ dir, v }) => addS([0, 0, 0], dir, size * (1.0 + 5.5 * spread * v))) : [];
  const sparkCols = ["#ffffff", "#d9c2ff", "#b48cff", "#ffd0f4"];

  return (
    <group position={at}>
      <group rotation={rot}>
        {discS > 0.01 && (
          <mesh key={seed} ref={ref} args={[geom, tinMat(c01(e * 3))]} material={tinMat(c01(e * 3))} morphTargetInfluences={[squash]} scale={[size * wx * discS, size * wy * discS, size * wz * discS]} {...sh} />
        )}
      </group>
      {e > 0.01 && g < 0.99 && (
        <group>
          <mesh scale={[coreR, coreR, coreR]} geometry={unitBall()} material={light(EUV_COLORS.euvHot, bright, 3)} />
          <Halo s={coreR * 3.2} color={EUV_COLORS.euvHot} opacity={0.9 * bright} />
          <Halo s={coreR * 6.5} color={EUV_COLORS.euv} opacity={0.85 * bright} />
          <Halo s={size * (3 + 8 * ease) * (1 - 0.4 * g)} color="#7a4dff" opacity={0.6 * bright} />
        </group>
      )}
      {sparkPts.length > 0 && <Dots3D points={sparkPts} colors={sparkPts.map((_, i) => sparkCols[i % sparkCols.length]!)} size={size * 0.5} bright={2.4 * (1 - 0.6 * g)} opacity={1 - g} />}
      {speckPts.length > 0 && <Dots3D points={speckPts} color="#b9a8d8" size={size * 0.22} bright={1.4} opacity={c01((e - 0.4) / 0.3) * (1 - g)} />}
      {lamp && bright > 0.02 && <pointLight intensity={9 * bright} distance={4} decay={1.6} color={EUV_COLORS.euv} />}
    </group>
  );
};

// ---- the inner liner

/** (added for v-20261226-21's close shots) The vessel's inner liner on its back half (the side every close shot looks at): bolted steel panels with seams,
 * rivets and the hydrogen inlet slots, so a close shot's background reads as the inside of a machine. */
const linerTex = () => canvasTexture("v2621-liner", 1024, 512, (g) => {
  g.fillStyle = "#5c626c";
  g.fillRect(0, 0, 1024, 512);
  const cols = 12, rows = 4, cw = 1024 / cols, rh = 512 / rows;
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
    const v = Math.round(84 + 26 * rnd("liner", i * 7 + j));
    g.fillStyle = `rgb(${v},${v + 4},${v + 10})`;
    g.fillRect(i * cw + 3, j * rh + 3, cw - 6, rh - 6);
    g.fillStyle = "rgba(20,22,28,0.85)";
    for (const [x, y] of [[10, 10], [cw - 10, 10], [10, rh - 10], [cw - 10, rh - 10]] as const) {
      g.beginPath(); g.arc(i * cw + x, j * rh + y, 4.5, 0, Math.PI * 2); g.fill();
    }
    if ((i + j) % 3 === 0) {
      g.fillStyle = "rgba(15,17,22,0.9)";
      for (let k = 0; k < 5; k++) g.fillRect(i * cw + 18 + k * ((cw - 36) / 5), j * rh + rh * 0.42, (cw - 36) / 5 - 8, 14);
    }
    g.fillStyle = "rgba(255,255,255,0.06)";
    g.fillRect(i * cw + 3, j * rh + 3, cw - 6, 5);
  }
  g.strokeStyle = "rgba(255,255,255,0.05)";
  for (let k = 0; k < 400; k++) {
    const x = rnd("scr", k) * 1024, y = rnd("scr", k + 999) * 512;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + 30 * (rnd("scr", k + 3) - 0.5), y + 6 * (rnd("scr", k + 5) - 0.5)); g.stroke();
  }
});
let linerMat: THREE.MeshStandardMaterial | null = null;
export const EuvLiner: React.FC = () => {
  if (!linerMat) linerMat = finish(new THREE.MeshStandardMaterial({ map: linerTex(), metalness: 0.55, roughness: 0.5, side: THREE.BackSide }), "metal");
  return (
    <mesh position={[0, -0.06, 0]} material={linerMat} receiveShadow>
      <cylinderGeometry args={[1.335, 1.335, 1.7, 96, 1, true, Math.PI * 0.55, Math.PI * 0.9]} />
    </mesh>
  );
};

// ---- the stream of drops ----------------------------------------------------------------------------------------------

export type DropStreamProps = {
  f: number;
  /** where the drops leave (default the nozzle tip) and the point they fly through (default the plasma point) */
  from?: V3;
  to?: V3;
  /** scene units a frame (illustration speed) and the gap between drops */
  speed?: number;
  spacing?: number;
  /** drop radius */
  size?: number;
  /** 0..1 a pale motion streak behind each drop */
  streak?: number;
  /** how far past `to` the drops go on, shrinking away over that distance (0: each vanishes at `to`, as when the laser
   * takes it; `EUV.catcher` is 1.1 past the plasma) */
  fade?: number;
  /** no stream drop within this distance of `to` (room for a TinDrop drawn there) */
  clear?: number;
  /** 0..1 how much of the stream shows, from the nozzle out (draws it on) */
  k?: number;
};

/** Where each drop of a stream is this frame: position, its distance from `from`, its scale 0..1 (drops grow out of
 * the nozzle and shrink past `to`). */
export function euvDrops(p: Omit<DropStreamProps, "streak">): { at: V3; s: number; d: number }[] {
  const { f, from = NOZ, to = [0, 0, 0], speed = 0.03, spacing = 0.22, fade = 0, clear = 0, k = 1 } = p;
  const A = v3(from), B = v3(to);
  const L = A.distanceTo(B);
  const dir = B.clone().sub(A).normalize();
  const end = L + Math.max(0, fade);
  const ph = ((f * speed) % spacing + spacing) % spacing;
  const out: { at: V3; s: number; d: number }[] = [];
  for (let d = ph; d <= end + 1e-6; d += spacing) {
    if (d > end * c01(k)) break;
    if (clear > 0 && Math.abs(d - L) < clear) continue;
    let s = Math.min(1, d / (spacing * 0.5));
    if (d > L) s *= fade > 0 ? 1 - (d - L) / fade : 0;
    if (s <= 0.01) continue;
    const at = A.clone().addScaledVector(dir, d);
    out.push({ at: [at.x, at.y, at.z], s, d });
  }
  return out;
}

/** The line of tin drops from the nozzle to the plasma point. */
export const DropStream: React.FC<DropStreamProps> = (p) => {
  const { from = NOZ, to = [0, 0, 0], spacing = 0.22, size = 0.03, streak = 0, fade = 0 } = p;
  const drops = euvDrops(p);
  const dir = v3(to).sub(v3(from)).normalize();
  const qn = new THREE.Quaternion().setFromUnitVectors(UP, dir);
  const max = Math.ceil((v3(from).distanceTo(v3(to)) + Math.max(0, fade)) / spacing) + 2;
  const xs = drops.map(({ at, s }) => new THREE.Matrix4().compose(v3(at), qn, new THREE.Vector3(size * s, size * s * (1 + 0.25 * streak), size * s)));
  const st = q(streak);
  const len = size * (1 + 7 * st);
  const tails = st > 0.02 ? drops.map(({ at, s }) => new THREE.Matrix4().compose(v3(at).addScaledVector(dir, -len * 0.5 * s), qn, new THREE.Vector3(size * 0.75 * s, len * s, size * 0.75 * s))) : [];
  return (
    <group>
      <Inst g={unitBall()} m={tinMat(0)} xs={xs} count={max} />
      {st > 0.02 && <Inst g={unitBall()} m={light("#dfe6ff", 0.22 * st, 1)} xs={tails} count={max} shadow={false} />}
    </group>
  );
};

// ---- the laser --------------------------------------------------------------------------------------------------------

export type LaserPulseProps = {
  from: V3;
  to: V3;
  /** 0..1 the pulse travels from `from` and reaches `to` at 1 (the flare bursts there); 1..2 the beam and flare fade */
  k: number;
  /** 0..1: 0 a thin dim red pre-pulse, 1 the thick bright orange-red main pulse */
  power?: number;
  /** override the beam's colour */
  color?: string;
  /** the impact flare at `to` (default on) */
  flare?: boolean;
  /** frame, for the flicker */
  f?: number;
};

const mixHex = (a: string, b: string, t: number) => "#" + new THREE.Color(a).lerp(new THREE.Color(b), c01(t)).getHexString();

/** A laser pulse from a start point to its target. */
export const LaserPulse: React.FC<LaserPulseProps> = ({ from, to, k, power = 1, color, flare = true, f = 0 }) => {
  if (k <= 0.005) return null;
  const pw = q(power, 10);
  const col = color ?? mixHex(EUV_COLORS.pre, EUV_COLORS.main, pw);
  const core = mixHex(col, "#fff1e0", 0.35 + 0.4 * pw);
  const draw = c01(k);
  const fadeK = 1 - c01(k - 1);
  const flick = 1 + 0.06 * Math.sin(f * 2.1) * Math.sin(f * 0.7 + 0.4);
  const r = (0.007 + 0.026 * pw) * flick;
  const A = v3(from), B = v3(to);
  const tip = A.clone().lerp(B, draw);
  const tipV: V3 = [tip.x, tip.y, tip.z];
  const fl = flare ? (k < 0.94 ? 0 : k <= 1 ? (k - 0.94) / 0.06 : 1 - c01((k - 1) / 0.7)) : 0;
  const op = (0.55 + 0.45 * pw) * fadeK;
  return (
    <group>
      <Seg a={from} b={tipV} r={r * 0.45} material={light(core, op, 2.6)} />
      <Seg a={from} b={tipV} r={r} material={light(col, 0.55 * op, 2)} />
      <Seg a={from} b={tipV} r={r * 2.6} material={light(col, 0.16 * op, 1.5)} />
      {draw < 1 && <Halo at={tipV} s={r * 9} color={core} opacity={0.9 * fadeK} />}
      {fl > 0.01 && (
        <group position={to}>
          <mesh scale={r * (1.6 + 2.4 * fl)} geometry={unitBall()} material={light(core, fl, 3)} />
          <Halo s={(0.12 + 0.45 * pw) * fl} color={col} opacity={0.95 * fl} />
          <Halo s={(0.05 + 0.18 * pw) * fl} color="#fff4e6" opacity={fl} />
          <pointLight intensity={(1.5 + 5 * pw) * fl} distance={1.8} color={col} />
        </group>
      )}
    </group>
  );
};

/** The CO2 laser's path into the vessel: up the axis from under the port window to the plasma point. */
export const LASER_PATH: { from: V3; to: V3 } = { from: [0, -2.27, 0], to: [0, 0, 0] };

const EUV_SOURCE = { EUV, euvPoint, euvDrops, LASER_PATH };
export default EUV_SOURCE;
