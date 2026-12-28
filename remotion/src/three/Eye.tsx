// Eye (2026-12-28, for v-20261228-82, Body Opened Up: floaters, the strands you see drifting in your eye): the eyeball cut
// through the middle (a horizontal section), after OpenStax Anatomy & Physiology 2e 14.1 (fig. 14.13, structure of the
// eye) and the NEI floaters page (strands of the vitreous gel clump and cast shadows on the retina). Its own units: about
// 1.2 across (24 mm), the globe's centre at the origin, the cornea toward +x, the nose toward -y, the cut face on z = 0
// facing +z (anatomical "up" is +z, so a camera at +z looks down into the bowl of the back half). Everything lies behind
// the cut (z <= 0): the wall is a half shell whose cut rim shows its three layers.
//
//   `EyeCut`   the section: clear domed cornea, anterior chamber with its aqueous, iris (stroma with radial fibres and
//              crypts, collarette, pigmented back) round the pupil, biconvex lens (capsule, cortex, nucleus) hung by
//              zonule fibres from the ciliary body and its processes, white fibrous sclera (thick at the back), dark
//              choroid with its vessels, retina (inner layers, dark pigment layer) with branching arteries and veins from
//              the optic disc (pale rim, white cup), macula with the foveal dimple opposite the pupil, the optic nerve
//              leaving the back toward the nose in its dural sheath with the central retinal vessels, medial and lateral
//              rectus muscles on their tendons, orbital fat behind, small vessels on the sclera, and the vitreous: clear,
//              faintly glistening, blue-grey gel filling the ball.
//              `strands` 0..1 how many clumped grey collagen strands drift in the gel (0: clear); `drift` 0..1 where they
//              float; `slosh` -1..1 the eye has just turned: the gel lags and swirls, strands swing, then settle (animate
//              it back to 0); `light` 0..1 a beam enters through the pupil and lens and focuses on the fovea, with a
//              fainter fan over the back; `shadow` 0..1 soft shadows of the strands on the retina along the rays through
//              the lens; `detach` 0..1 the back face of the gel peels off the retina, a thin fluid gap opening;
//              `turn` radians the whole eye turns in the section plane (about its own vertical axis, which is z here,
//              because the section is horizontal and faces the camera); `lit` 0..1 the retina, the part at risk, glows
//              (BODYC.risk); `f` the frame (gentle drift); `hit` frames that jolt the strands and light the retina.
//   `EYE`      layout points (eye's own frame, before `turn`); `strandPoint(i, drift, slosh, f)` the middle of strand i.
// Pure functions of their props: no clocks, no Math.random. No lettering.
import React from "react";
import * as THREE from "three";
import { BODYC, varTube } from "./Body";
import { rnd, type V3 } from "./core";
import { hitK } from "./Stomach";
import { lumpGeometry, tissue, tissueGlsl } from "./Tissue";

type Group = React.JSX.IntrinsicElements["group"];
type P2 = [number, number];
type C4 = [number, number, number, number];
const PI = Math.PI, TAU = PI * 2;
const c01 = (x: number) => Math.min(1, Math.max(0, x));
const q = (x: number, n = 10) => Math.round(c01(x) * n) / n;
const qs = (x: number, n = 10) => Math.round(Math.max(-1, Math.min(1, x)) * n) / n;
const sstep = (a: number, b: number, x: number) => { const t = c01((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const bell = (x: number, c: number, w: number) => Math.exp(-(((x - c) / w) ** 2));

export const EYEC = {
  sclera: "#f1e9dc", scleraCut: "#e6d8c4", choroid: "#3c1b1f", choroidVessel: "#8b1a26", ciliary: "#4a2420", ciliaryCut: "#7b3a33",
  retinaCut: "#eea98e", rpe: "#2a100c", irisStroma: "#5b8189", muscle: "#b8434c", tendon: "#efe0d0", fat: "#edc35b",
  nerve: "#ecd5a2", dura: "#e4dbcf", artery: "#d6343c", vein: "#761129", strand: "#646b6e", shadow: "#24140f", beam: "#fff2c6",
};

// ---------------------------------------------------------------------------------------------------------------
// geometry helpers (cached by key)

const G = new Map<string, unknown>();
function cached<T>(key: string, make: () => T): T { if (!G.has(key)) G.set(key, make()); return G.get(key) as T; }

function grid(nu: number, nv: number, fn: (u: number, v: number) => V3, col?: (u: number, v: number) => number[]): THREE.BufferGeometry {
  const pos: number[] = [], idx: number[] = [], cs: number[] = [];
  let n = 3;
  for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) {
    pos.push(...fn(i / nu, j / nv));
    if (col) { const c = col(i / nu, j / nv); n = c.length; cs.push(...c); }
  }
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * (nv + 1) + j, b = a + nv + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  if (col) g.setAttribute("color", new THREE.Float32BufferAttribute(cs, n));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}
/** a point at polar angle th from +x (0 front, PI back) and azimuth a about the x axis (PI: nasal edge of the cut, 3PI/2
 * straight down into the bowl, 2PI: temporal edge), radius r */
const sph = (th: number, a: number, r: number): V3 => [r * Math.cos(th), r * Math.sin(th) * Math.cos(a), r * Math.sin(th) * Math.sin(a)];
/** a surface of revolution about the x axis, back half only (z <= 0); prof(u, a) gives [x, radius] */
function rev(nu: number, na: number, prof: (u: number, a: number) => P2, col?: (u: number, a: number) => number[]) {
  return grid(nu, na, (u, v) => { const a = PI + PI * v, [x, r] = prof(u, a); return [x, r * Math.cos(a), r * Math.sin(a)]; }, col && ((u, v) => col(u, PI + PI * v)));
}
/** a wall layer's surface at radius rho(th, a) for th in [t0, t1] */
const wall = (rho: (th: number, a: number) => number, t0: number, t1: number, nu = 90, na = 72, col?: (th: number, a: number) => number[]) =>
  rev(nu, na, (u, a) => { const th = lerp(t0, t1, u), r = rho(th, a); return [r * Math.cos(th), r * Math.sin(th)]; }, col && ((u, a) => col(lerp(t0, t1, u), a)));
/** a wall layer's cut face on z = 0 between radii lo(th) and hi(th), on the temporal (side 1, y > 0) or nasal side (-1) */
const face = (lo: (th: number) => number, hi: (th: number) => number, t0: number, t1: number, side: number, nu = 90) =>
  grid(nu, 1, (u, v) => { const th = lerp(t0, t1, u), r = lerp(lo(th), hi(th), v); return [r * Math.cos(th), side * r * Math.sin(th), 0]; });
/** the cut faces of a layer on both sides, leaving the nerve's passage open on the nasal side */
function faces(lo: (th: number) => number, hi: (th: number) => number, t0: number, t1: number, gap = 0): THREE.BufferGeometry[] {
  const out = [face(lo, hi, t0, t1, 1)];
  if (gap > 0 && TH_DISC - gap > t0) out.push(face(lo, hi, t0, TH_DISC - gap, -1, 80), face(lo, hi, TH_DISC + gap, t1, -1, 20));
  else out.push(face(lo, hi, t0, t1, -1));
  return out;
}
/** a flat outline on z = 0 (ShapeGeometry) */
function cap(o: P2[], z = 0) {
  const g = new THREE.ShapeGeometry(new THREE.Shape(o.map((p) => new THREE.Vector2(p[0], p[1]))));
  if (z) g.translate(0, 0, z);
  return g;
}
const curve2 = (pts: P2[], n: number, closed = false): P2[] => {
  const c = new THREE.CatmullRomCurve3(pts.map(([x, y]) => new THREE.Vector3(x, y, 0)), closed, "centripetal");
  return (closed ? c.getSpacedPoints(n).slice(0, n) : c.getSpacedPoints(n)).map((p) => [p.x, p.y] as P2);
};
/** an outline given for y >= 0 (from the axis round to the axis), mirrored into a closed section */
const mirror = (half: P2[]): P2[] => [...half, ...half.slice(1, -1).reverse().map(([x, y]) => [x, -y] as P2)];
/** a soft round blot, radius 1 in its own xy plane, alpha falling to 0 at the edge (vertex RGBA) */
const softDisc = () => cached("softdisc", () => grid(10, 32, (s, t) => [s * Math.cos(t * TAU), s * Math.sin(t * TAU), 0], (s) => [1, 1, 1, 1 - sstep(0.55, 1, s)]));
/** a patch on the sphere round direction d (angular radius w), as seen from the centre; half: only the z <= 0 side */
function patch(d: V3, w: number, rho: (th: number) => number, lift: number, half: boolean, col: (s: number) => number[]) {
  const D = new THREE.Vector3(...d).normalize();
  const e2 = new THREE.Vector3(0, 0, -1).addScaledVector(D, D.z).normalize();
  const e1 = new THREE.Vector3().crossVectors(e2, D).normalize();
  return grid(14, 40, (s, t) => {
    const ph = (half ? PI : TAU) * t, k = Math.tan(w * s);
    const v = D.clone().addScaledVector(e1, k * Math.cos(ph)).addScaledVector(e2, k * Math.sin(ph)).normalize();
    const th = Math.acos(Math.max(-1, Math.min(1, v.x))), r = rho(th) - lift;
    return [v.x * r, v.y * r, Math.min(0, v.z * r)];
  }, (s) => col(s));
}
/** thin straight rods between pairs of points, merged (zonule fibres) */
function rods(segs: [V3, V3][], r: number, radial = 5) {
  const pos: number[] = [], idx: number[] = [];
  const A = new THREE.Vector3(), B = new THREE.Vector3(), t = new THREE.Vector3(), s1 = new THREE.Vector3(), s2 = new THREE.Vector3();
  for (const [a, b] of segs) {
    A.set(...a); B.set(...b); t.subVectors(B, A).normalize();
    s1.set(0, 0, 1).cross(t); if (s1.lengthSq() < 1e-6) s1.set(0, 1, 0).cross(t); s1.normalize(); s2.crossVectors(t, s1);
    const base = pos.length / 3;
    for (const P of [A, B]) for (let j = 0; j < radial; j++) { const an = (j / radial) * TAU; pos.push(P.x + r * (Math.cos(an) * s1.x + Math.sin(an) * s2.x), P.y + r * (Math.cos(an) * s1.y + Math.sin(an) * s2.y), P.z + r * (Math.cos(an) * s1.z + Math.sin(an) * s2.z)); }
    for (let j = 0; j < radial; j++) { const j2 = (j + 1) % radial; idx.push(base + j, base + radial + j, base + j2, base + j2, base + radial + j, base + radial + j2); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

// ---------------------------------------------------------------------------------------------------------------
// the wall: radii by polar angle (0 the front pole, PI the back pole)

const R_OUT = 0.6;
const TH_LIMB = 0.47;            // where the sclera starts, under the cornea's edge
const TH_SPUR = 0.56;            // the scleral spur: the ciliary body starts here
const TH_ORA = 1.0;              // the ora serrata: the retina starts here
const TH_DISC = PI - 0.27;       // the optic disc, 15 degrees toward the nose (nasal side, y < 0)
const NERVE_GAP = 0.11;
const sclIn = (t: number) => R_OUT - (0.034 + 0.018 * sstep(1.5, 2.9, t) + 0.01 * (1 - sstep(0.5, 0.8, t)));
const choIn = (t: number) => sclIn(t) - 0.021;
/** the ciliary body's inner face: thick at the spur (its muscle), thinning to the choroid at the ora; processes in front */
const cilT = (t: number) => 0.021 + 0.08 * Math.pow(1 - sstep(TH_SPUR, TH_ORA, t), 1.3);
const cilIn = (t: number, a = 0) => sclIn(t) - cilT(t) - 0.045 * bell(t, TH_SPUR + 0.11, 0.08) * Math.pow(0.5 + 0.5 * Math.cos(a * 70), 3);
/** retina thickness: thin at the ora, thickened round the fovea, almost nothing in the foveal pit */
const retT = (t: number) => (0.02 * (1 - 0.85 * bell(t, PI, 0.07)) + 0.012 * bell(PI - t, 0.13, 0.05)) * sstep(TH_ORA, TH_ORA + 0.1, t) + 0.0006;
const retIn = (t: number) => choIn(t) - retT(t);
/** the gel's back face pulls off the retina by this much */
/** the gel's back face (posterior hyaloid) pulls off the retina by this much, wrinkled; it stays stuck round the optic disc */
const gapAt = (t: number, detach: number, a = 1.5 * Math.PI) => {
  const d = angTo(sph(t, a, 1), DISC_DIR);
  return c01(detach) * sstep(1.65, 2.35, t) * (0.1 * sstep(0.1, 0.32, d) + 0.006 * Math.sin(a * 23 + t * 31) * sstep(0.12, 0.3, d));
};
const DISC_DIR: V3 = [Math.cos(TH_DISC), -Math.sin(TH_DISC), 0];
const angTo = (v: V3, d: V3) => Math.acos(Math.max(-1, Math.min(1, (v[0] * d[0] + v[1] * d[1] + v[2] * d[2]) / (Math.hypot(...v) * Math.hypot(...d)))));

// the front: cornea, iris, lens (sections as [x, radius])
const CORNEA_HALF: P2[] = (() => {
  const out: P2[] = [];
  for (let i = 0; i <= 24; i++) { const r = (0.29 * i) / 24; out.push([0.302 + Math.sqrt(0.37 ** 2 - r * r), r]); }
  out.push([0.52, 0.282]);
  for (let i = 24; i >= 0; i--) { const r = (0.268 * i) / 24; out.push([0.302 + Math.sqrt(0.342 ** 2 - r * r), r]); }
  return out;
})();
const lensF = (r: number) => 0.51 - (0.5 - Math.sqrt(0.25 - r * r));
const lensB = (r: number) => 0.31 + (0.3 - Math.sqrt(0.09 - r * r));
/** the lens's outline from its front pole round the equator to its back pole */
const LENS_PROF: P2[] = curve2([[0.51, 0], [lensF(0.1), 0.1], [lensF(0.18), 0.18], [lensF(0.215), 0.215], [0.443, 0.233], [0.428, 0.238], [0.414, 0.231], [lensB(0.2), 0.2], [lensB(0.12), 0.12], [0.31, 0]], 60);
const IRIS_FRONT: P2[] = curve2([[0.455, 0.262], [0.483, 0.238], [0.497, 0.19], [0.506, 0.145], [0.506, 0.118], [0.509, 0.094], [0.507, 0.087]], 40);
const IRIS_BACK: P2[] = curve2([[0.503, 0.086], [0.497, 0.096], [0.49, 0.14], [0.48, 0.195], [0.462, 0.24], [0.449, 0.258]], 30);
const IRIS_SEC: P2[] = [...IRIS_FRONT, ...IRIS_BACK];
const PUPIL_R = 0.087;

/** the gel's outline in the cut plane: behind the lens, across to the ciliary body and the ora, then along the retina */
function gelHalf(detach: number, side = 1): P2[] {
  const out: P2[] = [], a = side > 0 ? 2 * PI : PI;
  for (let i = 0; i <= 10; i++) { const r = (0.2 * i) / 10; out.push([lensB(r) - 0.004, r]); }
  out.push([0.372, 0.262], [0.335, 0.36], [0.31, 0.43]);
  for (let i = 0; i <= 80; i++) { const t = lerp(TH_ORA + 0.01, PI, i / 80), r = retIn(t) - gapAt(t, detach, a) - 0.0015; out.push([r * Math.cos(t), r * Math.sin(t)]); }
  return out;
}
/** the whole gel outline: temporal half, then the nasal half back to the axis */
const gelOutline = (detach: number): P2[] => [...gelHalf(detach, 1), ...gelHalf(detach, -1).slice(1, -1).reverse().map(([x, y]) => [x, -y] as P2)];

// the optic nerve: from the disc out through the wall, back and toward the nose
const NERVE_PTS: P2[] = [[retIn(TH_DISC) * DISC_DIR[0], retIn(TH_DISC) * DISC_DIR[1]], [0.6 * DISC_DIR[0], 0.6 * DISC_DIR[1]], [0.69 * DISC_DIR[0], 0.69 * DISC_DIR[1]], [-0.79, -0.215], [-0.92, -0.225], [-1.12, -0.2]];
type Fr = { x: number; y: number; nx: number; ny: number };
const nerveSpine = cached("nerve-spine", () => {
  const c = new THREE.CatmullRomCurve3(NERVE_PTS.map(([x, y]) => new THREE.Vector3(x, y, 0)), false, "centripetal");
  return (u: number): Fr => { const p = c.getPointAt(c01(u)), t = c.getTangentAt(c01(u)); return { x: p.x, y: p.y, nx: -t.y, ny: t.x }; };
});
const nerveR = (u: number) => lerp(0.062, 0.104, sstep(0.08, 0.22, u));
const nerveFib = (u: number) => lerp(0.062, 0.074, sstep(0.08, 0.22, u));

// the recti: in-plane centrelines (insertion first) and their thickness
const MEDIAL: P2[] = [sph(0.98, PI, 0.612).slice(0, 2) as P2, sph(1.3, PI, 0.632).slice(0, 2) as P2, sph(1.62, PI, 0.645).slice(0, 2) as P2, [-0.33, -0.6], [-0.64, -0.5], [-0.98, -0.3]];
const LATERAL: P2[] = [[sph(1.06, 0, 0.612)[0], sph(1.06, 0, 0.612)[1]], [sph(1.38, 0, 0.632)[0], sph(1.38, 0, 0.632)[1]], [sph(1.7, 0, 0.646)[0], sph(1.7, 0, 0.646)[1]], [-0.38, 0.62], [-0.68, 0.52], [-0.98, 0.32]];
const FAT: P2[] = (() => {
  const o: P2[] = [];
  for (let i = 0; i <= 30; i++) { const t = lerp(1.75, PI, i / 30); o.push([0.597 * Math.cos(t), 0.597 * Math.sin(t)]); }
  for (let i = 1; i <= 30; i++) { const t = lerp(PI, 1.75, i / 30); o.push([0.597 * Math.cos(t), -0.597 * Math.sin(t)]); }
  const back: P2[] = curve2([[-0.36, -0.58], [-0.66, -0.48], [-0.92, -0.3], [-0.98, 0.0], [-0.92, 0.3], [-0.68, 0.5], [-0.4, 0.6]], 60);
  back.forEach(([x, y], i) => { const w = 0.018 * Math.sin(i * 1.3) + 0.01 * Math.sin(i * 3.1); const l = Math.hypot(x + 0.6, y) || 1; o.push([x + ((x + 0.6) / l) * w, y + (y / l) * w]); });
  return o;
})();

// ---------------------------------------------------------------------------------------------------------------
// layout

const NODAL: V3 = [0.33, 0, 0];
export const EYE = {
  cornea: [0.672, 0, 0] as V3,
  pupil: [0.507, 0, 0] as V3,
  iris: [0.5, 0.18, -0.02] as V3,
  lens: [0.41, 0, 0] as V3,
  zonules: [0.43, 0.27, -0.01] as V3,
  ciliary: [0.42, 0.33, 0] as V3,
  gel: [-0.08, 0, -0.18] as V3,
  fovea: [-retIn(PI), 0, 0] as V3,
  disc: [retIn(TH_DISC) * DISC_DIR[0], retIn(TH_DISC) * DISC_DIR[1], -0.01] as V3,
  nerve: [-0.85, -0.225, 0] as V3,
  retina: sph(2.5, 1.5 * PI, 0.5),
  sclera: [-0.585, 0.08, 0] as V3,
  medialRectus: [-0.2, -0.64, 0] as V3,
  lateralRectus: [-0.2, 0.65, 0] as V3,
  fat: [-0.8, 0.25, 0] as V3,
  /** the back face of the gel where it peels away */
  gelBack: sph(2.6, 1.6 * PI, 0.45),
  strand: [0, 0, 0] as V3,
  centre: [-0.12, 0, -0.2] as V3,
};

// ---------------------------------------------------------------------------------------------------------------
// floaters: clumped strands of collagen in the gel

const NSTR = 9;
type Strand = { main: V3[]; branches: V3[][]; knot: V3; knotR: number; r: number };
function strandShape(i: number): Strand {
  return cached(`strand-${i}`, () => {
    const R = (k: number) => rnd("eye-str", i * 31 + k);
    const L = 0.13 + 0.13 * R(1), ps = TAU * R(2), tilt = (R(3) - 0.5) * 0.6, s = 10 * R(4);
    const main: V3[] = Array.from({ length: 8 }, (_, k) => {
      const t = k / 7 - 0.5;
      const w = 0.035 * Math.sin(t * 7 + s) + 0.015 * Math.sin(t * 17 + 2 * s);
      return [t * L * Math.cos(ps) - w * Math.sin(ps), t * L * Math.sin(ps) + w * Math.cos(ps), t * L * tilt + 0.02 * Math.sin(t * 9 + s)];
    });
    const branches: V3[][] = Array.from({ length: 2 + Math.floor(R(5) * 3) }, (_, b) => {
      const k = 1 + Math.floor(R(10 + b) * 6), o = main[k]!, an = ps + (R(20 + b) > 0.5 ? 1 : -1) * (0.6 + 0.7 * R(30 + b)), l = 0.035 + 0.05 * R(40 + b);
      return [o, [o[0] + 0.5 * l * Math.cos(an), o[1] + 0.5 * l * Math.sin(an), o[2] + 0.01 * (R(50 + b) - 0.5)], [o[0] + l * Math.cos(an + 0.3), o[1] + l * Math.sin(an + 0.3), o[2] + 0.02 * (R(60 + b) - 0.5)]];
    });
    const kk = 2 + Math.floor(R(6) * 4);
    return { main, branches, knot: main[kk]!, knotR: 0.011 + 0.008 * R(7), r: 0.0048 + 0.0022 * R(8) };
  });
}
type Pose = { c: V3; rot: number };
function strandPose(i: number, drift: number, slosh: number, f: number): Pose {
  const R = (k: number) => rnd("eye-pose", i * 17 + k);
  const lag = 0.55 + 0.45 * R(1);
  const ph = TAU * R(2) + drift * (0.7 + 0.8 * R(3)) * (R(4) > 0.5 ? 1 : -1) - slosh * 0.6 * lag + 0.035 * Math.sin(f * 0.013 + i * 1.7);
  const rr = 0.1 + 0.2 * R(5);
  const sw = slosh * (0.03 + 0.03 * R(6));          // the swirl throws them outward a little
  const c: V3 = [-0.1 + (rr + sw) * Math.cos(ph) * 0.85, (rr + sw) * Math.sin(ph), -0.09 - 0.2 * R(7) + 0.03 * Math.sin(drift * TAU + i) + 0.006 * Math.sin(f * 0.019 + 2 * i)];
  return { c, rot: TAU * R(8) + drift * 0.8 - slosh * 1.2 * lag + 0.05 * Math.sin(f * 0.011 + i) };
}
const place = (p: V3, o: Pose): V3 => { const cs = Math.cos(o.rot), sn = Math.sin(o.rot); return [o.c[0] + cs * p[0] - sn * p[1], o.c[1] + sn * p[0] + cs * p[1], o.c[2] + p[2]]; };
/** the middle of strand i (eye's own frame, before `turn`), for a label or the camera */
export function strandPoint(i: number, drift = 0, slosh = 0, f = 0): V3 {
  const s = strandShape(i % NSTR), o = strandPose(i % NSTR, drift, slosh, f);
  return place(s.knot, o);
}
EYE.strand = strandPoint(0);
/** where a ray from the lens's nodal point through p meets the retina */
function onRetina(p: V3): V3 {
  const d = new THREE.Vector3(p[0] - NODAL[0], p[1] - NODAL[1], p[2] - NODAL[2]).normalize();
  const nd = NODAL[0] * d.x, Rr = 0.515, t = -nd + Math.sqrt(nd * nd - (NODAL[0] ** 2 - Rr * Rr));
  return [NODAL[0] + t * d.x, t * d.y, t * d.z];
}

// ---------------------------------------------------------------------------------------------------------------
// materials

const fin = <T extends THREE.Material>(m: T): T => { m.userData.finished = true; return m; };
/** a clear, wet surface with the tissue relief (glistening gel, glints on glass) */
function bumped<T extends THREE.MeshPhysicalMaterial>(m: T, scale: number, key: string): T {
  const g = tissueGlsl("cell", scale, "y", 0);
  m.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vTisP;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvTisP = position;");
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", `#include <common>\n${g.common}`).replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>\n${g.bump}`);
  };
  m.customProgramCacheKey = () => `eye-bumped|${key}|${scale}`;
  return fin(m);
}
const MC = new Map<string, THREE.Material>();
function mc<T extends THREE.Material>(key: string, make: () => T): T { let m = MC.get(key); if (!m) { m = make(); MC.set(key, m); } return m as T; }
const DS = THREE.DoubleSide;
const M = {
  sclera: tissue("vessel", "#ffffff", { size: 0.9, along: "x", side: DS, vertexColors: true }),
  scleraCut: tissue("cut", EYEC.scleraCut, { size: 0.35, side: DS }),
  choroidCut: tissue("cut", EYEC.choroid, { size: 0.3, side: DS }),
  ciliary: tissue("lining", "#6b3a2f", { size: 0.2, along: "x", side: DS }),
  ciliaryCut: tissue("muscle", EYEC.ciliaryCut, { size: 0.25, along: "x", side: DS }),
  pigment: tissue("cut", EYEC.rpe, { size: 0.2, side: DS }),
  retina: (lit: number) => tissue("cell", "#ffffff", { size: 2.2, vertexColors: true, side: DS, lit, glow: BODYC.risk }),
  retinaCut: (lit: number) => tissue("cut", EYEC.retinaCut, { size: 0.25, side: DS, lit, glow: BODYC.risk }),
  retinaCut2: tissue("cut", "#d77d6a", { size: 0.25, side: DS }),
  iris: tissue("muscle", "#ffffff", { size: 0.25, vertexColors: true, along: "x", side: DS }),
  irisCut: tissue("cut", EYEC.irisStroma, { size: 0.15, side: DS }),
  muscle: tissue("muscle", EYEC.muscle, { size: 0.6, along: "x", side: DS }),
  muscleCut: tissue("cut", "#c24c55", { size: 0.3, side: DS }),
  tendon: tissue("vessel", EYEC.tendon, { size: 0.3, along: "y", side: DS }),
  fat: tissue("fat", EYEC.fat, { size: 0.8, side: DS }),
  fatLump: tissue("fat", "#f0c862", { size: 0.6, side: DS }),
  nerve: tissue("muscle", EYEC.nerve, { size: 0.3, along: "x", side: DS }),
  dura: tissue("vessel", EYEC.dura, { size: 0.5, along: "x", side: DS }),
  duraCut: tissue("cut", "#ddd2c3", { size: 0.2, side: DS }),
  pia: tissue("cut", "#c6a58e", { size: 0.2, side: DS }),
  disc: tissue("cell", "#ffffff", { size: 0.15, vertexColors: true, side: DS }),
  artery: tissue("vessel", EYEC.artery, { size: 0.2, side: DS }),
  vein: tissue("vessel", EYEC.vein, { size: 0.2, side: DS }),
  chVessel: tissue("vessel", EYEC.choroidVessel, { size: 0.1, side: DS }),
  episcleral: tissue("vessel", "#c9424e", { size: 0.2, side: DS }),
  vortex: tissue("vessel", "#6a2a55", { size: 0.2, side: DS }),
  cornea: mc("cornea", () => bumped(new THREE.MeshPhysicalMaterial({ color: "#eaf6ff", transparent: true, opacity: 0.16, roughness: 0.04, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.03, ior: 1.376, side: DS, depthWrite: false }), 4, "cornea")),
  corneaCut: mc("corneaCut", () => fin(new THREE.MeshPhysicalMaterial({ color: "#cfe2ec", transparent: true, opacity: 0.55, roughness: 0.15, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.08, side: DS, depthWrite: false }))),
  aqueous: mc("aqueous", () => fin(new THREE.MeshBasicMaterial({ color: "#e4f4fa", transparent: true, opacity: 0.08, depthWrite: false }))),
  lens: mc("lens", () => fin(new THREE.MeshPhysicalMaterial({ color: "#f6edcf", transparent: true, opacity: 0.32, roughness: 0.05, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.03, ior: 1.41, side: DS, depthWrite: false }))),
  lensLayer: (c: string, o: number) => mc(`lensL|${c}|${o}`, () => fin(new THREE.MeshPhysicalMaterial({ color: c, transparent: true, opacity: o, roughness: 0.2, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.05, side: DS, depthWrite: false }))),
  zonule: mc("zonule", () => fin(new THREE.MeshPhysicalMaterial({ color: "#f6f1e8", transparent: true, opacity: 0.3, roughness: 0.3, metalness: 0, clearcoat: 1, side: DS }))),
  gel: mc("gel", () => bumped(new THREE.MeshPhysicalMaterial({ color: "#c8d8e2", transparent: true, opacity: 0.06, roughness: 0.1, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.06, ior: 1.336, envMapIntensity: 0.1, side: DS, depthWrite: false }), 7, "gel")),
  /** the gel's glints alone: black, added on top, so only its highlights show */
  glint: mc("glint", () => bumped(new THREE.MeshPhysicalMaterial({ color: "#000000", roughness: 0.24, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.04, transparent: true, opacity: 1, blending: THREE.AdditiveBlending, side: DS, depthWrite: false, envMapIntensity: 0.1 }), 6, "glint")),
  haze: mc("haze", () => fin(new THREE.MeshBasicMaterial({ color: "#c3d3dd", transparent: true, opacity: 0.035, depthWrite: false, side: DS }))),
  fluid: (o: number) => mc(`fluid|${o}`, () => fin(new THREE.MeshBasicMaterial({ color: "#b5dcee", transparent: true, opacity: o, depthWrite: false }))),
  hyaloid: (o: number) => mc(`hyal|${o}`, () => fin(new THREE.MeshPhysicalMaterial({ color: "#eef3f5", vertexColors: true, transparent: true, opacity: o, roughness: 0.22, metalness: 0, clearcoat: 1, side: DS, depthWrite: false }))),
  /** a strand inked darker for a phone (`ink` 0..1, 0 is `strand`) */
  strandInk: (o: number, ink: number) => mc(`stri|${o}|${ink}`, () => fin(new THREE.MeshPhysicalMaterial({ color: new THREE.Color(EYEC.strand).lerp(new THREE.Color("#2e3336"), ink), transparent: true, opacity: o, roughness: 0.38, metalness: 0, clearcoat: 0.8, clearcoatRoughness: 0.2, side: DS }))),
  strand: (o: number) => mc(`str|${o}`, () => fin(new THREE.MeshPhysicalMaterial({ color: EYEC.strand, transparent: true, opacity: o, roughness: 0.38, metalness: 0, clearcoat: 0.8, clearcoatRoughness: 0.2, side: DS }))),
  knot: (o: number) => mc(`knot|${o}`, () => fin(new THREE.MeshPhysicalMaterial({ color: "#7b8488", transparent: true, opacity: o, roughness: 0.42, metalness: 0, clearcoat: 0.7, side: DS }))),
  shadow: (o: number) => mc(`shd|${o}`, () => fin(new THREE.MeshBasicMaterial({ color: EYEC.shadow, vertexColors: true, transparent: true, opacity: o, depthWrite: false, side: DS }))),
  beam: (o: number) => mc(`beam|${o}`, () => fin(new THREE.MeshBasicMaterial({ color: EYEC.beam, transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false, side: DS }))),
  spot: (o: number) => mc(`spot|${o}`, () => fin(new THREE.MeshBasicMaterial({ color: "#fff0c2", vertexColors: true, transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false, side: DS }))),
};

// ---------------------------------------------------------------------------------------------------------------
// colours painted per vertex

const mixC = (a: number[], b: number[], k: number) => a.map((x, i) => lerp(x, b[i]!, c01(k)));
const hex = (h: string) => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
const FUNDUS = hex("#a8341e"), MACULA = hex("#661c12"), FOVEA = hex("#40100a"), ORA = hex("#b0705c"), DISCRIM = hex("#e9b48c");
function fundusCol(th: number, a: number): number[] {
  const v = sph(th, a, 1), dF = PI - th, dD = angTo(v, DISC_DIR);
  // a faint tigroid pattern of the choroid's vessels showing through
  const tig = 1;
  let c = FUNDUS.map((x) => x * tig);
  c = mixC(c, MACULA, 0.8 * bell(dF, 0, 0.16));
  c = mixC(c, FOVEA, bell(dF, 0, 0.055));
  c = mixC(c, ORA, 1 - sstep(TH_ORA, TH_ORA + 0.35, th));
  c = mixC(c, DISCRIM, 0.6 * bell(dD, 0, 0.13));
  if (dF < 0.018) c = mixC(c, [1, 0.85, 0.7], 0.6);           // the foveal light reflex
  return c;
}
const IRIS_LIMB = hex("#2a4a54"), IRIS_MID = hex("#4f8a94"), IRIS_COLL = hex("#b88a3d"), IRIS_RUFF = hex("#3a2216"), IRIS_PIG = hex("#1b100b");
function irisCol(i: number, a: number): number[] {
  if (i >= IRIS_FRONT.length) return IRIS_PIG;
  const r = IRIS_SEC[i]![1];
  let c = r > 0.24 ? mixC(IRIS_MID, IRIS_LIMB, sstep(0.235, 0.258, r)) : r > 0.15 ? IRIS_MID : r > 0.098 ? mixC(IRIS_COLL, IRIS_MID, sstep(0.13, 0.155, r)) : IRIS_RUFF;
  const fib = 0.5 + 0.5 * Math.sin(a * 150 + 5 * Math.sin(a * 11) + r * 40);
  const crypt = Math.sin(a * 29 + 3 * r) * Math.sin(r * 85 + a * 3) > 0.72 && r > 0.11 && r < 0.23;
  c = c.map((x) => x * (0.72 + 0.45 * fib) * (crypt ? 0.55 : 1));
  return c;
}

// ---------------------------------------------------------------------------------------------------------------
// static parts (built once)

function retinaVessels(): { arteries: THREE.BufferGeometry[]; veins: THREE.BufferGeometry[] } {
  return cached("ret-vessels", () => {
    const D = new THREE.Vector3(...DISC_DIR), e2 = new THREE.Vector3(0, 0, -1), e1 = new THREE.Vector3().crossVectors(e2, D).normalize();
    if (e1.y < 0) e1.negate();                                   // toward the fovea (temporal)
    const fov = new THREE.Vector3(-1, 0, 0);
    const toPt = (al: number, be: number, lift: number): V3 => {
      const v = D.clone().addScaledVector(e1, al).addScaledVector(e2, Math.max(0.012, be)).normalize();
      if (v.angleTo(fov) < 0.07) v.lerp(fov.clone().negate(), 0).normalize();
      const th = Math.acos(v.x), r = retIn(th) - lift;
      return [v.x * r, v.y * r, v.z * r];
    };
    // main vessels in (along, down) angle coordinates from the disc: the inferior temporal arcade round the macula, the
    // inferior nasal branches and one straight down
    const mains: P2[][] = [
      [[0, 0], [0.03, 0.07], [0.1, 0.17], [0.22, 0.24], [0.36, 0.25], [0.5, 0.2], [0.64, 0.12], [0.78, 0.07]],
      [[0, 0], [-0.04, 0.05], [-0.16, 0.13], [-0.33, 0.2], [-0.52, 0.27], [-0.72, 0.33]],
      [[0, 0], [0.0, 0.08], [-0.03, 0.25], [-0.06, 0.45], [-0.1, 0.66]],
      [[0, 0], [-0.07, 0.015], [-0.22, 0.03], [-0.42, 0.04], [-0.62, 0.05]],
      [[0.22, 0.24], [0.25, 0.16], [0.27, 0.1]],
      [[0.36, 0.25], [0.33, 0.16], [0.31, 0.11]],
      [[0, 0], [0.07, 0.012], [0.13, 0.03], [0.17, 0.06]],
    ];
    const arteries: THREE.BufferGeometry[] = [], veins: THREE.BufferGeometry[] = [];
    const add = (path: P2[], r0: number, depth: number, seed: number) => {
      const art = path.map(([a, b]) => toPt(a, b, 0.006));
      const vein = path.map(([a, b], k) => toPt(a + (k ? 0.024 : 0), b + (k ? 0.014 : 0), 0.0065));
      arteries.push(varTube(art, (u) => r0 * (1 - 0.55 * u), 40, 8));
      veins.push(varTube(vein, (u) => r0 * 1.35 * (1 - 0.5 * u), 40, 8));
      if (depth >= 2) return;
      for (let k = 1; k < path.length - 1; k++) {
        if (rnd("rv", seed * 13 + k) < 0.35) continue;
        const [a, b] = path[k]!, [a2, b2] = path[k + 1]!, dir = Math.atan2(b2 - b, a2 - a) + (rnd("rvs", seed * 7 + k) > 0.5 ? 1 : -1) * (0.55 + 0.5 * rnd("rva", seed + k));
        const l = (0.1 + 0.12 * rnd("rvl", seed * 3 + k)) * (depth ? 0.6 : 1);
        const child: P2[] = [[a, b], [a + 0.5 * l * Math.cos(dir), b + 0.5 * l * Math.sin(dir)], [a + l * Math.cos(dir + 0.25), b + l * Math.sin(dir + 0.25)]];
        add(child, r0 * 0.6, depth + 1, seed * 5 + k);
      }
    };
    mains.forEach((p, i) => add(p, i < 4 ? 0.0075 : 0.0032, i < 4 ? 0 : 2, i + 1));
    return { arteries, veins };
  });
}

/** a rectus muscle: a flat half band on the cut plane, hugging the globe; tendon at the insertion */
function rectus(key: string, pts: P2[], side: number) {
  return cached(`rectus-${key}`, () => {
    const c = new THREE.CatmullRomCurve3(pts.map(([x, y]) => new THREE.Vector3(x, y, 0)), false, "centripetal");
    const hw = (u: number) => lerp(0.006, 0.058, sstep(0.12, 0.42, u)) - 0.04 * sstep(0.7, 1, u);
    const hd = (u: number) => lerp(0.1, 0.135, sstep(0.1, 0.4, u)) - 0.085 * sstep(0.65, 1, u);
    const onGlobe = (u: number) => 1 - sstep(0.35, 0.55, u);
    const at = (u: number, a: number): V3 => {
      const p = c.getPointAt(u), t = c.getTangentAt(u);
      let nx = -t.y, ny = t.x; if (nx * p.x + ny * p.y < 0) { nx = -nx; ny = -ny; }   // outward
      const z = -hd(u) * Math.sin(a), hug = (R_OUT - Math.sqrt(Math.max(0, R_OUT * R_OUT - z * z))) * onGlobe(u);
      const off = hw(u) * Math.cos(a) - hug;
      return [p.x + nx * off, p.y + ny * off, z];
    };
    const body = (u0: number, u1: number) => grid(50, 18, (u, v) => at(lerp(u0, u1, u), v * PI));
    const rim = (u0: number, u1: number) => grid(50, 1, (u, v) => at(lerp(u0, u1, u), v * PI).map((x, i) => (i === 2 ? 0 : x)) as V3);
    void side;
    return { tendon: body(0, 0.24), belly: body(0.2, 1), tendonCut: rim(0, 0.24), bellyCut: rim(0.2, 1), end: grid(1, 18, (_, v) => at(1, v * PI)), endC: (() => { const pp = c.getPointAt(1); return [pp.x, pp.y, 0] as V3; })() };
  });
}

function nerveParts() {
  return cached("nerve", () => {
    const S = nerveSpine;
    const tube = (r: (u: number) => number, u0: number, u1: number) => grid(60, 18, (i, v) => { const u = lerp(u0, u1, i), f = S(u), a = v * PI, rr = r(u); return [f.x + f.nx * rr * Math.cos(a), f.y + f.ny * rr * Math.cos(a), -rr * Math.sin(a)]; });
    const strip = (lo: (u: number) => number, hi: (u: number) => number, u0 = 0, u1 = 1) => grid(60, 1, (i, v) => { const u = lerp(u0, u1, i), f = S(u), rr = lerp(lo(u), hi(u), v); return [f.x + f.nx * rr, f.y + f.ny * rr, 0]; });
    const sheathOn = (u: number) => sstep(0.1, 0.2, u);
    const piaW = 0.006;
    return {
      sheath: tube(nerveR, 0.1, 1),
      core: tube(nerveFib, 0, 0.2),
      fibres: strip((u) => -nerveFib(u), (u) => nerveFib(u)),
      piaA: strip((u) => nerveFib(u), (u) => nerveFib(u) + piaW * sheathOn(u), 0.1, 1),
      piaB: strip((u) => -nerveFib(u) - piaW * sheathOn(u), (u) => -nerveFib(u), 0.1, 1),
      duraA: strip((u) => nerveFib(u) + piaW * sheathOn(u), (u) => nerveR(u), 0.1, 1),
      duraB: strip((u) => -nerveR(u), (u) => -nerveFib(u) - piaW * sheathOn(u), 0.1, 1),
      artery: strip(() => -0.013, () => -0.003, 0, 0.42),
      vein: strip(() => 0.003, () => 0.016, 0, 0.42),
      end: (() => { const f = S(1); return grid(1, 18, (i, v) => { const rr = nerveR(1) * i, a = v * PI; return [f.x + f.nx * rr * Math.cos(a), f.y + f.ny * rr * Math.cos(a), -rr * Math.sin(a)]; }); })(),
    };
  });
}

// ---------------------------------------------------------------------------------------------------------------

export type EyeCutProps = Group & {
  f?: number;
  /** 0..1 how many strands float in the gel */
  strands?: number;
  /** 0..1 where they float */
  drift?: number;
  /** -1..1 the gel lagging after the eye turns */
  slosh?: number;
  /** 0..1 the beam through the pupil */
  light?: number;
  /** 0..1 the strands' shadows on the retina */
  shadow?: number;
  /** 0..1 the gel peels off the back */
  detach?: number;
  /** radians, the eye turns in the section plane */
  turn?: number;
  /** 0..1 the retina glows (at risk) */
  lit?: number;
  hit?: number | number[];
  /** 0..1 (default 0, unchanged) strands drawn darker and more solid, their shadows darker: readable on a phone */
  ink?: number;
};

export const EyeCut: React.FC<EyeCutProps> = ({ f = 0, strands = 0, drift = 0, slosh = 0, light = 0, shadow = 0, detach = 0, turn = 0, lit = 0, hit, ink = 0, ...g }) => {
  const ik = q(ink, 4);
  const sm = (o: number) => (ik > 0 ? M.strandInk(q(Math.min(1, o * (1 + 0.4 * ik)), 10), ik) : M.strand(q(o, 10)));
  const hk = hitK(f, hit);
  const litR = q(c01(lit + 0.6 * hk), 10);
  const det = q(detach, 10);
  const sl = qs(slosh + 0.25 * hk * Math.sin(f * 0.9), 20);
  const dr = Math.round(drift * 200) / 200;
  const ff = Math.round(f);
  const lt = q(light, 20), sh = q(shadow, 20);

  // ---- wall
  const sclera = cached("sclera", () => wall(() => R_OUT, TH_LIMB, PI, 90, 72, (th, a) => {
    const k = sstep(0.6, 2.6, th), n = 0.96 + 0.04 * Math.sin(a * 9 + th * 7) * Math.sin(a * 5 - th * 11);
    return mixC(hex("#eef0f2"), hex("#efe1c9"), k).map((x) => x * n);
  }));
  const scleraFront = cached("sclera-front", () => rev(1, 72, (u) => { const r = lerp(sclIn(TH_LIMB), R_OUT, u); return [r * Math.cos(TH_LIMB), r * Math.sin(TH_LIMB)]; }));
  const scleraCut = cached("sclera-cut", () => faces(sclIn, () => R_OUT, TH_LIMB, PI, NERVE_GAP));
  const choroidCut = cached("choroid-cut", () => faces(choIn, sclIn, TH_ORA - 0.02, PI, NERVE_GAP));
  const rpeCut = cached("rpe-cut", () => faces((t) => choIn(t) - 0.0035 * sstep(TH_ORA, TH_ORA + 0.06, t), choIn, TH_ORA, PI, NERVE_GAP));
  const retCutOuter = cached("ret-cut-o", () => faces((t) => choIn(t) - 0.55 * retT(t), (t) => choIn(t) - 0.0035 * sstep(TH_ORA, TH_ORA + 0.06, t), TH_ORA, PI, NERVE_GAP));
  const retCutInner = cached("ret-cut-i", () => faces(retIn, (t) => choIn(t) - 0.55 * retT(t), TH_ORA, PI, NERVE_GAP));
  const retina = cached("retina", () => wall(retIn, TH_ORA - 0.005, PI, 100, 90, fundusCol));
  const ciliary = cached("ciliary", () => wall(cilIn, TH_SPUR, TH_ORA + 0.01, 50, 420));
  const ciliaryFront = cached("ciliary-front", () => rev(1, 420, (u, a) => { const r = lerp(cilIn(TH_SPUR, a), sclIn(TH_SPUR), u); return [r * Math.cos(TH_SPUR), r * Math.sin(TH_SPUR)]; }));
  const ciliaryCut = cached("ciliary-cut", () => faces((t) => cilIn(t, PI) + 0.008, sclIn, TH_SPUR, TH_ORA, 0));
  const ciliaryPig = cached("ciliary-pig", () => faces((t) => cilIn(t, PI), (t) => cilIn(t, PI) + 0.008, TH_SPUR, TH_ORA, 0));
  // choroid vessels cut across: dark red ovals in the middle of the layer
  const chDots = cached("ch-dots", () => {
    const out: { p: V3; s: number }[] = [];
    for (const side of [1, -1]) for (let i = 0; i < 70; i++) {
      const t = lerp(TH_ORA + 0.03, PI, (i + rnd("chd", i + side * 99)) / 70);
      if (side < 0 && Math.abs(t - TH_DISC) < NERVE_GAP + 0.01) continue;
      const r = lerp(choIn(t), sclIn(t), 0.3 + 0.4 * rnd("chr", i + side * 7));
      out.push({ p: [r * Math.cos(t), side * r * Math.sin(t), 0.0005], s: 0.0035 + 0.0035 * rnd("chs", i + side * 3) });
    }
    return out;
  });
  const vessels = retinaVessels();
  const disc = cached("disc", () => patch(DISC_DIR, 0.115, retIn, 0.003, true, (s) => mixC(hex("#fbeed6"), hex("#efc08f"), sstep(0.3, 0.6, s)).map((x, i) => x * (i === 0 ? 1 : 1 - 0.1 * sstep(0.8, 1, s)))));
  // vessels on the outside of the sclera: anterior ciliary vessels from the muscles, and a vortex vein
  const episcleral = cached("episcleral", () => {
    // fine branching vessels on the sclera, and the vortex veins leaving behind the equator
    const out: { g: THREE.BufferGeometry; vein: boolean }[] = [];
    const walk = (th0: number, a0: number, dth: number, steps: number, r0: number, seed: number, depth: number, vein: boolean) => {
      const pts: V3[] = []; let th = th0, a = a0, dir = Math.atan2(dth, 0.0001);
      for (let j = 0; j <= steps; j++) {
        pts.push(sph(th, a, R_OUT + 0.0025));
        dir += 0.6 * (rnd("ew", seed * 31 + j) - 0.5);
        th += 0.045 * Math.sin(dir) * Math.sign(dth || 1); a += 0.045 * Math.cos(dir) / Math.max(0.3, Math.sin(th));
        a = Math.min(2 * PI - 0.03, Math.max(PI + 0.03, a));
        if (depth < 2 && j > 1 && j < steps - 1 && rnd("eb", seed * 17 + j) > 0.62) walk(th, a, dth * (rnd("ed", seed + j) > 0.5 ? 1 : -1), Math.max(3, steps - j - 1), r0 * 0.6, seed * 7 + j, depth + 1, vein);
      }
      out.push({ g: varTube(pts, (u) => r0 * (1 - 0.5 * u), 24, 6), vein });
    };
    for (let k = 0; k < 12; k++) walk(1.0 + 0.1 * rnd("es", k), PI + PI * (0.08 + 0.84 * (k / 11)), -0.5, 9, 0.0028, k + 1, 0, false);
    for (let k = 0; k < 8; k++) walk(1.5 + 0.6 * rnd("es2", k), PI + PI * (0.1 + 0.8 * rnd("ea", k)), 1, 8, 0.0022, k + 40, 1, k % 3 === 0);
    // vortex veins: tributaries converging on an exit
    for (const [vt, va] of [[1.95, 1.28 * PI], [1.98, 1.72 * PI]] as P2[]) {
      for (let m = 0; m < 4; m++) {
        const an = (m / 4) * TAU + 0.4;
        const pts: V3[] = Array.from({ length: 6 }, (_, j) => { const t = 1 - j / 5; const sw = an + 0.9 * t; return sph(vt + 0.2 * t * Math.cos(sw), va + 0.28 * t * Math.sin(sw), R_OUT + 0.003); });
        out.push({ g: varTube(pts, (u) => 0.0028 + 0.0035 * u, 24, 7), vein: true });
      }
      const ex = sph(vt, va, R_OUT + 0.002);
      out.push({ g: varTube([ex, sph(vt + 0.02, va, R_OUT + 0.03), sph(vt + 0.06, va, R_OUT + 0.07)], () => 0.0065, 12, 8), vein: true });
    }
    return out;
  });

  // ---- front
  const cornea = cached("cornea", () => rev(CORNEA_HALF.length - 1, 48, (u) => CORNEA_HALF[Math.round(u * (CORNEA_HALF.length - 1))]!));
  const corneaCut = cached("cornea-cut", () => [cap(CORNEA_HALF.map(([x, r]) => [x, r] as P2)), cap(CORNEA_HALF.map(([x, r]) => [x, -r] as P2))]);
  const aqueous = cached("aqueous", () => {
    const half: P2[] = [...CORNEA_HALF.slice(CORNEA_HALF.length - 25).reverse().map(([x, r]) => [x - 0.002, r - 0.002] as P2), ...IRIS_FRONT.slice().reverse(), [lensF(0.06), 0.06], [0.51, 0]];
    return [cap(half, -0.0008), cap(half.map(([x, r]) => [x, -r] as P2), -0.0008)];
  });
  const iris = cached("iris", () => rev(IRIS_SEC.length, 220, (u, a) => {
    const i = Math.round(u * IRIS_SEC.length) % IRIS_SEC.length, [x, r] = IRIS_SEC[i]!;
    const front = i < IRIS_FRONT.length ? 1 : 0;
    const ridge = 0.0032 * Math.sin(a * 150 + 5 * Math.sin(a * 11) + r * 40) + 0.004 * bell(r, 0.125, 0.012);
    return [x + front * ridge * sstep(0.09, 0.1, r), r];
  }, (u, a) => irisCol(Math.round(u * IRIS_SEC.length) % IRIS_SEC.length, a)));
  const irisCut = cached("iris-cut", () => [cap(IRIS_SEC), cap(IRIS_SEC.map(([x, r]) => [x, -r] as P2))]);
  const irisBackCut = cached("iris-back", () => { const sec: P2[] = [...IRIS_BACK, ...IRIS_BACK.slice().reverse().map(([x, r]) => [x + 0.007, r] as P2)]; return [cap(sec, 0.0004), cap(sec.map(([x, r]) => [x, -r] as P2), 0.0004)]; });
  const lens = cached("lens", () => rev(LENS_PROF.length - 1, 60, (u) => LENS_PROF[Math.round(u * (LENS_PROF.length - 1))]!));
  const lensCuts = cached("lens-cuts", () => {
    const sec = mirror(LENS_PROF);
    const sc = (k: number, cx = 0.415): P2[] => sec.map(([x, y]) => [cx + (x - cx) * k, y * k]);
    return { cortex: cap(sec, -0.0004), mid: cap(sc(0.78), -0.0002), nucleus: cap(sc(0.52), 0), core: cap(sc(0.3), 0.0002) };
  });
  const zonules = cached("zonules", () => {
    // many fine fibres fanning from the ciliary processes to the lens's edge, each sagging a little
    const segs: [V3, V3][] = [];
    for (let k = 0; k <= 90; k++) {
      const a = PI + (PI * k) / 90;
      for (let j = 0; j < 6; j++) {
        const lt = j / 5, lx = lerp(0.455, 0.398, lt), lr = 0.232 - 0.03 * Math.abs(lt - 0.5) * 2 + 0.004;
        const th = lerp(0.63, 0.82, rnd("zt", k * 7 + j)) , aa = a + 0.03 * (rnd("za", k * 7 + j) - 0.5);
        const A: V3 = [lx, lr * Math.cos(a), lr * Math.sin(a)], B = sph(th, aa, cilIn(th, aa) - 0.002);
        let prev = A;
        for (let m = 1; m <= 4; m++) {
          const t = m / 4, sag = 0.012 * Math.sin(PI * t) * (j % 2 ? 1 : -1);
          const P: V3 = [lerp(A[0], B[0], t) + sag, lerp(A[1], B[1], t), lerp(A[2], B[2], t)];
          segs.push([prev, P]); prev = P;
        }
      }
    }
    return rods(segs.map(([p, q2]) => [[p[0], p[1], Math.min(0, p[2])], [q2[0], q2[1], Math.min(0, q2[2])]] as [V3, V3]), 0.00055, 4);
  });

  // ---- gel
  const gelFace = cached(`gel-${det}`, () => cap(gelOutline(det), -0.0006));
  const haze = cached(`haze-${det}`, () => [0.22].map((d) => { const k = Math.sqrt(1 - (d / 0.53) ** 2); return cap(gelOutline(det).map(([x, y]) => [-0.06 + (x + 0.06) * k, y * k] as P2), -d); }));
  const fluid = det > 0.02 ? cached(`fluid-${det}`, () => {
    const ts = Array.from({ length: 90 }, (_, i) => lerp(1.6, PI, i / 89));
    const aOf = (s: number) => (s > 0 ? 2 * PI : PI);
    const ret = ts.map((t) => [retIn(t) * Math.cos(t), retIn(t) * Math.sin(t)] as P2);
    const gel = (s: number) => ts.map((t) => { const r = retIn(t) - gapAt(t, det, aOf(s)) - 0.0015; return [r * Math.cos(t), r * Math.sin(t)] as P2; });
    const half = (s: number) => [...ret, ...gel(s).slice().reverse()].map(([x, y]) => [x, s * y] as P2);
    const memb = (s: number) => grid(90, 1, (u, v) => { const t = lerp(1.6, PI, u), r = retIn(t) - gapAt(t, det, aOf(s)) - 0.0015 + (v - 0.5) * 0.007 * sstep(0, 0.02, gapAt(t, det, aOf(s))); return [r * Math.cos(t), s * r * Math.sin(t), -0.0003]; }, (u) => [1, 1, 1, sstep(0.004, 0.02, gapAt(lerp(1.6, PI, u), det, aOf(s)))]);
    const back = wall((t, a) => retIn(t) - gapAt(t, det, a) - 0.0015 - 0.005 * det * Math.max(0, Math.sin(a * 17 + t * 6)) ** 3, 1.6, PI, 80, 120, (t, a) => [1, 1, 1, sstep(0.004, 0.04, gapAt(t, det, a))]);
    return { faces: [cap(half(1), -0.0004), cap(half(-1), -0.0004)], membranes: [memb(1), memb(-1)], back };
  }) : null;

  // ---- floaters and their shadows
  const nVis = c01(strands) * NSTR;
  const floaters = Array.from({ length: NSTR }, (_, i) => {
    const vis = q(nVis - i, 10);
    if (vis <= 0) return null;
    const s = strandShape(i), o = strandPose(i, dr, sl, ff);
    const main = cached(`strand-main-${i}`, () => varTube(s.main, (u) => s.r * (0.55 + 0.45 * Math.sin(PI * u)) * (1 + 0.35 * Math.sin(u * 19 + i)), 60, 8));
    const br = cached(`strand-br-${i}`, () => s.branches.map((b) => varTube(b, (u) => 0.0034 * (1 - 0.6 * u), 16, 6)));
    const knotG = cached(`strand-knot-${i}`, () => lumpGeometry(i * 3 + 1, 0.3, 18));
    const blots: { p: V3; d: V3; s: number; o: number }[] = [];
    if (sh > 0) {
      const pts: [V3, number][] = [...s.main.map((p) => [p, 1] as [V3, number]), ...s.branches.map((b) => [b[2]!, 0.6] as [V3, number]), [s.knot, 1.8]];
      for (const [lp, w] of pts) {
        const P = place(lp, o), S = onRetina(P), th = Math.acos(S[0] / Math.hypot(...S));
        if (th < TH_ORA + 0.2 || S[2] > -0.01) continue;
        const dist = Math.hypot(S[0] - P[0], S[1] - P[1], S[2] - P[2]), r = retIn(th) - 0.009, k = r / Math.hypot(...S);
        blots.push({ p: [S[0] * k, S[1] * k, S[2] * k], d: S, s: (0.014 + 0.022 * dist) * Math.sqrt(w), o: q(0.55 * sh * vis * Math.min(1.3, w), 20) });
      }
    }
    return { i, vis, o, main, br, knotG, s, blots };
  });

  // ---- light
  const beams = lt > 0 ? cached("beams", () => ({
    // a soft cone: in through the cornea and the pupil, bent by the lens, narrowing to the fovea and fading
    cone: rev(40, 36, (u) => { const x = lerp(0.665, -0.5, u); const r = x > 0.507 ? lerp(0.07, 0.083, (0.665 - x) / 0.158) : x > 0.31 ? lerp(0.083, 0.07, (0.507 - x) / 0.197) : lerp(0.07, 0.003, (0.31 - x) / 0.81); return [x, r]; },
      (u) => { const k = sstep(0, 0.12, u) * (1 - 0.55 * u); return [k, k, k]; }),
    spot: patch([-1, 0, 0], 0.5, retIn, 0.01, true, (s) => { const k = (1 - s * s) ** 2; return [k, k, k]; }),
    focusSpot: patch([-1, 0, 0], 0.1, retIn, 0.011, true, (s) => { const k = (1 - s * s) ** 2; return [k, k, k]; }),
  })) : null;

  const nerve = nerveParts();
  const med = rectus("medial", MEDIAL, -1), lat = rectus("lateral", LATERAL, 1);
  const fat = cached("fat", () => cap(FAT, -0.0005));
  const fatLobes = cached("fat-lobes", () => {
    // lobules wrapping the back of the ball, thinning toward the front, kept off the nerve so it shows from behind
    const nerveD = (p: V3) => { let d = 9; for (let k = 0; k <= 20; k++) { const f2 = nerveSpine(k / 20); d = Math.min(d, Math.hypot(p[0] - f2.x, p[1] - f2.y, p[2])); } return d; };
    const out: { p: V3; s: V3; g: number }[] = [];
    for (let i = 0; i < 170 && out.length < 95; i++) {
      const R = (k: number) => rnd("fl2", i * 7 + k);
      const th = lerp(1.85, PI, Math.sqrt(R(1))), a = PI + PI * (0.04 + 0.92 * R(2)), back = sstep(2.0, 2.9, th);
      const r = 0.63 + (0.05 + 0.3 * back) * R(3);
      const p = sph(th, a, r), sz = (0.055 + 0.045 * R(4)) * (0.6 + 0.6 * back);
      if (p[2] > -sz * 0.75 || nerveD(p) < 0.11 + sz * 0.6 || p[0] < -1.0) continue;
      out.push({ p, s: [sz * (1 + 0.3 * R(5)), sz * (0.85 + 0.3 * R(6)), sz * 0.8], g: i % 6 });
    }
    return out;
  });
  const fatVessels = cached("fat-vessels", () => [
    [[-0.62, 0.34, -0.24], [-0.74, 0.2, -0.33], [-0.86, 0.02, -0.28], [-0.95, -0.12, -0.2]],
    [[-0.58, -0.4, -0.3], [-0.72, -0.32, -0.34], [-0.86, -0.34, -0.22], [-0.97, -0.3, -0.12]],
    [[-0.66, 0.48, -0.1], [-0.8, 0.4, -0.2], [-0.94, 0.3, -0.16]],
  ].map((p, i) => ({ g: varTube(p as V3[], () => 0.0045, 30, 7), vein: i === 1 })));
  // the central retinal artery and vein entering the nerve's underside behind the ball
  const cra = cached("cra", () => {
    const f2 = nerveSpine(0.45), r = nerveR(0.45);
    const tip = (dy: number): V3 => [f2.x + 0.01, f2.y + dy, -r * 0.92];
    return [varTube([tip(-0.008), [f2.x - 0.04, f2.y - 0.06, -r - 0.06], [f2.x - 0.12, f2.y - 0.1, -r - 0.12]], () => 0.007, 24, 8),
      varTube([tip(0.012), [f2.x - 0.02, f2.y - 0.04, -r - 0.07], [f2.x - 0.1, f2.y - 0.05, -r - 0.15]], () => 0.0085, 24, 8)];
  });

  return (
    <group {...g}>
      <group rotation-z={turn}>
        {/* ---------- wall: sclera, choroid, retina */}
        <mesh geometry={sclera} material={M.sclera} castShadow receiveShadow />
        <mesh geometry={scleraFront} material={M.scleraCut} />
        {scleraCut.map((geo, i) => <mesh key={`sc${i}`} geometry={geo} material={M.scleraCut} />)}
        {choroidCut.map((geo, i) => <mesh key={`ch${i}`} geometry={geo} material={M.choroidCut} position-z={0.0002} />)}
        {chDots.map((d, i) => <mesh key={`cd${i}`} position={d.p} scale={[d.s * 1.5, d.s, 1]} geometry={softDiscSolid()} material={M.chVessel} />)}
        {rpeCut.map((geo, i) => <mesh key={`rp${i}`} geometry={geo} material={M.pigment} position-z={0.0004} />)}
        {retCutOuter.map((geo, i) => <mesh key={`ro${i}`} geometry={geo} material={M.retinaCut2} position-z={0.0004} />)}
        {retCutInner.map((geo, i) => <mesh key={`ri${i}`} geometry={geo} material={M.retinaCut(litR)} position-z={0.0004} />)}
        <mesh geometry={retina} material={M.retina(litR)} receiveShadow />
        {vessels.arteries.map((geo, i) => <mesh key={`ra${i}`} geometry={geo} material={M.artery} />)}
        {vessels.veins.map((geo, i) => <mesh key={`rv${i}`} geometry={geo} material={M.vein} />)}
        <mesh geometry={disc} material={M.disc} />
        <mesh geometry={ciliary} material={M.ciliary} />
        <mesh geometry={ciliaryFront} material={M.ciliary} />
        {ciliaryCut.map((geo, i) => <mesh key={`cc${i}`} geometry={geo} material={M.ciliaryCut} position-z={0.0003} />)}
        {ciliaryPig.map((geo, i) => <mesh key={`cp${i}`} geometry={geo} material={M.pigment} position-z={0.0003} />)}
        {episcleral.map((e, i) => <mesh key={`ep${i}`} geometry={e.g} material={e.vein ? M.vortex : M.episcleral} />)}

        {/* ---------- optic nerve in its sheath */}
        <mesh geometry={nerve.sheath} material={M.dura} castShadow />
        <mesh geometry={nerve.core} material={M.nerve} />
        <mesh geometry={nerve.fibres} material={M.nerve} position-z={0.0006} />
        <mesh geometry={nerve.piaA} material={M.pia} position-z={0.0007} />
        <mesh geometry={nerve.piaB} material={M.pia} position-z={0.0007} />
        <mesh geometry={nerve.duraA} material={M.duraCut} position-z={0.0007} />
        <mesh geometry={nerve.duraB} material={M.duraCut} position-z={0.0007} />
        <mesh geometry={nerve.artery} material={M.artery} position-z={0.0009} />
        <mesh geometry={nerve.vein} material={M.vein} position-z={0.0009} />
        <mesh geometry={nerve.end} material={M.nerve} />

        {/* ---------- muscles and fat */}
        {[med, lat].map((m, k) => (
          <group key={`m${k}`}>
            <mesh geometry={m.tendon} material={M.tendon} castShadow />
            <mesh geometry={m.belly} material={M.muscle} castShadow />
            <mesh geometry={m.tendonCut} material={M.tendon} position-z={0.0008} />
            <mesh geometry={m.bellyCut} material={M.muscleCut} position-z={0.0008} />
            <mesh geometry={m.end} material={M.muscleCut} />
          </group>
        ))}
        <mesh geometry={fat} material={M.fat} />
        {fatLobes.map((l, i) => <mesh key={`fl${i}`} position={l.p} scale={l.s} geometry={cached(`fatlobe${l.g}`, () => lumpGeometry(40 + l.g, 0.09, 24))} material={M.fatLump} castShadow />)}
        {fatVessels.map((v, i) => <mesh key={`fv${i}`} geometry={v.g} material={v.vein ? M.vortex : M.episcleral} />)}
        <mesh geometry={cra[0]} material={M.artery} />
        <mesh geometry={cra[1]} material={M.vein} />

        {/* ---------- front: iris, lens, zonules, cornea */}
        <mesh geometry={iris} material={M.iris} castShadow />
        {irisCut.map((geo, i) => <mesh key={`ic${i}`} geometry={geo} material={M.irisCut} />)}
        {irisBackCut.map((geo, i) => <mesh key={`ib${i}`} geometry={geo} material={M.pigment} />)}
        <mesh geometry={zonules} material={M.zonule} renderOrder={2} />
        <mesh geometry={lens} material={M.lens} renderOrder={5} />
        <mesh geometry={lensCuts.cortex} material={M.lensLayer("#f4ead0", 0.4)} renderOrder={5} />
        <mesh geometry={lensCuts.mid} material={M.lensLayer("#efdfb4", 0.25)} renderOrder={6} />
        <mesh geometry={lensCuts.nucleus} material={M.lensLayer("#e6cc8a", 0.32)} renderOrder={7} />
        <mesh geometry={lensCuts.core} material={M.lensLayer("#ddb966", 0.3)} renderOrder={8} />
        <mesh geometry={lensCuts.cortex} material={M.glint} renderOrder={9} />
        {aqueous.map((geo, i) => <mesh key={`aq${i}`} geometry={geo} material={M.aqueous} renderOrder={6} />)}
        <mesh geometry={cornea} material={M.cornea} renderOrder={10} />
        {corneaCut.map((geo, i) => <mesh key={`cn${i}`} geometry={geo} material={M.corneaCut} renderOrder={10} />)}

        {/* ---------- floaters, shadows, light, gel */}
        {floaters.map((fl) => fl && (
          <group key={`fl${fl.i}`}>
            {fl.blots.map((b, k) => <mesh key={`b${k}`} position={b.p} quaternion={faceIn(b.d)} scale={b.s} geometry={softDisc()} material={M.shadow(ik > 0 ? q(Math.min(1, b.o * (1 + 0.6 * ik)), 20) : b.o)} renderOrder={1} />)}
            <group position={fl.o.c} rotation-z={fl.o.rot}>
              <mesh geometry={fl.main} material={sm(0.72 * fl.vis)} renderOrder={2} />
              {fl.br.map((geo, k) => <mesh key={k} geometry={geo} material={sm(0.7 * fl.vis)} renderOrder={2} />)}
              <mesh position={fl.s.knot} scale={[fl.s.knotR * 1.4, fl.s.knotR, fl.s.knotR]} geometry={fl.knotG} material={M.knot(q(0.6 * fl.vis, 10))} renderOrder={2} />
            </group>
          </group>
        ))}
        {fluid && <>
          <mesh geometry={fluid.back} material={M.hyaloid(q(0.5 * det, 20))} renderOrder={3} />
          {fluid.faces.map((geo, i) => <mesh key={`fd${i}`} geometry={geo} material={M.fluid(q(0.22 * det + 0.03, 20))} renderOrder={4} />)}
          {fluid.membranes.map((geo, i) => <mesh key={`mb${i}`} geometry={geo} material={M.hyaloid(q(0.9 * det + 0.1, 20))} renderOrder={11} />)}
        </>}
        {beams && <>
          <mesh geometry={beams.spot} material={M.spot(q(0.1 * lt, 20))} renderOrder={3} />
          <mesh geometry={beams.focusSpot} material={M.spot(q(0.6 * lt, 20))} renderOrder={3} />
          <mesh geometry={beams.cone} material={M.spot(q(0.2 * lt, 40))} renderOrder={6} userData={{ noClip: true }} />
        </>}
        {haze.slice().reverse().map((geo, i) => <mesh key={`hz${i}`} geometry={geo} material={M.haze} renderOrder={3 + i * 0} />)}
        <mesh geometry={gelFace} material={M.gel} renderOrder={12} />
        <mesh geometry={gelFace} material={M.glint} renderOrder={13} />
      </group>
    </group>
  );
};

const softDiscSolid = () => cached("disc-solid", () => new THREE.CircleGeometry(1, 16));
const QT = new Map<string, THREE.Quaternion>();
/** a blot's turn so its face looks back toward the eye's centre */
function faceIn(d: V3): THREE.Quaternion {
  const k = d.map((x) => x.toFixed(3)).join(",");
  let qt = QT.get(k);
  if (!qt) { qt = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(-d[0], -d[1], -d[2]).normalize()); if (QT.size < 4000) QT.set(k, qt); }
  return qt;
}
