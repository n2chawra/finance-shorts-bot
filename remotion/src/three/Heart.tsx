// Heart (2026-12-25, for v-20261225-81, Body Opened Up: how a stent reaches the heart from the wrist). Pieces for the
// see-inside glass body kit (`Body.tsx`), shapes after OpenStax Anatomy & Physiology figs. 19.4 and 20.5 (the heart's
// surface and its coronary arteries) and NHLBI / NHS drawings of angioplasty.
//
//   `GlassHeart`   the heart in its own units (about 1.1 tall; the apex down and to the body's left, +x; front +z): two
//                  ventricles as one tilted cone with the interventricular groove, the two atria and the left auricle
//                  behind, the aorta rising from the base and arching back and left over the pulmonary trunk, the left
//                  subclavian artery leaving the arch, and the coronary arteries on the surface (left main, the left
//                  anterior descending down the front groove with a diagonal branch, the circumflex round the left, the
//                  right coronary round the right). `beat` the squeeze, `narrow` 0..1 a yellow fatty lump on the LAD at
//                  `HEART.plaqueU` with the artery past it thinner, `dim` 0..1 the muscle past the lump turns dull blue,
//                  `xray` 0..1 turns it to a grey-blue X-ray silhouette, `dye` 0..1 runs white dye down the arteries
//                  (past a narrowing it stays a thread), `stent` 0..1 a gold glint where the stent sits, `lit` the blood
//                  in the arteries brighter.
//   `HEART`        points in the heart's units (left ostium, the lump, apex, the arch, the subclavian end, the patch) and
//                  `heartPoint(p, at, s)` to place one in a scene where the heart stands at `at` with scale `s`.
//   `Catheter`     a thin glowing tube along points (`draw` 0..1 how far it has gone, `tip` glows its end, `r`).
//   `ArteryCut`    an artery cut open lengthwise, big (its inner radius 1, along x from -4 to 4, the cut facing +z): the
//                  red wall with its cut edge, blood cells flowing (`flow` speed, they jam at a narrowing), the fatty
//                  lump (`plaque` 0..1 how far it closes the way, `flat` 0..1 squashed into the wall), the catheter's end
//                  at the left, the wire (`wire` 0..1 threads in), the stent riding the wire (`ride` 0..1 to the lump,
//                  `open` 0..1), the balloon in it (`inflate` 0..1, `pull` 0..1 the balloon and wire pulled back out).
//                  `clot` 0..1 tears the lump open and grows a dark clot across the way (since 27 Dec 2026).
//   `Stent`        the mesh tube alone (along x): rings of zigzag struts and links, `open` 0..1 from crimped to open,
//                  `see` 0..1 makes it see-through, `glint` 0..1 gold.
//   `Balloon`      the balloon alone (along x): folded with ridges, swelling on `inflate`, limp on `flat`.
//   `StentOnLad`   the stent placed on the heart's LAD at `u` (in the heart's units).
// Pure functions of their props (frames): no clocks, no Math.random. No figures or lettering are drawn here.
import React from "react";
import * as THREE from "three";
import { rnd, type V3 } from "./core";
import { glow, mat, xray } from "./Proc";
import { BODYC, varTube } from "./Body";
import { lumpGeometry, tissue } from "./Tissue";


type Group = React.JSX.IntrinsicElements["group"];
const TAU = Math.PI * 2;
const c01 = (x: number) => Math.min(1, Math.max(0, x));
const q = (x: number, n = 10) => Math.round(c01(x) * n) / n;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

const geoCache = new Map<string, THREE.BufferGeometry>();
function cached<T extends THREE.BufferGeometry>(key: string, make: () => T): T {
  let g = geoCache.get(key);
  if (!g) { g = make(); geoCache.set(key, g); }
  return g as T;
}

// ---------------------------------------------------------------------------------------------------------------
// the heart's shape

const TILT = 0.45;            // the long axis leans: the apex down and to the body's left (+x)
const CY = -0.12;             // the ventricles' centre height

/** A unit direction → a point on the ventricles' surface (heart units). */
function ventricle(x: number, y: number, z: number): V3 {
  const t = (1 - y) / 2;      // 0 at the base, 1 at the apex
  const w = t < 0.35 ? 1 - 0.18 * ((0.35 - t) / 0.35) ** 2 : 1 - 0.9 * ((t - 0.35) / 0.65) ** 1.7;
  // the interventricular groove: a shallow dip down the front, a little to the right of the middle
  const groove = 1 - 0.05 * Math.exp(-(((x + 0.05) / 0.12) ** 2)) * (z > 0 ? 1 : 0);
  const px = x * 0.44 * w * groove, py = y * 0.42 + CY, pz = z * 0.36 * w * groove;
  const c = Math.cos(TILT), s = Math.sin(TILT);
  return [px * c - (py - CY) * s, px * s + (py - CY) * c + CY, pz];
}
function unit(x: number, y: number, z?: number): [number, number, number] {
  const zz = z ?? Math.sqrt(Math.max(0, 1 - x * x - y * y));
  const l = Math.hypot(x, y, zz) || 1;
  return [x / l, y / l, zz / l];
}
/** A point on the surface lifted a little off it (for the vessels that run on it). */
function onSurface(x: number, y: number, z?: number, lift = 0.022): V3 {
  const [a, b, c] = unit(x, y, z);
  const p = ventricle(a, b, c);
  const o: V3 = [Math.sin(TILT) * 0.0, CY, 0];
  const d = [p[0] - o[0], p[1] - o[1], p[2] - o[2]];
  const l = Math.hypot(d[0]!, d[1]!, d[2]!) || 1;
  return [p[0] + (lift * d[0]!) / l, p[1] + (lift * d[1]!) / l, p[2] + (lift * d[2]!) / l];
}

const LAD: V3[] = Array.from({ length: 13 }, (_, i) => {
  const y = lerp(0.86, -0.95, i / 12);
  return onSurface(-0.05 + 0.08 * (i / 12), y);
});
const DIAG: V3[] = Array.from({ length: 7 }, (_, i) => {
  const k = i / 6;
  return onSurface(lerp(-0.02, 0.62, k), lerp(0.42, -0.25, k));
});
const CIRC: V3[] = Array.from({ length: 9 }, (_, i) => {
  const a = lerp(0.2, 2.5, i / 8), r = Math.sqrt(1 - 0.74 * 0.74);
  return onSurface(Math.sin(a) * r, 0.74, Math.cos(a) * r);
});
const RCA: V3[] = Array.from({ length: 9 }, (_, i) => {
  const a = lerp(-0.25, -2.6, i / 8), r = Math.sqrt(1 - 0.7 * 0.7);
  return onSurface(Math.sin(a) * r, 0.7 - 0.25 * (i / 8) ** 2, Math.cos(a) * r);
});
/** small branches off the front artery, spreading to both sides over the muscle */
const TWIGS: V3[][] = [[0.5, 1, 0.5], [0.22, -1, 0.42], [-0.05, 1, 0.45], [-0.3, -1, 0.34], [-0.5, 1, 0.3], [0.66, -1, 0.4]].map(([y0, s, len]) =>
  Array.from({ length: 6 }, (_, i) => {
    const k = i / 5;
    return onSurface(-0.02 + s! * len! * k, y0! - 0.42 * k - 0.05 * Math.sin(k * 7 + y0! * 9), undefined, 0.012);
  }));
/** the great cardiac vein, beside the front artery */
const VEIN: V3[] = Array.from({ length: 11 }, (_, i) => onSurface(0.03 + 0.1 * (i / 10), lerp(0.8, -0.8, i / 10), undefined, 0.012));
const AORTA: V3[] = [[-0.13, 0.26, 0.05], [-0.13, 0.5, 0.06], [-0.11, 0.68, 0.04], [-0.04, 0.8, -0.04], [0.06, 0.83, -0.12], [0.14, 0.74, -0.2], [0.17, 0.5, -0.24], [0.17, 0.1, -0.25], [0.16, -0.3, -0.25]];
const LEFT_OSTIUM: V3 = [-0.07, 0.34, 0.11];
const LEFT_MAIN: V3[] = [LEFT_OSTIUM, [-0.04, 0.33, 0.16], LAD[0]!];
const SUBCLAVIAN: V3[] = [[0.04, 0.82, -0.09], [0.07, 0.95, -0.1], [0.11, 1.08, -0.1]];
const PULM: V3[] = [[-0.03, 0.24, 0.2], [0.0, 0.44, 0.18], [0.05, 0.58, 0.06], [0.12, 0.6, -0.02]];

/** Where the fatty lump sits along the LAD (0 at its top, 1 at the apex). */
const PLAQUE_U = 0.26;
function along(points: V3[], u: number): V3 {
  const p = new THREE.CatmullRomCurve3(points.map((v) => new THREE.Vector3(...v))).getPointAt(c01(u));
  return [p.x, p.y, p.z];
}

export const HEART = {
  lcaOstium: LEFT_OSTIUM,
  ladTop: LAD[0]!,
  plaque: along(LAD, PLAQUE_U),
  apex: ventricle(0, -1, 0),
  patch: onSurface(0.2, -0.2),
  archTop: AORTA[4]!,
  root: AORTA[0]!,
  subclavianEnd: SUBCLAVIAN[SUBCLAVIAN.length - 1]!,
  /** the catheter's way inside the heart's units: down the subclavian, over the arch, down to the root, into the left
   * main artery, its tip in the LAD just before the lump */
  path: [...[...SUBCLAVIAN].reverse(), AORTA[4]!, AORTA[3]!, AORTA[2]!, AORTA[1]!, [-0.11, 0.36, 0.08] as V3, LEFT_OSTIUM, LEFT_MAIN[1]!, LAD[0]!, along(LAD, PLAQUE_U * 0.6)],
  plaqueU: PLAQUE_U,
  lad: LAD,
};
/** A heart-unit point in a scene where the heart group stands at `at` with uniform scale `s` (no rotation). */
export const heartPoint = (p: V3, at: V3, s: number): V3 => [at[0] + p[0] * s, at[1] + p[1] * s, at[2] + p[2] * s];

function ventricleGeometry(dim: number): THREE.BufferGeometry {
  const g = new THREE.SphereGeometry(1, 96, 72);
  const pos = g.attributes.position as THREE.BufferAttribute;
  const lad = LAD.map((p) => new THREE.Vector3(...p));
  const fat = new THREE.Color("#dba552");
  const col: number[] = [];
  const pink = new THREE.Color("#c4474d"), deep = new THREE.Color("#8f2430"), dull = new THREE.Color("#4a4258");
  const patch = new THREE.Vector3(...HEART.patch);
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    const p = ventricle(x, y, z);
    pos.setXYZ(i, p[0], p[1], p[2]);
    // muscle fibres: faint bands spiralling round the cone
    const band = 0.5 + 0.5 * Math.sin(10 * Math.atan2(z, x) + 7 * y);
    const c = deep.clone().lerp(pink, 0.55 + 0.25 * band);
    const d = new THREE.Vector3(...p).distanceTo(patch);
    const k = dim * c01(1 - (d - 0.1) / 0.22);
    // the fat a real heart carries: along the front groove beside its artery, and round the base under the atria
    const v = new THREE.Vector3(...p);
    const nearLad = Math.min(...lad.map((l) => l.distanceTo(v)));
    const wavy = 0.75 + 0.25 * Math.sin(9 * x + 13 * y + 5 * z);
    c.lerp(fat, 0.75 * wavy * Math.max(Math.exp(-((nearLad / 0.07) ** 2)) * (0.45 + 0.55 * c01((y + 1) / 1.6)), Math.exp(-(((y - 0.72) / 0.13) ** 2))));
    c.lerp(dull, k);
    col.push(c.r, c.g, c.b);
  }
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  g.computeVertexNormals();
  return g;
}

export type GlassHeartProps = Group & {
  f?: number; beat?: boolean; narrow?: number; dim?: number; xray?: number; dye?: number; stent?: number; lit?: number;
  /** draw the subclavian branch (a body scene's catheter runs in through it) */
  branch?: boolean;
  /** the frame of a spoken word: the heart gives a hard squeeze and its arteries flash */
  hit?: number;
};
const punchAt = (f: number, hit?: number, w = 9) => (hit === undefined || f < hit ? 0 : Math.max(0, 1 - (f - hit) / w));

/** The heart (see the file head). */
export const GlassHeart: React.FC<GlassHeartProps> = ({ f = 0, beat = true, narrow = 0, dim = 0, xray: xr = 0, dye = 0, stent = 0, lit: lit0 = 0, branch = true, hit, ...g }) => {
  const pk = punchAt(f, hit);
  const lit = Math.min(1, lit0 + 0.6 * pk);
  const ph = (f % 26) / 26;
  const sq = beat ? Math.exp(-(((ph - 0.12) / 0.07) ** 2)) + 0.5 * Math.exp(-(((ph - 0.32) / 0.07) ** 2)) : 0;
  const s = (1 - 0.045 * sq) * (1 - 0.05 * pk);
  const dq = q(dim, 10), nq = q(narrow, 10);
  const vent = cached(`hv-${dq}`, () => ventricleGeometry(dq));
  const X = xr > 0.5;
  const muscle = X ? xray("#9db3d6", q(0.5, 10)) : tissue("muscle", "#ffffff", { vertexColors: true, lit: 0.5 * lit });
  const atrium = X ? xray("#8aa0c4", 0.4) : tissue("muscle", "#a83a45", { size: 6 });
  const aortaM = X ? xray("#a7bbdc", 0.45) : tissue("vessel", "#d98078");
  const pulmM = X ? xray("#8aa0c4", 0.35) : tissue("vessel", "#8a6791");
  const vesselRed = tissue("vessel", "#d6303a", { size: 0.5, lit });
  const dyeM = glow("#f4f8ff", 1);
  const veinM = X ? xray("#7d93b8", 0.25) : vesselRed;

  // the arteries, each as a tube; the LAD past the lump is thinner by `narrow`
  const vessel = (key: string, pts: V3[], r0: number, r1: number) => cached(`hvs-${key}`, () => varTube(pts, (u) => lerp(r0, r1, u), 48, 10));
  const ladGeo = cached(`hlad-${nq}`, () => varTube(LAD, (u) => {
    const base = lerp(0.024, 0.01, u);
    const pinch = Math.exp(-(((u - PLAQUE_U) / 0.035) ** 2));
    return base * (1 - 0.82 * nq * pinch) * (u > PLAQUE_U ? 1 - 0.35 * nq : 1);
  }, 96, 10));
  // dye: the same vessels drawn white up to how far the dye has run (past a narrowing only a thread gets through)
  const dyeLen = (u: number) => c01(dye * 1.25 - u * 0.9);
  const dyeTube = (key: string, pts: V3[], r0: number, r1: number, gate = 1) => {
    const k = q(dyeLen(0) > 0 ? dye : 0, 20);
    if (k <= 0) return null;
    const geo = cached(`hdy-${key}-${k}-${q(gate, 10)}`, () => {
      const end = c01(k * 1.15);
      const n = 24, pts2: V3[] = Array.from({ length: n + 1 }, (_, i) => along(pts, (i / n) * end));
      return varTube(pts2, (u) => lerp(r0, r1, u * end) * (key === "lad" && u * end > PLAQUE_U ? lerp(1, 0.12, gate) : 1), 48, 10);
    });
    return <mesh geometry={geo} material={dyeM} renderOrder={8} userData={{ noClip: true }} />;
  };
  return (
    <group {...g}>
      <group scale={s}>
        <mesh geometry={vent} material={muscle} castShadow={!X} renderOrder={3} userData={X ? { noClip: true } : undefined} />
        {/* the atria behind the base and the left auricle peeking round the left of the pulmonary trunk */}
        <mesh position={[-0.36, 0.17, 0.0]} scale={[0.17, 0.18, 0.16]} material={atrium} geometry={cached("atr1", () => lumpGeometry(1, 0.06))} />
        <mesh position={[0.02, 0.28, -0.2]} scale={[0.17, 0.12, 0.13]} material={atrium} geometry={cached("atr2", () => lumpGeometry(4, 0.06))} />
        <mesh position={[0.15, 0.3, 0.1]} rotation-z={-0.6} scale={[0.07, 0.04, 0.05]} material={atrium} geometry={cached("atr3", () => lumpGeometry(7, 0.14))} />
        <mesh geometry={vessel("pulm", PULM, 0.065, 0.055)} material={pulmM} />
      </group>
      {/* the great vessels don't squeeze with the muscle */}
      <mesh geometry={vessel("aorta", AORTA, 0.075, 0.068)} material={aortaM} renderOrder={4} userData={X ? { noClip: true } : undefined} />
      {[[-0.13, 0.76], [-0.06, 0.84]].map(([x, y], i) => (
        <mesh key={i} geometry={vessel(`brach${i}`, [[x!, y!, -0.02], [x! - 0.01, y! + 0.12, -0.03], [x! - 0.02, y! + 0.26, -0.03]], 0.03, 0.022)} material={aortaM} />
      ))}
      {branch && <mesh geometry={vessel("subcl", SUBCLAVIAN, 0.028, 0.022)} material={aortaM} />}
      <group scale={s}>
        <mesh geometry={vessel("lm", LEFT_MAIN, 0.026, 0.024)} material={X ? veinM : vesselRed} />
        <mesh geometry={ladGeo} material={X ? veinM : vesselRed} />
        <mesh geometry={vessel("diag", DIAG, 0.014, 0.007)} material={X ? veinM : vesselRed} />
        <mesh geometry={vessel("circ", CIRC, 0.02, 0.01)} material={X ? veinM : vesselRed} />
        <mesh geometry={vessel("rca", RCA, 0.022, 0.011)} material={X ? veinM : vesselRed} />
        {/* the small branches spreading over the muscle and the dark vein beside the front artery */}
        {!X && TWIGS.map((tw, i) => <mesh key={`tw${i}`} geometry={vessel(`twig${i}`, tw, 0.0085, 0.0025)} material={vesselRed} />)}
        {!X && <mesh geometry={vessel("gcv", VEIN, 0.013, 0.006)} material={tissue("vessel", "#54406e", { size: 0.5 })} />}
        {/* the fatty lump on the LAD */}
        {nq > 0.02 && (
          <mesh position={HEART.plaque} rotation-z={-0.08} scale={[0.026 + 0.008 * nq, 0.05 + 0.012 * nq, 0.026 + 0.008 * nq]} material={X ? xray("#c9c27a", 0.3) : tissue("fat", "#e8bb4e", { size: 2 })} geometry={cached("ladlump", () => lumpGeometry(2, 0.12))} />
        )}
        {dyeTube("lm", LEFT_MAIN, 0.03, 0.028)}
        {dyeTube("lad", LAD, 0.028, 0.012, nq)}
        {dyeTube("diag", DIAG, 0.016, 0.008)}
        {dyeTube("circ", CIRC, 0.023, 0.012)}
        {dyeTube("rca", RCA, 0.025, 0.013)}
        {stent > 0.02 && (
          <mesh position={HEART.plaque} scale={0.045 * (0.8 + 0.2 * stent)} material={glow(BODYC.gold, q(0.5 * stent, 20))} userData={{ noClip: true }}>
            <sphereGeometry args={[1, 16, 12]} />
          </mesh>
        )}
      </group>
    </group>
  );
};

// ---------------------------------------------------------------------------------------------------------------
// the catheter

export type CatheterProps = { points: V3[]; draw?: number; r?: number; tip?: number; id: string; color?: string; trail?: number; f?: number; hit?: number };
/** A thin tube along points, drawn on from its start to `draw`; `tip` glows its end, `trail` glows the tube gold. */
export const Catheter: React.FC<CatheterProps> = ({ points, draw = 1, r = 0.0016, tip: tip0 = 0, id, color = "#e9eef7", trail = 0, f = 0, hit }) => {
  const tip = Math.min(1, tip0 + punchAt(f, hit, 12));
  const k = q(draw, 60);
  if (k <= 0.005) return null;
  const geo = cached(`cath-${id}-${k}-${r}`, () => {
    const n = 40, pts: V3[] = Array.from({ length: n + 1 }, (_, i) => along(points, (i / n) * k));
    return varTube(pts, () => r, 96, 8);
  });
  const end = along(points, k);
  return (
    <group>
      <mesh geometry={geo} material={trail > 0.05 ? glow(BODYC.gold, q(0.35 + 0.6 * trail, 20)) : mat("glossy", color, { roughness: 0.25, clearcoat: 1, emissive: color, emissiveIntensity: 0.15 })} renderOrder={9} userData={{ noClip: true }} />
      {tip > 0.02 && (
        <mesh position={end} scale={r * (2.4 + 1.2 * tip)} material={glow(BODYC.gold, q(tip, 20))} renderOrder={10} userData={{ noClip: true }}>
          <sphereGeometry args={[1, 16, 12]} />
        </mesh>
      )}
    </group>
  );
};

// ---------------------------------------------------------------------------------------------------------------
// the stent and the balloon (along x, centred on the origin)

/** Thin square prisms between point pairs, merged into one geometry. */
function struts(segs: [V3, V3][], w: number): THREE.BufferGeometry {
  const pos: number[] = [], idx: number[] = [];
  const up = new THREE.Vector3();
  segs.forEach(([a, b]) => {
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b);
    const d = B.clone().sub(A).normalize();
    // the strut's cross-section faces out from the tube's axis
    const radial = new THREE.Vector3(0, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2).normalize();
    if (radial.lengthSq() < 0.5) radial.set(0, 1, 0);
    up.copy(radial);
    const side = d.clone().cross(up).normalize().multiplyScalar(w / 2);
    const u2 = up.clone().multiplyScalar(w / 2);
    const base = pos.length / 3;
    for (const P of [A, B]) for (const [sx, sy] of [[1, 1], [-1, 1], [-1, -1], [1, -1]] as const) {
      const v = P.clone().add(side.clone().multiplyScalar(sx)).add(u2.clone().multiplyScalar(sy));
      pos.push(v.x, v.y, v.z);
    }
    for (let j = 0; j < 4; j++) {
      const a0 = base + j, a1 = base + ((j + 1) % 4), b0 = a0 + 4, b1 = a1 + 4;
      idx.push(a0, b0, a1, a1, b0, b1);
    }
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

function stentGeometry(open: number, len: number, r0: number, r1: number): THREE.BufferGeometry {
  const rings = 7, peaks = 9;
  const r = lerp(r0, r1, open);
  const ringLen = len / rings;
  const amp = ringLen * lerp(0.46, 0.3, open);         // crimped struts lie long and flat; open ones spread round
  const segs: [V3, V3][] = [];
  const pt = (x: number, a: number): V3 => [x, r * Math.cos(a), r * Math.sin(a)];
  for (let i = 0; i < rings; i++) {
    const x0 = -len / 2 + (i + 0.5) * ringLen;
    const n = peaks * 2;
    for (let j = 0; j < n; j++) {
      const a0 = (j / n) * TAU, a1 = ((j + 1) / n) * TAU;
      const x1 = x0 + (j % 2 ? amp : -amp), x2 = x0 + (j % 2 ? -amp : amp);
      segs.push([pt(x1, a0), pt(x2, a1)]);
    }
    // links to the next ring at every third peak
    if (i < rings - 1) for (let j = 0; j < n; j += 6) {
      const a = (j / n) * TAU;
      segs.push([pt(x0 + amp, a), pt(x0 + ringLen - amp, a + 0.12)]);
    }
  }
  return struts(segs, r1 * 0.05);
}

export type StentProps = Group & { open?: number; len?: number; r0?: number; r1?: number; see?: number; glint?: number };
/** The mesh tube (see the file head). */
export const Stent: React.FC<StentProps> = ({ open = 0, len = 2.6, r0 = 0.3, r1 = 0.94, see = 0, glint = 0, ...g }) => {
  const oq = q(open, 24);
  const geo = cached(`stent-${oq}-${len}-${r0}-${r1}`, () => stentGeometry(oq, len, r0, r1));
  const m = glint > 0.3
    ? mat("glossy", "#ffd877", { metalness: 0.9, roughness: 0.2, emissive: BODYC.gold, emissiveIntensity: q(0.3 + 0.8 * glint, 20) })
    : mat("glossy", "#d9dee8", { metalness: 0.95, roughness: 0.18, emissive: "#8a93a6", emissiveIntensity: 0.12, transparent: see > 0.02, opacity: 1 - 0.55 * q(see, 10) });
  return <group {...g}><mesh geometry={geo} material={m} castShadow /></group>;
};

function balloonGeometry(inflate: number, flat: number, len: number, r0: number, r1: number): THREE.BufferGeometry {
  const prof: THREE.Vector2[] = [];
  const r = lerp(r0, r1, inflate) * lerp(1, 0.45, flat);
  const n = 30;
  for (let i = 0; i <= n; i++) {
    const t = i / n, x = -len / 2 - 0.25 + t * (len + 0.5);
    const e = Math.min(1, (t < 0.12 ? t / 0.12 : t > 0.88 ? (1 - t) / 0.12 : 1));
    prof.push(new THREE.Vector2(Math.max(0.04, r * Math.sin((e * Math.PI) / 2)), x));
  }
  const g = new THREE.LatheGeometry(prof, 48);
  // folded wings while it is small or going flat: ridges round it
  const pos = g.attributes.position as THREE.BufferAttribute;
  const fold = (1 - inflate) * 0.35 + flat * 0.3;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    const a = Math.atan2(z, x), k = 1 - fold * (0.5 + 0.5 * Math.cos(6 * a));
    pos.setXYZ(i, x * k, y, z * k);
  }
  g.rotateZ(-Math.PI / 2);
  g.computeVertexNormals();
  return g;
}
export type BalloonProps = Group & { inflate?: number; flat?: number; len?: number; r0?: number; r1?: number; lit?: number };
/** The balloon (see the file head). */
export const Balloon: React.FC<BalloonProps> = ({ inflate = 0, flat = 0, len = 2.6, r0 = 0.24, r1 = 0.9, lit = 0, ...g }) => {
  const geo = cached(`bal-${q(inflate, 24)}-${q(flat, 12)}-${len}-${r0}-${r1}`, () => balloonGeometry(q(inflate, 24), q(flat, 12), len, r0, r1));
  return (
    <group {...g}>
      <mesh geometry={geo} material={mat("glossy", "#9fd8ff", { transparent: true, opacity: 0.62, roughness: 0.15, clearcoat: 1, emissive: "#4aa8e8", emissiveIntensity: q(0.15 + 0.6 * lit, 20) })} renderOrder={6} />
    </group>
  );
};

// ---------------------------------------------------------------------------------------------------------------
// the artery cut open

/** the back half of a tube along x (angles 0..π: the cut faces +z), radius r(x) */
function halfTube(r: (x: number, a: number) => number, x0: number, x1: number, segX = 120, segA = 36): THREE.BufferGeometry {
  const pos: number[] = [], idx: number[] = [];
  for (let i = 0; i <= segX; i++) {
    const x = lerp(x0, x1, i / segX);
    for (let j = 0; j <= segA; j++) {
      const a = (j / segA) * Math.PI, rr = r(x, a);
      pos.push(x, rr * Math.cos(a), -rr * Math.sin(a));
    }
  }
  for (let i = 0; i < segX; i++) for (let j = 0; j < segA; j++) {
    const a = i * (segA + 1) + j, b = a + segA + 1;
    idx.push(a, a + 1, b, b, a + 1, b + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}
/** the flat cut face between two radii along x, at the top (+y) or the bottom (-y) */
function cutFace(rIn: (x: number) => number, rOut: number | ((x: number) => number), x0: number, x1: number, top: boolean, seg = 120): THREE.BufferGeometry {
  const pos: number[] = [], idx: number[] = [];
  const s = top ? 1 : -1;
  for (let i = 0; i <= seg; i++) {
    const x = lerp(x0, x1, i / seg);
    pos.push(x, s * rIn(x), 0.001, x, s * (typeof rOut === "number" ? rOut : rOut(x)), 0.001);
  }
  for (let i = 0; i < seg; i++) {
    const a = i * 2;
    if (top) idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); else idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/** A red blood cell: a flattened disc with the dip in its middle. */
const cellGeo = () => cached("rbc", () => {
  // the real shape: a disc thick at its rim and thin in the middle, no hole
  const N = 14, pr = (r: number) => 0.125 * Math.sqrt(Math.max(0, 1 - r * r)) * (0.21 + 2.0 * r * r - 1.12 * r ** 4);
  const top = Array.from({ length: N + 1 }, (_, i) => { const r = Math.sin((i / N) * (Math.PI / 2)); return new THREE.Vector2(0.125 * r, pr(r)); });
  const prof = [...top.map((v) => new THREE.Vector2(v.x, -v.y)), ...top.slice(0, -1).reverse()];
  const g = new THREE.LatheGeometry(prof, 28);
  g.rotateX(Math.PI / 2);
  g.computeVertexNormals();
  return g;
});

export type ArteryCutProps = Group & {
  f: number; plaque?: number; flat?: number; flow?: number; wire?: number; ride?: number; open?: number; inflate?: number;
  pull?: number; stent?: boolean; see?: number; glint?: number; cells?: number; catheter?: boolean; lit?: number;
  /** 0..1 the lump tears open: its cap splits red and a dark clot grows out of it across the way (what goes wrong) */
  clot?: number;
  /** the frame of a spoken word: the wall flashes and swells a little */
  hit?: number;
};
const LUMP = (x: number) => Math.exp(-((x / 0.9) ** 2));
export const ARTERY = { len: 8, r: 1, wall: 0.22, lumpAt: 0 };

/** The artery cut open (see the file head). */
export const ArteryCut: React.FC<ArteryCutProps> = ({ f, plaque = 0, flat = 0, flow = 1, wire = 0, ride = 0, open = 0, inflate = 0, pull = 0, stent = true, see = 0, glint = 0, cells = 1, catheter = true, lit: lit0 = 0, clot = 0, hit, ...g }) => {
  const pk = punchAt(f, hit, 10);
  const lit = Math.min(1, lit0 + 0.7 * pk);
  const pq = q(plaque, 20), fq = q(flat, 20);
  const bump = 0.85 * pq * (1 - 0.9 * fq);
  const rIn = (x: number) => 1 - bump * LUMP(x) - 0.06 * fq * LUMP(x);
  const wallIn = cached("art-wall", () => halfTube(() => 1, -4, 4));
  const wallOut = cached("art-out", () => halfTube(() => 1.36, -4, 4));
  const lump = cached(`art-lump-${pq}-${fq}`, () => halfTube((x, a) => rIn(x) - 0.004 - 0.09 * pq * (1 - 0.8 * fq) * LUMP(x) * Math.sin(a) ** 2 * (Math.sin(x * 7 + a * 4) + 0.6 * Math.sin(x * 13 - a * 7)), -1.6, 1.6, 110, 48));
  const faceTop = cached("art-ft2", () => cutFace(() => 1.03, 1.22, -4, 4, true));
  const faceBot = cached("art-fb2", () => cutFace(() => 1.03, 1.22, -4, 4, false));
  const wallM = tissue("vessel", "#cf5a5c", { size: 4, along: "x", lit, side: THREE.DoubleSide });
  const outM = tissue("fat", "#dcb488", { size: 3, side: THREE.DoubleSide });
  const lumpM = tissue("fat", "#e6b64c", { size: 1.6, side: THREE.DoubleSide });
  const faceM = tissue("cut", "#b8464c", { size: 2, along: "x", side: THREE.DoubleSide });
  // the gap left at the lump: cells slow and bunch there
  const cellsN = 46;
  const pr = q(pull, 30);
  const sx = lerp(-3.4, 0, c01(ride));                      // the stent's centre along x (it stays when the balloon leaves)
  const bx = lerp(-3.4, 0, c01(ride)) - 5.2 * pr;          // the balloon's centre
  const wireEnd = lerp(-3.2, 3.9, c01(wire)) - 7.2 * pr;
  const wireGeo = cached(`art-wire-${q(wire, 40)}-${pr}`, () => varTube([[-4.4, -0.05, -0.02], [Math.max(-4.3, (wireEnd - 4.4) / 2), -0.04, -0.02], [Math.max(-4.2, wireEnd), -0.02, -0.02]], () => 0.022, 40, 8));
  return (
    <group {...g} scale={1 + 0.02 * pk}>
      <mesh geometry={wallIn} material={wallM} receiveShadow />
      <mesh geometry={wallOut} material={outM} />
      {pq > 0.02 && <mesh geometry={lump} material={lumpM} castShadow />}
      {/* the cut wall in its three layers: a thin pale lining, the thick red muscle, the fatty outer coat */}
      <mesh geometry={faceTop} material={faceM} />
      <mesh geometry={faceBot} material={faceM} />
      {[true, false].map((tp) => (
        <group key={String(tp)}>
          <mesh geometry={cached(`art-lin-${tp}`, () => cutFace(() => 0.998, 1.035, -4, 4, tp))} material={tissue("cut", "#f2c3b4", { size: 1, along: "x", side: THREE.DoubleSide })} />
          <mesh geometry={cached(`art-adv-${tp}`, () => cutFace(() => 1.215, 1.36, -4, 4, tp))} material={tissue("fat", "#e6c79c", { size: 1.4, side: THREE.DoubleSide })} />
        </group>
      ))}
      {/* the fatty lump's cut face, yellow, between the wall and the lump's surface */}
      {pq > 0.02 && [1, -1].map((s) => (
        <mesh key={s} geometry={cached(`art-lf-${pq}-${fq}-${s}`, () => cutFace(rIn, 0.999, -1.6, 1.6, s > 0, 80))} position={[0, 0, 0.002]} material={tissue("fat", "#edc765", { size: 1.4, side: THREE.DoubleSide })} />
      ))}
      {/* the soft, darker core inside the lump, under its cap */}
      {bump > 0.12 && [1, -1].map((s) => (
        <mesh key={`core${s}`} geometry={cached(`art-core-${pq}-${fq}-${s}`, () => cutFace((x) => lerp(rIn(x), 1, 0.3), (x) => lerp(rIn(x), 1, 0.82), -0.95, 0.95, s > 0, 60))} position={[0, 0, 0.004]} material={tissue("fat", "#b9772c", { size: 1, side: THREE.DoubleSide })} />
      ))}
      {/* the tear in the cap and the clot growing out of it */}
      {clot > 0.02 && (
        <group>
          <mesh position={[0.05, -rIn(0.05) + 0.02, -0.12]} scale={[0.34 * c01(clot * 3), 0.05, 0.16]} geometry={cached("art-tear", () => lumpGeometry(5, 0.12))} material={tissue("cut", "#7d0f18", { size: 1.5, lit: 0.4 })} />
          {[[0.05, 0.3, 0.3, 3], [-0.24, 0.24, 0.42, 8], [0.32, 0.22, 0.5, 11], [0.02, 0.26, 0.72, 14], [-0.12, 0.2, 0.9, 17]].map(([cx, cr, late, sd], i) => {
            const k = q((clot - late! * 0.6) / 0.4, 24);
            const gap = Math.max(0.08, rIn(cx!));
            return k > 0.02 && <mesh key={`cl${i}`} position={[cx!, lerp(-gap, gap * 0.75, late!), -0.14 - 0.05 * i]} scale={[cr! * k * 1.25, Math.min(cr!, gap * 0.75) * k, cr! * k]} geometry={cached(`art-clot${i}`, () => lumpGeometry(sd!, 0.15))} material={tissue("cut", "#6b0d16", { size: 2 })} castShadow />;
          })}
        </group>
      )}
      {/* blood cells streaming left to right; at a narrowing they squeeze through the gap and pile up in front of it */}
      {cells > 0.02 && Array.from({ length: cellsN }, (_, i) => {
        const r1 = rnd("rbc", i), r2 = rnd("rbc-a", i), r3 = rnd("rbc-s", i);
        const speed = 0.045 * flow * (0.7 + 0.6 * r3);
        let x = -4 + (((r1 * 8 + f * speed) % 8) + 8) % 8;
        const a = r2 * Math.PI, rad = 0.15 + 0.6 * rnd("rbc-r", i);
        let rr = rad;
        // squeeze into the gap near the lump
        const near = LUMP(x);
        rr = Math.min(rad, Math.max(0.05, rIn(x) - 0.12));
        if (bump > 0.3 && x < -0.3 && x > -1.6) x = -1.6 + (x + 1.6) * 0.45;   // the pile-up before the narrowing
        const y = rr * Math.cos(a), z = -rr * Math.sin(a) * 0.8;
        if (rr < 0.04 && near > 0.5) return null;
        return (
          <mesh key={i} geometry={cellGeo()} position={[x, y, z]} rotation={[r2 * 3, r1 * 3, 0.5 + r3]} scale={1.15} material={tissue("cell", "#c92634", { size: 0.25, lit: 0.2 })} />
        );
      })}
      {/* the catheter's end on the left */}
      {catheter && (
        <mesh position={[-4.3, -0.05, -0.02]} rotation-z={Math.PI / 2} material={mat("glossy", "#e9eef7", { roughness: 0.2, clearcoat: 1, transparent: true, opacity: 0.9 })}>
          <cylinderGeometry args={[0.2, 0.2, 1.4, 28, 1, true]} />
        </mesh>
      )}
      {wire > 0.01 && <mesh geometry={wireGeo} material={mat("aluminium", "#e8edf5", { emissive: "#c9d4e6", emissiveIntensity: 0.35 })} />}
      {stent && ride > 0.01 && (
        <Stent position={[sx, 0, 0]} open={open} r0={0.3} r1={0.9} see={see} glint={glint} />
      )}
      {ride > 0.01 && pr < 0.98 && (
        <Balloon position={[bx, 0, 0]} inflate={inflate} flat={pull > 0 ? 1 : 0} r1={0.88} lit={inflate} />
      )}
    </group>
  );
};

/** The stent riding the heart's LAD in the heart's units: centred `u` along it (`HEART.plaqueU` is the lump), its axis
 * along the artery, `open` and `glint` as on `Stent`. Put it inside the same group as the `GlassHeart`. */
export const StentOnLad: React.FC<{ u: number; open?: number; glint?: number; size?: number }> = ({ u, open = 0, glint = 0, size = 0.026 }) => {
  const a = new THREE.Vector3(...along(LAD, Math.max(0, u - 0.02))), b = new THREE.Vector3(...along(LAD, Math.min(1, u + 0.02)));
  const dir = b.clone().sub(a).normalize();
  const e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(1, 0, 0), dir));
  const c = along(LAD, u);
  return (
    <group position={c} rotation={[e.x, e.y, e.z]} scale={size}>
      <Stent open={open} glint={glint} len={2.4} r0={0.55} r1={1.1} />
    </group>
  );
};
