// Sewing (2026-12-30, for v-20261230-22, how a sewing machine ties a knot it never ties): a black, gold-lettered home
// lockstitch machine (Singer style) in metres, cut open to show how two threads lock in the middle of the cloth: the
// needle carries the red top thread down through blue cloth; as it rises a loop of red forms beside it; the point of a
// silver rotary hook catches the loop and carries it all the way round a bobbin case that never turns (a steel
// positioning finger sits loosely in a notch in its rim, with a gap on each side the thread slips through); the case
// holds a metal bobbin wound with white thread; the loop slips off having gone round the case (and so round the white
// thread), the take-up lever on top jerks up and pulls the crossing into the middle of the cloth; feed dogs (rows of
// small teeth) rise through slots in the needle plate and step the cloth one stitch back.
//
// Frame (metres, y up): the operator at +z, the hand wheel at +x, the needle at x = SEW.needleX (-0.12), z = 0; the
// machine stands on a table at y = 0, bed 0.40 × 0.065 × 0.18, needle-plate top SEW.plateTop (0.0655), arm top about
// 0.255. The cloth feeds toward -z (away from the operator). The hook's axis runs along x through SEW.hookAt.
//
//   `SewingMachine`  the whole machine. Props: `needle` 0 top .. 1 bottom of the stroke; `lever` take-up lever 0 down ..
//                    1 up; `cut` 0..1 a knife plane sweeps from the front and hides the near skin of the bed and arm
//                    (cut faces in cast-iron grey) so the shafts, crank, belt, hook and feed dogs show; `cloth` metres
//                    the cloth has moved toward -z (stitches appear behind the needle every SEW.stitch); `glow?` 0..1 the
//                    red top thread glows along its whole path; optional `hook` (hook angle, rad), `loop` (as HookAssembly;
//                    omit = no loop), `feed` (FeedDogs phase), `turn` (hand-wheel / arm-shaft angle, rad; else from
//                    `needle`), `wind?` { fill, spin } runs the bobbin winder with a thread from the spool, `hookSee?` 0..1,
//                    `hookProps?` extra HookAssembly props for the hook under the plate (finger, rock, stop, bobbinGlow…).
//                    `stitchPose(s)` gives all of these consistent for s stitches sewn.
//   `HookAssembly`   the rotary hook, bobbin case, bobbin and positioning finger alone (own frame: origin at the case
//                    centre, axis along x, the open face and the needle toward -x, the needle line x = HOOK.needleX,
//                    z = 0; needle-plate top at y = HOOK.plateTop). Props: `angle` hook rotation (rad about +x; at 0 the
//                    point is at the top, under the needle); `loop` 0..1 (0 small loop by the needle, 0.15 caught by the
//                    point, 0.2-0.85 carried round the case, about 0.84 the loop passes through the gap under the finger,
//                    0.9 slipped off encircling the case, 1 pulled up tight); `stop?` amber highlight on the finger 0..1;
//                    `finger?` light on the finger 0 shadow .. 1 lit; `rock?` -1..1 the case rocks a hair in its notch
//                    (the gap opens on one side); `spinCase?` rad, the case spins with the hook (what if the finger let
//                    go): the white thread winds round it; `bobbinGlow?` 0..1; `bobbin?` bobbin angle; `needle?` 0..1
//                    draws the needle (and places the small loop at its eye); `see?` 0..1 hook and case as x-ray shells;
//                    `plate?` a piece of needle plate above; `fingerLift?` m the finger lifts out of its notch (a what-if).
//   `FeedDogs`       three rows of teeth (own frame: origin at the needle hole on the plate top). `phase` 0..1: rise,
//                    push toward -z, drop, return. `feedPose(phase)`.
//   `NeedlePlate`    the chrome needle plate alone (same frame as FeedDogs), with its needle hole and feed-dog slots.
//   `StitchSection`  a cross-section of two layers of cloth cut along the seam (own frame: x along the seam, the
//                    middle of the thickness at y = 0, the cut face at z = 0 toward the camera, 0.16 long, 0.016
//                    thick): red top thread and white bobbin thread interlocked at each hole. `k` 0 crossing hanging
//                    below the cloth .. 1 pulled into the middle.
//   `BobbinWinder`   the bobbin winder (own frame: base bottom at y = 0, spindle along x at y = WINDER.spindleY,
//                    bobbin at x = WINDER.bobbinX, rubber tire at x = WINDER.tireX). `fill` 0..1 white thread on the
//                    bobbin, `spin` rad, `from?` where the thread comes from (local), `thread?`, `bare?` no bobbin on it.
//   `OldMachine`     an 1850s-style black machine (straight overhanging arm, upright pillar, gold scroll) on a cast-iron
//                    treadle stand with a wooden top, flywheel, pitman and belt (floor y = 0, table top 0.755, needle
//                    at x = -0.13). `f` frame: the treadle rocks, the flywheel and belt turn, the needle bobs.
//   `SEW`, `HOOK`, `FEED`, `WINDER`, `stitchPose`, `hookAngleFor`, `feedPose`, `needleTipY`, `leverEye`, `sewPoint`
//                    layout and arithmetic.
// Pure functions of their props: no clocks, no Math.random (seeded `rnd` only). No figures drawn; the only lettering
// is the brand word on the arm decal.
import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import { rnd, type V3 } from "./core";
import { xray } from "./Proc";
import { BevelGeometry, bevelExtrude } from "./Bevel";
import { chrome, copper, finish, plastic, rubber, steel } from "./materials";
import { canvasTexture } from "./textures";
import { Cutaway } from "./Cutaway";

type GroupProps = Omit<React.JSX.IntrinsicElements["group"], "children">;
type P2 = [number, number];
const TAU = Math.PI * 2;
const c01 = (x: number) => Math.min(1, Math.max(0, x));
const q = (x: number, n = 10) => Math.round(c01(x) * n) / n;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (x: number) => { const t = c01(x); return t * t * (3 - 2 * t); };
const frac = (x: number) => x - Math.floor(x);
const sh = { castShadow: true, receiveShadow: true } as const;
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const mix3 = (a: V3, b: V3, t: number): V3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

// ---------------------------------------------------------------------------------------------------------------
// layout (metres)

const NX = -0.12;
const BED_H = 0.065;
const PLATE_TOP = 0.0655;
const CLOTH_T = 0.0016;
const STITCH = 0.003;
const STROKE = 0.0235;
const TIP_TOP = PLATE_TOP + 0.012;
const ARM_Z = -0.008;
const ARM_D = 0.07;
const ARM_FRONT = ARM_Z + ARM_D / 2;
const SHAFT_Y = 0.222;
const CRANK_R = STROKE / 2;
const HEAD_BOTTOM = 0.13;
const LEVER_PIVOT: V3 = [-0.1, 0.205, ARM_FRONT + 0.0035];
const LEVER_L = 0.04;
const WHEEL_X = 0.166;
const WHEEL_R = 0.0425;
const SPOOL_AT: V3 = [0.06, 0.2555, ARM_Z];
const WINDER_AT: V3 = [0.13, 0.2575, ARM_Z];

/** the hook's own frame (origin at the bobbin case centre, axis +x) */
const PHI_F = -0.5;          // the positioning finger and the case's notch, just behind the top (toward -z)
const PHI_W = 0.75;          // where the white thread leaves the case (its tension spring)
const ROCK = 0.07;           // how far `rock` = 1 turns the case in its notch (rad)
export const HOOK = {
  /** bobbin case body radius, its front face (flange) radius and x range, its back */
  caseR: 0.0105, faceR: 0.0108, face: [-0.0052, -0.004] as P2, caseBack: 0.006,
  /** hook outer radius, race (inner) radius, front lip x, back x */
  hookR: 0.0135, raceR: 0.0115, lip: [-0.0048, -0.0036] as P2, hookBack: 0.009,
  /** the needle's line (x, z = 0), the needle-plate underside and top (y) */
  needleX: -0.0058, plateUnder: 0.017, plateTop: 0.019,
  /** the finger and the notch: angle about +x from the top (rad), notch width (tangential) and depth, finger width,
   * finger tip radius, notch bottom radius */
  fingerPhi: PHI_F, notchW: 0.0036, notchD: 0.002, fingerW: 0.0016, fingerTipR: 0.0095, notchBottomR: 0.0088,
  /** where the white thread leaves the case (angle), the case's rock per unit `rock` */
  threadPhi: PHI_W, rock: ROCK,
  /** needle tip height in this frame for a needle 0..1 */
  tipY: (n: number) => 0.031 - STROKE * c01(n),
} as const;
const pol = (x: number, r: number, phi: number): V3 => [x, r * Math.cos(phi), r * Math.sin(phi)];

/** The hook's world centre inside the machine, and its offset from the needle line. */
const HOOK_AT: V3 = [NX - HOOK.needleX, PLATE_TOP - HOOK.plateTop, 0];

export const FEED = {
  /** rows: x of the two long rows (±), their width and z span; the short middle row in front of the needle */
  rowX: 0.008, rowW: 0.0022, row: [-0.0075, 0.0095] as P2, midW: 0.0016, mid: [0.0035, 0.0105] as P2,
  /** slots in the needle plate (z spans) */
  slot: [-0.0105, 0.0115] as P2, midSlot: [0.002, 0.0125] as P2, slotW: 0.003, midSlotW: 0.002,
  /** how far the teeth rise above the plate, how far they sink when down, the step */
  rise: 0.0011, sink: 0.0019, step: STITCH,
} as const;

export const SEW = {
  needleX: NX, bedTop: BED_H, plateTop: PLATE_TOP, clothT: CLOTH_T, stitch: STITCH, stroke: STROKE,
  /** needle tip height at the top of its stroke */
  tipTop: TIP_TOP,
  /** the bed's extent */
  bed: { x: [-0.2, 0.2] as P2, z: [-0.09, 0.09] as P2 },
  /** the arm's front face (z), the arm shaft height, the head's bottom */
  armFront: ARM_FRONT, armZ: ARM_Z, shaftY: SHAFT_Y, headBottom: HEAD_BOTTOM,
  /** the hook's centre (world; axis along +x) */
  hookAt: HOOK_AT,
  /** hand wheel: inner face x, radius, centre (y, z) */
  wheel: { x: WHEEL_X, r: WHEEL_R, y: SHAFT_Y, z: ARM_Z },
  /** take-up lever pivot (world) and length */
  leverPivot: LEVER_PIVOT, leverL: LEVER_L,
  spool: SPOOL_AT, winder: WINDER_AT,
} as const;

/** Needle tip height (world) for a needle 0..1. */
export const needleTipY = (n: number) => TIP_TOP - STROKE * c01(n);
/** The take-up lever's eye (world) for lever 0..1. */
export function leverEye(lever: number): V3 {
  const a = lerp(-0.5, 0.55, c01(lever));
  return [LEVER_PIVOT[0] - LEVER_L * Math.cos(a), LEVER_PIVOT[1] + LEVER_L * Math.sin(a), LEVER_PIVOT[2] + 0.001];
}
/** The hook angle that matches a loop progress (the point carries the loop: 0.15 at the needle, one turn by 0.9). */
export const hookAngleFor = (loop: number) => ((loop - 0.15) / 0.75) * TAU;

/** Feed-dog pose for a phase 0..1: lift 0 sunk .. 1 up through the plate, shift +1 toward the operator .. -1 back. */
export function feedPose(phase: number): { lift: number; shift: number } {
  const p = frac(phase);
  if (p < 0.25) return { lift: smooth(p / 0.25), shift: 1 };
  if (p < 0.5) return { lift: 1, shift: 1 - 2 * smooth((p - 0.25) / 0.25) };
  if (p < 0.75) return { lift: 1 - smooth((p - 0.5) / 0.25), shift: -1 };
  return { lift: 0, shift: -1 + 2 * smooth((p - 0.75) / 0.25) };
}

const clothRaw = (s: number) => STITCH * (Math.floor(s - 0.97) + 1 + smooth(frac(s - 0.97) / 0.25));
/** Everything consistent for `s` stitches sewn (one hand-wheel turn each; s = 0 needle at the top): the hand-wheel
 * angle, needle, take-up lever, hook angle (the hook turns twice per stitch), loop progress (1 between stitches),
 * feed-dog phase and how far the cloth has moved. */
export function stitchPose(s: number): { turn: number; needle: number; lever: number; hook: number; loop: number; feed: number; cloth: number } {
  const t = frac(s);
  const turn = s * TAU;
  const needle = (1 - Math.cos(turn)) / 2;
  const lever = (1 + Math.cos(TAU * (t - 0.08))) / 2;
  const hook = 2 * TAU * (s - 0.58);
  let loop: number;
  if (t >= 0.48) loop = 1.5 * (t - 0.48);
  else if (t < 0.08) loop = 1.5 * (t + 0.52);
  else if (t < 0.2) loop = 0.9 + (0.1 * (t - 0.08)) / 0.12;
  else loop = 1;
  return { turn, needle, lever, hook, loop, feed: frac(t - 0.72), cloth: clothRaw(s) - clothRaw(0) };
}

/** Named points (world) for labels and cameras. `pose` adds needle / lever for the moving ones. Names: "needleTip",
 * "eye", "hook", "hookPoint" (needs hook angle), "case", "finger", "notch", "bobbin", "lever", "spool", "tension",
 * "wheel", "feedDogs", "plate", "foot", "winder", "head", "crank". */
export function sewPoint(name: string, pose: { needle?: number; lever?: number; hook?: number } = {}): V3 {
  const n = pose.needle ?? 0, h = pose.hook ?? 0;
  switch (name) {
    case "needleTip": return [NX, needleTipY(n), 0];
    case "eye": return [NX, needleTipY(n) + 0.0016, 0];
    case "hook": case "case": return HOOK_AT;
    case "hookPoint": return add(HOOK_AT, pol(HOOK.lip[0], HOOK.hookR - 0.0007, h));
    case "finger": return add(HOOK_AT, pol(-0.005, HOOK.fingerTipR, PHI_F));
    case "notch": return add(HOOK_AT, pol(-0.0046, HOOK.notchBottomR, PHI_F));
    case "bobbin": return add(HOOK_AT, [0.0006, 0, 0]);
    case "lever": return leverEye(pose.lever ?? 0);
    case "spool": return [SPOOL_AT[0], SPOOL_AT[1] + 0.02, SPOOL_AT[2]];
    case "tension": return [-0.101, 0.195, ARM_FRONT + 0.006];
    case "wheel": return [WHEEL_X + 0.011, SHAFT_Y, ARM_Z];
    case "feedDogs": return [NX, PLATE_TOP, 0];
    case "plate": return [NX, PLATE_TOP, 0];
    case "foot": return [NX, PLATE_TOP + CLOTH_T + 0.002, -0.002];
    case "winder": return [WINDER_AT[0] - 0.013, WINDER_AT[1] + 0.017, WINDER_AT[2]];
    case "crank": return [NX + 0.014, SHAFT_Y, ARM_Z];
    default: return [NX, 0.2, 0];
  }
}

// ---------------------------------------------------------------------------------------------------------------
// caches, materials, textures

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
/** a per-mesh geometry rebuilt when its key changes, disposed after */
function useGeo(key: string, make: () => THREE.BufferGeometry | null): THREE.BufferGeometry | null {
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const g = useMemo(make, [key]);
  useEffect(() => () => g?.dispose(), [g]);
  return g;
}

const enamel = () => own("enamel", () => finish(new THREE.MeshPhysicalMaterial({ color: "#0c0c0f", roughness: 0.26, metalness: 0.2, clearcoat: 1, clearcoatRoughness: 0.05 }), "paint"));
const iron = () => own("iron", () => finish(new THREE.MeshPhysicalMaterial({ color: "#2a2b2f", roughness: 0.6, metalness: 0.75 }), "metal"));
const silver = () => chrome("#e3e6eb");
const bright = () => steel("#b6bbc2");
const darkSteel = () => steel("#676d75");
const brass = () => copper("#c9a24c");
const hole = () => own("hole", () => new THREE.MeshStandardMaterial({ color: "#060607", roughness: 0.95 }));
const leather = () => own("leather", () => finish(new THREE.MeshStandardMaterial({ color: "#6b3f22", roughness: 0.7 }), "rubber"));

function threadMat(color: string, glow = 0, tex?: THREE.Texture): THREE.Material {
  const g = q(glow, 10);
  return own(`thread|${color}|${g}|${tex ? tex.uuid : ""}`, () => {
    const m = new THREE.MeshPhysicalMaterial({ color: tex ? "#ffffff" : color, map: tex ?? null, roughness: 0.48, metalness: 0, sheen: 1,
      sheenColor: new THREE.Color(color).lerp(new THREE.Color("#ffffff"), 0.5), sheenRoughness: 0.35, clearcoat: 0.2, clearcoatRoughness: 0.4 });
    if (g > 0) { m.emissive = new THREE.Color(color); m.emissiveIntensity = g * 1.8; }
    return m;
  });
}
const RED = "#c8122c";
const WHITE = "#f2efe6";
const BLUE = "#2b5fbf";

/** gold leaf: a transparent canvas texture over the enamel */
function goldMat(key: string, tex: THREE.Texture): THREE.Material {
  return own(`gold|${key}`, () => new THREE.MeshStandardMaterial({ map: tex, transparent: true, alphaTest: 0.04, metalness: 0.7, roughness: 0.32,
    depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
}
function goldStyle(g: CanvasRenderingContext2D, x0: number, y0: number, x1: number, y1: number): CanvasGradient {
  const grd = g.createLinearGradient(x0, y0, x1, y1);
  grd.addColorStop(0, "#f6dc8a"); grd.addColorStop(0.45, "#d7a743"); grd.addColorStop(0.55, "#b9852c"); grd.addColorStop(1, "#f1cf72");
  return grd;
}
/** a curl of scrollwork: a spiral from (x, y) of radius r turning `dir` */
function curl(g: CanvasRenderingContext2D, x: number, y: number, r: number, dir: number, a0: number): void {
  g.beginPath();
  for (let i = 0; i <= 40; i++) {
    const t = i / 40, a = a0 + dir * t * 4.2, rr = r * (1 - 0.78 * t);
    const px = x + rr * Math.cos(a), py = y + rr * Math.sin(a);
    if (i === 0) g.moveTo(px, py); else g.lineTo(px, py);
  }
  g.stroke();
}
const brandTex = () => canvasTexture("sew-brand", 1024, 256, (g) => {
  g.clearRect(0, 0, 1024, 256);
  g.strokeStyle = goldStyle(g, 0, 0, 0, 256); g.fillStyle = goldStyle(g, 0, 40, 0, 210);
  g.lineCap = "round"; g.lineWidth = 7;
  // leaf scrolls at both ends
  for (const s of [-1, 1]) {
    const cx = 512 + s * 390;
    curl(g, cx, 128, 70, s, s > 0 ? Math.PI : 0);
    g.beginPath(); g.moveTo(cx - s * 70, 128); g.bezierCurveTo(cx - s * 110, 70, cx - s * 140, 60, cx - s * 175, 92); g.stroke();
    g.beginPath(); g.moveTo(cx - s * 70, 128); g.bezierCurveTo(cx - s * 110, 186, cx - s * 140, 196, cx - s * 175, 164); g.stroke();
    for (let i = 0; i < 5; i++) {
      g.beginPath(); g.ellipse(cx + s * (10 + i * 14), 128 + (i % 2 ? -1 : 1) * (36 - i * 5), 11 - i, 5, s * 0.6, 0, TAU); g.fill();
    }
  }
  g.font = "bold 150px Georgia, 'Times New Roman', serif";
  g.textAlign = "center"; g.textBaseline = "middle";
  const word = "SINGER";
  const w = g.measureText(word).width;
  const sp = 14, x0 = 512 - (w + sp * (word.length - 1)) / 2;
  let x = x0;
  g.lineWidth = 6; g.strokeStyle = "rgba(60,36,8,0.9)";
  for (const ch of word) {
    const cw = g.measureText(ch).width;
    g.strokeText(ch, x + cw / 2, 134);
    g.fillText(ch, x + cw / 2, 134);
    x += cw + sp;
  }
  g.lineWidth = 4; g.strokeStyle = goldStyle(g, 0, 0, 1024, 0);
  g.beginPath(); g.moveTo(x0 - 6, 214); g.lineTo(x + 6 - sp, 214); g.stroke();
  g.beginPath(); g.moveTo(x0 + 30, 226); g.lineTo(x - 30 - sp, 226); g.stroke();
}, true);
const scrollTex = () => canvasTexture("sew-scroll", 256, 512, (g) => {
  g.clearRect(0, 0, 256, 512);
  g.strokeStyle = goldStyle(g, 0, 0, 256, 512); g.fillStyle = goldStyle(g, 0, 0, 256, 512);
  g.lineCap = "round"; g.lineWidth = 6;
  g.beginPath(); g.moveTo(128, 20); g.bezierCurveTo(40, 140, 216, 300, 128, 492); g.stroke();
  for (let i = 0; i < 6; i++) {
    const y = 60 + i * 76, s = i % 2 ? 1 : -1;
    curl(g, 128 + s * 52, y, 34, s, s > 0 ? Math.PI : 0);
    g.beginPath(); g.ellipse(128 - s * 40, y + 20, 16, 6, s * 0.8, 0, TAU); g.fill();
  }
  g.lineWidth = 3; g.strokeRect(10, 10, 236, 492);
}, true);
const stripeTex = () => canvasTexture("sew-stripe", 1024, 64, (g) => {
  g.clearRect(0, 0, 1024, 64);
  g.strokeStyle = goldStyle(g, 0, 0, 1024, 0); g.lineWidth = 3;
  for (const y of [8, 15, 50, 57]) { g.beginPath(); g.moveTo(10, y); g.lineTo(1014, y); g.stroke(); }
  g.lineWidth = 3;
  for (let i = 0; i < 9; i++) { const x = 70 + i * 110; curl(g, x, 32, 13, i % 2 ? 1 : -1, 0); }
}, true);
const clothTex = (color: string) => {
  const t = canvasTexture(`sew-cloth|${color}`, 256, 256, (g) => {
    const base = new THREE.Color(color);
    g.fillStyle = `#${base.getHexString()}`; g.fillRect(0, 0, 256, 256);
    const n = 32, s = 256 / n;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      const over = (i + j) % 2 === 0;
      const l = (over ? 0.1 : -0.12) + (rnd(`cw${color}`, i * n + j) - 0.5) * 0.08;
      const c = base.clone().offsetHSL(0, 0, l);
      g.fillStyle = `#${c.getHexString()}`;
      if (over) g.fillRect(i * s + 0.5, j * s + 1.5, s - 1, s - 3); else g.fillRect(i * s + 1.5, j * s + 0.5, s - 3, s - 1);
    }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
};
const clothMat = (color: string, repeat: P2) => own(`cloth|${color}|${repeat.join("x")}`, () => {
  const t = clothTex(color).clone();
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]); t.needsUpdate = true;
  return new THREE.MeshPhysicalMaterial({ map: t, roughness: 0.92, metalness: 0, sheen: 0.6, sheenColor: "#9fbaf0", sheenRoughness: 0.6 });
});
/** the cut edge of woven cloth: rows of yarn ends (weft) between wavy warp */
const clothCutMat = (color: string) => own(`clothcut|${color}`, () => {
  const t = canvasTexture(`sew-clothcut|${color}`, 512, 128, (g) => {
    const base = new THREE.Color(color);
    g.fillStyle = `#${base.clone().offsetHSL(0, 0, -0.14).getHexString()}`; g.fillRect(0, 0, 512, 128);
    for (const row of [0, 1]) {
      const y0 = 32 + row * 64;
      g.strokeStyle = `#${base.clone().offsetHSL(0, 0, 0.06).getHexString()}`; g.lineWidth = 9;
      g.beginPath();
      for (let x = 0; x <= 512; x += 4) { const y = y0 + (row ? -1 : 1) * 12 * Math.sin((x / 512) * TAU * 8); if (x === 0) g.moveTo(x, y); else g.lineTo(x, y); }
      g.stroke();
      for (let i = 0; i < 16; i++) {
        const x = 16 + i * 32, up = (i + row) % 2 === 0;
        g.fillStyle = `#${base.clone().offsetHSL(0, 0, 0.12 + (rnd("cc", i + row * 16) - 0.5) * 0.06).getHexString()}`;
        g.beginPath(); g.ellipse(x, y0 + (up ? -13 : 13), 13, 9, 0, 0, TAU); g.fill();
      }
    }
  });
  return new THREE.MeshStandardMaterial({ map: t, roughness: 0.95 });
});
const threadTex = (color: string) => {
  const t = canvasTexture(`sew-thread|${color}`, 64, 256, (g) => {
    const base = new THREE.Color(color);
    g.fillStyle = `#${base.getHexString()}`; g.fillRect(0, 0, 64, 256);
    for (let y = -64; y < 256; y += 5) {
      g.strokeStyle = `#${base.clone().offsetHSL(0, 0, (rnd(`tt${color}`, y + 64) - 0.5) * 0.16 - 0.05).getHexString()}`;
      g.lineWidth = 2; g.beginPath(); g.moveTo(0, y); g.lineTo(64, y + 10); g.stroke();
    }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(4, 2);
  return t;
};
const woodMat = () => own("wood", () => {
  const t = canvasTexture("sew-wood", 512, 256, (g) => {
    g.fillStyle = "#6e3f1f"; g.fillRect(0, 0, 512, 256);
    for (let i = 0; i < 70; i++) {
      const y = rnd("wg", i) * 256, a = 2 + rnd("wa", i) * 6;
      g.strokeStyle = `rgba(${rnd("wr", i) > 0.5 ? "40,20,8" : "150,92,52"},${0.25 + rnd("wo", i) * 0.35})`;
      g.lineWidth = 1 + rnd("ww", i) * 2.5;
      g.beginPath();
      for (let x = 0; x <= 512; x += 8) { const yy = y + a * Math.sin(x / 60 + i); if (x === 0) g.moveTo(x, yy); else g.lineTo(x, yy); }
      g.stroke();
    }
  });
  return finish(new THREE.MeshPhysicalMaterial({ map: t, roughness: 0.45, metalness: 0, clearcoat: 0.6, clearcoatRoughness: 0.25 }), "gloss");
});
/** a see-through version (x-ray) of a part: opacity snapped */
const faded = (color: string, see: number) => own(`faded|${color}|${q(see)}`, () =>
  new THREE.MeshStandardMaterial({ color, metalness: 0.6, roughness: 0.3, transparent: true, opacity: Math.max(0.06, 1 - 0.9 * q(see)), depthWrite: false }));

// ---------------------------------------------------------------------------------------------------------------
// small builders

/** A cylinder between two points. */
const Seg: React.FC<{ a: V3; b: V3; r: number; material: THREE.Material; seg?: number; r2?: number; cast?: boolean }> = ({ a, b, r, material, seg = 16, r2, cast = true }) => {
  const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const len = d.length() || 1e-5;
  const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  return (
    <mesh position={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]} quaternion={quat} material={material} castShadow={cast} receiveShadow>
      <cylinderGeometry args={[r2 ?? r, r, len, seg]} />
    </mesh>
  );
};
/** A cylinder along x: centre x, length, radius. */
const XCyl: React.FC<{ x: number; len: number; r: number; material: THREE.Material; y?: number; z?: number; seg?: number; open?: boolean }> = ({ x, len, r, material, y = 0, z = 0, seg = 40, open = false }) => (
  <mesh position={[x, y, z]} rotation={[0, 0, -Math.PI / 2]} material={material} {...sh}>
    <cylinderGeometry args={[r, r, len, seg, 1, open]} />
  </mesh>
);
/** A bevelled box. */
const BBox: React.FC<{ args: V3; position?: V3; material: THREE.Material; radius?: number; rotation?: V3 }> = ({ args, position, material, radius, rotation }) => (
  <mesh position={position} rotation={rotation} material={material} {...sh}><BevelGeometry args={args} radius={radius} /></mesh>
);
/** A lathe around x from (r, x) points. */
function latheX(key: string, pts: P2[], seg = 64): THREE.BufferGeometry {
  return geo(`lathe|${key}`, () => {
    const g = new THREE.LatheGeometry(pts.map(([r, x]) => new THREE.Vector2(r, x)), seg);
    g.rotateZ(-Math.PI / 2);
    return g;
  });
}
/** A sector of a ring in the y-z plane (angle from +y toward +z), extruded along x, centred on x = 0. */
function ringSector(key: string, r0: number, r1: number, a0: number, a1: number, depth: number, n = 48): THREE.BufferGeometry {
  return geo(`ring|${key}`, () => {
    const P = (r: number, a: number) => new THREE.Vector2(-r * Math.sin(a), r * Math.cos(a));
    const full = Math.abs(a1 - a0) >= TAU - 1e-6;
    let s: THREE.Shape;
    if (full) {
      s = new THREE.Shape(Array.from({ length: n }, (_, i) => P(r1, (i / n) * TAU)));
      s.holes.push(new THREE.Path(Array.from({ length: n }, (_, i) => P(r0, (-i / n) * TAU))));
    } else {
      const pts: THREE.Vector2[] = [];
      for (let i = 0; i <= n; i++) pts.push(P(r1, lerp(a0, a1, i / n)));
      for (let i = n; i >= 0; i--) pts.push(P(r0, lerp(a0, a1, i / n)));
      s = new THREE.Shape(pts);
    }
    const g = bevelExtrude(s, depth, Math.min(depth * 0.12, 0.0002), 2, 64);
    g.rotateY(Math.PI / 2);
    return g;
  });
}
function dedupe(pts: V3[]): V3[] {
  const out: V3[] = [];
  for (const p of pts) {
    const l = out[out.length - 1];
    if (!l || Math.hypot(p[0] - l[0], p[1] - l[1], p[2] - l[2]) > 1e-6) out.push(p);
  }
  return out;
}
function curveOf(pts: V3[]): THREE.CatmullRomCurve3 {
  return new THREE.CatmullRomCurve3(dedupe(pts).map((p) => new THREE.Vector3(...p)), false, "centripetal");
}
function resample(pts: V3[], n: number): V3[] {
  const d = dedupe(pts);
  if (d.length < 2) return Array.from({ length: n }, () => d[0] ?? [0, 0, 0]);
  return curveOf(d).getSpacedPoints(n - 1).map((v) => [v.x, v.y, v.z] as V3);
}
function tube(pts: V3[], r: number, seg = 200): THREE.BufferGeometry | null {
  const d = dedupe(pts);
  if (d.length < 2) return null;
  return new THREE.TubeGeometry(curveOf(d), seg, r, 7, false);
}
const Tube: React.FC<{ k: string; pts: () => V3[]; r: number; material: THREE.Material; seg?: number }> = ({ k, pts, r, material, seg }) => {
  const g = useGeo(k, () => tube(pts(), r, seg));
  return g ? <mesh geometry={g} material={material} castShadow receiveShadow /> : null;
};
/** a small light that comes on with k (no light when k is 0) */
const Lamp: React.FC<{ at: V3; k: number; color?: string; power?: number; dist?: number }> = ({ at, k, color = "#fff2d8", power = 0.0012, dist = 0.05 }) =>
  k > 0.02 ? <pointLight position={at} color={color} intensity={power * q(k, 20)} distance={dist} decay={2} /> : null;

// ---------------------------------------------------------------------------------------------------------------
// the red loop (hook frame)

const XF = -0.0057;   // the loop's strand in front of the case face
const XB = 0.0068;    // its strand behind the case, in the race
const A_TOP: V3 = [HOOK.needleX, 0.0182, 0];

function smallLoop(g: number, needle: number): V3[] {
  const e = HOOK.tipY(needle) + 0.0016;
  const x = HOOK.needleX, w = 0.0006 + 0.0028 * c01(g), h = 0.0012 + 0.0018 * c01(g);
  return [
    [x - 0.0006, 0.0185, 0], [x - 0.0006, e + 0.0006, 0], [x - 0.0003, e - 0.0002, 0], [x + 0.0006, e, 0],
    [x + 0.0006 + w * 0.45, e + h * 0.15, -0.0003], [x + 0.0006 + w, e + h * 0.5, 0], [x + 0.0006 + w * 0.6, e + h, 0.0003],
    [x + 0.0007, e + h * 0.95, 0], [x + 0.0006, Math.max(e + h + 0.0012, 0.0185), 0],
  ];
}
function carriedLoop(phi: number): V3[] {
  const r0 = HOOK.faceR + 0.0005, rt = 0.0112;
  const pts: V3[] = [A_TOP, [HOOK.needleX + 0.0001, 0.015, 0], [XF, r0, 0]];
  const y0 = r0, z0 = 0, y1 = rt * Math.cos(phi), z1 = rt * Math.sin(phi);
  for (let i = 1; i <= 16; i++) {
    const t = i / 16, y = lerp(y0, y1, t), z = lerp(z0, z1, t), d = Math.hypot(y, z);
    pts.push([XF - 0.0019 * Math.max(0, 1 - (d / 0.0045) ** 2), y, z]);
  }
  pts.push(pol(-0.003, rt + 0.0004, phi + 0.02), pol(0.0012, rt + 0.0003, phi + 0.02), pol(XB, 0.0111, phi));
  const n = Math.max(2, Math.ceil(Math.abs(phi) / 0.12));
  for (let i = 1; i <= n; i++) pts.push(pol(XB, 0.0111, phi * (1 - i / n)));
  pts.push([XB - 0.001, 0.0142, 0], [HOOK.needleX + 0.0006, 0.016, 0], [HOOK.needleX + 0.0004, 0.0182, 0]);
  return pts;
}
function ringLoop(e: number): V3[] {
  const c = mix3([-0.0047, 0, 0], [HOOK.needleX + 0.0004, 0.0165, 0], e);
  const r = lerp(0.0113, 0.0007, e);
  const al = (e * Math.PI) / 2;
  const b1: V3 = [-Math.sin(al), Math.cos(al), 0], b2: V3 = [0, 0, 1];
  const top: V3 = [c[0] + b1[0] * r, c[1] + b1[1] * r, c[2]];
  const pts: V3[] = [A_TOP, mix3(A_TOP, top, 0.5)];
  for (let i = 0; i <= 64; i++) {
    const u = lerp(0.1, TAU - 0.1, i / 64), cu = Math.cos(u), su = Math.sin(u);
    pts.push([c[0] + r * (cu * b1[0] + su * b2[0]), c[1] + r * (cu * b1[1] + su * b2[1]), c[2] + r * (cu * b1[2] + su * b2[2])]);
  }
  pts.push([HOOK.needleX + 0.0004, lerp(0.016, 0.0176, e), 0.0001], [HOOK.needleX + 0.0004, 0.0182, 0]);
  return pts;
}
/** the thread passes under the finger's tip, inside the notch, where the finger stands */
function throughGap(p: V3): V3 {
  const [x, y, z] = p;
  const r = Math.hypot(y, z);
  if (r < 0.0091) return p;
  let d = Math.atan2(z, y) - PHI_F;
  d = ((((d + Math.PI) % TAU) + TAU) % TAU) - Math.PI;
  const wa = smooth(1 - Math.abs(d) / 0.22);
  const wx = x < -0.0066 ? smooth(1 - (-0.0066 - x) / 0.001) : x > -0.0025 ? smooth(1 - (x + 0.0025) / 0.001) : 1;
  const w = wa * wx;
  if (w <= 0) return p;
  const rr = lerp(r, 0.0091, w), k = rr / r;
  return [x, y * k, z * k];
}
/** the red loop's points (hook frame) for a loop progress and the needle's position */
export function loopPoints(loop: number, needle = 0.94): V3[] {
  const N = 150;
  const l = c01(loop);
  let P: V3[];
  const blend = (a: V3[], b: V3[], t: number) => a.map((p, i) => mix3(p, b[i] ?? p, t));
  if (l < 0.12) P = resample(smallLoop(l / 0.15, needle), N);
  else if (l < 0.18) P = blend(resample(smallLoop(0.8, needle), N), resample(carriedLoop(hookAngleFor(0.18)), N), smooth((l - 0.12) / 0.06));
  else if (l < 0.85) P = resample(carriedLoop(hookAngleFor(l)), N);
  else if (l < 0.9) P = blend(resample(carriedLoop(hookAngleFor(0.85)), N), resample(ringLoop(0), N), smooth((l - 0.85) / 0.05));
  else P = resample(ringLoop(smooth((l - 0.9) / 0.1)), N);
  return P.map(throughGap);
}
function bobbinThreadPoints(caseRot: number, spin: number): V3[] {
  const a = PHI_W + PHI_F + caseRot - PHI_F;
  const pts: V3[] = [pol(-0.003, 0.0097, a - 0.35), pol(-0.0046, 0.0109, a)];
  const wraps = Math.min(4, Math.abs(spin) / TAU);
  if (wraps > 0.02) {
    const m = Math.ceil(wraps * 28), sg = Math.sign(spin);
    for (let i = 1; i <= m; i++) {
      const t = i / m;
      pts.push(pol(lerp(-0.0046, 0.004, frac(t * wraps * 1.7)), 0.0110 + 0.00025 * t * wraps, a + sg * t * wraps * TAU));
    }
  }
  pts.push([HOOK.needleX + 0.0012, 0.015, 0.001], [HOOK.needleX + 0.0003, 0.0182, 0.0003], [HOOK.needleX + 0.0002, 0.0194, 0.0002]);
  return pts;
}

// ---------------------------------------------------------------------------------------------------------------
// HookAssembly

export type HookAssemblyProps = GroupProps & {
  angle?: number; loop?: number; stop?: number; bobbinGlow?: number; finger?: number; rock?: number; spinCase?: number;
  bobbin?: number; needle?: number; showNeedle?: boolean; see?: number; plate?: boolean;
  /** how far the hook shaft runs toward +x (m) */
  shaft?: number;
  /** metres the positioning finger lifts straight out of its notch (0 = seated; a what-if "if it let go") */
  fingerLift?: number;
};

export const HookAssembly: React.FC<HookAssemblyProps> = ({
  angle = 0, loop, stop = 0, bobbinGlow = 0, finger = 0.5, rock = 0, spinCase = 0, bobbin = 0, needle, showNeedle, see = 0, plate = false,
  shaft = 0.05, fingerLift = 0, ...g
}) => {
  const caseRot = Math.max(-1, Math.min(1, rock)) * ROCK + spinCase;
  const crq = Math.round(caseRot * 400) / 400;
  const lq = loop === undefined ? -1 : Math.round(c01(loop) * 800) / 800;
  const nq = Math.round(c01(needle ?? 0.94) * 400) / 400;
  const loopGeo = useGeo(`l${lq}|${nq}`, () => (lq < 0 ? null : tube(loopPoints(lq, nq), 0.00034, 300)));
  const spq = Math.round(spinCase * 100) / 100;
  const whiteGeo = useGeo(`w${crq}|${spq}`, () => tube(bobbinThreadPoints(crq, spq), 0.00032, 160));
  const s = q(see);
  const hookM = s > 0 ? faded("#dfe3ea", s) : silver();
  const caseM = s > 0 ? faded("#b7bcc4", s) : bright();
  const fM = own(`finger|${q(finger)}`, () => {
    const m = (steel("#a9aeb6") as THREE.MeshPhysicalMaterial).clone();
    m.emissive = new THREE.Color("#ffe9c4"); m.emissiveIntensity = 0.06 + 0.3 * q(finger);
    m.color = new THREE.Color("#a9aeb6").multiplyScalar(0.45 + 0.55 * q(finger));
    return m;
  });
  const redM = threadMat(RED, 0);
  const whiteM = threadMat(WHITE, bobbinGlow);
  const woundM = own(`wound|${q(bobbinGlow)}`, () => {
    const m = (threadMat(WHITE, 0, threadTex(WHITE)) as THREE.MeshPhysicalMaterial).clone();
    if (bobbinGlow > 0.02) { m.emissive = new THREE.Color("#fff4dc"); m.emissiveIntensity = q(bobbinGlow) * 1.4; }
    return m;
  });
  const showN = showNeedle ?? needle !== undefined;
  const tip = HOOK.tipY(nq);
  const [lx0, lx1] = HOOK.lip;
  const lipW = lx1 - lx0, lipX = (lx0 + lx1) / 2;
  const bodyX0 = lx1, bodyX1 = 0.0075;
  return (
    <group {...g}>
      {/* the rotary hook: race body, front lip with the throat, the sharp point, back plate, hub and shaft */}
      <group rotation={[angle, 0, 0]}>
        <mesh geometry={ringSector("hookBody", HOOK.raceR, HOOK.hookR, 0, TAU, bodyX1 - bodyX0)} position={[(bodyX0 + bodyX1) / 2, 0, 0]} material={hookM} {...sh} />
        <mesh geometry={ringSector("hookLip", HOOK.raceR + 0.0003, HOOK.hookR, 0.85, TAU - 0.95, lipW)} position={[lipX, 0, 0]} material={hookM} {...sh} />
        <mesh geometry={geo("hookPoint", () => {
          const P = (r: number, a: number) => new THREE.Vector2(-r * Math.sin(a), r * Math.cos(a));
          const pts: THREE.Vector2[] = [];
          for (let i = 0; i <= 16; i++) pts.push(P(HOOK.hookR, lerp(-0.95, -0.02, i / 16)));
          pts.push(P(0.01255, 0.07));
          for (let i = 16; i >= 0; i--) pts.push(P(lerp(HOOK.raceR + 0.0003, 0.0121, (i / 16) ** 2), lerp(-0.95, 0.0, i / 16)));
          const gg = bevelExtrude(new THREE.Shape(pts), lipW, 0.00012, 2, 32);
          gg.rotateY(Math.PI / 2);
          return gg;
        })} position={[lipX, 0, 0]} material={hookM} {...sh} />
        {/* the gib screws on the lip */}
        {[2.2, 4.1].map((a) => <mesh key={a} position={pol(lx0 - 0.0002, 0.0125, a)} rotation={[0, 0, -Math.PI / 2]} material={darkSteel()}><cylinderGeometry args={[0.0007, 0.0007, 0.0005, 12]} /></mesh>)}
        <XCyl x={(bodyX1 + HOOK.hookBack) / 2} len={HOOK.hookBack - bodyX1} r={HOOK.hookR} material={hookM} />
        <XCyl x={HOOK.hookBack + 0.0025} len={0.005} r={0.0055} material={hookM} />
        {[0, Math.PI * 0.66].map((a) => <mesh key={a} position={pol(HOOK.hookBack + 0.0025, 0.0056, a)} rotation={[a, 0, 0]} material={darkSteel()}><cylinderGeometry args={[0.0011, 0.0011, 0.0012, 10]} /></mesh>)}
        <XCyl x={HOOK.hookBack + 0.005 + shaft / 2} len={shaft} r={0.003} material={bright()} />
        {/* a race groove line inside the lip so the turn reads */}
        <mesh geometry={ringSector("hookGroove", HOOK.raceR - 0.0001, HOOK.raceR + 0.0002, 0, TAU, 0.0006)} position={[bodyX0 + 0.0008, 0, 0]} material={hole()} />
      </group>
      {s > 0 && <mesh geometry={ringSector("hookBodyX", HOOK.raceR, HOOK.hookR, 0, TAU, 0.0125)} position={[0.0014, 0, 0]} material={xray("#9fdcff", 0.4 + 0.6 * s)} userData={{ noClip: true }} />}

      {/* the bobbin case: body, front face with its notch, centre stud, latch, tension spring; it never turns (finger) */}
      <group rotation={[caseRot + PHI_F, 0, 0]}>
        <mesh position={[(HOOK.face[1] + HOOK.caseBack) / 2, 0, 0]} rotation={[0, 0, -Math.PI / 2]} material={caseM} {...sh}>
          <cylinderGeometry args={[HOOK.caseR, HOOK.caseR, HOOK.caseBack - HOOK.face[1], 48, 1, true]} />
        </mesh>
        <mesh geometry={geo("caseFace", () => {
          const w = HOOK.notchW / 2, R = HOOK.faceR, rb = HOOK.notchBottomR, al = Math.asin(w / R);
          const V = (y: number, z: number) => new THREE.Vector2(-z, y);
          const pts: THREE.Vector2[] = [];
          for (let i = 0; i <= 60; i++) { const a = lerp(al, TAU - al, i / 60); pts.push(V(R * Math.cos(a), R * Math.sin(a))); }
          pts.push(V(rb, -w), V(rb, w));
          const gg = bevelExtrude(new THREE.Shape(pts), HOOK.face[1] - HOOK.face[0], 0.0002, 2, 48);
          gg.rotateY(Math.PI / 2);
          return gg;
        })} position={[(HOOK.face[0] + HOOK.face[1]) / 2, 0, 0]} material={caseM} {...sh} />
        <XCyl x={HOOK.face[0] - 0.0007} len={0.0014} r={0.0024} material={bright()} />
        <XCyl x={HOOK.face[0] - 0.0016} len={0.0005} r={0.0016} material={silver()} />
        {/* the latch: a hinged lever over the stud, its finger tab at the bottom */}
        <BBox args={[0.0009, 0.0072, 0.0038]} position={[HOOK.face[0] - 0.0019, -0.0036, 0]} material={silver()} radius={0.0003} />
        <BBox args={[0.0014, 0.0014, 0.0046]} position={[HOOK.face[0] - 0.0024, -0.0072, 0]} material={silver()} radius={0.0004} />
        <mesh position={[HOOK.face[0] - 0.0016, -0.0008, 0]} rotation={[Math.PI / 2, 0, 0]} material={darkSteel()}><cylinderGeometry args={[0.0004, 0.0004, 0.0044, 10]} /></mesh>
        {/* the tension spring and its screw where the white thread leaves */}
        <group rotation={[PHI_W - PHI_F, 0, 0]}>
          <BBox args={[0.0072, 0.0005, 0.0026]} position={[0.0006, HOOK.caseR + 0.0003, 0]} material={bright()} radius={0.0002} />
          <mesh position={[0.0028, HOOK.caseR + 0.0007, 0]} material={darkSteel()}><cylinderGeometry args={[0.0006, 0.0006, 0.0006, 10]} /></mesh>
        </group>
        {/* the bobbin: steel flanges with holes, core, white thread wound on it */}
        <group rotation={[bobbin - caseRot - PHI_F, 0, 0]}>
          {[-0.0034, 0.0046].map((x) => <XCyl key={x} x={x} len={0.0005} r={0.0095} material={bright()} />)}
          {[0, 1, 2, 3, 4].map((i) => <mesh key={i} position={pol(-0.0037, 0.0072, (i / 5) * TAU)} rotation={[0, 0, -Math.PI / 2]} material={hole()}><cylinderGeometry args={[0.0009, 0.0009, 0.0002, 12]} /></mesh>)}
          <XCyl x={0.0006} len={0.0086} r={0.0032} material={bright()} />
          <XCyl x={0.0006} len={0.0075} r={0.0086} material={woundM} seg={48} />
        </group>
      </group>
      {s > 0 && <mesh position={[0, 0, 0]} rotation={[0, 0, -Math.PI / 2]} material={xray("#ffd9a0", 0.3 + 0.5 * s)} userData={{ noClip: true }}><cylinderGeometry args={[HOOK.caseR, HOOK.caseR, 0.011, 40, 1, true]} /></mesh>}

      {/* the positioning finger: fixed to the machine, its tip loose in the notch with a gap each side and under it */}
      <group rotation={[PHI_F, 0, 0]}><group position={[0, Math.round(fingerLift * 20000) / 20000, 0]}>
        <BBox args={[0.0012, 0.0016, HOOK.fingerW]} position={[-0.005, HOOK.fingerTipR + 0.0008, 0]} material={fM} radius={0.0002} />
        <BBox args={[0.001, 0.0068, 0.0022]} position={[-0.0056, 0.0142, 0]} material={fM} radius={0.0002} />
        <BBox args={[0.003, 0.003, 0.006]} position={[-0.0072, 0.0176, 0]} material={darkSteel()} radius={0.0004} />
        <mesh position={[-0.0089, 0.0176, 0.0012]} rotation={[0, 0, -Math.PI / 2]} material={silver()}><cylinderGeometry args={[0.0011, 0.0011, 0.0006, 16]} /></mesh>
        <BBox args={[0.0002, 0.0016, 0.0004]} position={[-0.0093, 0.0176, 0.0012]} material={hole()} />
        {stop > 0.02 && <mesh position={[-0.0052, 0.0125, 0]} material={xray("#ffb340", q(stop) * 1.8)} userData={{ noClip: true }}><boxGeometry args={[0.0024, 0.0075, 0.0034]} /></mesh>}
        <Lamp at={[-0.014, 0.014, 0.004]} k={finger} power={0.0009} dist={0.04} />
      </group></group>

      {/* threads */}
      {loopGeo && <mesh geometry={loopGeo} material={redM} castShadow receiveShadow />}
      {whiteGeo && <mesh geometry={whiteGeo} material={whiteM} castShadow receiveShadow />}
      {bobbinGlow > 0.02 && <mesh position={[0.0006, 0, 0]} rotation={[0, 0, -Math.PI / 2]} material={xray("#fff1c8", q(bobbinGlow) * 1.2)} userData={{ noClip: true }}><cylinderGeometry args={[0.0092, 0.0092, 0.008, 32]} /></mesh>}

      {showN && (
        <group>
          <Seg a={[HOOK.needleX, tip + 0.002, 0]} b={[HOOK.needleX, tip + 0.03, 0]} r={0.00045} material={silver()} seg={14} />
          <Seg a={[HOOK.needleX, tip, 0]} b={[HOOK.needleX, tip + 0.002, 0]} r={0.00045} r2={0.00002} material={silver()} seg={14} />
          <BBox args={[0.0011, 0.0011, 0.00032]} position={[HOOK.needleX, tip + 0.0016, 0.0003]} material={hole()} />
          <BBox args={[0.0011, 0.0011, 0.00032]} position={[HOOK.needleX, tip + 0.0016, -0.0003]} material={hole()} />
          {tip + 0.0016 < 0.0185 && <Seg a={[HOOK.needleX - 0.00055, tip + 0.0018, 0]} b={[HOOK.needleX - 0.00055, tip + 0.03, 0]} r={0.0003} material={redM} seg={8} />}
        </group>
      )}
      {plate && <NeedlePlate position={[HOOK.needleX, HOOK.plateTop, 0]} />}
    </group>
  );
};

// ---------------------------------------------------------------------------------------------------------------
// needle plate and feed dogs (frame: origin at the needle hole on the plate top)

const PLATE = { x: [-0.03, 0.036] as P2, z: [-0.032, 0.036] as P2, t: 0.002 };
function slotPath(x: number, w: number, z0: number, z1: number): THREE.Path {
  const p = new THREE.Path(), r = w / 2, V = (xx: number, zz: number): [number, number] => [xx, -zz];
  const n = 8;
  const pts: [number, number][] = [];
  for (let i = 0; i <= n; i++) { const a = Math.PI + (Math.PI * i) / n; pts.push(V(x + r * Math.cos(a), z0 + r + r * Math.sin(a))); }
  for (let i = 0; i <= n; i++) { const a = (Math.PI * i) / n; pts.push(V(x + r * Math.cos(a), z1 - r + r * Math.sin(a))); }
  p.setFromPoints(pts.reverse().map(([a, b]) => new THREE.Vector2(a, b)));
  return p;
}
const plateGeo = () => geo("needlePlate", () => {
  const [x0, x1] = PLATE.x, [z0, z1] = PLATE.z, r = 0.004;
  const s = new THREE.Shape();
  const V = (x: number, z: number): [number, number] => [x, -z];
  s.moveTo(...V(x0 + r, z0)); s.lineTo(...V(x1 - r, z0)); s.quadraticCurveTo(...V(x1, z0), ...V(x1, z0 + r)); s.lineTo(...V(x1, z1 - r));
  s.quadraticCurveTo(...V(x1, z1), ...V(x1 - r, z1)); s.lineTo(...V(x0 + r, z1)); s.quadraticCurveTo(...V(x0, z1), ...V(x0, z1 - r));
  s.lineTo(...V(x0, z0 + r)); s.quadraticCurveTo(...V(x0, z0), ...V(x0 + r, z0));
  const h = new THREE.Path(); h.absarc(0, 0, 0.0011, 0, TAU, true); s.holes.push(h);
  for (const sx of [-1, 1]) s.holes.push(slotPath(sx * FEED.rowX, FEED.slotW, FEED.slot[0], FEED.slot[1]));
  s.holes.push(slotPath(0, FEED.midSlotW, FEED.midSlot[0], FEED.midSlot[1]));
  const g = bevelExtrude(s, PLATE.t, 0.0003, 2, 24);
  g.rotateX(-Math.PI / 2);
  g.translate(0, -PLATE.t / 2, 0);
  return g;
});

export const NeedlePlate: React.FC<GroupProps> = (g) => (
  <group {...g}>
    <mesh geometry={plateGeo()} material={silver()} {...sh} />
    {/* seam-guide lines engraved to the right of the needle, two countersunk screws */}
    {[0.012, 0.018, 0.024].map((x) => <mesh key={x} position={[x, 0.00003, 0.002]} rotation={[-Math.PI / 2, 0, 0]} material={darkSteel()}><planeGeometry args={[0.0004, 0.056]} /></mesh>)}
    {[[-0.022, -0.022], [0.026, -0.022]].map(([x, z]) => (
      <group key={x} position={[x!, 0.00002, z!]}>
        <mesh material={bright()}><cylinderGeometry args={[0.0022, 0.0018, 0.0006, 20]} /></mesh>
        <mesh position={[0, 0.0003, 0]} material={hole()}><boxGeometry args={[0.0034, 0.0003, 0.0005]} /></mesh>
      </group>
    ))}
  </group>
);

function teethGeo(len: number, w: number): THREE.BufferGeometry {
  return geo(`teeth|${len}|${w}`, () => {
    // profile in (a = -z, y): saw teeth whose steep face leads toward -z
    const pitch = 0.0011, h = 0.0008, n = Math.max(2, Math.round(len / pitch));
    const pts: THREE.Vector2[] = [new THREE.Vector2(-len / 2, -0.0031), new THREE.Vector2(len / 2, -0.0031)];
    for (let i = 0; i < n; i++) {
      const a0 = len / 2 - (i * len) / n, a1 = len / 2 - ((i + 1) * len) / n;
      pts.push(new THREE.Vector2(a0, 0.0003), new THREE.Vector2(a0 - (a0 - a1) * 0.2, 0.0003 + h), new THREE.Vector2(a1, 0.0003));
    }
    const s = new THREE.Shape(pts);
    const g = bevelExtrude(s, w, 0.00008, 1, 4);
    g.rotateY(Math.PI / 2);
    return g;
  });
}

export const FeedDogs: React.FC<GroupProps & { phase?: number; glow?: number }> = ({ phase = 0, glow = 0, ...g }) => {
  const { lift, shift } = feedPose(phase);
  const dy = -FEED.sink * (1 - lift), dz = (shift * FEED.step) / 2;
  const m = glow > 0.02 ? own(`dogs|${q(glow)}`, () => {
    const mm = (steel("#8d939b") as THREE.MeshPhysicalMaterial).clone();
    mm.emissive = new THREE.Color("#ffb340"); mm.emissiveIntensity = q(glow) * 0.9;
    return mm;
  }) : steel("#8d939b");
  const len = FEED.row[1] - FEED.row[0], zc = (FEED.row[0] + FEED.row[1]) / 2;
  const mlen = FEED.mid[1] - FEED.mid[0], mzc = (FEED.mid[0] + FEED.mid[1]) / 2;
  return (
    <group {...g}>
      <group position={[0, dy, dz]}>
        {[-1, 1].map((sx) => (
          <group key={sx}>
            <mesh geometry={teethGeo(len, FEED.rowW)} position={[sx * FEED.rowX, 0, zc]} material={m} {...sh} />
            {/* tongue under the plate toward the operator, then down to the bridge (clear of the hook) */}
            <BBox args={[FEED.rowW, 0.0013, 0.0075]} position={[sx * FEED.rowX, -0.0028, 0.0125]} material={m} radius={0.0002} />
            <BBox args={[FEED.rowW, 0.0062, 0.003]} position={[sx * FEED.rowX, -0.0058, 0.016]} material={m} radius={0.0003} />
          </group>
        ))}
        <mesh geometry={teethGeo(mlen, FEED.midW)} position={[0, 0, mzc]} material={m} {...sh} />
        <BBox args={[FEED.midW, 0.0062, 0.003]} position={[0, -0.0058, 0.0125]} material={m} radius={0.0003} />
        {/* the bridge joining the rows and the feed bar to the rock shaft */}
        <BBox args={[0.022, 0.003, 0.004]} position={[0, -0.0098, 0.0158]} material={darkSteel()} radius={0.0005} />
        <BBox args={[0.085, 0.003, 0.0032]} position={[0.052, -0.0098, 0.0158]} material={darkSteel()} radius={0.0005} />
        <mesh position={[0.094, -0.0098, 0.0158]} rotation={[Math.PI / 2, 0, 0]} material={brass()}><cylinderGeometry args={[0.0022, 0.0022, 0.0042, 16]} /></mesh>
      </group>
    </group>
  );
};

// ---------------------------------------------------------------------------------------------------------------
// BobbinWinder (frame: base bottom at y = 0, spindle along x)

export const WINDER = { spindleY: 0.017, bobbinX: -0.013, tireX: 0.047, tireR: 0.0105, coreR: 0.0032, fullR: 0.0086, width: 0.0075 } as const;

export const BobbinWinder: React.FC<GroupProps & { fill?: number; spin?: number; from?: V3; thread?: boolean; bare?: boolean }> = ({
  fill = 0, spin = 0, from = [-0.05, 0.02, 0.004], thread = true, bare = false, ...g
}) => {
  const W = WINDER, fq = Math.round(c01(fill) * 100) / 100;
  const rw = lerp(W.coreR + 0.0002, W.fullR, fq);
  const lay = W.bobbinX + 0.003 * Math.sin(spin * 0.37);
  const latchA = -0.25 - 0.9 * ((rw - W.coreR) / (W.fullR - W.coreR)) * 0.35;
  const wound = own("winderWound", () => threadMat(WHITE, 0, threadTex(WHITE)));
  const fromQ = from.map((v) => Math.round(v * 1000) / 1000).join(",");
  return (
    <group {...g}>
      <BBox args={[0.034, 0.004, 0.018]} position={[-0.004, 0.002, 0]} material={enamel()} radius={0.0012} />
      {[-0.017, 0.009].map((x) => <mesh key={x} position={[x, 0.0042, 0.005]} material={silver()}><cylinderGeometry args={[0.0018, 0.0018, 0.0008, 16]} /></mesh>)}
      <BBox args={[0.008, 0.016, 0.011]} position={[0.004, 0.011, 0]} material={enamel()} radius={0.002} />
      <XCyl x={0.004} len={0.0105} r={0.0032} y={W.spindleY} material={silver()} />
      {/* spindle, bobbin, tire: they turn together */}
      <group position={[0, W.spindleY, 0]} rotation={[spin, 0, 0]}>
        <XCyl x={0.014} len={0.07} r={0.0016} material={bright()} />
        {!bare && [W.bobbinX - W.width / 2 - 0.0003, W.bobbinX + W.width / 2 + 0.0003].map((x) => <XCyl key={x} x={x} len={0.0005} r={0.0095} material={bright()} />)}
        {!bare && [0, 1, 2, 3, 4].map((i) => <mesh key={i} position={[W.bobbinX - W.width / 2 - 0.00062, 0.0068 * Math.cos((i / 5) * TAU), 0.0068 * Math.sin((i / 5) * TAU)]} rotation={[0, 0, -Math.PI / 2]} material={hole()}><cylinderGeometry args={[0.0009, 0.0009, 0.0002, 12]} /></mesh>)}
        {!bare && <XCyl x={W.bobbinX} len={W.width} r={W.coreR} material={bright()} />}
        {!bare && fq > 0 && <XCyl x={W.bobbinX} len={W.width - 0.0002} r={rw} material={wound} seg={40} />}
        <XCyl x={W.tireX} len={0.005} r={0.0075} material={silver()} />
        <mesh position={[W.tireX, 0, 0]} rotation={[0, Math.PI / 2, 0]} material={rubber("#1d1e21")} castShadow><torusGeometry args={[0.0083, 0.0024, 12, 40]} /></mesh>
        <mesh position={[W.tireX - 0.003, 0.0045, 0]} rotation={[0, 0, -Math.PI / 2]} material={darkSteel()}><cylinderGeometry args={[0.0009, 0.0009, 0.001, 10]} /></mesh>
        <XCyl x={W.tireX + 0.0035} len={0.002} r={0.0035} material={silver()} />
      </group>
      {/* the trip latch resting on the thread (lifts as it fills), its spring */}
      <group position={[0.004, 0.026, 0]} rotation={[0, 0, latchA]}>
        <BBox args={[0.019, 0.0016, 0.004]} position={[-0.0095, 0, 0]} material={bright()} radius={0.0004} />
        <BBox args={[0.0016, 0.0035, 0.004]} position={[-0.018, -0.0016, 0]} material={bright()} radius={0.0004} />
      </group>
      <mesh position={[0.004, 0.026, 0]} rotation={[Math.PI / 2, 0, 0]} material={darkSteel()}><cylinderGeometry args={[0.0013, 0.0013, 0.006, 12]} /></mesh>
      <Tube k="winderSpring" pts={() => Array.from({ length: 40 }, (_, i) => [0.008 + 0.0005 * Math.cos(i * 1.2), 0.019 + (i / 40) * 0.007, 0.0045 + 0.0005 * Math.sin(i * 1.2)] as V3)} r={0.00018} material={bright()} seg={120} />
      {/* the thread guide: an arm off the base with a stud and two tension discs */}
      <BBox args={[0.012, 0.0025, 0.004]} position={[-0.024, 0.0025, 0.006]} material={enamel()} radius={0.0008} />
      <Seg a={[-0.029, 0.003, 0.006]} b={[-0.029, 0.016, 0.006]} r={0.0007} material={bright()} />
      {[0.0105, 0.0125].map((y) => <mesh key={y} position={[-0.029, y, 0.006]} material={silver()}><cylinderGeometry args={[0.0032, 0.0032, 0.0006, 24]} /></mesh>)}
      {thread && !bare && fq > 0 && <Tube k={`wt${fromQ}|${Math.round(lay * 2e4)}|${Math.round(rw * 2e4)}`} pts={() => [from, [-0.029, 0.0115, 0.0085], [-0.026, 0.0118, 0.006], [lay - 0.004, W.spindleY + rw + 0.002, 0.0004], [lay, W.spindleY + rw + 0.0002, 0]]} r={0.0003} material={threadMat(WHITE)} seg={60} />}
    </group>
  );
};

// ---------------------------------------------------------------------------------------------------------------
// SewingMachine

/** the side outline (x-y) of pillar, arm and head as one casting */
const armGeo = () => geo("arm", () => {
  const s = new THREE.Shape();
  s.moveTo(0.075, BED_H - 0.001);
  s.lineTo(0.165, BED_H - 0.001);
  s.lineTo(0.163, 0.2);
  s.quadraticCurveTo(0.162, 0.258, 0.14, 0.258);
  s.lineTo(-0.06, 0.252);
  s.quadraticCurveTo(-0.146, 0.251, -0.148, 0.236);
  s.lineTo(-0.15, 0.142);
  s.quadraticCurveTo(-0.15, HEAD_BOTTOM, -0.139, HEAD_BOTTOM);
  s.lineTo(-0.097, HEAD_BOTTOM);
  s.quadraticCurveTo(-0.088, HEAD_BOTTOM, -0.088, 0.14);
  s.lineTo(-0.088, 0.172);
  s.quadraticCurveTo(-0.088, 0.19, -0.066, 0.19);
  s.lineTo(0.058, 0.19);
  s.quadraticCurveTo(0.084, 0.19, 0.086, 0.165);
  s.lineTo(0.088, 0.1);
  s.quadraticCurveTo(0.09, 0.07, 0.075, BED_H - 0.001);
  return bevelExtrude(s, ARM_D, 0.012, 4, 24);
});

export type SewingMachineProps = GroupProps & {
  needle?: number; lever?: number; cut?: number; cloth?: number; glow?: number;
  hook?: number; loop?: number; feed?: number; turn?: number; hookSee?: number;
  wind?: { fill: number; spin: number; bare?: boolean };
  /** extra props for the HookAssembly under the plate (finger light, rock, bobbinGlow, stop, …); they win */
  hookProps?: Partial<HookAssemblyProps>;
};

export const SewingMachine: React.FC<SewingMachineProps> = ({
  needle = 0, lever = 0.5, cut = 0, cloth = 0, glow = 0, hook, loop, feed = 0, turn, hookSee = 0, wind, hookProps, ...g
}) => {
  const n = c01(needle);
  const tip = needleTipY(n);
  const eyeY = tip + 0.0016;
  const clampBot = tip + 0.036;
  const studY = clampBot + 0.053;
  const theta = turn ?? Math.acos(1 - 2 * n);
  const hookA = hook ?? 2 * theta;
  const eye = leverEye(lever);
  const clothTop = PLATE_TOP + CLOTH_T;
  const d = lerp(0.1, -0.006, smooth(cut));
  const redM = threadMat(RED, glow);
  const pin: V3 = [NX + 0.0095, SHAFT_Y + CRANK_R * Math.cos(theta), ARM_Z + CRANK_R * Math.sin(theta)];
  const nk = `${Math.round(n * 2000)}|${Math.round(c01(lever) * 500)}`;
  const nStitch = Math.min(26, Math.floor(cloth / STITCH + 1e-6));
  const pose = feedPose(feed);
  const dogY = -FEED.sink * (1 - pose.lift);
  const slideDecal = brandTex();
  return (
    <group {...g}>
      {/* the skin: bed, arm casting, decals, slide plate, face plate (a knife plane hides the near part with `cut`) */}
      <Cutaway normal={[0, 0, -1]} from={d} to={d} start={0} dur={1} cap="#80838a">
        <BBox args={[0.4, BED_H, 0.18]} position={[0, BED_H / 2, 0]} material={enamel()} radius={0.006} />
        <mesh geometry={armGeo()} position={[0, 0, ARM_Z]} material={enamel()} {...sh} />
        <mesh position={[-0.01, 0.22, ARM_FRONT + 0.0004]} material={goldMat("brand", slideDecal)}><planeGeometry args={[0.13, 0.0325]} /></mesh>
        <mesh position={[0.12, 0.13, ARM_FRONT + 0.0004]} material={goldMat("scroll", scrollTex())}><planeGeometry args={[0.042, 0.084]} /></mesh>
        <mesh position={[0, BED_H * 0.5, 0.0902]} material={goldMat("stripe", stripeTex())}><planeGeometry args={[0.37, 0.026]} /></mesh>
        <mesh position={[0, BED_H + 0.0003, -0.082]} rotation={[-Math.PI / 2, 0, 0]} material={goldMat("stripe", stripeTex())}><planeGeometry args={[0.37, 0.009]} /></mesh>
        {/* slide plate over the hook, in front of the needle plate */}
        <BBox args={[0.064, 0.0012, 0.042]} position={[NX + 0.003, BED_H + 0.0003, 0.058]} material={silver()} radius={0.0004} />
        <BBox args={[0.012, 0.0006, 0.002]} position={[NX + 0.003, BED_H + 0.001, 0.074]} material={hole()} />
        {/* face plate on the head's end */}
        <BBox args={[0.003, 0.1, 0.06]} position={[-0.1505, 0.187, ARM_Z]} material={silver()} radius={0.0012} />
        <mesh position={[-0.1522, 0.187, ARM_Z]} rotation={[0, -Math.PI / 2, 0]} material={goldMat("scrollFace", scrollTex())}><planeGeometry args={[0.04, 0.08]} /></mesh>
      </Cutaway>
      {/* rubber feet */}
      {[[-0.18, -0.075], [0.18, -0.075], [-0.18, 0.075], [0.18, 0.075]].map(([x, z]) => <mesh key={`${x}${z}`} position={[x!, 0.002, z!]} material={rubber()}><cylinderGeometry args={[0.009, 0.01, 0.004, 20]} /></mesh>)}

      {/* needle plate and feed dogs */}
      <NeedlePlate position={[NX, PLATE_TOP, 0]} />
      <FeedDogs position={[NX, PLATE_TOP, 0]} phase={feed} />

      {/* hand wheel with its stop-motion knob, on the arm shaft */}
      <group rotation={[0, 0, 0]} position={[0, SHAFT_Y, ARM_Z]}>
        <group rotation={[theta, 0, 0]}>
          <mesh geometry={latheX("handwheel", [[0, 0], [0.011, 0], [0.013, 0.004], [0.034, 0.004], [0.036, 0.0005], [0.0418, 0.001], [WHEEL_R, 0.006], [WHEEL_R, 0.016], [0.041, 0.022], [0.034, 0.0205], [0.032, 0.013], [0.013, 0.013], [0.011, 0.02], [0, 0.02]])}
            position={[WHEEL_X, 0, 0]} material={enamel()} {...sh} />
          <mesh position={[WHEEL_X + 0.011, 0, 0]} rotation={[0, Math.PI / 2, 0]} material={silver()}><torusGeometry args={[0.0415, 0.0012, 10, 72]} /></mesh>
          <mesh position={[WHEEL_X + 0.024, 0, 0]} rotation={[0, 0, -Math.PI / 2]} material={silver()} {...sh}><cylinderGeometry args={[0.012, 0.013, 0.01, 16]} /></mesh>
          {Array.from({ length: 16 }, (_, i) => (
            <mesh key={i} position={[WHEEL_X + 0.024, 0.0126 * Math.cos((i / 16) * TAU), 0.0126 * Math.sin((i / 16) * TAU)]} rotation={[(i / 16) * TAU, 0, 0]} material={silver()}><boxGeometry args={[0.009, 0.0012, 0.0016]} /></mesh>
          ))}
          <mesh position={[WHEEL_X + 0.0295, 0, 0]} material={brass()} rotation={[0, Math.PI / 2, 0]}><circleGeometry args={[0.006, 24]} /></mesh>
        </group>
      </group>

      {/* spool pin and the red spool */}
      <Seg a={SPOOL_AT} b={[SPOOL_AT[0], SPOOL_AT[1] + 0.048, SPOOL_AT[2]]} r={0.0018} material={silver()} />
      <group position={[SPOOL_AT[0], SPOOL_AT[1] + 0.002, SPOOL_AT[2]]}>
        <mesh position={[0, 0.0015, 0]} material={plastic("#efe7d6")} {...sh}><cylinderGeometry args={[0.0125, 0.0125, 0.003, 32]} /></mesh>
        <mesh position={[0, 0.021, 0]} material={threadMat(RED, glow, threadTex(RED))} {...sh}><cylinderGeometry args={[0.0105, 0.0105, 0.036, 40]} /></mesh>
        <mesh position={[0, 0.0405, 0]} material={plastic("#efe7d6")} {...sh}><cylinderGeometry args={[0.0125, 0.0125, 0.003, 32]} /></mesh>
        <mesh position={[0, 0.042, 0]} material={plastic("#efe7d6")}><cylinderGeometry args={[0.003, 0.003, 0.0006, 16]} /></mesh>
      </group>

      {/* thread guides, tension discs and check spring, take-up lever */}
      <Seg a={[-0.02, 0.2535, 0.022]} b={[-0.02, 0.2585, 0.022]} r={0.0012} material={silver()} />
      <mesh position={[-0.02, 0.2595, 0.022]} rotation={[Math.PI / 2, 0, 0]} material={silver()}><torusGeometry args={[0.0018, 0.0006, 8, 20]} /></mesh>
      <mesh position={[-0.092, 0.236, ARM_FRONT + 0.0015]} material={silver()}><torusGeometry args={[0.0018, 0.0006, 8, 20]} /></mesh>
      <group position={[-0.101, 0.195, ARM_FRONT]}>
        <mesh position={[0, 0, 0.004]} rotation={[Math.PI / 2, 0, 0]} material={bright()}><cylinderGeometry args={[0.0012, 0.0012, 0.009, 12]} /></mesh>
        {[0.0035, 0.0052].map((z) => <mesh key={z} position={[0, 0, z]} rotation={[Math.PI / 2, 0, 0]} material={silver()} {...sh}><cylinderGeometry args={[0.0058, 0.0058, 0.0008, 32]} /></mesh>)}
        <mesh position={[0, 0, 0.0072]} rotation={[Math.PI / 2, 0, 0]} material={bright()}><cylinderGeometry args={[0.0028, 0.0028, 0.002, 8]} /></mesh>
        <mesh position={[0, 0, 0.0085]} rotation={[Math.PI / 2, 0, 0]} material={silver()}><cylinderGeometry args={[0.0042, 0.0042, 0.0016, 24]} /></mesh>
        <Tube k="checkSpring" pts={() => [[0, 0, 0.0015], [-0.004, 0.003, 0.0018], [-0.009, 0.008, 0.0022], [-0.012, 0.011, 0.0028]]} r={0.0004} material={bright()} seg={30} />
      </group>
      <BBox args={[0.016, 0.054, 0.0015]} position={[-0.137, 0.206, ARM_FRONT + 0.0006]} material={hole()} radius={0.0004} />
      <group position={LEVER_PIVOT} rotation={[0, 0, Math.PI - lerp(-0.5, 0.55, c01(lever))]}>
        <BBox args={[LEVER_L, 0.006, 0.0025]} position={[LEVER_L / 2, 0, 0]} material={bright()} radius={0.0009} />
        <mesh position={[LEVER_L, 0, 0.0005]} material={bright()}><torusGeometry args={[0.0026, 0.0011, 10, 24]} /></mesh>
      </group>
      <mesh position={[LEVER_PIVOT[0], LEVER_PIVOT[1], LEVER_PIVOT[2] + 0.0015]} rotation={[Math.PI / 2, 0, 0]} material={silver()}><cylinderGeometry args={[0.0035, 0.0035, 0.002, 20]} /></mesh>
      <mesh position={[-0.123, 0.137, ARM_FRONT + 0.001]} material={silver()}><torusGeometry args={[0.0016, 0.0005, 8, 20]} /></mesh>

      {/* the red top thread from the spool to the needle eye */}
      <Tube k={`top${nk}`} pts={() => {
        const p: V3[] = [[SPOOL_AT[0] - 0.011, SPOOL_AT[1] + 0.03, SPOOL_AT[2] + 0.003], [0.0, 0.262, 0.014], [-0.02, 0.2595, 0.022], [-0.092, 0.236, ARM_FRONT + 0.0015],
          [-0.099, 0.2, ARM_FRONT + 0.0044], [-0.102, 0.193, ARM_FRONT + 0.0045], [-0.112, 0.205, ARM_FRONT + 0.0028], [eye[0], eye[1] + 0.0012, eye[2]],
          [eye[0], eye[1] - 0.0012, eye[2]], [-0.124, 0.15, ARM_FRONT + 0.0015], [-0.123, 0.137, ARM_FRONT + 0.001], [NX, clampBot + 0.004, 0.0052],
          [NX - 0.0006, clampBot - 0.004, 0.0008], [NX - 0.00055, eyeY + 0.0008, 0], [NX, eyeY, 0], [NX + 0.0006, eyeY + 0.0002, 0]];
        if (eyeY > clothTop) p.push([NX + 0.0005, lerp(eyeY, clothTop, 0.5), 0], [NX + 0.0003, clothTop + 0.0002, 0]);
        return p;
      }} r={0.00035} material={redM} seg={420} />

      {/* needle bar, clamp, needle; presser bar and foot */}
      <Seg a={[NX, clampBot + 0.008, 0]} b={[NX, studY + 0.035, 0]} r={0.0035} material={silver()} seg={24} />
      <BBox args={[0.009, 0.008, 0.009]} position={[NX, clampBot + 0.004, 0]} material={bright()} radius={0.0012} />
      <mesh position={[NX - 0.0058, clampBot + 0.004, 0]} rotation={[0, 0, -Math.PI / 2]} material={silver()}><cylinderGeometry args={[0.0028, 0.0028, 0.0026, 16]} /></mesh>
      <mesh position={[NX, clampBot + 0.004, 0.0052]} rotation={[0, Math.PI / 2, 0]} material={bright()}><torusGeometry args={[0.0012, 0.0004, 8, 16]} /></mesh>
      <Seg a={[NX, clampBot - 0.011, 0]} b={[NX, clampBot + 0.003, 0]} r={0.001} material={silver()} />
      <Seg a={[NX, tip + 0.0025, 0]} b={[NX, clampBot - 0.011, 0]} r={0.00045} r2={0.001} material={silver()} seg={12} />
      <Seg a={[NX, tip, 0]} b={[NX, tip + 0.0025, 0]} r={0.00045} r2={0.00002} material={silver()} seg={12} />
      <BBox args={[0.0011, 0.0011, 0.0003]} position={[NX, eyeY, 0.0003]} material={hole()} />
      <BBox args={[0.0011, 0.0011, 0.0003]} position={[NX, eyeY, -0.0003]} material={hole()} />
      <mesh position={[NX, HEAD_BOTTOM - 0.002, 0]} material={brass()}><cylinderGeometry args={[0.0048, 0.0048, 0.004, 20]} /></mesh>
      <Seg a={[NX, 0.106, -0.011]} b={[NX, HEAD_BOTTOM + 0.04, -0.011]} r={0.003} material={silver()} seg={20} />
      <mesh position={[NX, HEAD_BOTTOM - 0.002, -0.011]} material={brass()}><cylinderGeometry args={[0.0042, 0.0042, 0.004, 20]} /></mesh>
      <BBox args={[0.009, 0.012, 0.008]} position={[NX, 0.1, -0.011]} material={bright()} radius={0.0012} />
      <mesh position={[NX - 0.0062, 0.1, -0.011]} rotation={[0, 0, -Math.PI / 2]} material={silver()}><cylinderGeometry args={[0.0034, 0.0034, 0.003, 18]} /></mesh>
      <BBox args={[0.004, 0.094 - clothTop - 0.0015, 0.003]} position={[NX, (0.094 + clothTop + 0.0015) / 2, -0.011]} material={silver()} radius={0.0006} />
      {[-1, 1].map((sx) => <BBox key={sx} args={[0.0042, 0.0015, 0.021]} position={[NX + sx * 0.0033, clothTop + 0.00075, -0.0015]} material={silver()} radius={0.0005} />)}
      <BBox args={[0.0108, 0.0015, 0.004]} position={[NX, clothTop + 0.00075, -0.0105]} material={silver()} radius={0.0005} />

      {/* the cloth and the stitches already made behind the needle */}
      <mesh position={[NX - 0.005, PLATE_TOP + CLOTH_T / 2, -cloth]} material={clothMat(BLUE, [10, 10])} castShadow receiveShadow>
        <boxGeometry args={[0.16, CLOTH_T, 0.16]} />
      </mesh>
      {Array.from({ length: nStitch }, (_, k) => {
        const z0 = k * STITCH - cloth, z1 = (k + 1) * STITCH - cloth;
        return (
          <group key={k}>
            <Seg a={[NX, clothTop + 0.0002, z0 - 0.0002]} b={[NX, clothTop + 0.0002, z1 + 0.0002]} r={0.00036} material={redM} seg={8} cast={false} />
            <Seg a={[NX, PLATE_TOP - 0.0001, z0 - 0.0002]} b={[NX, PLATE_TOP - 0.0001, z1 + 0.0002]} r={0.0003} material={threadMat(WHITE)} seg={8} cast={false} />
          </group>
        );
      })}

      {/* inside the arm: shaft and bushings, crank with its link to the needle bar, take-up pivot, belt pulleys */}
      <XCyl x={(NX + 0.01 + WHEEL_X + 0.005) / 2} len={WHEEL_X + 0.005 - NX - 0.01} r={0.004} y={SHAFT_Y} z={ARM_Z} material={bright()} />
      {[-0.06, 0.15].map((x) => <XCyl key={x} x={x} len={0.012} r={0.0065} y={SHAFT_Y} z={ARM_Z} material={brass()} />)}
      <group position={[NX + 0.014, SHAFT_Y, ARM_Z]} rotation={[theta, 0, 0]}>
        <XCyl x={0} len={0.008} r={0.016} material={darkSteel()} />
        <XCyl x={-0.0045} len={0.003} r={0.0028} y={CRANK_R} material={bright()} />
        <BBox args={[0.008, 0.012, 0.024]} position={[0, -0.011, 0]} material={darkSteel()} radius={0.002} />
      </group>
      <Seg a={pin} b={[NX + 0.0045, studY, 0]} r={0.0026} material={darkSteel()} />
      <XCyl x={NX + 0.0035} len={0.004} r={0.0025} y={studY} material={bright()} />
      <Seg a={[LEVER_PIVOT[0], LEVER_PIVOT[1], ARM_Z]} b={LEVER_PIVOT} r={0.002} material={bright()} />
      {/* belt from the arm shaft down to the hook shaft (2:1: the hook turns twice per stitch) */}
      <group position={[0.12, SHAFT_Y, ARM_Z]} rotation={[theta, 0, 0]}>
        <XCyl x={0} len={0.012} r={0.02} material={darkSteel()} />
        <XCyl x={0} len={0.013} r={0.008} material={bright()} />
      </group>
      <group position={[0.12, HOOK_AT[1], 0]} rotation={[hookA, 0, 0]}>
        <XCyl x={0} len={0.012} r={0.01} material={darkSteel()} />
        <XCyl x={0} len={0.013} r={0.004} material={bright()} />
      </group>
      {[-1, 1].map((sz) => {
        const a: V3 = [0.12, SHAFT_Y, ARM_Z + sz * 0.0205], b: V3 = [0.12, HOOK_AT[1], sz * 0.0105];
        const len = Math.hypot(a[1] - b[1], a[2] - b[2]), al = Math.atan2(a[2] - b[2], a[1] - b[1]);
        return <mesh key={sz} position={mix3(a, b, 0.5)} rotation={[al, 0, 0]} material={rubber("#202124")} {...sh}><boxGeometry args={[0.011, len, 0.0016]} /></mesh>;
      })}
      {/* the lower (hook) shaft, its bushings, the feed eccentric and rock shaft */}
      <XCyl x={(HOOK_AT[0] + 0.064 + 0.13) / 2} len={0.13 - HOOK_AT[0] - 0.064} r={0.0035} y={HOOK_AT[1]} material={bright()} />
      {[-0.04, 0.1].map((x) => <XCyl key={x} x={x} len={0.01} r={0.0058} y={HOOK_AT[1]} material={brass()} />)}
      <group position={[0.04, HOOK_AT[1], 0]} rotation={[hookA / 2, 0, 0]}>
        <XCyl x={0} len={0.008} r={0.009} y={0.003} material={darkSteel()} />
      </group>
      <XCyl x={(NX + 0.094 + 0.06) / 2} len={0.06 - NX - 0.094} r={0.003} y={0.03} z={0.016} material={bright()} />
      <Seg a={[NX + 0.094, 0.03, 0.016]} b={[NX + 0.094, PLATE_TOP - 0.0098 + dogY, 0.0158]} r={0.0022} material={darkSteel()} />
      <Seg a={[0.04, HOOK_AT[1] - 0.006, 0.006]} b={[0.04, 0.03, 0.016]} r={0.002} material={darkSteel()} />
      {/* the hook under the plate: hook saddle bracket + the assembly */}
      <BBox args={[0.016, 0.012, 0.03]} position={[HOOK_AT[0] + 0.05, HOOK_AT[1] - 0.004, 0]} material={iron()} radius={0.002} />
      <HookAssembly position={HOOK_AT} angle={hookA} loop={loop} needle={n} showNeedle={false} see={hookSee} shaft={0.06} {...hookProps} />

      {/* the bobbin winder on top, its tire on the hand wheel */}
      <BobbinWinder position={WINDER_AT} fill={wind?.fill ?? 0} spin={wind?.spin ?? 0} thread={!!wind} bare={wind?.bare}
        from={[SPOOL_AT[0] - WINDER_AT[0] + 0.011, SPOOL_AT[1] + 0.02 - WINDER_AT[1], 0.003]} />
    </group>
  );
};

// ---------------------------------------------------------------------------------------------------------------
// StitchSection (frame: x along the seam, y = 0 the middle of the thickness, cut face at z = 0)

const SEC = { len: 0.16, t: 0.008, depth: 0.05, pitch: 0.024, r: 0.0008 };

export const StitchSection: React.FC<GroupProps & { k?: number; glow?: number }> = ({ k = 1, glow = 0, ...g }) => {
  const kq = Math.round(c01(k) * 200) / 200;
  const { len, t, depth, pitch, r } = SEC;
  const yc = lerp(-t - 0.006, 0, kq);
  const holes = [-2.5, -1.5, -0.5, 0.5, 1.5, 2.5].map((i) => i * pitch);
  const topMat = (c: string) => [clothMat(c, [4, 2]), clothMat(c, [4, 2]), clothMat(c, [8, 3]), clothMat(c, [8, 3]), clothCutMat(c), clothMat(c, [4, 2])];
  const zf = 0.0004;
  const red = useMemo(() => {
    const p: V3[] = [[-len / 2, t + r, zf]];
    for (const h of holes) {
      p.push([h - 0.005, t + r, zf], [h - 0.0016, t - 0.0002, zf], [h - 0.0016, yc + 0.0016, zf], [h - 0.0012, yc - 0.0006, zf],
        [h, yc - 0.0012, zf], [h + 0.0012, yc - 0.0006, zf], [h + 0.0016, yc + 0.0016, zf], [h + 0.0016, t - 0.0002, zf], [h + 0.005, t + r, zf]);
    }
    p.push([len / 2, t + r, zf]);
    return p;
  }, [kq]); // eslint-disable-line react-hooks/exhaustive-deps
  const white = useMemo(() => {
    const p: V3[] = [[-len / 2, -t - r, zf]];
    for (const h of holes) {
      p.push([h - 0.007, -t - r, zf], [h - 0.0022, lerp(-t - r, yc, 0.7), -0.0006], [h - 0.0006, yc, -0.0024], [h + 0.0006, yc, 0.0026],
        [h + 0.0022, lerp(-t - r, yc, 0.7), 0.0008], [h + 0.007, -t - r, zf]);
    }
    p.push([len / 2, -t - r, zf]);
    return p;
  }, [kq]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <group {...g}>
      {[[BLUE, t / 2], ["#2350a6", -t / 2]].map(([c, y]) => (
        <mesh key={c as string} position={[0, y as number, -depth / 2]} material={topMat(c as string)} castShadow receiveShadow>
          <boxGeometry args={[len, t, depth]} />
        </mesh>
      ))}
      {/* a fine dark line between the layers and the needle holes on the top */}
      <mesh position={[0, 0, 0.00005]} material={hole()}><planeGeometry args={[len, 0.0003]} /></mesh>
      {holes.map((h) => <mesh key={h} position={[h, t + 0.00005, -0.0018]} rotation={[-Math.PI / 2, 0, 0]} material={hole()}><circleGeometry args={[0.0011, 16]} /></mesh>)}
      <Tube k={`sr${kq}`} pts={() => red} r={r} material={threadMat(RED, glow)} seg={500} />
      <Tube k={`sw${kq}`} pts={() => white} r={r} material={threadMat(WHITE, glow)} seg={500} />
    </group>
  );
};

// ---------------------------------------------------------------------------------------------------------------
// OldMachine: an 1850s-style machine on a cast-iron treadle stand (floor y = 0)

const sideFrameGeo = () => geo("oldSide", () => {
  const V = (z: number, y: number) => new THREE.Vector2(-z, y);
  const s = new THREE.Shape([V(-0.22, 0), V(-0.14, 0), V(-0.12, 0.03), V(0.12, 0.03), V(0.14, 0), V(0.22, 0), V(0.2, 0.045), V(0.17, 0.12),
    V(0.16, 0.69), V(0.2, 0.715), V(-0.2, 0.715), V(-0.16, 0.69), V(-0.17, 0.12), V(-0.2, 0.045)]);
  const c = new THREE.Path(); c.absarc(0, 0.4, 0.105, 0, TAU, true); s.holes.push(c);
  const c2 = new THREE.Path(); c2.absarc(0, 0.615, 0.045, 0, TAU, true); s.holes.push(c2);
  const a = new THREE.Path([V(-0.11, 0.075), V(0.11, 0.075), V(0.12, 0.16), V(0.06, 0.24), V(-0.06, 0.24), V(-0.12, 0.16)].reverse());
  s.holes.push(a);
  const g = bevelExtrude(s, 0.022, 0.004, 3, 32);
  g.rotateY(Math.PI / 2);
  return g;
});
const treadleMat = () => own("treadleIron", () => {
  const t = canvasTexture("sew-treadle", 256, 128, (g) => {
    g.fillStyle = "#000"; g.fillRect(0, 0, 256, 128);
    g.fillStyle = "#fff";
    g.fillRect(0, 0, 256, 10); g.fillRect(0, 118, 256, 10); g.fillRect(0, 0, 10, 128); g.fillRect(246, 0, 10, 128);
    for (let x = 0; x < 256; x += 22) { g.fillRect(x, 0, 6, 128); }
    for (let y = 0; y < 128; y += 22) { g.fillRect(0, y, 256, 6); }
  }, false);
  return finish(new THREE.MeshPhysicalMaterial({ color: "#2a2b2f", roughness: 0.6, metalness: 0.75, alphaMap: t, alphaTest: 0.5, side: THREE.DoubleSide }), "metal");
});

export const OldMachine: React.FC<GroupProps & { f?: number }> = ({ f = 0, ...g }) => {
  const th = f * 0.16;
  const hand = th * (0.21 / 0.05);
  const n = (1 - Math.cos(hand)) / 2;
  const TOP = 0.755;
  const pinP: V3 = [0.236, 0.33 - 0.045 * Math.cos(th), 0.045 * Math.sin(th)];
  const tau = Math.asin(Math.max(-1, Math.min(1, (pinP[1] - 0.33) / 0.16)));
  const tread: V3 = [0.236, 0.1 + 0.16 * Math.sin(tau), 0.12 - 0.16 * Math.cos(tau)];
  const bedTop = TOP + 0.035, tipTop = bedTop + 0.018, tip = tipTop - 0.02 * n, nx = -0.13;
  const scroll = scrollTex(), stripe = stripeTex();
  return (
    <group {...g}>
      {/* the cast-iron stand */}
      {[-0.4, 0.4].map((x) => <mesh key={x} geometry={sideFrameGeo()} position={[x, 0, 0]} material={iron()} {...sh} />)}
      <Seg a={[-0.4, 0.62, -0.16]} b={[0.4, 0.62, -0.16]} r={0.011} material={iron()} />
      <Seg a={[-0.4, 0.05, 0]} b={[0.4, 0.05, 0]} r={0.012} material={iron()} />
      <Seg a={[-0.4, 0.1, 0.12]} b={[0.4, 0.1, 0.12]} r={0.007} material={bright()} />
      <group position={[0, 0.1, 0.12]} rotation={[tau, 0, 0]}>
        <mesh position={[0, 0, -0.08]} rotation={[-Math.PI / 2, 0, 0]} material={treadleMat()} castShadow receiveShadow><planeGeometry args={[0.46, 0.25]} /></mesh>
        <BBox args={[0.46, 0.012, 0.012]} position={[0, -0.004, 0.045]} material={iron()} />
        <BBox args={[0.46, 0.012, 0.012]} position={[0, -0.004, -0.205]} material={iron()} />
      </group>
      <Seg a={tread} b={pinP} r={0.0065} material={iron()} />
      {/* the flywheel on its axle from the right frame, with a crank pin */}
      <Seg a={[0.39, 0.33, 0]} b={[0.22, 0.33, 0]} r={0.011} material={bright()} />
      <group position={[0.25, 0.33, 0]} rotation={[th, 0, 0]}>
        <mesh rotation={[0, Math.PI / 2, 0]} material={iron()} {...sh}><torusGeometry args={[0.21, 0.013, 14, 96]} /></mesh>
        <mesh rotation={[0, Math.PI / 2, 0]} position={[0, 0, 0]} material={iron()}><torusGeometry args={[0.198, 0.004, 8, 96]} /></mesh>
        <XCyl x={0} len={0.04} r={0.03} material={iron()} />
        {Array.from({ length: 6 }, (_, i) => {
          const a = (i / 6) * TAU;
          return <Seg key={i} a={[0, 0.028 * Math.cos(a), 0.028 * Math.sin(a)]} b={[0, 0.2 * Math.cos(a + 0.12), 0.2 * Math.sin(a + 0.12)]} r={0.008} r2={0.006} material={iron()} />;
        })}
        <BBox args={[0.012, 0.06, 0.02]} position={[-0.016, -0.025, 0]} material={iron()} />
      </group>
      <Seg a={[0.236, pinP[1], pinP[2]]} b={[0.226, pinP[1], pinP[2]]} r={0.006} material={bright()} />
      {/* the wooden top with a drawer, a slot for the belt */}
      <BBox args={[0.92, 0.03, 0.46]} position={[0, TOP - 0.015, 0]} material={woodMat()} radius={0.006} />
      <BBox args={[0.24, 0.09, 0.02]} position={[-0.22, TOP - 0.075, 0.2]} material={woodMat()} radius={0.004} />
      <mesh position={[-0.22, TOP - 0.075, 0.212]} rotation={[Math.PI / 2, 0, 0]} material={brass()}><cylinderGeometry args={[0.009, 0.009, 0.008, 16]} /></mesh>
      <BBox args={[0.03, 0.002, 0.13]} position={[0.25, TOP + 0.0005, 0]} material={hole()} />
      {/* the belt: flywheel rim to the machine's pulley */}
      {[-1, 1].map((sz) => <Seg key={sz} a={[0.25, 0.33, sz * 0.222]} b={[0.25, 0.955, sz * 0.052]} r={0.003} material={leather()} />)}
      <mesh position={[0.25, 0.955, 0]} rotation={[0, Math.PI / 2, 0]} material={leather()}><torusGeometry args={[0.052, 0.003, 8, 48, Math.PI]} /></mesh>
      {/* the machine: flat bed, upright pillar, straight overhanging arm, head, needle bar, foot, pulley, spool */}
      <BBox args={[0.4, 0.035, 0.2]} position={[0.03, TOP + 0.0175, 0]} material={enamel()} radius={0.004} />
      <mesh position={[0.03, TOP + 0.0175, 0.1003]} material={goldMat("stripe", stripe)}><planeGeometry args={[0.38, 0.022]} /></mesh>
      <BBox args={[0.05, 0.17, 0.06]} position={[0.195, bedTop + 0.085, -0.03]} material={enamel()} radius={0.008} />
      <BBox args={[0.36, 0.05, 0.06]} position={[0.03, bedTop + 0.17, -0.03]} material={enamel()} radius={0.012} />
      <BBox args={[0.06, 0.13, 0.07]} position={[nx, bedTop + 0.135, -0.025]} material={enamel()} radius={0.01} />
      <mesh position={[0.03, bedTop + 0.17, 0.0005]} material={goldMat("scrollArm", stripe)}><planeGeometry args={[0.3, 0.03]} /></mesh>
      <mesh position={[0.195, bedTop + 0.085, 0.0005]} material={goldMat("scroll", scroll)}><planeGeometry args={[0.036, 0.13]} /></mesh>
      <mesh position={[nx, bedTop + 0.135, 0.0105]} material={goldMat("scroll", scroll)}><planeGeometry args={[0.04, 0.1]} /></mesh>
      <Seg a={[nx, tip + 0.03, -0.012]} b={[nx, bedTop + 0.1, -0.012]} r={0.005} material={silver()} />
      <BBox args={[0.012, 0.01, 0.012]} position={[nx, tip + 0.03, -0.012]} material={bright()} radius={0.002} />
      <Seg a={[nx, tip, -0.012]} b={[nx, tip + 0.025, -0.012]} r={0.0008} r2={0.0012} material={silver()} />
      <Seg a={[nx + 0.012, bedTop + 0.004, -0.025]} b={[nx + 0.012, bedTop + 0.1, -0.025]} r={0.004} material={silver()} />
      <BBox args={[0.022, 0.004, 0.03]} position={[nx + 0.006, bedTop + 0.002, -0.018]} material={silver()} radius={0.001} />
      <mesh position={[0.235, 0.955, -0.03]} rotation={[hand, 0, 0]} material={enamel()} {...sh}
        geometry={latheX("oldPulley", [[0, 0], [0.012, 0], [0.05, 0.004], [0.052, 0.009], [0.049, 0.015], [0.052, 0.021], [0.05, 0.026], [0.012, 0.03], [0, 0.03]])} />
      <group position={[0.235, 0.955, -0.03]} rotation={[hand, 0, 0]}>
        {[0, 1, 2, 3, 4].map((i) => <Seg key={i} a={[0.0, 0, 0]} b={[0.0, 0.045 * Math.cos((i / 5) * TAU), 0.045 * Math.sin((i / 5) * TAU)]} r={0.004} material={enamel()} />)}
      </group>
      <Seg a={[0.06, bedTop + 0.195, -0.03]} b={[0.06, bedTop + 0.245, -0.03]} r={0.002} material={silver()} />
      <mesh position={[0.06, bedTop + 0.215, -0.03]} material={threadMat(RED, 0, threadTex(RED))} {...sh}><cylinderGeometry args={[0.011, 0.011, 0.03, 32]} /></mesh>
      {[0.2, 0.231].map((y) => <mesh key={y} position={[0.06, bedTop + y, -0.03]} material={woodMat()}><cylinderGeometry args={[0.013, 0.013, 0.003, 32]} /></mesh>)}
      <Tube k="oldThread" pts={() => [[0.05, bedTop + 0.22, -0.02], [-0.06, bedTop + 0.198, 0.002], [nx + 0.02, bedTop + 0.17, 0.011], [nx, tip + 0.04, 0.0], [nx, tip + 0.003, -0.011]]} r={0.0006} material={threadMat(RED)} seg={80} />
      <mesh position={[nx - 0.01, bedTop + 0.0012, 0.0]} material={clothMat(BLUE, [6, 6])}><boxGeometry args={[0.16, 0.0024, 0.15]} /></mesh>
    </group>
  );
};
