// Selectric (2026-12-27, for v-20261227-22, how IBM's Selectric types with one spinning ball instead of typebars): the
// IBM Selectric Model I electric typewriter of 1961, in centimetres, after IBM's own product photos and service manuals:
// one rounded painted cover over a wide base; the keyboard of sculpted keys on a sloping deck in front; behind it an open
// well across the whole width where the carrier rides a round rail and a print shaft, carrying the type element (the
// "golf ball", 88 raised characters in 4 bands of 22) on a tilt yoke and a rotate post, with the ribbon cartridge under
// it and the ribbon fed up through two guides in front of the ball; the fixed rubber platen at the back of the well,
// knobs out through the side cheeks, a paper bail with rollers, a paper table behind and the paper scale in front; the
// two steel tapes (tilt and rotate) that run along the well from the carrier to the selection linkage (whiffletree) on
// the right; inside (with `see`): motor, belt, cycle shaft with cams, the keylevers. Also the older typebar machine it
// replaced: a half-circle basket of typebars that swing up to one strike point, and a carriage that slides.
//
// Frame (centimetres; `SELECTRIC.S` world units per cm, every exported point is already in world units): the machine
// stands on y = 0, its front (keyboard) toward +z, width along x, centred on x = 0. The ball's printing face looks
// toward -z (at the platen). The type ball alone (`TypeBall`) is centred on its own origin, axis +y, printing face -z.
//
//   `TypeBall`         the type element alone (props below); `ballChar`, `ballSpot`, `ballAim`, `BALL` (rows, columns, sizes)
//   `Selectric`        the whole typewriter (props below); `SELECTRIC` layout, `selectricPoint(name, opts)` named points,
//                      `charCarrierX(i)` the carrierX that puts the ball over character i of the line, `keyIndex(ch)`
//   `TypebarMachine`   the older manual typebar typewriter; `TYPEBAR` layout, `typebarPoint(name, opts)`, `typebarTip(i, s)`
// Pure functions of their props: no clocks, no Math.random (seeded `rnd` only). The letters on the ball, the keys and
// the paper are glyph shapes drawn from the Helvetiker outline font that ships with three.js; no figure is drawn here.
import React, { useLayoutEffect, useRef } from "react";
import * as THREE from "three";
import { Font } from "three-stdlib";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import helvetikerBold from "three/examples/fonts/helvetiker_bold.typeface.json";
import { rnd, type V3 } from "./core";
import { glow, mat, xray } from "./Proc";
import { BevelGeometry, bevelBoxGeometry, bevelExtrude } from "./Bevel";
import { brushedAluminium, chrome, finish, glass, paintedMetal, plastic, rubber, steel } from "./materials";
import { punch } from "./Turbofan";

type Group = React.JSX.IntrinsicElements["group"];
type P2 = [number, number];
const TAU = Math.PI * 2;
const DEG = Math.PI / 180;
const c01 = (x: number) => Math.min(1, Math.max(0, x));
const q = (x: number, n = 10) => Math.round(c01(x) * n) / n;
const sh = { castShadow: true, receiveShadow: true } as const;
const S = 0.1;

// ---------------------------------------------------------------------------------------------------------------
// caches and small shared parts

const geos = new Map<string, THREE.BufferGeometry>();
function geo(key: string, make: () => THREE.BufferGeometry): THREE.BufferGeometry {
  let g = geos.get(key);
  if (!g) { g = make(); geos.set(key, g); }
  return g;
}
const mats = new Map<string, THREE.Material>();
function own(key: string, make: () => THREE.Material): THREE.Material {
  let m = mats.get(key);
  if (!m) { m = make(); mats.set(key, m); }
  return m;
}

/** a see-through copy of a surface (opacity snapped to tenths) */
const faded = (color: string, see: number) =>
  mat("white", color, { metalness: 0, roughness: 0.45, transparent: true, opacity: Math.max(0.05, 1 - 0.92 * q(see)), depthWrite: false });

/** An outer part: solid, or with `see` a faded copy under an x-ray rim. */
const Shell: React.FC<{ see: number; base: THREE.Material; color: string; geometry: THREE.BufferGeometry; position?: V3; rotation?: V3; xr?: string }> = ({
  see, base, color, geometry, position, rotation, xr = "#9fd0ff",
}) => {
  const s = q(see);
  return (
    <group position={position} rotation={rotation}>
      <mesh geometry={geometry} material={s > 0 ? faded(color, s) : base} castShadow={s < 0.5} receiveShadow />
      {s > 0 && <mesh geometry={geometry} material={xray(xr, Math.round((0.35 + 0.5 * s) * 10) / 10)} userData={{ noClip: true }} />}
    </group>
  );
};

/** A bevelled box (cm). */
const BBox: React.FC<{ args: V3; position?: V3; material: THREE.Material; radius?: number; rotation?: V3 }> = ({ args, position, material, radius, rotation }) => (
  <mesh position={position} rotation={rotation} material={material} {...sh}><BevelGeometry args={args} radius={radius} /></mesh>
);

/** A cylinder from a to b (cm). */
const Seg: React.FC<{ a: V3; b: V3; r: number; material: THREE.Material; seg?: number; cast?: boolean }> = ({ a, b, r, material, seg = 12, cast = true }) => {
  const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const len = d.length() || 1e-4;
  const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  return (
    <mesh position={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]} quaternion={quat} material={material} castShadow={cast} receiveShadow={cast}>
      <cylinderGeometry args={[r, r, len, seg]} />
    </mesh>
  );
};

/** A thin flat strip from a to b (cm): `w` wide across, its width turned toward `up` (a ribbon, a steel tape). */
function bandMatrix(a: V3, b: V3, up: V3 = [0, 1, 0]): THREE.Matrix4 {
  const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const len = d.length() || 1e-4;
  d.normalize();
  const u = new THREE.Vector3(...up);
  u.sub(d.clone().multiplyScalar(u.dot(d)));
  if (u.lengthSq() < 1e-8) u.set(0, 0, 1);
  u.normalize();
  const n = new THREE.Vector3().crossVectors(d, u);
  const m = new THREE.Matrix4().makeBasis(d.clone().multiplyScalar(len), u, n);
  m.setPosition((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
  return m;
}
const Band: React.FC<{ a: V3; b: V3; w: number; t?: number; up?: V3; material: THREE.Material; cast?: boolean }> = ({ a, b, w, t = 0.03, up, material, cast = true }) => {
  const m = bandMatrix(a, b, up);
  const pos = new THREE.Vector3(), quat = new THREE.Quaternion(), scl = new THREE.Vector3();
  m.decompose(pos, quat, scl);
  return (
    <mesh position={pos} quaternion={quat} scale={[scl.x, w, t]} material={material} castShadow={cast} receiveShadow={cast}>
      <boxGeometry args={[1, 1, 1]} />
    </mesh>
  );
};

/** Many copies of one geometry at the given matrices (one draw call). */
const Instances: React.FC<{ geometry: THREE.BufferGeometry; material: THREE.Material; matrices: THREE.Matrix4[]; cast?: boolean }> = ({ geometry, material, matrices, cast = true }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const im = ref.current;
    if (!im) return;
    matrices.forEach((m, i) => im.setMatrixAt(i, m));
    im.instanceMatrix.needsUpdate = true;
  });
  if (!matrices.length) return null;
  return <instancedMesh key={matrices.length} ref={ref} args={[geometry, material, matrices.length]} frustumCulled={false} castShadow={cast} receiveShadow={cast} />;
};

const mtx = (p: V3, r: V3 = [0, 0, 0], s: V3 = [1, 1, 1]) =>
  new THREE.Matrix4().compose(new THREE.Vector3(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)), new THREE.Vector3(...s));

/** A closed outline with rounded corners (radius per corner or one for all). */
function roundedShape(pts: P2[], r: number | number[]): THREE.Shape {
  const s = new THREE.Shape();
  const n = pts.length;
  for (let i = 0; i < n; i++) {
    const p = pts[i]!, a = pts[(i - 1 + n) % n]!, b = pts[(i + 1) % n]!;
    const ri = Array.isArray(r) ? r[i] ?? 0 : r;
    const la = Math.hypot(a[0] - p[0], a[1] - p[1]) || 1e-6, lb = Math.hypot(b[0] - p[0], b[1] - p[1]) || 1e-6;
    const k = Math.min(ri, la / 2.01, lb / 2.01);
    const p1: P2 = [p[0] + ((a[0] - p[0]) / la) * k, p[1] + ((a[1] - p[1]) / la) * k];
    const p2: P2 = [p[0] + ((b[0] - p[0]) / lb) * k, p[1] + ((b[1] - p[1]) / lb) * k];
    if (i === 0) s.moveTo(p1[0], p1[1]); else s.lineTo(p1[0], p1[1]);
    s.quadraticCurveTo(p[0], p[1], p2[0], p2[1]);
  }
  s.closePath();
  return s;
}

/** A side profile given in world (z, y) with corner radii, extruded `width` along x and centred on x = 0. */
function sideExtrude(key: string, prof: [number, number, number][], width: number, bevel: number): THREE.BufferGeometry {
  return geo(key, () => {
    const shape = roundedShape(prof.map(([z, y]) => [-z, y] as P2), prof.map((p) => p[2]));
    const g = bevelExtrude(shape, width, bevel, 4, 20);
    g.rotateY(Math.PI / 2); // shape (-z, y) extruded along local z → world x
    return g;
  });
}

// ---------------------------------------------------------------------------------------------------------------
// glyphs (outline font shapes; never a figure typed as text)

let FONT: Font | null = null;
const font = () => (FONT ??= new Font(helvetikerBold as unknown as ConstructorParameters<typeof Font>[0]));

/** One character's outline, centred across, its baseline band centred on y = 0, `em` cm tall; `mirror` flips it (type). */
function glyphShapes(ch: string, em: number, mirror: boolean): THREE.Shape[] {
  if (ch.trim() === "") return [];
  const all = font().generateShapes(ch, em).map((s) => s.extractPoints(5));
  let x0 = Infinity, x1 = -Infinity;
  for (const a of all) for (const p of a.shape) { x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); }
  if (!Number.isFinite(x0)) return [];
  const cx = (x0 + x1) / 2, cy = em * 0.36, m = mirror ? -1 : 1;
  const tf = (p: THREE.Vector2) => new THREE.Vector2(m * (p.x - cx), p.y - cy);
  return all.map((a) => {
    const s = new THREE.Shape(a.shape.map(tf));
    for (const h of a.holes) s.holes.push(new THREE.Path(h.map(tf)));
    return s;
  });
}

/** A glyph's geometry: raised (extruded `depth` along +z) or flat (depth 0), cached. Null for a space. */
function glyphGeo(ch: string, em: number, depth: number, mirror: boolean): THREE.BufferGeometry | null {
  const k = `glyph|${ch.charCodeAt(0)}|${em}|${depth}|${mirror}`;
  const hit = geos.get(k);
  if (hit) return hit;
  const shapes = glyphShapes(ch, em, mirror);
  if (!shapes.length) return null;
  const g = depth > 0 ? new THREE.ExtrudeGeometry(shapes, { depth, bevelEnabled: false, curveSegments: 3 }) : new THREE.ShapeGeometry(shapes, 3);
  geos.set(k, g);
  return g;
}

/** Merge copies of glyphs at matrices into one geometry (all raised or all flat). */
function mergedGlyphs(key: string, items: { ch: string; m: THREE.Matrix4 }[], em: number, depth: number, mirror: boolean): THREE.BufferGeometry | null {
  const k = `merged|${key}`;
  const hit = geos.get(k);
  if (hit) return hit;
  const parts: THREE.BufferGeometry[] = [];
  for (const it of items) {
    const g = glyphGeo(it.ch, em, depth, mirror);
    if (!g) continue;
    const c = (depth > 0 ? g.clone() : g.clone()).applyMatrix4(it.m);
    c.clearGroups();
    parts.push(c);
  }
  if (!parts.length) return null;
  const out = mergeGeometries(parts, false);
  parts.forEach((p) => p.dispose());
  if (!out) return null;
  geos.set(k, out);
  return out;
}

const DIGITS = Array.from({ length: 10 }, (_, i) => String.fromCharCode(48 + i)).join("");

// ---------------------------------------------------------------------------------------------------------------
// the type ball

const BALL_R = 1.7;
const ROWS = 4, COLS = 22;
const LOWER = "abcdefghijklmnopqrstuvwxyz" + DIGITS + ".,;'-/=[";
const UPPER = "ABCDEFGHIJKLMNOPQRSTUVWXYZ" + "!@#$%&*()_+:\"?<>]~";
const ROW_LAT0 = 33, ROW_STEP = 15;

export const BALL = {
  /** radius (cm), bands (tilt rows) and characters per band (rotate columns) */
  r: BALL_R, rows: ROWS, cols: COLS,
  /** the latitude (degrees) of band 0 (top) and the step between bands */
  lat0: ROW_LAT0, latStep: ROW_STEP,
  /** how far a strike pushes the ball toward the paper (cm) */
  strike: 0.4,
  /** lower-case half (columns 0..10) and upper-case half (columns 11..21): the shift turns the ball half a turn */
  lower: LOWER, upper: UPPER,
  colors: { metal: "#c4c8ce", glyph: "#e2e5e9", clip: "#1d1f24", light: "#ffc24a" },
} as const;

/** The character at band `row` (0 top .. 3), column `col` (0..21). */
export function ballChar(row: number, col: number): string {
  const c = ((Math.round(col) % COLS) + COLS) % COLS, r = Math.max(0, Math.min(ROWS - 1, Math.round(row)));
  const set = c < 11 ? LOWER : UPPER;
  return set[(c % 11) * 4 + r] ?? " ";
}
/** Where a character sits on the ball: [row, col], or null if the ball has no such character. */
export function ballSpot(ch: string): [number, number] | null {
  let k = LOWER.indexOf(ch), off = 0;
  if (k < 0) { k = UPPER.indexOf(ch); off = 11; }
  if (k < 0) return null;
  return [k % 4, Math.floor(k / 4) + off];
}
/** The `tilt` and `rotate` that bring a character to the paper (the shortest turn from `from` radians), or null. */
export function ballAim(ch: string, from = 0): { tilt: number; rotate: number } | null {
  const s = ballSpot(ch);
  if (!s) return null;
  const a = (s[1] * TAU) / COLS;
  const rot = a + Math.round((from - a) / TAU) * TAU;
  return { tilt: s[0], rotate: rot };
}

const rowLat = (r: number) => (ROW_LAT0 - ROW_STEP * r) * DEG;
/** The frame of a glyph's slot on the ball (cm, ball frame): x east, y north, z out of the surface at radius R + lift. */
function slotMatrix(row: number, col: number, lift = 0): THREE.Matrix4 {
  const lat = rowLat(row), a = (col * TAU) / COLS;
  const n = new THREE.Vector3(Math.sin(a) * Math.cos(lat), Math.sin(lat), -Math.cos(a) * Math.cos(lat));
  const north = new THREE.Vector3(-Math.sin(a) * Math.sin(lat), Math.cos(lat), Math.cos(a) * Math.sin(lat));
  const east = new THREE.Vector3().crossVectors(north, n);
  const m = new THREE.Matrix4().makeBasis(east, north, n);
  m.setPosition(n.clone().multiplyScalar(BALL_R + lift));
  return m;
}

const GLYPH_EM = 0.34, GLYPH_D = 0.075;
const ballGlyphs = (row: number | "all") => mergedGlyphs(`ball|${row}`,
  Array.from({ length: ROWS * COLS }, (_, i) => ({ r: i % ROWS, c: Math.floor(i / ROWS) }))
    .filter((s) => row === "all" || s.r === row)
    .map((s) => ({ ch: ballChar(s.r, s.c), m: slotMatrix(s.r, s.c, -0.025) })),
  GLYPH_EM, GLYPH_D, true);

/** The ball's shell: a hollow, slightly flattened sphere open at the bottom, a flat top shoulder with a recess for the
 * hub, the inner wall 0.16 thick (a lathe). */
const shellGeo = () => geo("ball-shell", () => {
  const R = BALL_R, ri = R - 0.16;
  const pts: THREE.Vector2[] = [];
  const latB = -26 * DEG, latT = 50 * DEG;
  pts.push(new THREE.Vector2(ri * Math.cos(latB), ri * Math.sin(latB)));
  pts.push(new THREE.Vector2(ri * Math.cos(latB) + 0.04, R * Math.sin(latB) - 0.02));
  for (let i = 0; i <= 26; i++) { const l = latB + ((latT - latB) * i) / 26; pts.push(new THREE.Vector2(R * Math.cos(l), R * Math.sin(l))); }
  // the flattened top: from 50 degrees a gentle shoulder to the flat crown, the hub recess
  const yT = 1.43;
  pts.push(new THREE.Vector2(0.92, yT - 0.03), new THREE.Vector2(0.78, yT), new THREE.Vector2(0.6, yT), new THREE.Vector2(0.56, yT - 0.12), new THREE.Vector2(0.44, yT - 0.14));
  pts.push(new THREE.Vector2(0.44, yT - 0.3), new THREE.Vector2(0.8, yT - 0.31));
  for (let i = 0; i <= 22; i++) { const l = latT - ((latT - latB) * i) / 22; pts.push(new THREE.Vector2(ri * Math.cos(l), ri * Math.sin(l))); }
  return new THREE.LatheGeometry(pts, 72);
});

const ballMetal = (c: string) => own(`ballmetal${c}`, () => finish(new THREE.MeshPhysicalMaterial({ color: c, metalness: 0.92, roughness: 0.27, side: THREE.DoubleSide }), "metal"));
const glyphMetal = (c: string) => own(`glyphmetal${c}`, () => finish(new THREE.MeshPhysicalMaterial({ color: c, metalness: 0.95, roughness: 0.16 }), "chrome"));

export type TypeBallProps = Group & {
  /** band facing the paper: 0 (top) .. 3, continuous while tilting */
  tilt?: number;
  /** spin about the ball's own axis (radians); column c faces the paper at c * TAU / 22 (`ballAim`) */
  rotate?: number;
  /** a band that glows (0..3), -1 none */
  litRow?: number;
  /** one character ringed in light: [row, col], or null */
  litChar?: [number, number] | null;
  /** 0..1 the ball pushed toward the paper (-z) by `BALL.strike` */
  strike?: number;
  /** 0..1 fades the ball to a glowing outline */
  ghost?: number;
  /** draw in centimetres (inside the Selectric); default false: world units (cm × SELECTRIC.S) */
  cm?: boolean;
  /** the light's colour */
  light?: string;
  /** frame(s) it reacts on with a small punch (needs `f`) */
  hit?: number | number[];
  f?: number;
};

/** The Selectric type element: 88 raised mirror-image characters in 4 bands of 22 on a hollow metallised ball, a hub and
 * a black clip lever on top, an alignment mark, seams, and the detent teeth round the inside of its skirt. */
export const TypeBall: React.FC<TypeBallProps> = ({ tilt = 0, rotate = 0, litRow = -1, litChar = null, strike = 0, ghost = 0, cm = false, light = BALL.colors.light, hit, f = 0, ...g }) => {
  const gq = q(ghost);
  const pk = 1 + 0.03 * punch(f, hit);
  const lat = (ROW_LAT0 - ROW_STEP * Math.max(0, Math.min(ROWS - 1, tilt))) * DEG;
  const shellM = gq > 0 ? faded(BALL.colors.metal, gq) : ballMetal(BALL.colors.metal);
  const glyphM = gq > 0 ? xray("#dfe9ff", Math.round((0.4 + 0.6 * gq) * 10) / 10) : glyphMetal(BALL.colors.glyph);
  const clipM = gq > 0 ? faded(BALL.colors.clip, gq) : plastic(BALL.colors.clip, true);
  const all = ballGlyphs("all");
  const lr = Math.round(litRow);
  const lit = lr >= 0 && lr < ROWS ? ballGlyphs(lr) : null;
  const teeth = geo("ball-tooth", () => new THREE.BoxGeometry(0.12, 0.16, 0.2));
  const teethM = Array.from({ length: COLS }, (_, i) => {
    const a = ((i + 0.5) * TAU) / COLS;
    return mtx([1.31 * Math.sin(a), -0.6, -1.31 * Math.cos(a)], [0, -a, 0]);
  });
  const lc = litChar ? slotMatrix(litChar[0], litChar[1], GLYPH_D + 0.01) : null;
  const lcg = litChar ? glyphGeo(ballChar(litChar[0], litChar[1]), GLYPH_EM, GLYPH_D, true) : null;
  const lcm = litChar ? slotMatrix(litChar[0], litChar[1], -0.015) : null;
  const decomp = (m: THREE.Matrix4) => { const p = new THREE.Vector3(), r = new THREE.Quaternion(), s = new THREE.Vector3(); m.decompose(p, r, s); return { p, r }; };
  const inner = (
    <group position={[0, 0, -BALL.strike * c01(strike)]} scale={pk}>
      <group rotation-x={-lat}>
        <group rotation-y={rotate}>
          {/* the shell and the raised characters */}
          <mesh geometry={shellGeo()} material={shellM} castShadow={gq < 0.5} receiveShadow />
          {gq > 0 && <mesh geometry={shellGeo()} material={xray("#bcd6ff", Math.round((0.35 + 0.55 * gq) * 10) / 10)} userData={{ noClip: true }} />}
          {all && <mesh geometry={all} material={glyphM} castShadow={gq < 0.5} receiveShadow />}
          {/* seams above and below the type bands, the detent teeth inside the skirt */}
          {[44, -22].map((l) => (
            <mesh key={l} position={[0, BALL_R * Math.sin(l * DEG), 0]} rotation-x={Math.PI / 2} material={plastic("#3a3d44")}>
              <torusGeometry args={[BALL_R * Math.cos(l * DEG) + 0.004, 0.014, 6, 96]} />
            </mesh>
          ))}
          <Instances geometry={teeth} material={steel("#8e939a")} matrices={teethM} cast={false} />
          {/* the hub, the clip lever with its two wings, the centre rivet, the spring wire, the alignment mark */}
          <mesh position={[0, 1.38, 0]} material={chrome()} {...sh}><cylinderGeometry args={[0.42, 0.44, 0.36, 32]} /></mesh>
          <BBox args={[1.72, 0.13, 0.44]} position={[0, 1.66, 0]} material={clipM} radius={0.05} />
          {[-1, 1].map((sx) => <BBox key={sx} args={[0.36, 0.13, 0.44]} position={[sx * 0.98, 1.76, 0]} rotation={[0, 0, sx * 0.55]} material={clipM} radius={0.05} />)}
          <mesh position={[0, 1.73, 0]} material={chrome()}><sphereGeometry args={[0.15, 16, 8, 0, TAU, 0, Math.PI / 2]} /></mesh>
          <mesh position={[0, 1.58, 0]} rotation-x={Math.PI / 2} material={steel("#cfd3d8")}><torusGeometry args={[0.32, 0.024, 6, 40]} /></mesh>
          <mesh position={[0, 1.44, -0.86]} rotation-x={-Math.PI / 2} material={plastic("#b8322a", true)}><circleGeometry args={[0.07, 3]} /></mesh>
          {/* a lit band: its characters glow, a ring of light round it */}
          {lit && <mesh geometry={lit} material={glow(light, 0.9)} scale={1.003} userData={{ noClip: true }} />}
          {lit && (
            <mesh position={[0, BALL_R * Math.sin(rowLat(lr)), 0]} rotation-x={Math.PI / 2} material={xray(light, 1.4)} userData={{ noClip: true }}>
              <torusGeometry args={[BALL_R * Math.cos(rowLat(lr)) + 0.03, 0.16, 8, 96]} />
            </mesh>
          )}
          {/* one character ringed in light */}
          {lc && lcm && (
            <group>
              {lcg && (() => { const d = decomp(lcm); return <mesh geometry={lcg} position={d.p} quaternion={d.r} material={glow(light, 1)} scale={1.04} userData={{ noClip: true }} />; })()}
              {(() => { const d = decomp(lc); return <mesh position={d.p} quaternion={d.r} material={glow(light, 1)} userData={{ noClip: true }}><ringGeometry args={[0.24, 0.3, 32]} /></mesh>; })()}
              {(() => { const d = decomp(slotMatrix(litChar![0], litChar![1], 0.12)); return <mesh position={d.p} quaternion={d.r} material={xray(light, 1.2)} userData={{ noClip: true }}><circleGeometry args={[0.36, 24]} /></mesh>; })()}
            </group>
          )}
        </group>
      </group>
    </group>
  );
  return <group {...g}>{cm ? inner : <group scale={S}>{inner}</group>}</group>;
};

// ---------------------------------------------------------------------------------------------------------------
// paper on a platen, and what is printed on it

type PaperSpec = { r: number; cy: number; cz: number; phiL: number; phiB: number };
/** A point on paper wrapped round a platen (axis along x at (cy, cz), radius r): `s` cm of paper from the print line
 * (+ up the front, - under and up the back). The sheet leaves the platen at phiL in front and phiB behind. */
function paperAt(sp: PaperSpec, s: number): { y: number; z: number; ty: number; tz: number; ny: number; nz: number } {
  const arc = (ph: number) => ({ y: sp.cy + sp.r * Math.sin(ph), z: sp.cz + sp.r * Math.cos(ph), ty: Math.cos(ph), tz: -Math.sin(ph), ny: Math.sin(ph), nz: Math.cos(ph) });
  const sL = sp.phiL * sp.r, sB = sp.phiB * sp.r;
  if (s > sL) { const a = arc(sp.phiL), d = s - sL; return { ...a, y: a.y + d * a.ty, z: a.z + d * a.tz }; }
  if (s < sB) { const a = arc(sp.phiB), d = s - sB; return { ...a, y: a.y + d * a.ty, z: a.z + d * a.tz }; }
  return arc(s / sp.r);
}

function paperGeometry(key: string, sp: PaperSpec, w: number, sTop: number, len: number): THREE.BufferGeometry {
  return geo(key, () => {
    const s0 = sTop - len, n = Math.max(8, Math.ceil(len / 0.2));
    const pos: number[] = [], nor: number[] = [], uv: number[] = [], idx: number[] = [];
    for (let i = 0; i <= n; i++) {
      const s = s0 + (len * i) / n, p = paperAt(sp, s);
      for (const sx of [-1, 1]) { pos.push((sx * w) / 2, p.y, p.z); nor.push(0, p.ny, p.nz); uv.push(sx < 0 ? 0 : 1, i / n); }
      if (i < n) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    return g;
  });
}
const paperMat = () => own("paper", () => finish(new THREE.MeshPhysicalMaterial({ color: "#f6f3ea", roughness: 0.86, metalness: 0, side: THREE.DoubleSide }), "clay"));
const inkMat = () => own("ink", () => new THREE.MeshStandardMaterial({ color: "#17171d", roughness: 0.9, metalness: 0, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));

/** The letters printed marks are drawn from (a seeded spread of common letters and spaces). */
const INK = "etaoinshrdlucm";
/** Characters per line, the pitch (cm) and line spacing (cm) on both machines. */
const LINE_CHARS = 72, PITCH = 0.254, LS = 0.4233, LINE_X0 = -(LINE_CHARS * PITCH) / 2;
const lineLen = (j: number) => Math.floor(46 + 24 * rnd("sel-line", j));
const inkAt = (j: number, i: number) => (rnd("sel-sp", j * 997 + i) < 0.17 ? -1 : Math.floor(rnd("sel-ch", j * 991 + i) * INK.length));

/** Printed marks on a wrapped sheet: `lines` full lines and `printed` characters of the current line, which sits on the
 * print line when the paper is rolled to `roll` (line j at s = (roll - j) * LS). `x` shifts them across (a carriage). */
const Printed: React.FC<{ sp: PaperSpec; lines: number; printed: number; roll: number; x?: number }> = ({ sp, lines, printed, roll, x = 0 }) => {
  const buckets: THREE.Matrix4[][] = Array.from({ length: INK.length }, () => []);
  const L = Math.max(0, Math.floor(lines)), P = Math.max(0, Math.min(LINE_CHARS, Math.floor(printed)));
  for (let j = 0; j <= L; j++) {
    const n = j < L ? lineLen(j) : P;
    const s = (roll - j) * LS;
    if (s > 30 || n <= 0) continue;
    const p = paperAt(sp, s);
    for (let i = 0; i < n; i++) {
      const k = inkAt(j, i);
      if (k < 0) continue;
      const m = new THREE.Matrix4().makeBasis(new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, p.ty, p.tz), new THREE.Vector3(0, p.ny, p.nz));
      m.setPosition(x + LINE_X0 + (i + 0.5) * PITCH, p.y + p.ny * 0.012, p.z + p.nz * 0.012);
      buckets[k]!.push(m);
    }
  }
  return (
    <group>
      {buckets.map((ms, k) => {
        const g = glyphGeo(INK[k]!, 0.32, 0, false);
        return g ? <Instances key={k} geometry={g} material={inkMat()} matrices={ms} cast={false} /> : null;
      })}
    </group>
  );
};

// ---------------------------------------------------------------------------------------------------------------
// the Selectric

const PL = { r: 2.0, y: 14.6, z: -9.0, x0: -16.5, x1: 16.5 } as const;
const PAPER_R = PL.r + 0.02;
const SEL_PAPER: PaperSpec = { r: PAPER_R, cy: PL.y, cz: PL.z, phiL: 38 * DEG, phiB: -Math.PI + 0.35 };
const PAPER_W = 21.6, PAPER_LEN = 27.9, PAPER_TOP = 8;
const BALL_C: V3 = [0, PL.y, PL.z + PAPER_R + 0.42 + BALL_R + GLYPH_D];
const RAIL: V3 = [0, 9.2, -6.2];
const PRINT_SHAFT: V3 = [0, 9.4, -0.9];
const TAPE_Z = -1.3, TAPE_Y = [10.6, 11.2] as const;
const DECK_TAN = 4.4 / 14.8, DECK_ANG = Math.atan(DECK_TAN);
const deckY = (z: number) => 6.2 + (17.4 - z) * DECK_TAN;
const DECK_N = new THREE.Vector3(0, Math.cos(DECK_ANG), Math.sin(DECK_ANG));
const KEY_ROWS_Z = [5.0, 7.1, 9.2, 11.3] as const;
const KEY_OFF = [-0.6, 0.0, 0.4, 0.9] as const;
const KEY_PITCH = 1.9;
const KEY_LEGENDS = [DIGITS.slice(1) + DIGITS[0] + "-", "QWERTYUIOP[", "ASDFGHJKL;'", "ZXCVBNM,./]"];
const SPACE_Z = 13.6;

/** A key's centre (cm) on the deck, raised `up` along the deck's normal. Index 0..43 by rows of 11 (row 0 the top row,
 * digits), 44 the space bar. */
function keyAt(i: number, up = 0.95): V3 {
  if (i >= 44) { const y = deckY(SPACE_Z); return [0.9, y + DECK_N.y * up, SPACE_Z + DECK_N.z * up]; }
  const r = Math.max(0, Math.min(3, Math.floor(i / 11))), k = i % 11, z = KEY_ROWS_Z[r]!;
  return [(k - 5) * KEY_PITCH + KEY_OFF[r]!, deckY(z) + DECK_N.y * up, z + DECK_N.z * up];
}

export const SELECTRIC = {
  /** world units per centimetre */
  S,
  /** the cover's width (x), its front and back (z), the highest point of the side cheeks */
  width: 39, front: 19.3, back: -20, height: 17.2,
  /** the platen (axis along x): radius, centre height and depth, ends */
  platen: PL,
  /** the ball's centre at rest (x moves with the carrier), the rail and print shaft the carrier rides */
  ball: BALL_C, rail: RAIL, printShaft: PRINT_SHAFT,
  /** the line: characters, pitch, left edge (cm, x of character 0's left side), line spacing */
  line: { chars: LINE_CHARS, pitch: PITCH, x0: LINE_X0, spacing: LS },
  /** the sheet: width, length, how far its top edge sits above the first line */
  paper: { w: PAPER_W, len: PAPER_LEN, top: PAPER_TOP },
  /** the keys' legends by row (row 0 the top row); index = row * 11 + column, 44 the space bar */
  keys: KEY_LEGENDS.join("").split(""),
  /** the tapes' height and depth along the well */
  tapes: { y: TAPE_Y, z: TAPE_Z },
  colors: { cover: "#2f5d8a", base: "#2a2c31", key: "#3a3c42", fkey: "#7b8996", legend: "#f1efe8", light: "#ffc24a", tape: "#ffb340" },
} as const;

/** The carrierX (0..1) that puts the ball over character i of the line. */
export const charCarrierX = (i: number) => (i + 0.5) / LINE_CHARS;
const carrierCm = (cx: number) => LINE_X0 + c01(cx) * LINE_CHARS * PITCH;
/** The key index typing a character (lower or upper case, the shifted symbols on the top row are not mapped), or -1;
 * " " gives 44 (the space bar). */
export function keyIndex(ch: string): number {
  if (ch === " ") return 44;
  return SELECTRIC.keys.indexOf(ch.toUpperCase());
}

/** Named points of the Selectric in world units (the machine at the origin, unscaled): "ball", "carrier", "strike"
 * (the print point on the paper), "ribbon", "keyboard", "key" (opts.key, default 0), "space", "platen", "paper" (the
 * sheet above the platen), "cover", "top", "rail", "tapes", "whiffletree", "motor", "knob", "cartridge". `carrierX`
 * places the carrier (default 0.5). */
export function selectricPoint(name: string, opts: { carrierX?: number; key?: number } = {}): V3 {
  const cx = carrierCm(opts.carrierX ?? 0.5);
  const w = (p: V3): V3 => [p[0] * S, p[1] * S, p[2] * S];
  switch (name) {
    case "ball": return w([cx, BALL_C[1], BALL_C[2]]);
    case "carrier": return w([cx, 11.3, -4.0]);
    case "strike": return w([cx, PL.y, PL.z + PAPER_R]);
    case "ribbon": return w([cx, PL.y, PL.z + PAPER_R + 0.2]);
    case "cartridge": return w([cx, 13.3, -2.3]);
    case "keyboard": return w([0, deckY(8.2) + 1, 8.2]);
    case "key": return w(keyAt(opts.key ?? 0, 1.4));
    case "space": return w(keyAt(44, 1.4));
    case "platen": return w([0, PL.y, PL.z]);
    case "paper": { const p = paperAt(SEL_PAPER, 4); return w([0, p.y, p.z]); }
    case "cover": return w([0, deckY(16) + 0.2, 16]);
    case "rail": return w([cx, RAIL[1], RAIL[2]]);
    case "tapes": return w([12, TAPE_Y[0], TAPE_Z]);
    case "whiffletree": return w([15, 4.6, 2]);
    case "motor": return w([-12.5, 4.4, -14]);
    case "knob": return w([20.6, PL.y, PL.z]);
    case "top": default: return w([0, 22, -6]);
  }
}

export type SelectricProps = Group & {
  /** 0..1 the cover, cheeks and base turn see-through (the works inside show) */
  see?: number;
  /** the cover's paint */
  color?: string;
  /** 0..1 the carrier across the line (default: over the next character, `charCarrierX(printed)`) */
  carrierX?: number;
  /** ball: band facing the paper (0..3), spin (radians), a lit band, a lit character, 0..1 strike */
  tilt?: number;
  rotate?: number;
  litRow?: number;
  litChar?: [number, number] | null;
  strike?: number;
  /** the key pressed (0..43 by rows of 11, 44 the space bar, -1 none) and how far (0..1) */
  pressed?: number;
  press?: number;
  /** lines the paper has been rolled up (default `lines`: the current line on the print line); continuous */
  paperRoll?: number;
  /** characters printed on the current line, full lines printed above it */
  printed?: number;
  lines?: number;
  /** 0..1 the tilt and rotate tapes glow */
  tapes?: number;
  /** 0..1 the ball fades to an outline */
  ballGhost?: number;
  /** frame(s) the machine reacts on with a small punch (needs `f`) */
  hit?: number | number[];
  f?: number;
};

const coverProfile: [number, number, number][] = [
  [19.0, 0.9, 0.3], [19.3, 3.8, 1.2], [17.4, 6.2, 1.5], [2.6, 10.6, 0.8], [0.9, 11.2, 0.5], [0.2, 10.6, 0.3],
  [0.0, 7.6, 0.4], [-11.2, 7.6, 0.4], [-11.5, 12.0, 0.6], [-13.0, 13.2, 1.2], [-18.0, 13.6, 2.5], [-20.0, 11.0, 1.5], [-20.0, 0.9, 0.3],
];
const cheekProfile: [number, number, number][] = [
  [1.6, 7.8, 0.3], [1.6, 12.4, 1.0], [-0.8, 16.0, 1.6], [-8.0, 17.2, 2.0], [-12.6, 15.0, 1.5], [-12.6, 7.8, 0.3],
];
const FKEYS: { x: number; r: number; w: number }[] = [
  { x: 11.45, r: 0, w: 2.7 }, { x: -12.05, r: 1, w: 2.7 }, { x: -11.95, r: 2, w: 2.9 }, { x: 12.7, r: 2, w: 3.0 },
  { x: -11.6, r: 3, w: 3.5 }, { x: 13.05, r: 3, w: 2.8 },
];

/** The IBM Selectric (Model I): world units, its centimetre frame scaled by SELECTRIC.S. */
export const Selectric: React.FC<SelectricProps> = ({
  see = 0, color = SELECTRIC.colors.cover, carrierX, tilt = 0, rotate = 0, litRow = -1, litChar = null, strike = 0,
  pressed = -1, press = 0, paperRoll, printed = 0, lines = 0, tapes = 0, ballGhost = 0, hit, f = 0, ...g
}) => {
  const pk = 1 + 0.012 * punch(f, hit);
  const sq = q(see);
  const roll = paperRoll ?? Math.max(0, Math.floor(lines));
  const cx = carrierCm(carrierX ?? charCarrierX(Math.max(0, Math.floor(printed))));
  const paint = paintedMetal(color);
  const dark = plastic("#1b1c20", true);
  const keyM = plastic(SELECTRIC.colors.key, true);
  const fkeyM = plastic(SELECTRIC.colors.fkey, true);
  const legendM = mat("white", SELECTRIC.colors.legend, { roughness: 0.5 });
  const pr = Math.round(pressed), pd = 0.42 * c01(press);
  const keyRot: V3 = [DECK_ANG, 0, 0];
  const legendRot: V3 = [DECK_ANG - Math.PI / 2, 0, 0];
  const capGeo = geo("sel-cap", () => bevelBoxGeometry([1.55, 0.9, 1.5], 0.26, 3));
  const stemGeo = geo("sel-stem", () => new THREE.CylinderGeometry(0.22, 0.22, 1.2, 8));
  const down = (i: number) => (i === pr ? pd : 0);
  const capMs = Array.from({ length: 44 }, (_, i) => { const p = keyAt(i), d = down(i); return mtx([p[0], p[1] - DECK_N.y * d, p[2] - DECK_N.z * d], keyRot); });
  const stemMs = Array.from({ length: 44 }, (_, i) => mtx(keyAt(i, 0.05), keyRot));
  const legendsAt = (i: number): THREE.Matrix4 => { const p = keyAt(i, 0.95 + 0.452), d = down(i); return mtx([p[0], p[1] - DECK_N.y * d, p[2] - DECK_N.z * d], legendRot); };
  const legends = mergedGlyphs(`sel-legends|${pr >= 0 && pr < 44 ? pr : -1}`,
    SELECTRIC.keys.map((ch, i) => ({ ch, m: legendsAt(i) })).filter((_, i) => i !== pr), 0.62, 0, false);
  const pressedLegend = pr >= 0 && pr < 44 ? glyphGeo(SELECTRIC.keys[pr]!, 0.62, 0, false) : null;
  const plDec = (() => { if (!pressedLegend) return null; const p = new THREE.Vector3(), r = new THREE.Quaternion(), s = new THREE.Vector3(); legendsAt(pr).decompose(p, r, s); return { p, r }; })();
  const keylevers = Array.from({ length: 44 }, (_, i) => {
    const p = keyAt(i, -0.6);
    return bandMatrix([p[0], p[1] - 0.8, p[2]], [p[0] * 0.9, 4.4, 0.8], [1, 0, 0]);
  });
  const leverGeo = geo("unit-box", () => new THREE.BoxGeometry(1, 1, 1));
  const keyleverMs = keylevers.map((m) => m.clone().multiply(new THREE.Matrix4().makeScale(1, 0.12, 0.45)));
  // the platen turns as the paper rolls
  const platenTurn = -(roll * LS) / PL.r;
  const sTop = roll * LS + PAPER_TOP;
  const rq = Math.round(roll * 40) / 40;
  const paperG = paperGeometry(`sel-paper|${rq}`, SEL_PAPER, PAPER_W, rq * LS + PAPER_TOP, PAPER_LEN);
  const bail = paperAt(SEL_PAPER, SEL_PAPER.phiL * SEL_PAPER.r);
  const tableA = paperAt(SEL_PAPER, SEL_PAPER.phiB * SEL_PAPER.r - 0.8), tableB = paperAt(SEL_PAPER, SEL_PAPER.phiB * SEL_PAPER.r - 8.5);
  const tq = q(tapes);
  const tapeM = tq > 0.04 ? glow(SELECTRIC.colors.tape, Math.round((0.45 + 0.55 * tq) * 10) / 10) : steel("#c9cdd3");
  const knurlGeo = geo("sel-knurl", () => new THREE.BoxGeometry(1.7, 0.16, 0.16));
  const knurlMs = (x: number) => Array.from({ length: 30 }, (_, i) => { const a = (i * TAU) / 30; return mtx([x, 1.9 * Math.sin(a), 1.9 * Math.cos(a)], [a, 0, 0]); });
  const toothGeo = geo("sel-ratchet", () => new THREE.BoxGeometry(0.3, 0.26, 0.26));
  const ratchetMs = Array.from({ length: 32 }, (_, i) => { const a = (i * TAU) / 32; return mtx([-16.95, 1.62 * Math.sin(a), 1.62 * Math.cos(a)], [a + 0.4, 0, 0]); });
  const tickGeo = geo("sel-tick", () => new THREE.BoxGeometry(0.035, 0.03, 0.2));
  const tickMs = Array.from({ length: LINE_CHARS + 1 }, (_, i) => mtx([LINE_X0 + i * PITCH, 12.48, -7.45 + (i % 5 === 0 ? 0.04 : 0)], [0, 0, 0], [1, 1, i % 5 === 0 ? 1.8 : 1]));
  const camsX = [-11, -6.5, -2, 2.5, 7, 11.5];
  const rib = q(strike);
  return (
    <group {...g}>
      <group scale={S * pk}>
        {/* ---- base pan, feet, the seam between cover and base, the blank nameplate */}
        <Shell see={sq} base={plastic(SELECTRIC.colors.base)} color={SELECTRIC.colors.base} geometry={geo("sel-base", () => bevelBoxGeometry([38.4, 0.75, 38.6], 0.3))} position={[0, 0.72, -0.4]} />
        {[[-17, -18], [17, -18], [-17, 17], [17, 17]].map(([x, z], i) => (
          <mesh key={i} position={[x!, 0.18, z!]} material={rubber("#202124")} {...sh}><cylinderGeometry args={[1.2, 1.3, 0.36, 20]} /></mesh>
        ))}
        {sq < 0.5 && <mesh position={[0, 0.98, -0.35]} material={plastic("#0f1012")}><boxGeometry args={[39.1, 0.1, 39.5]} /></mesh>}
        <mesh position={[0, 2.5, 19.24]} rotation-x={-0.1} material={chrome()} {...sh}><BevelGeometry args={[6, 0.9, 0.12]} /></mesh>

        {/* ---- the cover: one rounded piece (deck, well floor, rear), the two side cheeks over the well */}
        <Shell see={sq} base={paint} color={color} geometry={sideExtrude("sel-cover", coverProfile, 39, 1.3)} />
        {[-1, 1].map((sx) => (
          <Shell key={sx} see={sq} base={paint} color={color} geometry={sideExtrude("sel-cheek", cheekProfile, 2.3, 0.6)} position={[sx * 18.35, 0, 0]} />
        ))}
        {/* the lid seam behind the platen, the keyboard tray, the on/off rocker */}
        {sq < 0.5 && <mesh position={[0, 12.25, -11.62]} material={plastic("#0f1012")}><boxGeometry args={[34.2, 0.08, 0.08]} /></mesh>}
        <mesh position={[0, deckY(8.4) + 0.08, 8.4]} rotation={keyRot} material={sq > 0 ? faded("#26282d", sq) : plastic("#26282d")} receiveShadow><BevelGeometry args={[31.5, 0.2, 11.6]} radius={0.08} /></mesh>
        <group position={[15.9, deckY(3.6) + 0.35, 3.6]} rotation={keyRot}>
          <BBox args={[1.4, 0.5, 2.0]} material={plastic("#202125", true)} radius={0.12} />
          <BBox args={[1.0, 0.35, 0.9]} position={[0, 0.35, -0.42]} rotation={[-0.25, 0, 0]} material={plastic("#c23a2c", true)} radius={0.1} />
        </group>

        {/* ---- the keyboard: 44 sculpted keys with legends, the function keys, the space bar, stems */}
        <Instances geometry={capGeo} material={keyM} matrices={capMs} />
        <Instances geometry={stemGeo} material={plastic("#16171a")} matrices={stemMs} cast={false} />
        {legends && <mesh geometry={legends} material={legendM} />}
        {pressedLegend && plDec && <mesh geometry={pressedLegend} position={plDec.p} quaternion={plDec.r} material={legendM} />}
        {FKEYS.map((k, i) => {
          const z = KEY_ROWS_Z[k.r]!;
          return <BBox key={i} args={[k.w, 0.9, 1.5]} position={[k.x, deckY(z) + DECK_N.y * 0.95, z + DECK_N.z * 0.95]} rotation={keyRot} material={fkeyM} radius={0.26} />;
        })}
        {(() => { const p = keyAt(44), d = pr === 44 ? pd : 0; return <BBox args={[12, 0.8, 1.4]} position={[p[0], p[1] - DECK_N.y * d, p[2] - DECK_N.z * d]} rotation={keyRot} material={keyM} radius={0.26} />; })()}

        {/* ---- inside (shows with see): keylevers, cycle shaft with cams, motor and belt, the whiffletree */}
        <Instances geometry={leverGeo} material={steel("#7f858d")} matrices={keyleverMs} cast={false} />
        <Seg a={[-16, 3.0, 3.5]} b={[16, 3.0, 3.5]} r={0.35} material={steel("#b7bcc3")} />
        {camsX.map((x, i) => (
          <mesh key={i} position={[x, 3.0 + 0.25 * Math.sin(i * 1.7), 3.5 + 0.25 * Math.cos(i * 1.7)]} rotation-z={Math.PI / 2} material={steel("#8d939b")} {...sh}><cylinderGeometry args={[1.0, 1.0, 0.5, 24]} /></mesh>
        ))}
        <group position={[-12.5, 4.4, -14]}>
          <mesh rotation-z={Math.PI / 2} material={paintedMetal("#3b4048")} {...sh}><cylinderGeometry args={[2.5, 2.5, 6.5, 32]} /></mesh>
          {[-3.4, 3.4].map((x) => <mesh key={x} position={[x, 0, 0]} rotation-z={Math.PI / 2} material={brushedAluminium("#b0b5bc")} {...sh}><cylinderGeometry args={[2.1, 2.3, 0.6, 32]} /></mesh>)}
          {Array.from({ length: 8 }, (_, i) => <mesh key={i} position={[-2.6 + i * 0.75, 0, 0]} rotation-z={Math.PI / 2} material={paintedMetal("#2e3239")}><cylinderGeometry args={[2.62, 2.62, 0.16, 32]} /></mesh>)}
          <mesh position={[4.2, 0, 0]} rotation-z={Math.PI / 2} material={steel()} {...sh}><cylinderGeometry args={[0.9, 0.9, 0.6, 24]} /></mesh>
        </group>
        <Band a={[-8.3, 5.3, -14]} b={[-8.3, 3.9, 3.5]} w={0.5} t={0.12} up={[1, 0, 0]} material={rubber("#1c1c1e")} />
        <Band a={[-8.3, 3.5, -14]} b={[-8.3, 2.1, 3.5]} w={0.5} t={0.12} up={[1, 0, 0]} material={rubber("#1c1c1e")} />
        <mesh position={[-8.3, 3.0, 3.5]} rotation-z={Math.PI / 2} material={steel()} {...sh}><cylinderGeometry args={[0.95, 0.95, 0.6, 24]} /></mesh>
        <group position={[15, 4.6, 2]}>
          <BBox args={[0.4, 3.2, 0.6]} position={[0, 0.6, 0]} rotation={[0, 0, 0.3]} material={steel("#9aa0a7")} radius={0.1} />
          <BBox args={[0.4, 2.4, 0.6]} position={[0.9, 1.2, -0.9]} rotation={[0, 0, -0.4]} material={steel("#9aa0a7")} radius={0.1} />
          <BBox args={[2.6, 0.35, 0.5]} position={[0.4, 2.2, -0.4]} material={steel("#aeb3ba")} radius={0.1} />
          {[[0, 2.2, -0.4], [0.9, 0.2, -0.9], [-0.4, -0.9, 0]].map((p, i) => <mesh key={i} position={p as V3} rotation-x={Math.PI / 2} material={chrome()}><cylinderGeometry args={[0.18, 0.18, 0.9, 10]} /></mesh>)}
        </group>

        {/* ---- the well: rail, print shaft, the two tapes over their pulleys down to the whiffletree */}
        <Seg a={[-17.2, RAIL[1], RAIL[2]]} b={[17.2, RAIL[1], RAIL[2]]} r={0.5} material={chrome()} seg={20} />
        <mesh position={PRINT_SHAFT} material={steel("#a8adb4")} {...sh}><BevelGeometry args={[34.4, 0.7, 0.7]} radius={0.08} /></mesh>
        {TAPE_Y.map((y, i) => (
          <group key={i}>
            <mesh position={[0, y, TAPE_Z]} material={tapeM} castShadow={tq < 0.04}><boxGeometry args={[34.4, 0.32, 0.03]} /></mesh>
            <mesh position={[16.6, y, TAPE_Z - 0.2]} rotation-x={Math.PI / 2} material={steel("#b9bec5")} {...sh}><cylinderGeometry args={[0.36, 0.36, 0.3, 20]} /></mesh>
            <Band a={[16.96, y, TAPE_Z]} b={[15.4 + i * 0.9, 6.8 - i * 0.4, 1.6]} w={0.32} up={[0, 0, 1]} material={tapeM} />
            {tq > 0.04 && <mesh position={[0, y, TAPE_Z]} material={xray(SELECTRIC.colors.tape, Math.round(tq * 12) / 10)} userData={{ noClip: true }}><boxGeometry args={[34.6, 0.6, 0.2]} /></mesh>}
            <mesh position={[-17.0, y, TAPE_Z]} material={steel("#6d7279")}><BevelGeometry args={[0.4, 0.5, 0.4]} /></mesh>
          </group>
        ))}

        {/* ---- the platen: rubber roller, chrome end caps, shaft, knurled knobs out through the cheeks, the ratchet */}
        <group position={[0, PL.y, PL.z]} rotation-x={platenTurn}>
          <mesh rotation-z={Math.PI / 2} material={rubber("#18191b")} {...sh}><cylinderGeometry args={[PL.r, PL.r, PL.x1 - PL.x0, 64]} /></mesh>
          {[PL.x0, PL.x1].map((x) => <mesh key={x} position={[x, 0, 0]} rotation-z={Math.PI / 2} material={chrome()} {...sh}><cylinderGeometry args={[PL.r * 0.97, PL.r * 0.97, 0.3, 48]} /></mesh>)}
          <mesh rotation-z={Math.PI / 2} material={steel()}><cylinderGeometry args={[0.32, 0.32, 43, 12]} /></mesh>
          {[-1, 1].map((sx) => (
            <group key={sx}>
              <mesh position={[sx * 20.6, 0, 0]} rotation-z={Math.PI / 2} material={plastic("#1b1c1f", true)} {...sh}><cylinderGeometry args={[1.85, 1.85, 1.8, 40]} /></mesh>
              <Instances geometry={knurlGeo} material={plastic("#232428")} matrices={knurlMs(sx * 20.6)} cast={false} />
              <mesh position={[sx * 21.55, 0, 0]} rotation-z={Math.PI / 2} material={chrome()} {...sh}><cylinderGeometry args={[sx < 0 ? 0.55 : 0.9, sx < 0 ? 0.55 : 0.9, sx < 0 ? 0.5 : 0.12, 24]} /></mesh>
            </group>
          ))}
          <mesh position={[-16.95, 0, 0]} rotation-z={Math.PI / 2} material={steel("#a9aeb5")} {...sh}><cylinderGeometry args={[1.5, 1.5, 0.28, 32]} /></mesh>
          <Instances geometry={toothGeo} material={steel("#a9aeb5")} matrices={ratchetMs} cast={false} />
        </group>
        {/* levers on the cheeks: line space (left), paper release (right) */}
        <BBox args={[0.4, 0.4, 3.2]} position={[-18.4, 16.95, -9.4]} rotation={[-0.3, 0, 0]} material={chrome()} radius={0.12} />
        <BBox args={[0.4, 2.0, 0.5]} position={[18.4, 17.3, -10.4]} rotation={[0.3, 0, 0]} material={chrome()} radius={0.12} />

        {/* ---- the sheet: wrapped round the platen, up the front under the bail, the rest up the back on the paper table */}
        <mesh geometry={paperG} material={paperMat()} castShadow receiveShadow />
        <Printed sp={SEL_PAPER} lines={lines} printed={printed} roll={roll} />
        <group>
          <Seg a={[-15.4, bail.y + bail.ny * 0.42, bail.z + bail.nz * 0.42]} b={[15.4, bail.y + bail.ny * 0.42, bail.z + bail.nz * 0.42]} r={0.12} material={chrome()} />
          {[-6, 6].map((x) => <mesh key={x} position={[x, bail.y + bail.ny * 0.34, bail.z + bail.nz * 0.34]} rotation-z={Math.PI / 2} material={rubber("#2a2b2e")} {...sh}><cylinderGeometry args={[0.3, 0.3, 1.2, 20]} /></mesh>)}
          {[-15.4, 15.4].map((x) => <Band key={x} a={[x, bail.y + bail.ny * 0.42, bail.z + bail.nz * 0.42]} b={[x, PL.y, PL.z]} w={0.4} t={0.15} up={[1, 0, 0]} material={chrome()} />)}
        </group>
        <group>
          <Band a={[0, tableA.y + tableA.ny * 0.14, tableA.z + tableA.nz * 0.14]} b={[0, tableB.y + tableB.ny * 0.14, tableB.z + tableB.nz * 0.14]} w={25} t={0.08} up={[1, 0, 0]} material={chrome("#d6d9de")} />
          {[-12.3, 12.3].map((x) => <Band key={x} a={[x, tableA.y + tableA.ny * 0.3, tableA.z + tableA.nz * 0.3]} b={[x, tableB.y + tableB.ny * 0.3, tableB.z + tableB.nz * 0.3]} w={0.35} t={0.3} up={[0, 0, 1]} material={chrome("#d6d9de")} />)}
        </group>
        {/* the paper scale in front of the platen, with its ticks */}
        <mesh position={[0, 12.3, -7.45]} material={chrome("#dcdfe3")} {...sh}><BevelGeometry args={[30, 0.32, 0.5]} radius={0.06} /></mesh>
        <Instances geometry={tickGeo} material={plastic("#111216")} matrices={tickMs} cast={false} />

        {/* ---- the carrier, riding the rail and the print shaft */}
        <group position={[cx, 0, 0]}>
          <BBox args={[6.4, 2.4, 4.4]} position={[0, 11.3, -4.0]} material={steel("#8d939b")} radius={0.3} />
          {[-3.35, 3.35].map((x) => <BBox key={x} args={[0.3, 2.6, 3.4]} position={[x, 10.8, -3.6]} material={paintedMetal("#4a4f57")} radius={0.1} />)}
          {[-2.3, 2.3].map((x) => (
            <group key={x}>
              <mesh position={[x, RAIL[1], RAIL[2]]} rotation-z={Math.PI / 2} material={brushedAluminium("#c4c8ce")} {...sh}><cylinderGeometry args={[0.78, 0.78, 1.6, 24]} /></mesh>
              <BBox args={[1.4, 1.4, 1.0]} position={[x, 9.9, -5.6]} material={steel("#7d838b")} radius={0.15} />
            </group>
          ))}
          <BBox args={[5.8, 1.1, 1.1]} position={[0, PRINT_SHAFT[1], PRINT_SHAFT[2]]} material={steel("#6f757d")} radius={0.15} />
          <BBox args={[5.8, 1.4, 0.8]} position={[0, 10.2, -1.5]} material={steel("#7d838b")} radius={0.12} />
          {TAPE_Y.map((y) => <mesh key={y} position={[3.0, y, TAPE_Z - 0.25]} rotation-x={Math.PI / 2} material={chrome()} {...sh}><cylinderGeometry args={[0.28, 0.28, 0.22, 16]} /></mesh>)}
          {/* the ribbon cartridge: two spool housings and the bridge, a window on each spool */}
          {[-1, 1].map((sx) => (
            <group key={sx} position={[sx * 3.3, 13.25, -2.3]}>
              <BBox args={[2.4, 1.3, 3.4]} material={plastic("#141518", true)} radius={0.3} />
              <mesh position={[0, 0.655, 0]} rotation-x={-Math.PI / 2} material={plastic("#08090b")}><ringGeometry args={[0.84, 0.95, 28]} /></mesh>
              <mesh position={[0, 0.64, 0]} rotation-x={-Math.PI / 2} material={plastic("#3a2a2c")}><ringGeometry args={[0.3, 0.8, 28]} /></mesh>
              <mesh position={[0, 0.645, 0]} rotation-x={-Math.PI / 2} material={plastic("#d9d4c8")}><ringGeometry args={[0.12, 0.3, 16]} /></mesh>
              <mesh position={[0, 0.67, 0]} rotation-x={-Math.PI / 2} material={glass("#a9bccf", { opacity: 0.18 })}><circleGeometry args={[0.92, 28]} /></mesh>
            </group>
          ))}
          <BBox args={[9.0, 0.8, 1.0]} position={[0, 12.95, -0.9]} material={plastic("#141518", true)} radius={0.25} />
          {/* the ribbon: up from each housing through its guide post, across in front of the ball */}
          {[-1, 1].map((sx) => (
            <group key={sx}>
              <Seg a={[sx * 2.15, 13.7, -6.82]} b={[sx * 2.15, 15.5, -6.82]} r={0.09} material={chrome()} />
              <Band a={[sx * 3.0, 13.9, -3.95]} b={[sx * 2.2, PL.y, -6.75]} w={0.9} t={0.02} up={[0, 1, 0]} material={plastic("#1f1416")} />
              <Band a={[sx * 3.25, 13.35, -3.6]} b={[sx * 2.4, 13.95, -6.9]} w={0.3} t={0.45} up={[0, 1, 0]} material={plastic("#141518", true)} />
            </group>
          ))}
          <mesh position={[0, PL.y, -6.82 - 0.18 * rib]} material={plastic("#1f1416")} castShadow><boxGeometry args={[4.3, 0.9, 0.02]} /></mesh>
          {/* the scale pointer */}
          <mesh position={[0, 12.62, -7.4]} rotation-x={Math.PI / 2} material={plastic("#c23a2c", true)}><coneGeometry args={[0.12, 0.3, 3]} /></mesh>
          {/* the head: fixed yoke arms, the tilting U yoke with the rotate post, then the ball */}
          {[-1, 1].map((sx) => <BBox key={sx} args={[0.35, 2.3, 0.6]} position={[sx * 2.15, 13.7, BALL_C[2]]} material={steel("#9ba1a8")} radius={0.1} />)}
          <group position={[0, BALL_C[1], BALL_C[2] - BALL.strike * rib]}>
            <group rotation-x={-(ROW_LAT0 - ROW_STEP * Math.max(0, Math.min(3, tilt))) * DEG}>
              {[-1, 1].map((sx) => <BBox key={sx} args={[0.22, 1.5, 0.5]} position={[sx * 1.9, -0.6, 0]} material={chrome()} radius={0.08} />)}
              <BBox args={[4.0, 0.22, 0.5]} position={[0, -1.3, 0]} material={chrome()} radius={0.08} />
              <mesh position={[0, -0.85, 0]} material={steel("#c2c6cc")}><cylinderGeometry args={[0.28, 0.28, 0.9, 16]} /></mesh>
              {[-1, 1].map((sx) => <mesh key={sx} position={[sx * 2.05, 0, 0]} rotation-z={Math.PI / 2} material={chrome()}><cylinderGeometry args={[0.12, 0.12, 0.35, 10]} /></mesh>)}
            </group>
            <TypeBall cm tilt={tilt} rotate={rotate} litRow={litRow} litChar={litChar} ghost={ballGhost} />
          </group>
        </group>
      </group>
    </group>
  );
};

// ---------------------------------------------------------------------------------------------------------------
// the typebar machine

const TB_N = 40;
const TB_PL = { r: 1.9, y: 14.2, z: -6.2, len: 28 } as const;
const TB_P: V3 = [0, TB_PL.y, TB_PL.z + TB_PL.r + 0.02];
const TB_C: V3 = [0, 8.2, TB_P[2]];
const TB_RS = 6.4, TB_H = TB_P[1] - TB_C[1], TB_LB = Math.hypot(TB_RS, TB_H) - 0.22;
const TB_REST = 10 * DEG, TB_STRIKE = Math.PI - Math.atan2(TB_H, TB_RS);
const TB_JAM: [number, number] = [19, 20];
const tbPsi = (i: number) => (-72 + (144 * i) / (TB_N - 1)) * DEG;
const TB_PAPER: PaperSpec = { r: TB_PL.r + 0.02, cy: TB_PL.y, cz: TB_PL.z, phiL: 32 * DEG, phiB: -Math.PI + 0.3 };

export const TYPEBAR = {
  /** world units per centimetre */
  S,
  /** typebars, the strike point, the centre of the basket's pivot circle and its radius, a bar's length */
  n: TB_N, strike: TB_P, centre: TB_C, pivotR: TB_RS, barLen: TB_LB,
  /** the bars that jam (`jam`) */
  jam: TB_JAM,
  /** the platen (on the carriage) and the carriage's travel (cm, at carriageX 0 and 1) */
  platen: TB_PL, travel: [-LINE_X0, LINE_X0] as P2,
  colors: { body: "#121316", gold: "#c9a24a", key: "#15161a", felt: "#2c4430" },
} as const;

/** A typebar's swing frame: its pivot, the direction along it at swing s (0 rest .. 1 at the paper), the axis. */
function barFrame(i: number, s: number): { q: THREE.Vector3; d: THREE.Vector3; e: THREE.Vector3; t: THREE.Vector3 } {
  const psi = tbPsi(i), r = new THREE.Vector3(Math.sin(psi), 0, Math.cos(psi)), y = new THREE.Vector3(0, 1, 0);
  const th = TB_REST + (TB_STRIKE - TB_REST) * c01(s);
  const qv = new THREE.Vector3(TB_C[0], TB_C[1], TB_C[2]).add(r.clone().multiplyScalar(TB_RS));
  const d = r.clone().multiplyScalar(Math.cos(th)).add(y.clone().multiplyScalar(Math.sin(th)));
  const e = r.clone().multiplyScalar(-Math.sin(th)).add(y.clone().multiplyScalar(Math.cos(th)));
  const t = new THREE.Vector3().crossVectors(d, e);
  return { q: qv, d, e, t };
}
/** The tip (type slug) of typebar i at swing s, in world units. */
export function typebarTip(i: number, s: number): V3 {
  const b = barFrame(i, s), p = b.q.clone().add(b.d.clone().multiplyScalar(TB_LB));
  return [p.x * S, p.y * S, p.z * S];
}
const carriageCm = (x: number) => -(LINE_X0 + c01(x) * LINE_CHARS * PITCH);

/** Named points of the typebar machine in world units: "strike" (the one print point), "basket", "felt" (where the bars
 * rest), "keyboard", "platen", "carriage", "paper", "lever" (the return lever's paddle), "jam" (where the jammed bars
 * lock), "ribbon", "top". `carriageX` (default 0.5) places the carriage. */
export function typebarPoint(name: string, opts: { carriageX?: number } = {}): V3 {
  const ox = carriageCm(opts.carriageX ?? 0.5);
  const w = (p: V3): V3 => [p[0] * S, p[1] * S, p[2] * S];
  switch (name) {
    case "strike": return w(TB_P);
    case "basket": return w([0, TB_C[1] + 0.5, TB_C[2] + 4]);
    case "felt": return w([0, 8.9, TB_C[2] + 15]);
    case "keyboard": return w([0, 9.4, 15.5]);
    case "platen": return w([ox, TB_PL.y, TB_PL.z]);
    case "carriage": return w([ox, 13, TB_PL.z]);
    case "paper": { const p = paperAt(TB_PAPER, 4); return w([ox, p.y, p.z]); }
    case "lever": return w([ox - 17.0, 17.6, 1.2]);
    case "jam": { const t = typebarTip(TB_JAM[0], 0.92); return t; }
    case "ribbon": return w([0, TB_P[1], TB_P[2] + 0.25]);
    case "top": default: return w([0, 24, -2]);
  }
}

export type TypebarMachineProps = Group & {
  /** per typebar 0..1 swing up toward the paper: a function of the bar's index (0..39, left to right) or an array */
  swing?: ((i: number) => number) | number[];
  /** 0..1 the two `TYPEBAR.jam` bars swing up together and lock just short of the paper */
  jam?: number;
  /** 0..1 the carriage across the line (default: the next character at the print point) */
  carriageX?: number;
  /** 0..1 the carriage-return lever pushed */
  lever?: number;
  /** 0..1 the body turns see-through */
  see?: number;
  /** paper: lines rolled (default `lines`), characters printed on the current line, full lines above */
  paperRoll?: number;
  printed?: number;
  lines?: number;
  /** the key pressed (0..43 by rows of 11, row 0 the top row, as `SELECTRIC.keys`; 44 the space bar; -1 none) and how far */
  pressed?: number;
  press?: number;
  /** 0..1 the jam's lock point flashes */
  flash?: number;
  hit?: number | number[];
  f?: number;
};

const tbSide: [number, number, number][] = [
  [20.5, 0.8, 0.3], [20.5, 3.0, 1.0], [13.0, 8.8, 1.5], [4.0, 10.2, 1.0], [-8.5, 11.4, 1.5], [-12.5, 11.4, 1.0], [-12.5, 0.8, 0.3],
];
const TB_KEY_ROWS = [{ z: 12.8, y: 10.6, n: 11 }, { z: 14.6, y: 9.6, n: 11 }, { z: 16.4, y: 8.6, n: 11 }, { z: 18.2, y: 7.6, n: 11 }];
const tbKeyAt = (i: number): V3 => {
  let k = i;
  for (let r = 0; r < TB_KEY_ROWS.length; r++) {
    const row = TB_KEY_ROWS[r]!;
    if (k < row.n) return [(k - (row.n - 1) / 2) * 2.1 + (r % 2 ? 0.5 : 0), row.y, row.z];
    k -= row.n;
  }
  return [0, 6.6, 19.6];
};

/** A manual typebar typewriter: black enamel body with gold lines, round glass-topped keys, a half-circle basket of 40
 * typebars on a slotted segment, a felt rest, ribbon spools and vibrator, and a sliding carriage with its platen, knobs,
 * paper, bail, scale and the carriage-return lever. World units (centimetres × TYPEBAR.S). */
export const TypebarMachine: React.FC<TypebarMachineProps> = ({
  swing, jam = 0, carriageX, lever = 0, see = 0, paperRoll, printed = 0, lines = 0, pressed = -1, press = 0, flash = 0, hit, f = 0, ...g
}) => {
  const pk = 1 + 0.012 * punch(f, hit);
  const sq = q(see);
  const sw = (i: number) => {
    let v = typeof swing === "function" ? swing(i) : Array.isArray(swing) ? swing[i] ?? 0 : 0;
    if (i === TB_JAM[0] || i === TB_JAM[1]) v = Math.max(v, 0.92 * c01(jam));
    return c01(v);
  };
  const ox = carriageCm(carriageX ?? charCarrierX(Math.max(0, Math.floor(printed))));
  const roll = paperRoll ?? Math.max(0, Math.floor(lines));
  const enamel = own("tb-enamel", () => finish(new THREE.MeshPhysicalMaterial({ color: TYPEBAR.colors.body, roughness: 0.22, metalness: 0.2, clearcoat: 1, clearcoatRoughness: 0.08 }), "paint"));
  const gold = own("tb-gold", () => finish(new THREE.MeshPhysicalMaterial({ color: TYPEBAR.colors.gold, roughness: 0.3, metalness: 1 }), "metal"));
  const unit = geo("unit-box", () => new THREE.BoxGeometry(1, 1, 1));
  const bars: THREE.Matrix4[] = [], slugs: THREE.Matrix4[] = [], heels: THREE.Matrix4[] = [], links: THREE.Matrix4[] = [];
  for (let i = 0; i < TB_N; i++) {
    const s = sw(i), b = barFrame(i, s);
    // the two jammed bars cross a little into each other
    const tw = (i === TB_JAM[0] ? 1 : i === TB_JAM[1] ? -1 : 0) * 0.06 * c01(jam);
    const t = b.t.clone().add(b.d.clone().multiplyScalar(tw)).normalize();
    const basis = (len: number, h: number, th: number, at: THREE.Vector3) => {
      const m = new THREE.Matrix4().makeBasis(b.d.clone().multiplyScalar(len), b.e.clone().multiplyScalar(h), t.clone().multiplyScalar(th));
      m.setPosition(at);
      return m;
    };
    bars.push(basis(TB_LB - 0.5, 0.26, 0.09, b.q.clone().add(b.d.clone().multiplyScalar((TB_LB - 0.5) / 2))));
    slugs.push(basis(0.5, 0.55, 0.24, b.q.clone().add(b.d.clone().multiplyScalar(TB_LB - 0.25))));
    heels.push(basis(0.9, 0.5, 0.1, b.q.clone().add(b.d.clone().multiplyScalar(-0.2))));
    const r = new THREE.Vector3(Math.sin(tbPsi(i)), 0, Math.cos(tbPsi(i)));
    const a = b.q.clone().add(b.d.clone().multiplyScalar(-0.55)), z = b.q.clone().add(r.clone().multiplyScalar(-1.2)).add(new THREE.Vector3(0, -2.4, 0));
    links.push(bandMatrix([a.x, a.y, a.z], [z.x, z.y, z.z], [t.x, t.y, t.z]).multiply(new THREE.Matrix4().makeScale(1, 0.08, 0.2)));
  }
  const slotMs = Array.from({ length: TB_N }, (_, i) => {
    const psi = tbPsi(i);
    return mtx([TB_C[0] + TB_RS * Math.sin(psi), TB_C[1] + 0.25, TB_C[2] + TB_RS * Math.cos(psi)], [0, psi, 0], [0.06, 0.5, 1.5]);
  });
  const segment = geo("tb-segment", () => {
    const s = new THREE.Shape();
    const a0 = -80 * DEG, a1 = 80 * DEG, ri = TB_RS - 0.75, ro = TB_RS + 0.75;
    s.absarc(0, 0, ro, Math.PI / 2 - a1, Math.PI / 2 - a0, false);
    s.absarc(0, 0, ri, Math.PI / 2 - a0, Math.PI / 2 - a1, true);
    const g2 = bevelExtrude(s, 1.0, 0.08, 2, 48);
    g2.rotateX(-Math.PI / 2); // shape (x, y) → (x, -z): turn so the arc opens to the front
    g2.rotateY(Math.PI);
    return g2;
  });
  const felt = geo("tb-felt", () => {
    const s = new THREE.Shape();
    const a = 80 * DEG, ri = TB_RS + TB_LB * Math.cos(TB_REST) - 0.9, ro = ri + 1.4;
    s.absarc(0, 0, ro, Math.PI / 2 - a, Math.PI / 2 + a, false);
    s.absarc(0, 0, ri, Math.PI / 2 + a, Math.PI / 2 - a, true);
    const g2 = bevelExtrude(s, 0.35, 0.05, 2, 48);
    g2.rotateX(-Math.PI / 2);
    g2.rotateY(Math.PI);
    return g2;
  });
  const fulcrum = geo("tb-fulcrum", () => new THREE.TorusGeometry(TB_RS, 0.06, 6, 80, 160 * DEG).rotateX(Math.PI / 2).rotateY(-10 * DEG));
  const pr = Math.round(pressed), pd = 0.6 * c01(press);
  const nKeys = TB_KEY_ROWS.reduce((a, r) => a + r.n, 0);
  const keyTop = geo("tb-keytop", () => new THREE.CylinderGeometry(0.72, 0.72, 0.22, 28));
  const keyRing = geo("tb-keyring", () => new THREE.TorusGeometry(0.74, 0.07, 8, 28).rotateX(Math.PI / 2));
  const keyStem = geo("tb-keystem", () => new THREE.BoxGeometry(0.16, 2.2, 0.3));
  const kDown = (i: number) => (i === pr ? pd : 0);
  const keyTops = Array.from({ length: nKeys }, (_, i) => { const p = tbKeyAt(i); return mtx([p[0], p[1] - kDown(i), p[2]]); });
  const keyRings = keyTops.map((m) => m.clone());
  const keyStems = Array.from({ length: nKeys }, (_, i) => { const p = tbKeyAt(i); return mtx([p[0], p[1] - 1.2 - kDown(i), p[2]], [-0.25, 0, 0]); });
  const keyLevers = Array.from({ length: nKeys }, (_, i) => {
    const p = tbKeyAt(i);
    return bandMatrix([p[0], p[1] - 2.3, p[2]], [p[0] * 0.55, 5.0, TB_C[2] + 6], [1, 0, 0]).multiply(new THREE.Matrix4().makeScale(1, 0.1, 0.35));
  });
  const legendMs: { ch: string; m: THREE.Matrix4 }[] = Array.from({ length: nKeys }, (_, i) => {
    const p = tbKeyAt(i), ch = (KEY_LEGENDS.join("")[i] ?? "").trim();
    return { ch, m: mtx([p[0], p[1] + 0.115, p[2]], [-Math.PI / 2, 0, 0]) };
  }).filter((it, i) => it.ch && i !== pr);
  const legends = mergedGlyphs(`tb-legends|${pr}`, legendMs, 0.6, 0, false);
  const pLeg = pr >= 0 && pr < nKeys ? glyphGeo(KEY_LEGENDS.join("")[pr] ?? " ", 0.6, 0, false) : null;
  const pKey = pr >= 0 && pr < nKeys ? tbKeyAt(pr) : null;
  const rq = Math.round(roll * 40) / 40;
  const paperG = paperGeometry(`tb-paper|${rq}`, TB_PAPER, PAPER_W, rq * LS + PAPER_TOP, PAPER_LEN);
  const bail = paperAt(TB_PAPER, TB_PAPER.phiL * TB_PAPER.r);
  const platenTurn = -(roll * LS) / TB_PL.r;
  const tickGeo = geo("tb-tick", () => new THREE.BoxGeometry(0.035, 0.03, 0.2));
  const tickMs = Array.from({ length: LINE_CHARS + 1 }, (_, i) => mtx([LINE_X0 + i * PITCH, 12.22, -3.3], [0, 0, 0], [1, 1, i % 5 === 0 ? 1.8 : 1]));
  const knurlGeo = geo("tb-knurl", () => new THREE.BoxGeometry(1.5, 0.15, 0.15));
  const knurlMs = (x: number) => Array.from({ length: 26 }, (_, i) => { const a = (i * TAU) / 26; return mtx([x, 1.75 * Math.sin(a), 1.75 * Math.cos(a)], [a, 0, 0]); });
  const fl = q(flash);
  const jamPt = (() => { const a = typebarTip(TB_JAM[0], 0.92), b = typebarTip(TB_JAM[1], 0.92); return [(a[0] + b[0]) / (2 * S), (a[1] + b[1]) / (2 * S), (a[2] + b[2]) / (2 * S)] as V3; })();
  const lv = c01(lever);
  return (
    <group {...g}>
      <group scale={S * pk}>
        {/* ---- body: base plate, feet, two side frames with gold lines, the rear housing, the front apron, a blank plate */}
        <Shell see={sq} base={enamel} color={TYPEBAR.colors.body} geometry={geo("tb-base", () => bevelBoxGeometry([33.5, 0.8, 33], 0.25))} position={[0, 0.4, 4]} />
        {[[-15, -11], [15, -11], [-15, 19], [15, 19]].map(([x, z], i) => (
          <mesh key={i} position={[x!, -0.15, z!]} material={rubber("#1d1d1f")} {...sh}><cylinderGeometry args={[1.0, 1.1, 0.4, 18]} /></mesh>
        ))}
        {[-1, 1].map((sx) => (
          <group key={sx}>
            <Shell see={sq} base={enamel} color={TYPEBAR.colors.body} geometry={sideExtrude("tb-side", tbSide, 1.5, 0.4)} position={[sx * 16.25, 0, 0]} />
            {sq < 0.5 && [[20.0, 3.2, 13.2, 8.6], [12.6, 8.95, 4.2, 10.0], [3.8, 10.05, -8.3, 11.2]].map(([z0, y0, z1, y1], k) => (
              <Band key={k} a={[sx * 17.03, y0! - 0.35, z0!]} b={[sx * 17.03, y1! - 0.35, z1!]} w={0.08} t={0.02} up={[0, 1, 0]} material={gold} cast={false} />
            ))}
          </group>
        ))}
        <Shell see={sq} base={enamel} color={TYPEBAR.colors.body} geometry={geo("tb-rear", () => bevelBoxGeometry([31, 10.4, 5.4], 0.5))} position={[0, 6.0, -9.8]} />
        <Shell see={sq} base={enamel} color={TYPEBAR.colors.body} geometry={geo("tb-apron", () => bevelBoxGeometry([31, 2.6, 1.0], 0.3))} position={[0, 2.1, 20.0]} />
        <mesh position={[0, 9.0, -7.08]} material={gold} {...sh}><BevelGeometry args={[8, 1.3, 0.1]} /></mesh>
        {sq < 0.5 && <Band a={[-15.2, 10.9, -7.08]} b={[15.2, 10.9, -7.08]} w={0.08} t={0.02} up={[0, 1, 0]} material={gold} cast={false} />}

        {/* ---- the keyboard: round glass-topped keys in chrome rings, stems, levers back to the basket, the space bar */}
        <Instances geometry={keyTop} material={plastic(TYPEBAR.colors.key, true)} matrices={keyTops} />
        <Instances geometry={keyRing} material={chrome()} matrices={keyRings} />
        <Instances geometry={keyStem} material={steel("#8c9198")} matrices={keyStems} />
        <Instances geometry={unit} material={steel("#6c7178")} matrices={keyLevers} cast={false} />
        {legends && <mesh geometry={legends} material={mat("white", "#f2efe6", { roughness: 0.5 })} />}
        {pLeg && pKey && <mesh geometry={pLeg} position={[pKey[0], pKey[1] + 0.115 - pd, pKey[2]]} rotation-x={-Math.PI / 2} material={mat("white", "#f2efe6", { roughness: 0.5 })} />}
        {(() => { const p = tbKeyAt(nKeys), d = pr === nKeys ? pd : 0; return (
          <group>
            <BBox args={[13, 0.5, 0.9]} position={[p[0], p[1] - d, p[2]]} material={plastic(TYPEBAR.colors.key, true)} radius={0.2} />
            {[-5.5, 5.5].map((x) => <BBox key={x} args={[0.3, 2.2, 0.3]} position={[x, p[1] - 1.2 - d, p[2] - 0.5]} rotation={[-0.4, 0, 0]} material={chrome()} radius={0.08} />)}
          </group>
        ); })()}

        {/* ---- the basket: slotted segment, fulcrum wire, felt rest, 40 typebars with slugs, heels and sublevers */}
        <mesh geometry={segment} position={[TB_C[0], TB_C[1] - 0.25, TB_C[2]]} material={brushedAluminium("#b4b9c0")} {...sh} />
        <Instances geometry={unit} material={plastic("#0c0d0f")} matrices={slotMs} cast={false} />
        <mesh geometry={fulcrum} position={TB_C} material={chrome()} />
        <mesh geometry={felt} position={[TB_C[0], 8.9, TB_C[2]]} material={rubber(TYPEBAR.colors.felt)} receiveShadow />
        <Instances geometry={unit} material={steel("#b8bdc4")} matrices={bars} />
        <Instances geometry={unit} material={steel("#8a9097")} matrices={slugs} />
        <Instances geometry={unit} material={steel("#9aa0a7")} matrices={heels} />
        <Instances geometry={unit} material={steel("#70767d")} matrices={links} cast={false} />
        {fl > 0.04 && <mesh position={jamPt} material={xray("#ff6a3c", fl * 1.6)} userData={{ noClip: true }}><sphereGeometry args={[0.9, 20, 14]} /></mesh>}
        {/* the type guide and ribbon vibrator just in front of the print point */}
        <group position={[0, TB_P[1] - 0.75, TB_P[2] + 0.35]}>
          {[-0.45, 0.45].map((x) => <BBox key={x} args={[0.12, 0.9, 0.2]} position={[x, 0, 0]} material={chrome()} radius={0.04} />)}
          <BBox args={[1.2, 0.14, 0.2]} position={[0, -0.45, 0]} material={chrome()} radius={0.04} />
        </group>

        {/* ---- ribbon: two spools in their cups, the ribbon down to the vibrator and across in front of the paper */}
        {[-1, 1].map((sx) => (
          <group key={sx} position={[sx * 8.5, 11.6, -1.4]}>
            <mesh material={enamel} {...sh}><cylinderGeometry args={[2.2, 2.0, 0.6, 32]} /></mesh>
            <mesh position={[0, 0.55, 0]} material={plastic("#1f1416")} {...sh}><cylinderGeometry args={[1.6, 1.6, 0.9, 32]} /></mesh>
            <mesh position={[0, 0.55, 0]} material={plastic("#6b1d1d")}><cylinderGeometry args={[1.62, 1.62, 0.45, 32]} /></mesh>
            <mesh position={[0, 1.15, 0]} material={chrome()} {...sh}><cylinderGeometry args={[0.45, 0.45, 0.3, 16]} /></mesh>
            <Band a={[sx * -1.5, 0.55, -0.4]} b={[sx * -7.6, TB_P[1] - 11.6, TB_P[2] + 1.65]} w={0.9} t={0.02} up={[0, 1, 0]} material={plastic("#1f1416")} />
          </group>
        ))}
        <mesh position={[0, TB_P[1], TB_P[2] + 0.25]} material={plastic("#1f1416")}><boxGeometry args={[1.9, 0.9, 0.02]} /></mesh>

        {/* ---- the carriage: rails, end plates, platen with knobs, paper, bail, scale, the return lever */}
        {[-8.6, -3.6].map((z) => <Seg key={z} a={[-17, 11.7, z]} b={[17, 11.7, z]} r={0.3} material={chrome()} />)}
        <group position={[ox, 0, 0]}>
          <mesh position={[0, 12.15, -6.1]} material={enamel} {...sh}><BevelGeometry args={[29.4, 0.5, 5.6]} radius={0.15} /></mesh>
          {[-1, 1].map((sx) => <BBox key={sx} args={[0.5, 4.2, 5.2]} position={[sx * 14.6, 13.6, TB_PL.z]} material={enamel} radius={0.2} />)}
          <group position={[0, TB_PL.y, TB_PL.z]} rotation-x={platenTurn}>
            <mesh rotation-z={Math.PI / 2} material={rubber("#18191b")} {...sh}><cylinderGeometry args={[TB_PL.r, TB_PL.r, TB_PL.len, 56]} /></mesh>
            <mesh rotation-z={Math.PI / 2} material={steel()}><cylinderGeometry args={[0.3, 0.3, 33, 12]} /></mesh>
            {[-1, 1].map((sx) => (
              <group key={sx}>
                <mesh position={[sx * 16.1, 0, 0]} rotation-z={Math.PI / 2} material={plastic("#141417", true)} {...sh}><cylinderGeometry args={[1.7, 1.7, 1.5, 36]} /></mesh>
                <Instances geometry={knurlGeo} material={plastic("#202024")} matrices={knurlMs(sx * 16.1)} cast={false} />
                <mesh position={[sx * 16.9, 0, 0]} rotation-z={Math.PI / 2} material={chrome()}><cylinderGeometry args={[0.6, 0.6, 0.12, 20]} /></mesh>
              </group>
            ))}
          </group>
          <mesh geometry={paperG} material={paperMat()} castShadow receiveShadow />
          <Printed sp={TB_PAPER} lines={lines} printed={printed} roll={roll} />
          <Seg a={[-13.5, bail.y + bail.ny * 0.4, bail.z + bail.nz * 0.4]} b={[13.5, bail.y + bail.ny * 0.4, bail.z + bail.nz * 0.4]} r={0.11} material={chrome()} />
          {[-5, 5].map((x) => <mesh key={x} position={[x, bail.y + bail.ny * 0.32, bail.z + bail.nz * 0.32]} rotation-z={Math.PI / 2} material={rubber("#2a2b2e")} {...sh}><cylinderGeometry args={[0.28, 0.28, 1.1, 18]} /></mesh>)}
          <mesh position={[0, 12.05, -3.3]} material={chrome("#dcdfe3")} {...sh}><BevelGeometry args={[27, 0.3, 0.5]} radius={0.06} /></mesh>
          <Instances geometry={tickGeo} material={plastic("#111216")} matrices={tickMs} cast={false} />
          {/* the carriage-return lever on the left end: pivot block, the arm forward, the flat paddle */}
          <group position={[-15.2, 15.2, -4.6]} rotation-y={0.55 * lv}>
            <mesh material={chrome()} {...sh}><cylinderGeometry args={[0.45, 0.45, 0.6, 16]} /></mesh>
            <Band a={[0, 0.2, 0]} b={[-1.8, 2.4, 5.8]} w={0.5} t={0.22} up={[1, 0, 0]} material={chrome()} />
            <BBox args={[0.35, 1.2, 2.2]} position={[-1.8, 2.4, 5.8]} rotation={[0.3, 0, 0]} material={chrome()} radius={0.12} />
          </group>
        </group>
      </group>
    </group>
  );
};

// ---------------------------------------------------------------------------------------------------------------
// the whiffletree (added 2026-12-27 for v-20261227-22, additive: nothing above changed)

/** The whiffletree's layout (world units, its own frame: the x-y plane facing +z, the latches at the bottom, the output
 * pulley at the top right). `gap` between input rods, `rise` between levers, `travel` a hooked latch's drop. */
export const WHIFF = { gap: 0.5, rise: 0.42, travel: 0.16, latchY: -0.55, pulleyR: 0.2, colors: { steel: "#b9bec5", lit: "#ffb340", latch: "#7d838b" } } as const;

/** Where each lever's pieces sit for `weights` (one per input, left to right): the input rods' x, each lever's height,
 * the summing points' x (node k = the output of lever k; node 0 = input 0), the output's x and the pulley's centre. */
export function whiffLayout(weights: readonly number[]): { xs: number[]; ys: number[]; nodes: number[]; outX: number; pulley: V3 } {
  const n = Math.max(2, weights.length);
  const xs = Array.from({ length: n }, (_, i) => i * WHIFF.gap);
  const ys = Array.from({ length: n }, (_, k) => k * WHIFF.rise);
  const nodes = [xs[0]!];
  let W = Math.max(1e-6, Math.abs(weights[0] ?? 1));
  for (let k = 1; k < n; k++) {
    const w = Math.max(1e-6, Math.abs(weights[k] ?? 1));
    W += w;
    nodes.push(nodes[k - 1]! + (w / W) * (xs[k]! - nodes[k - 1]!));
  }
  const outX = nodes[n - 1]!;
  return { xs, ys, nodes, outX, pulley: [outX + WHIFF.pulleyR, ys[n - 1]! + 0.55, 0] };
}

/** Each input rod's drop (world units, down positive): a negative weight's latch works the other way, its rod rising
 * as its latch is pulled (the lever then subtracts). */
function whiffDrops(weights: readonly number[], pull: readonly number[]): number[] {
  return weights.map((w, i) => (w < 0 ? -1 : 1) * WHIFF.travel * c01(pull[i] ?? 0));
}
/** The summing pins' drops down the cascade (node 0 = input 0), lever ratios by the weights' sizes. */
function whiffNodes(weights: readonly number[], d: number[]): number[] {
  const D: number[] = [d[0] ?? 0];
  let W = Math.abs(weights[0] ?? 1);
  for (let k = 1; k < weights.length; k++) { const w = Math.abs(weights[k] ?? 1); W += w; D.push(D[k - 1]! + (w / W) * ((d[k] ?? 0) - D[k - 1]!)); }
  return D;
}

/** The whiffletree's output, -1..1 of the travel (the weighted sum over the sum of the weights' sizes; negative weights
 * subtract): the weighted sum of the inputs' pulls (code[i] * bail, or `pull` given directly). */
export function whiffSum(weights: readonly number[], pull: readonly number[]): number {
  let s = 0, W = 0;
  weights.forEach((w, i) => { s += w * c01(pull[i] ?? 0); W += Math.abs(w); });
  return W > 0 ? s / W : 0;
}

/** Named points of a whiffletree in its own frame (add the group's position and scale): "pulley" (the output pulley's
 * centre), "out" (the top of the output link), "latch:i" (input i's latch), "lever:k" (lever k's summing pin). */
export function whiffPoint(name: string, weights: readonly number[], pull: readonly number[] = []): V3 {
  const L = whiffLayout(weights);
  const d = whiffDrops(weights, pull);
  const D = whiffNodes(weights, d);
  if (name === "pulley") return L.pulley;
  if (name === "out") return [L.outX, L.ys[L.ys.length - 1]! + 0.55, 0];
  const [kind, idx] = name.split(":");
  const i = Math.max(0, Math.min(L.xs.length - 1, Number(idx) || 0));
  if (kind === "latch") return [L.xs[i]! + ((weights[i] ?? 1) < 0 ? 0.28 : 0), WHIFF.latchY - Math.abs(d[i] ?? 0), 0];
  if (kind === "lever") return [L.nodes[i]!, L.ys[i]! - D[i]!, 0];
  return [L.outX / 2, L.ys[L.ys.length - 1]! / 2, 0];
}

export type WhiffletreeProps = Group & {
  /** each input's weight, left to right (the lever ratios are cut so the output is their weighted sum; a negative weight
   * subtracts: its latch works through a rocker that pushes its rod up) */
  weights?: number[];
  /** which latches are hooked onto the bail: 0..1 per input (a hooked latch glows) */
  code?: number[];
  /** 0..1 the cycle bail pulls down; the hooked latches go with it, the others stay */
  bail?: number;
  /** 0..1 the levers glow along the path of the pull (the output may move up as well as down) */
  lit?: number;
  /** 0..1 the output pulley and its tape glow */
  outLit?: number;
  /** how far the output tape runs off the pulley toward -x (world units) */
  tape?: number;
  /** draw the slotted back plate and the frame */
  frame?: boolean;
  hit?: number | number[];
  f?: number;
};

/** A whiffletree linkage, the Selectric's mechanical digital-to-analog converter: a latch per code bit at the bottom,
 * hooked onto a cycle bail that pulls down; a cascade of levers, each joining the last lever's summing pin to the next
 * input rod, its pin cut at weight / running weight so the output is the weighted sum; the output link up to a pulley
 * that turns by the sum and pays out a steel tape. World units, x-y plane, facing +z. */
export const Whiffletree: React.FC<WhiffletreeProps> = ({ weights = [1, 2], code = [], bail = 0, lit = 0, outLit = 0, tape = 1.2, frame = true, hit, f = 0, ...g }) => {
  const L = whiffLayout(weights);
  const n = L.xs.length;
  const pull = L.xs.map((_, i) => c01(code[i] ?? 0) * c01(bail));
  const d = whiffDrops(weights, pull);
  const D = whiffNodes(weights, d);
  const pk = 1 + 0.02 * punch(f, hit);
  const lq = q(lit), oq = q(outLit);
  const steelM = steel(WHIFF.colors.steel);
  const leverM = lq > 0.04 ? mat("white", "#d9b98a", { metalness: 0.7, roughness: 0.3, emissive: WHIFF.colors.lit, emissiveIntensity: Math.round(lq * 10) / 10 * 0.9 }) : steelM;
  const pinM = chrome();
  const hooked = (i: number) => c01(code[i] ?? 0) > 0.5;
  const top = L.ys[n - 1]! + 0.55;
  const outD = D[n - 1]!;
  const P = L.pulley;
  const turn = outD / WHIFF.pulleyR;
  const tapeM = oq > 0.04 ? glow(WHIFF.colors.lit, Math.round((0.5 + 0.5 * oq) * 10) / 10) : steel("#c9cdd3");
  const bailY = WHIFF.latchY - 0.16 - WHIFF.travel * c01(bail);
  const pin = (x: number, y: number, r = 0.035) => (
    <mesh position={[x, y, 0.03]} rotation-x={Math.PI / 2} material={pinM} castShadow><cylinderGeometry args={[r, r, 0.12, 14]} /></mesh>
  );
  const lever = (x0: number, y0: number, x1: number, y1: number, key: string) => {
    const len = Math.hypot(x1 - x0, y1 - y0), a = Math.atan2(y1 - y0, x1 - x0);
    return (
      <mesh key={key} position={[(x0 + x1) / 2, (y0 + y1) / 2, 0]} rotation-z={a} material={leverM} castShadow receiveShadow>
        <BevelGeometry args={[len + 0.1, 0.075, 0.045]} radius={0.012} />
      </mesh>
    );
  };
  return (
    <group {...g}>
      <group scale={pk}>
        {frame && (
          <group position={[(L.xs[n - 1]! + P[0]) / 2, (WHIFF.latchY + top) / 2 - 0.05, -0.09]}>
            <mesh material={paintedMetal("#3c4148")} receiveShadow><BevelGeometry args={[L.xs[n - 1]! + 1.1, top - WHIFF.latchY + 0.75, 0.04]} radius={0.01} /></mesh>
            {L.xs.map((x, i) => (
              <mesh key={i} position={[x - (L.xs[n - 1]! + P[0]) / 2, -0.05, 0.022]} material={plastic("#16171a")}><boxGeometry args={[0.07, top - WHIFF.latchY - 0.2, 0.005]} /></mesh>
            ))}
          </group>
        )}
        {/* the cycle bail under the latches */}
        <mesh position={[(L.xs[n - 1]!) / 2 + 0.14, bailY, 0.02]} rotation-z={Math.PI / 2} material={steel("#9aa0a7")} castShadow>
          <cylinderGeometry args={[0.035, 0.035, L.xs[n - 1]! + 0.85, 14]} />
        </mesh>
        {/* input rods with their latches; a hooked latch rides the bail down and glows */}
        {L.xs.map((x, i) => {
          const endY = (i === 0 ? L.ys[1]! : L.ys[i]!) - d[i]!;
          const latchM = hooked(i) ? glow(WHIFF.colors.lit, 0.95) : steel(WHIFF.colors.latch);
          const neg = (weights[i] ?? 1) < 0;
          const drop = Math.abs(d[i]!);
          // a negative input: the latch sits to the right and a rocker turns its pull into a push up the rod
          const lx = neg ? x + 0.28 : x;
          const ly = WHIFF.latchY - drop;
          const rodBottom = neg ? WHIFF.latchY + 0.1 + drop : ly;
          return (
            <group key={i}>
              <Seg a={[x, rodBottom, 0]} b={[x, endY, 0]} r={0.022} material={steelM} />
              {neg && (
                <group>
                  <Seg a={[x, WHIFF.latchY + 0.1 + drop, 0.04]} b={[lx, WHIFF.latchY + 0.1 - drop, 0.04]} r={0.02} material={leverM} />
                  {pin(x + 0.14, WHIFF.latchY + 0.1, 0.03)}
                  <Seg a={[lx, WHIFF.latchY + 0.1 - drop, 0]} b={[lx, ly, 0]} r={0.018} material={steelM} />
                </group>
              )}
              <mesh position={[lx, ly - 0.05, 0.02]} material={latchM} castShadow><BevelGeometry args={[0.13, 0.14, 0.07]} radius={0.015} /></mesh>
              <mesh position={[lx + (hooked(i) ? 0.02 : 0.08), ly - 0.12, 0.02]} material={latchM}><BevelGeometry args={[0.1, 0.04, 0.06]} radius={0.01} /></mesh>
            </group>
          );
        })}
        {/* the cascade: lever k joins node k-1 (raised by a link from lever k-1, or input 0's rod) and input k */}
        {Array.from({ length: n - 1 }, (_, j) => {
          const k = j + 1;
          const yk = L.ys[k]!;
          const xl = L.nodes[k - 1]!, xr = L.xs[k]!;
          const yl = yk - D[k - 1]!, yr = yk - d[k]!;
          const link = k >= 2 ? <Seg a={[xl, L.ys[k - 1]! - D[k - 1]!, 0.05]} b={[xl, yl, 0.05]} r={0.02} material={steelM} /> : null;
          return (
            <group key={k}>
              {lever(xl, yl, xr, yr, `l${k}`)}
              {link}
              {pin(xl, yl)}{pin(xr, yr)}
              {pin(L.nodes[k]!, yk - D[k]!, 0.045)}
            </group>
          );
        })}
        {/* the output link up to the pulley, the pulley turning by the sum, the tape paying out toward -x */}
        <Seg a={[L.outX, L.ys[n - 1]! - outD, 0.05]} b={[L.outX, top - 0.02, 0.05]} r={0.022} material={oq > 0.04 ? tapeM : steelM} />
        <group position={P} rotation-z={turn}>
          <mesh rotation-x={Math.PI / 2} material={brushedAluminium("#c4c8ce")} castShadow><cylinderGeometry args={[WHIFF.pulleyR, WHIFF.pulleyR, 0.08, 36]} /></mesh>
          <mesh position={[0, 0, 0.045]} rotation-x={Math.PI / 2} material={pinM}><cylinderGeometry args={[0.05, 0.05, 0.03, 16]} /></mesh>
          <mesh position={[0, WHIFF.pulleyR * 0.62, 0.045]} material={oq > 0.04 ? glow(WHIFF.colors.lit, 1) : plastic("#b8322a", true)}><boxGeometry args={[0.04, WHIFF.pulleyR * 0.7, 0.01]} /></mesh>
        </group>
        <mesh position={[P[0] - tape / 2, P[1] + WHIFF.pulleyR, 0]} material={tapeM}><boxGeometry args={[tape, 0.012, 0.06]} /></mesh>
      </group>
    </group>
  );
};

// ---------------------------------------------------------------------------------------------------------------
// the jammed pair, drawn bold (added 2026-12-27 for v-20261227-22, additive: nothing above changed)

/** Two typebars of a `TypebarMachine` (default the two `TYPEBAR.jam` bars) drawn bold over the machine's own thin ones,
 * in the same frame (put it in the machine's group, world units): each a thick steel arm from its pivot on the basket to
 * a type slug, swinging up with `swing` (0 rest .. 1 at the paper). With `jam` 0..1 both swing up together, cross and
 * lock short of the paper (as `TypebarMachine` jam), the locked slugs glowing red with `lit`. `thick` scales the arms. */
export const TypebarPair: React.FC<Group & { bars?: [number, number]; swing?: [number, number]; jam?: number; thick?: number; lit?: number; f?: number; hit?: number | number[] }> = ({
  bars = TB_JAM, swing = [0, 0], jam = 0, thick = 3, lit = 0, f = 0, hit, ...g
}) => {
  const pk = 1 + 0.04 * punch(f, hit);
  const lq = q(lit);
  const armM = lq > 0.04 ? mat("white", "#c9cdd3", { metalness: 0.8, roughness: 0.3, emissive: "#ff4a2a", emissiveIntensity: Math.round(lq * 10) / 10 * 0.2 }) : steel("#c3c8ce");
  const slugM = lq > 0.04 ? glow("#ff5a3c", Math.round((0.6 + 0.4 * lq) * 10) / 10) : steel("#9aa0a7");
  return (
    <group {...g}>
      <group scale={S}>
        {bars.map((i, j) => {
          const s = c01(Math.max(swing[j] ?? 0, 0.92 * c01(jam)));
          const b = barFrame(i, s);
          const tw = (j === 0 ? 1 : -1) * 0.06 * c01(jam);
          const t = b.t.clone().add(b.d.clone().multiplyScalar(tw)).normalize();
          const basis = (len: number, h: number, th: number, at: THREE.Vector3) => {
            const m = new THREE.Matrix4().makeBasis(b.d.clone().multiplyScalar(len), b.e.clone().multiplyScalar(h), t.clone().multiplyScalar(th));
            m.setPosition(at);
            const p = new THREE.Vector3(), r = new THREE.Quaternion(), sc = new THREE.Vector3();
            m.decompose(p, r, sc);
            return { p, r, sc };
          };
          const arm = basis(TB_LB - 0.5, 0.26 * thick, 0.09 * thick, b.q.clone().add(b.d.clone().multiplyScalar((TB_LB - 0.5) / 2)));
          const slug = basis(0.6, 0.55 * Math.min(2, thick * 0.7), 0.24 * Math.min(2, thick * 0.7), b.q.clone().add(b.d.clone().multiplyScalar(TB_LB - 0.25)));
          return (
            <group key={i} scale={pk}>
              <mesh position={arm.p} quaternion={arm.r} scale={arm.sc} material={armM} castShadow receiveShadow><boxGeometry args={[1, 1, 1]} /></mesh>
              <mesh position={slug.p} quaternion={slug.r} scale={slug.sc} material={slugM} castShadow><boxGeometry args={[1, 1, 1]} /></mesh>
              <mesh position={b.q} quaternion={new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), t)} material={chrome()}><cylinderGeometry args={[0.12 * thick, 0.12 * thick, 0.2 * thick, 12]} /></mesh>
            </group>
          );
        })}
      </group>
    </group>
  );
};
