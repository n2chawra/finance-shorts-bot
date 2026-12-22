// Dslr (2026-12-22, for v-20261222-22, why a Canon EOS-1D X Mark III shoots faster in Live View): a pro DSLR with an
// integrated vertical grip, cut in half down its middle (the near half a faint x-ray ghost), and everything a side
// section shows: the EF lens and its glass, the bayonet mount, the mirror box with the hinged main mirror (silvered,
// a half-silvered window in its centre) and the small sub-mirror on its back, the focusing screen, the pentaprism,
// the eyepiece and its rubber eyecup, the autofocus module in the floor of the mirror box, the mirror's return
// spring, the focal-plane shutter (two curtains of four blades, travelling top to bottom) in front of the image
// sensor on its board, the battery in the grip, the top LCD and shutter button on the right shoulder, and the back
// screen. Light from the lens is drawn as glowing beams that follow the mirrors: up into the prism and out of the
// eyepiece, through the centre onto the sub-mirror and down to the AF sensor, or straight back to the shutter.
// Layout from Canon's own cut-away of the EOS-1D X Mark III (main mirror, sub-mirror, AF sensor below, pentaprism,
// focal-plane shutter, CMOS sensor) and the EF mount's 44 mm flange distance. Illustrations, not to scale.
//   `DslrCamera`   the camera (props below): lens toward +x, top +y, cut face toward +z, bottom on y = 0; the kept half
//                  carries the grip, the top LCD and the shutter button (drawn on the -z side, so they stay on the body)
//   `DSLR`         layout in millimetres and the world scale; `dslrPt(x, y, z)` turns camera mm into world units
//   `mirrorAngle`, `subAngle`   the mirrors' angles for 0 (down) .. 1 (up / folded)
//   `curtainBlades`   the shutter blades' y positions for `first` / `second`
//   `SprintFrame`  a photo frame (the back screen's sprint picture at a run phase) for a strip of shots
// Pure functions of their props (`f` frames): no clocks, no Math.random. Figures never live here: text on the screens
// comes from props (the beat passes `params.fig`).
import React, { useMemo } from "react";
import * as THREE from "three";
import type { V3 } from "./core";
import { glow, mat, xray } from "./Proc";
import { BevelGeometry, bevelExtrude } from "./Bevel";
import { Cutaway } from "./Cutaway";
import { chrome, copper, glass, plastic, rubber, steel } from "./materials";
import { canvasTexture } from "./textures";
import { punch } from "./Turbofan";
import { FONT } from "../design/fonts";

type Group = React.JSX.IntrinsicElements["group"];
type P2 = [number, number];
const c01 = (x: number) => Math.min(1, Math.max(0, x));
const q = (x: number, n = 10) => Math.round(c01(x) * n) / n;
const sh = { castShadow: true, receiveShadow: true } as const;

/** Layout in millimetres (sensor plane at x = 0, optical axis at y = 0) and the world scale. */
export const DSLR = {
  /** world units per millimetre, and the lift that puts the bottom of the grip on y = 0 */
  S: 0.03, bottom: -110,
  /** body depth (back face, front face), half width, the hump's half width, the top plate */
  back: -30, front: 44, halfW: 79, humpW: 28, top: 40,
  /** the main mirror's hinge, its length, the sub-mirror's hinge distance along it and its length */
  pivot: [5, 15.5] as P2, mirrorL: 36, mirrorW: 34, subAt: 15, subL: 10,
  /** the focusing screen's bottom, the eyepiece axis, the AF sensor's top */
  screenY: 17.3, eyeY: 32, afY: -31,
  /** where the beam meets the main mirror (down) and the sub-mirror (deployed) on the axis */
  hitMain: [20.5, 0] as P2, hitSub: [10.7, 0] as P2,
  /** the shutter's curtains (x), the aperture's half height and half width */
  shutterX: [3.4, 6.6] as [number, number], apH: 12, apW: 18,
  lensFront: 98,
  colors: { beam: "#ffe6a8", through: "#9fe9ff", af: "#9dff5c", first: "#38e1ff", second: "#ffb340", lit: "#38e1ff", warn: "#ffb340" },
} as const;

/** Camera millimetres → world units (the camera standing with the bottom of its grip on y = 0). */
export const dslrPt = (x: number, y: number, z = 0): V3 => [x * DSLR.S, (y - DSLR.bottom) * DSLR.S, z * DSLR.S];

/** The main mirror's angle about z (radians): 0 down (45°, -π/4), 1 up (flat under the focusing screen, 0). */
export const mirrorAngle = (up: number) => -Math.PI / 4 * (1 - c01(up));
/** The sub-mirror's angle relative to the main mirror: 0 deployed (pointing straight back off it), 1 folded flat on it. */
export const subAngle = (fold: number) => -Math.PI / 2 - (Math.PI / 2) * c01(fold);

/** A point on the main mirror at `t` mm from its hinge (`off` mm off its face, + toward the reflecting side). */
export function mirrorPoint(up: number, t: number, off = 0): P2 {
  const a = mirrorAngle(up);
  return [DSLR.pivot[0] + t * Math.cos(a) - off * Math.sin(a), DSLR.pivot[1] + t * Math.sin(a) + off * Math.cos(a)];
}

/** The shutter blades' centres (y, mm): four for the first curtain (top blade first), four for the second (bottom
 * blade last). `first` 0 covers the aperture, 1 is stacked below it; `second` 0 is stacked above, 1 covers it. */
export function curtainBlades(first: number, second: number): { first: number[]; second: number[]; slit: [number, number] } {
  const H = DSLR.apH, h = 7.4, n = 4;
  const cover = Array.from({ length: n }, (_, i) => H - h / 2 - (i * (2 * H - h)) / (n - 1));
  const below = Array.from({ length: n }, (_, i) => -H - h / 2 - 1.5 - i * 0.9);
  const above = Array.from({ length: n }, (_, i) => H + h / 2 + 1.5 + (n - 1 - i) * 0.9);
  const e = (k: number) => { const x = c01(k); return x * x * (3 - 2 * x); };
  const a = e(first), b = e(second);
  const fy = cover.map((c, i) => c + (below[i]! - c) * a);
  const sy = cover.map((c, i) => above[i]! + (c - above[i]!) * b);
  // the open slit: from the first curtain's top edge up to the second curtain's bottom edge, inside the aperture
  const lo = Math.max(-H, fy[0]! + h / 2), hi = Math.min(H, sy[n - 1]! - h / 2);
  return { first: fy, second: sy, slit: [lo, Math.max(lo, hi)] };
}

// ---------------------------------------------------------------------------------------------------------------
// outlines (mm, side view)

/** A shape with rounded corners (r mm, clipped to half of each side). */
function rounded(pts: P2[], r: number, path?: THREE.Path): THREE.Path {
  const s = path ?? new THREE.Shape();
  const n = pts.length;
  const corner = (i: number) => {
    const p0 = pts[(i - 1 + n) % n]!, p1 = pts[i]!, p2 = pts[(i + 1) % n]!;
    const d0 = Math.hypot(p0[0] - p1[0], p0[1] - p1[1]), d2 = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]);
    const rr = Math.min(r, d0 / 2, d2 / 2);
    const a: P2 = [p1[0] + ((p0[0] - p1[0]) / d0) * rr, p1[1] + ((p0[1] - p1[1]) / d0) * rr];
    const b: P2 = [p1[0] + ((p2[0] - p1[0]) / d2) * rr, p1[1] + ((p2[1] - p1[1]) / d2) * rr];
    return { a, b, p1 };
  };
  const c0 = corner(0);
  s.moveTo(c0.b[0], c0.b[1]);
  for (let k = 1; k <= n; k++) {
    const c = corner(k % n);
    s.lineTo(c.a[0], c.a[1]);
    s.quadraticCurveTo(c.p1[0], c.p1[1], c.b[0], c.b[1]);
  }
  return s;
}

/** The body's side outline at the middle (with the prism hump), the mirror box opening in from the front, the
 * eyepiece channel and the prism's pocket opening in from the back. */
const OUTLINE: P2[] = [
  [-30, -110], [44, -110], [44, -26],
  // the mirror box, the AF module's pocket under its floor, the sensor's pocket behind it
  [26, -26], [26, -38], [5, -38], [5, -30], [-7, -30], [-7, 19], [44, 19],
  [44, 30], [42, 40], [34, 40], [24, 56], [6, 58], [-6, 58], [-16, 52], [-24, 46], [-30, 42], [-30, 38],
  // the eyepiece channel and the prism's pocket
  [0, 38], [-2, 44], [4, 50], [22, 50], [34, 21.5], [2, 21.5], [2, 26], [-30, 26],
];
/** The outline beyond the hump (the shoulders): top plate at y = 40, solid. */
const SHOULDER: P2[] = [[-30, -110], [44, -110], [44, 30], [42, 40], [-30, 40]];
/** The whole outline with the hump, solid (for the ghost of the near half). */
const HUMP_SOLID: P2[] = [[-30, -110], [44, -110], [44, 30], [42, 40], [34, 40], [24, 56], [6, 58], [-6, 58], [-16, 52], [-24, 46], [-30, 42]];
/** Pockets inside the body: the electronics behind the sensor, the battery in the grip. */
const HOLES: P2[][] = [
  [[-26, -70], [-11, -70], [-11, 22], [-26, 22]],
  [[-22, -104], [36, -104], [36, -76], [-22, -76]],
];
/** The pentaprism's side outline (glass). */
const PRISM: P2[] = [[5, 22.5], [31, 22.5], [21, 47], [7, 47], [3, 41], [3, 27]];

/** The beam's path through the finder: mirror → screen → roof → rear face → out of the eyepiece. */
const FINDER_PATH: P2[] = [[20.5, 0], [20.5, 18.6], [22, 42.5], [4.5, 38.5], [3.4, 32], [-40, 32]];

function extrudeZ(shape: THREE.Shape, z0: number, z1: number, bevel = 1.2): THREE.ExtrudeGeometry {
  const g = bevelExtrude(shape, z1 - z0, bevel, 2, 10);
  g.translate(0, 0, (z0 + z1) / 2);
  return g;
}

/** A lathe along +x (profile points [radius, x]). */
function latheX(profile: P2[], seg = 64): THREE.LatheGeometry {
  const g = new THREE.LatheGeometry(profile.map(([r, x]) => new THREE.Vector2(r, x)), seg);
  g.rotateZ(-Math.PI / 2);
  return g;
}

// ---------------------------------------------------------------------------------------------------------------
// screens

/** The top LCD: a backlit panel with a row of burst segments (`bars` 0..1 lit), a "?" (`ask`), and a line of text from
 * props (`text`, e.g. a figure from params). */
function topTexture(bars: number, ask: boolean, text: string, lit: number) {
  const b = Math.round(c01(bars) * 10);
  return canvasTexture(`dslr-top|${b}|${ask ? 1 : 0}|${text}|${q(lit, 4)}`, 512, 384, (g) => {
    const L = 0.35 + 0.65 * c01(lit);
    g.fillStyle = `rgb(${Math.round(150 * L)},${Math.round(168 * L)},${Math.round(150 * L)})`;
    g.fillRect(0, 0, 512, 384);
    g.fillStyle = "rgba(0,0,0,0.12)";
    for (let y = 0; y < 384; y += 4) g.fillRect(0, y, 512, 1);
    g.fillStyle = "#14181a";
    // the burst segments along the bottom
    for (let i = 0; i < 10; i++) {
      g.globalAlpha = i < b ? 0.95 : 0.14;
      g.fillRect(28 + i * 46, 300, 36, 52);
    }
    g.globalAlpha = 1;
    // small mode glyphs (deco): a battery and a card outline
    g.lineWidth = 6; g.strokeStyle = "#14181a";
    g.strokeRect(28, 26, 70, 34); g.fillRect(98, 36, 8, 14);
    g.strokeRect(410, 22, 70, 46);
    g.font = `800 ${text ? 150 : 0}px ${FONT}`;
    g.textAlign = "left"; g.textBaseline = "middle";
    if (text) g.fillText(text, 36, 180);
    if (ask) { g.font = `800 210px ${FONT}`; g.textAlign = "right"; g.fillText("?", 490, 190); }
  });
}

/** The live picture: a stadium at dusk, a running track, a sprinter running toward the finish tape (`run` 0..1 across
 * the frame; the tape breaks at the end), a focus box tightening on the runner (`focus` 0..1). */
function drawSprint(g: CanvasRenderingContext2D, W: number, H: number, run: number, focus: number) {
  const sky = g.createLinearGradient(0, 0, 0, H * 0.45);
  sky.addColorStop(0, "#27406e"); sky.addColorStop(1, "#d98a5a");
  g.fillStyle = sky; g.fillRect(0, 0, W, H * 0.45);
  // the stands: dark tiers with crowd specks
  g.fillStyle = "#1d2433"; g.fillRect(0, H * 0.22, W, H * 0.25);
  for (let i = 0; i < 260; i++) {
    const x = ((i * 97) % 1000) / 1000 * W, y = H * (0.25 + (((i * 53) % 100) / 100) * 0.19);
    g.fillStyle = ["#d9c27a", "#c75c5c", "#6a8fd0", "#e6e6e6"][i % 4]!;
    g.fillRect(x, y, W * 0.006, H * 0.012);
  }
  // the track and its lanes
  g.fillStyle = "#b5523a"; g.fillRect(0, H * 0.47, W, H * 0.53);
  g.strokeStyle = "rgba(255,255,255,0.85)"; g.lineWidth = H * 0.008;
  for (let i = 0; i < 5; i++) { const y = H * (0.5 + i * 0.12); g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
  // the finish line and the tape
  const fx = W * 0.8;
  g.fillStyle = "#ffffff"; g.fillRect(fx - W * 0.006, H * 0.47, W * 0.012, H * 0.53);
  const torsoY = H * 0.6;
  const x = W * (0.12 + 0.66 * c01(run));
  const broke = run > 0.97;
  g.strokeStyle = "#f4f4f4"; g.lineWidth = H * 0.012;
  if (!broke) {
    const bow = Math.max(0, x + W * 0.05 - fx) * 0.8;
    g.beginPath(); g.moveTo(fx, H * 0.48); g.quadraticCurveTo(fx + bow, torsoY, fx, H * 0.95); g.stroke();
  } else {
    g.beginPath(); g.moveTo(fx, H * 0.48); g.quadraticCurveTo(fx + W * 0.06, H * 0.55, fx + W * 0.12, H * 0.6); g.stroke();
    g.beginPath(); g.moveTo(fx, H * 0.95); g.quadraticCurveTo(fx + W * 0.07, H * 0.8, fx + W * 0.1, H * 0.72); g.stroke();
  }
  // the sprinter, side-on, mid-stride (the phase follows the distance run)
  const ph = run * 22;
  const s = H * 0.0042;
  const limb = (x0: number, y0: number, a: number, b: number, l1: number, l2: number, w: number, col: string) => {
    const x1 = x0 + Math.sin(a) * l1 * s, y1 = y0 + Math.cos(a) * l1 * s;
    const x2 = x1 + Math.sin(a + b) * l2 * s, y2 = y1 + Math.cos(a + b) * l2 * s;
    g.strokeStyle = col; g.lineWidth = w * s; g.lineCap = "round";
    g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.lineTo(x2, y2); g.stroke();
  };
  const hipX = x, hipY = torsoY + 16 * s, shX = x + 9 * s, shY = torsoY - 22 * s;
  const sw = Math.sin(ph);
  limb(hipX, hipY, -0.9 * sw + 0.2, 0.9 + 0.6 * Math.max(0, sw), 22, 22, 7, "#5a2f22");
  limb(shX, shY, 1.0 * sw, -1.4, 15, 14, 5.5, "#5a2f22");
  g.strokeStyle = "#1e5fd6"; g.lineWidth = 12 * s; g.lineCap = "round";
  g.beginPath(); g.moveTo(hipX, hipY); g.lineTo(shX, shY); g.stroke();
  limb(hipX, hipY, 0.9 * sw + 0.2, 0.9 + 0.6 * Math.max(0, -sw), 22, 22, 7.5, "#6b3828");
  limb(shX, shY, -1.0 * sw, -1.4, 15, 14, 6, "#6b3828");
  g.fillStyle = "#6b3828"; g.beginPath(); g.arc(shX + 4 * s, shY - 11 * s, 7 * s, 0, Math.PI * 2); g.fill();
  // the focus box: wide and grey, then tight and green on the runner
  const k = c01(focus);
  if (k > 0) {
    const bw = W * (0.5 - 0.36 * k), bh = H * (0.6 - 0.32 * k), cx = (1 - k) * W * 0.5 + k * (x + 4 * s), cy = (1 - k) * H * 0.55 + k * torsoY;
    g.strokeStyle = k > 0.95 ? "#7dff5a" : "rgba(255,255,255,0.9)"; g.lineWidth = H * 0.012;
    const c = Math.min(bw, bh) * 0.22;
    for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]] as const) {
      const px = cx + (sx * bw) / 2, py = cy + (sy * bh) / 2;
      g.beginPath(); g.moveTo(px - sx * c, py); g.lineTo(px, py); g.lineTo(px, py - sy * c); g.stroke();
    }
  }
}

function backTexture(mode: "off" | "live" | "sprint", run: number, focus: number, text: string, ask: boolean) {
  const r = Math.round(c01(run) * 48) / 48, k = Math.round(c01(focus) * 8) / 8;
  return canvasTexture(`dslr-back|${mode}|${r}|${k}|${text}|${ask ? 1 : 0}`, 640, 480, (g) => {
    if (mode === "off") {
      const gr = g.createLinearGradient(0, 0, 640, 480);
      gr.addColorStop(0, "#0b0e14"); gr.addColorStop(1, "#05070a");
      g.fillStyle = gr; g.fillRect(0, 0, 640, 480);
      return;
    }
    drawSprint(g, 640, 480, mode === "sprint" ? r : 0, k);
    if (text) {
      g.font = `800 96px ${FONT}`; g.textAlign = "right"; g.textBaseline = "top";
      g.lineWidth = 10; g.strokeStyle = "rgba(0,0,0,0.75)"; g.strokeText(text, 616, 18);
      g.fillStyle = "#ffffff"; g.fillText(text, 616, 18);
    }
    if (ask) { g.font = `800 120px ${FONT}`; g.textAlign = "left"; g.textBaseline = "top"; g.fillStyle = "#ffb340"; g.fillText("?", 24, 10); }
  });
}

/** The live picture's canvas (the sprint at `run`, focus box `focus`), for a 2D view of what the camera sees: an
 * eyepiece inset drawn over the stage. Cached like the screen's texture. */
export function sprintCanvas(run = 0.5, focus = 0): HTMLCanvasElement {
  return backTexture("sprint", run, focus, "", false).image as HTMLCanvasElement;
}

/** One photo from a burst: the sprint picture at `run`, with a white border, facing +z, `w` wide (world units).
 * `lit` brightens it (the chosen frame). */
export const SprintFrame: React.FC<Group & { run: number; w?: number; lit?: number }> = ({ run, w = 0.9, lit = 0, ...g }) => {
  const h = w * 0.75;
  const tex = backTexture("sprint", run, 0, "", false);
  return (
    <group {...g}>
      <mesh material={mat("white", "#f2f2ee")}><BevelGeometry args={[w * 1.08, h * 1.1, 0.03]} radius={0.01} /></mesh>
      <mesh position={[0, 0, 0.017]}>
        <planeGeometry args={[w, h]} />
        <meshBasicMaterial map={tex} toneMapped={false} color={lit > 0.05 ? "#ffffff" : "#d6d6d6"} />
      </mesh>
      {lit > 0.04 && (
        <mesh position={[0, 0, -0.02]} material={glow("#ffd27a", q(0.85 * lit))}><planeGeometry args={[w * 1.25, h * 1.3]} /></mesh>
      )}
    </group>
  );
};

// ---------------------------------------------------------------------------------------------------------------
// the camera

export type DslrProps = {
  f?: number; hit?: number | number[];
  /** the main mirror 0 down (45°) .. 1 up; the sub-mirror's fold 0 deployed .. 1 flat on the main mirror's back
   * (default: folds with the main mirror) */
  mirror?: number; sub?: number;
  /** the half-silvered window in the main mirror's centre shown see-through 0..1 */
  half?: number;
  /** lights on the parts: main mirror, sub-mirror (yellow), AF sensor, focusing screen */
  mirrorLit?: number; mirrorColor?: string; subLit?: number; afLit?: number;
  /** focus points flashing across the AF sensor 0..1 */
  afPoints?: number;
  /** light from the lens 0..1; where it goes follows the mirrors unless set: `finder` (up through the prism and out of
   * the eyepiece), `through` (through the main mirror's centre onto the sub-mirror), `af` (down to the AF sensor),
   * `back` (straight back to the shutter, mirrors up) */
  beam?: number; inBeam?: number; finder?: number; through?: number; af?: number; back?: number;
  /** the view in the eyepiece 0 black .. 1 bright (default: the finder beam) */
  view?: number;
  /** the shutter: `first` 0 closed .. 1 dropped, `second` 0 parked .. 1 covering; `curtainLit` colours the
   * curtains (first cyan, second amber); `expose` lights the sensor where the slit is open */
  first?: number; second?: number; curtainLit?: number; expose?: number;
  /** the image sensor lit 0..1; `dpaf` its own focus boxes lit 0..1 */
  sensorLit?: number; dpaf?: number;
  /** the return spring straining 0..1 (glows amber, trembles) */
  spring?: number;
  /** the shutter button pressed 0..1 */
  press?: number;
  /** the top LCD: burst segments 0..1, a "?", a line of text (from params), its backlight */
  topBars?: number; topAsk?: boolean; topText?: string; topLit?: number;
  /** the back screen: off, the live picture, or the sprint (`run` 0..1), a focus box, text from params, a "?" */
  backMode?: "off" | "live" | "sprint"; run?: number; focus?: number; backText?: string; backAsk?: boolean; backGlow?: number;
  /** the near half as an x-ray ghost 0..1; `cut` false draws the camera whole (no section) */
  ghost?: number; cut?: boolean;
  /** the shutter and sensor pulled out of the cut (along +z, turned face-on toward the camera) 0..1 */
  pull?: number;
  /** a faint ghost of the main mirror at this "up" value (a mirror swinging next to the parked one) */
  ghostMirror?: number;
  /** draw the lens */
  lens?: boolean;
  /** how the light is drawn: "solid" (the first version: glowing bars) or "soft" (2026-12-22: a soft-edged additive
   * shaft with a bright thin core and specks of light travelling along it, so it reads as light, not a plank) */
  beamStyle?: "solid" | "soft";
  /** the picture the shutter exposes, painted on the image sensor 0..1 (the sprint at `run`), seen where the curtains
   * have uncovered it; the exposure glow is dimmed under it */
  sensorImage?: number;
  /** how bright the exposure glow through the open slit is drawn (default 1; under 1 so it never blooms into a panel) */
  exposeGlow?: number;
};

const Beam: React.FC<{ pts: P2[]; k: number; w?: number; color: string; z?: number }> = ({ pts, k, w = 6, color, z = 0 }) => {
  if (k <= 0.02) return null;
  return (
    <group>
      {pts.slice(1).map((b, i) => {
        const a = pts[i]!;
        const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy);
        if (L < 0.01) return null;
        return (
          <group key={i} position={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, z]} rotation-z={Math.atan2(dy, dx)}>
            <mesh material={glow(color, q(0.07 * k, 20))} userData={{ noClip: true }}><boxGeometry args={[L + w * 0.3, w * 0.7, w * 0.5]} /></mesh>
            <mesh material={glow(color, q(0.9 * k, 20))} userData={{ noClip: true }}><boxGeometry args={[L + w * 0.1, w * 0.12, w * 0.12]} /></mesh>
          </group>
        );
      })}
    </group>
  );
};

const softMats = new Map<string, THREE.Material>();
/** An additive, unlit material for light: `kind` "shaft" (a soft band, bright on its centre line) or "speck" (a round
 * soft dot). Cached by colour and opacity. */
function lightMat(kind: "shaft" | "speck", color: string, opacity: number): THREE.Material {
  const key = `${kind}|${color}|${opacity}`;
  const hit = softMats.get(key);
  if (hit) return hit;
  const tex = kind === "shaft"
    ? canvasTexture("dslr-shaft", 4, 128, (g) => {
      const gr = g.createLinearGradient(0, 0, 0, 128);
      gr.addColorStop(0, "rgba(255,255,255,0)"); gr.addColorStop(0.3, "rgba(255,255,255,0.12)"); gr.addColorStop(0.44, "rgba(255,255,255,0.45)");
      gr.addColorStop(0.5, "rgba(255,255,255,1)"); gr.addColorStop(0.56, "rgba(255,255,255,0.45)"); gr.addColorStop(0.7, "rgba(255,255,255,0.12)"); gr.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = gr; g.fillRect(0, 0, 4, 128);
    }, false)
    : canvasTexture("dslr-speck", 64, 64, (g) => {
      const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
      gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.3, "rgba(255,255,255,0.5)"); gr.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
    }, false);
  const m = new THREE.MeshBasicMaterial({ map: tex, color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, side: THREE.DoubleSide });
  softMats.set(key, m);
  return m;
}

/** Light as light: along each segment a soft band in the cut plane and a second one across it (so it has body from
 * any side), a thin bright core, and specks travelling from the lens along the path (the light's direction). */
const SoftBeam: React.FC<{ pts: P2[]; k: number; w?: number; color: string; z?: number; f: number }> = ({ pts, k, w = 6, color, z = 0, f }) => {
  if (k <= 0.02) return null;
  const segs = pts.slice(1).map((b, i) => {
    const a = pts[i]!;
    const dx = b[0] - a[0], dy = b[1] - a[1];
    return { a, b, L: Math.hypot(dx, dy), ang: Math.atan2(dy, dx) };
  }).filter((sg) => sg.L > 0.01);
  const total = segs.reduce((t, sg) => t + sg.L, 0);
  const at = (d: number): P2 => {
    let r = d;
    for (const sg of segs) {
      if (r <= sg.L) return [sg.a[0] + (sg.b[0] - sg.a[0]) * (r / sg.L), sg.a[1] + (sg.b[1] - sg.a[1]) * (r / sg.L)];
      r -= sg.L;
    }
    return segs[segs.length - 1]!.b;
  };
  const n = Math.max(3, Math.round(total / 9));
  const speed = 2.2;   // mm a frame
  return (
    <group userData={{ noClip: true }}>
      {segs.map((sg, i) => (
        <group key={i} position={[(sg.a[0] + sg.b[0]) / 2, (sg.a[1] + sg.b[1]) / 2, z]} rotation-z={sg.ang}>
          <mesh material={lightMat("shaft", color, q(0.32 * k, 20))} renderOrder={4}><planeGeometry args={[sg.L, w * 1.6]} /></mesh>
          <mesh rotation-x={Math.PI / 2} material={lightMat("shaft", color, q(0.22 * k, 20))} renderOrder={4}><planeGeometry args={[sg.L, w * 1.3]} /></mesh>
          <mesh position={[0, 0, 0.1]} material={lightMat("shaft", "#ffffff", q(0.38 * k, 20))} renderOrder={5}><planeGeometry args={[sg.L, w * 0.32]} /></mesh>
        </group>
      ))}
      {Array.from({ length: n }, (_, i) => {
        const d = ((f * speed + (i / n) * total) % total + total) % total;
        const [x, y] = at(d);
        const tail = Math.min(1, d / 6, (total - d) / 6);
        return (
          <mesh key={`s${i}`} position={[x, y, z + 0.4]} material={lightMat("speck", color, q(0.85 * k * Math.max(0, tail), 10))} renderOrder={6}>
            <planeGeometry args={[w * 0.75, w * 0.75]} />
          </mesh>
        );
      })}
    </group>
  );
};

/** The main mirror and the sub-mirror on its back, in the main mirror's frame (x along it from the hinge, +y its
 * silvered face). */
const Mirrors: React.FC<{ up: number; fold: number; half: number; lit: number; subLit: number; ghostOnly?: boolean; color?: string }> = ({ up, fold, half, lit, subLit, ghostOnly, color = DSLR.colors.lit }) => {
  const L = DSLR.mirrorL, W = DSLR.mirrorW;
  const silver = ghostOnly ? xray("#bfe8ff", 0.6) : mat("glossy", "#d9e2ec", { metalness: 0.9, roughness: 0.08, emissive: "#5d6f84", emissiveIntensity: 0.45 });
  const halfM = glass("#bfd6e6", { opacity: q(0.55 - 0.25 * half, 20) });
  const carrier = ghostOnly ? xray("#bfe8ff", 0.3) : mat("blackPlastic", "#16171b");
  const litM = glow(color, q(0.9 * lit));
  const subM = ghostOnly ? xray("#ffd27a", 0.5) : subLit > 0.04 ? mat("glossy", "#ffe08a", { emissive: "#ffc23a", emissiveIntensity: q(0.4 + 1.2 * subLit), metalness: 0.6, roughness: 0.15 }) : chrome("#e6ebf1");
  const win: [number, number] = [15.5, 28.5];
  return (
    <group position={[DSLR.pivot[0], DSLR.pivot[1], 0]} rotation-z={mirrorAngle(up)}>
      {/* the hinge pin */}
      {!ghostOnly && <mesh rotation-x={Math.PI / 2} material={steel("#8d949e")} {...sh}><cylinderGeometry args={[1.1, 1.1, W + 8, 14]} /></mesh>}
      {/* the carrier frame on the back, open behind the half-silvered window */}
      <group position={[0, -1.7, 0]}>
        <mesh position={[win[0] / 2, 0, 0]} material={carrier} {...sh}><BevelGeometry args={[win[0], 2, W + 3]} /></mesh>
        <mesh position={[(win[1] + L) / 2, 0, 0]} material={carrier} {...sh}><BevelGeometry args={[L - win[1], 2, W + 3]} /></mesh>
        <mesh position={[(win[0] + win[1]) / 2, 0, (W + 3) / 2 - 4]} material={carrier}><BevelGeometry args={[win[1] - win[0], 2, 8]} /></mesh>
        <mesh position={[(win[0] + win[1]) / 2, 0, -(W + 3) / 2 + 4]} material={carrier}><BevelGeometry args={[win[1] - win[0], 2, 8]} /></mesh>
      </group>
      {/* the silvered glass, the half-silvered window in its centre */}
      <mesh position={[win[0] / 2, -0.35, 0]} material={silver}><boxGeometry args={[win[0], 0.9, W]} /></mesh>
      <mesh position={[(win[1] + L) / 2, -0.35, 0]} material={silver}><boxGeometry args={[L - win[1], 0.9, W]} /></mesh>
      <mesh position={[(win[0] + win[1]) / 2, -0.35, (W - 8) / 2 + 2]} material={silver}><boxGeometry args={[win[1] - win[0], 0.9, 8]} /></mesh>
      <mesh position={[(win[0] + win[1]) / 2, -0.35, -(W - 8) / 2 - 2]} material={silver}><boxGeometry args={[win[1] - win[0], 0.9, 8]} /></mesh>
      <mesh position={[(win[0] + win[1]) / 2, -0.35, 0]} material={ghostOnly ? silver : halfM}><boxGeometry args={[win[1] - win[0], 0.9, W - 16]} /></mesh>
      {lit > 0.04 && !ghostOnly && (
        <mesh position={[L / 2, 0.25, 0]} material={litM} userData={{ noClip: true }}><boxGeometry args={[L, 0.25, W]} /></mesh>
      )}
      {/* the sub-mirror on its own hinge on the back */}
      <group position={[DSLR.subAt, -2.9, 0]} rotation-z={subAngle(fold)}>
        {!ghostOnly && <mesh rotation-x={Math.PI / 2} material={steel("#8d949e")}><cylinderGeometry args={[0.7, 0.7, 22, 10]} /></mesh>}
        <mesh position={[DSLR.subL / 2, 0.6, 0]} material={ghostOnly ? carrier : mat("blackPlastic", "#16171b")} {...sh}><BevelGeometry args={[DSLR.subL, 1.2, 20]} /></mesh>
        {/* its mirror on the face toward the lens (local -y when deployed) */}
        <mesh position={[DSLR.subL / 2 + 0.3, -0.25, 0]} material={subM}><boxGeometry args={[DSLR.subL - 1, 0.6, 17]} /></mesh>
      </group>
    </group>
  );
};

/** The focal-plane shutter (curtains, frame, its motor block) and the image sensor on its board, in camera mm. */
const ShutterSensor: React.FC<{ first: number; second: number; curtainLit: number; expose: number; sensorLit: number; dpaf: number; f: number; image?: number; run?: number; glowK?: number }> = ({ first, second, curtainLit, expose, sensorLit, dpaf, f, image = 0, run = 0, glowK = 1 }) => {
  const { first: fy, second: sy, slit } = curtainBlades(first, second);
  const H = DSLR.apH, Wd = DSLR.apW;
  const frame = steel("#50555e");
  const blade1 = curtainLit > 0.04 ? mat("glossy", "#10242c", { emissive: DSLR.colors.first, emissiveIntensity: q(0.15 + 0.6 * curtainLit), roughness: 0.4 }) : mat("blackPlastic", "#121317");
  const blade2 = curtainLit > 0.04 ? mat("glossy", "#2c2010", { emissive: DSLR.colors.second, emissiveIntensity: q(0.15 + 0.6 * curtainLit), roughness: 0.4 }) : mat("blackPlastic", "#18191d");
  const lit = c01(sensorLit), ex = c01(expose);
  return (
    <group>
      {/* the shutter frame round the aperture (36 x 24), its motor and charge block below */}
      <mesh position={[5, H + 6, 0]} material={frame} {...sh}><BevelGeometry args={[4.6, 12, 2 * Wd + 12]} /></mesh>
      <mesh position={[5, -H - 6, 0]} material={frame} {...sh}><BevelGeometry args={[4.6, 12, 2 * Wd + 12]} /></mesh>
      <mesh position={[5, 0, Wd + 3]} material={frame}><BevelGeometry args={[4.6, 2 * H, 6]} /></mesh>
      <mesh position={[5, 0, -Wd - 3]} material={frame}><BevelGeometry args={[4.6, 2 * H, 6]} /></mesh>
      <mesh position={[4.2, -H - 15, -Wd + 4]} material={steel("#6a7079")} {...sh}><cylinderGeometry args={[3.2, 3.2, 6, 18]} /></mesh>
      {/* the blades: four per curtain, each a thin plate across the aperture */}
      {fy.map((y, i) => (
        <mesh key={`a${i}`} position={[DSLR.shutterX[1] - i * 0.22, y, 0]} material={blade1}><boxGeometry args={[0.18, 7.4, 2 * Wd + 2]} /></mesh>
      ))}
      {sy.map((y, i) => (
        <mesh key={`b${i}`} position={[DSLR.shutterX[0] + i * 0.22, y, 0]} material={blade2}><boxGeometry args={[0.18, 7.4, 2 * Wd + 2]} /></mesh>
      ))}
      {/* the image sensor: the silicon die in its package on the sensor board */}
      <mesh position={[-1.9, 0, 0]} material={mat("ceramic", "#2b2e36")} {...sh}><BevelGeometry args={[1.8, 2 * H + 14, 2 * Wd + 16]} /></mesh>
      <mesh position={[-0.6, 0, 0]} material={lit > 0.04 ? mat("siliconLit", undefined, { emissiveIntensity: q(0.25 + 0.9 * lit) }) : mat("silicon")}><boxGeometry args={[0.8, 2 * H, 2 * Wd]} /></mesh>
      <mesh position={[-4.6, -2, 0]} material={mat("pcb")} {...sh}><BevelGeometry args={[1.6, 2 * H + 26, 2 * Wd + 22]} /></mesh>
      <mesh position={[-5.8, -10, 6]} material={mat("blackPlastic")}><BevelGeometry args={[1.2, 9, 9]} /></mesh>
      {/* the picture the shutter exposes, on the sensor's face (the curtains in front hide what isn't uncovered) */}
      {image > 0.04 && (
        <mesh position={[-0.12, 0, 0]} rotation-y={Math.PI / 2}>
          <planeGeometry args={[2 * Wd, 2 * H]} />
          <meshBasicMaterial map={backTexture("sprint", run, 0, "", false)} toneMapped={false} transparent opacity={q(image, 20)} color={new THREE.Color(1, 1, 1).multiplyScalar(0.7 + 0.3 * ex)} />
        </mesh>
      )}
      {/* light painting the sensor through the open slit */}
      {ex > 0.04 && slit[1] - slit[0] > 0.3 && (
        <mesh position={[-0.05, (slit[0] + slit[1]) / 2, 0]} material={glow("#ffcf8a", q((image > 0.04 ? 0.1 : 0.4) * ex * glowK))} userData={{ noClip: true }}><boxGeometry args={[0.3, slit[1] - slit[0], 2 * Wd]} /></mesh>
      )}
      {/* the sensor's own focus boxes (Dual Pixel AF in Live View) */}
      {dpaf > 0.04 && [[0, 0], [-7, -9], [7, 9], [-7, 9], [7, -9]].map(([y, z], i) => (
        <group key={`d${i}`} position={[0.05, y!, z!]} rotation-y={Math.PI / 2}>
          <mesh material={glow(DSLR.colors.af, q(dpaf * (i === 0 ? 1 : 0.55 + 0.3 * Math.sin(f / 4 + i))))} userData={{ noClip: true }}><ringGeometry args={[2.1, 2.7, 4, 1, Math.PI / 4]} /></mesh>
        </group>
      ))}
    </group>
  );
};

export const DslrCamera: React.FC<Group & DslrProps & { children?: React.ReactNode }> = ({
  f = 0, hit, mirror = 0, sub, half = 0, mirrorLit = 0, mirrorColor, subLit = 0, afLit = 0, afPoints = 0,
  beam = 1, inBeam, finder, through, af, back, view, first = 0, second = 0, curtainLit = 0, expose = 0, sensorLit = 0, dpaf = 0,
  spring = 0, press = 0, topBars = 0, topAsk = false, topText = "", topLit = 1, backMode = "off", run = 0, focus = 0, backText = "", backAsk = false, backGlow = 0.8,
  ghost = 0, cut = true, pull = 0, ghostMirror, lens = true, beamStyle = "solid", sensorImage = 0, exposeGlow = 1, children, ...g
}) => {
  const S = DSLR.S;
  const up = c01(mirror), fold = sub === undefined ? up : c01(sub);
  const down = 1 - up;
  // where the light goes: up into the finder when the mirror is down, straight back when it's up
  const kFinder = finder ?? beam * Math.pow(down, 1.4);
  const kThrough = through ?? beam * Math.pow(down, 1.4) * 0.7;
  const kAf = af ?? beam * Math.pow(down, 1.4) * (1 - fold) * 0.8;
  const kBack = back ?? beam * Math.pow(up, 2);
  const kView = view ?? kFinder;
  const pk = punch(f, hit);

  const body = useMemo(() => ({
    mid: extrudeZ((() => {
      const s = rounded(OUTLINE, 2.2) as THREE.Shape;
      for (const h of HOLES) s.holes.push(rounded(h, 4, new THREE.Path()));
      return s;
    })(), -DSLR.humpW, 12),
    far: extrudeZ(rounded(SHOULDER, 5) as THREE.Shape, -DSLR.halfW, -DSLR.humpW + 0.5, 3),
    ghostHump: extrudeZ(rounded(HUMP_SOLID, 4) as THREE.Shape, 0, DSLR.humpW, 1.5),
    ghostShoulder: extrudeZ(rounded(SHOULDER, 5) as THREE.Shape, DSLR.humpW - 0.5, DSLR.halfW, 3),
    prism: extrudeZ(rounded(PRISM, 0.8) as THREE.Shape, -16, 16, 0.6),
    grip: extrudeZ(rounded([[44, -60], [57, -52], [60, -10], [56, 24], [44, 30]], 6) as THREE.Shape, -DSLR.halfW + 2, -30, 4),
    vgrip: extrudeZ(rounded([[44, -108], [56, -104], [58, -84], [52, -72], [44, -70]], 5) as THREE.Shape, -DSLR.halfW + 2, -26, 4),
    lensBody: latheX([[27, 44], [30.5, 44], [30.5, 48.5], [34, 48.5], [34.5, 60], [36.6, 61], [36.6, 81], [37.2, 82], [37.2, 95.5], [35.5, 98], [30, 98], [30, 93], [28.6, 61], [27, 48.5]], 72),
    mount: latheX([[24.5, 41.5], [29.5, 41.5], [29.5, 44], [24.5, 44]], 64),
  }), []);

  const paint = plastic("#1b1c20");
  const inner = rubber("#0c0d10");
  const ghostM = xray("#9fd8ff", q(0.45 * ghost, 20));
  const eyeLit = c01(kView);
  const springA = mirrorPoint(up, 7, -2.5), springB: P2 = [1.5, -6];
  const sdx = springA[0] - springB[0], sdy = springA[1] - springB[1], sL = Math.hypot(sdx, sdy);
  const trem = spring > 0.04 ? Math.sin(f * 2.3) * 0.25 * spring : 0;
  const pullK = c01(pull);
  const pulled = pullK > 0.001;

  const shutter = (
    <ShutterSensor first={first} second={second} curtainLit={curtainLit} expose={expose} sensorLit={sensorLit} dpaf={dpaf} f={f} image={sensorImage} run={run} glowK={exposeGlow} />
  );

  const inside = (
    <group>
      {/* the body, the solid far shoulder beyond the hump */}
      <mesh geometry={body.mid} material={paint} {...sh} />
      <mesh geometry={body.far} material={paint} {...sh} />
      {/* the hand grip and the vertical grip's grip, rubber over the body */}
      <mesh geometry={body.grip} material={rubber("#1a1b1e")} {...sh} />
      <mesh geometry={body.vgrip} material={rubber("#1a1b1e")} {...sh} />
      {/* the mirror box's matte black lining (the far wall, the floor), the AF module's window, the screen's frame */}
      <mesh position={[18.5, -3.5, -DSLR.humpW + 1.2]} material={inner} receiveShadow><boxGeometry args={[51, 45, 1.2]} /></mesh>
      {Array.from({ length: 7 }, (_, i) => (
        <mesh key={`rib${i}`} position={[12 + i * 4.6, -3.5, -DSLR.humpW + 2]} material={inner}><boxGeometry args={[0.8, 43, 0.9]} /></mesh>
      ))}
      <mesh position={[22, -26.6, -2]} material={inner}><boxGeometry args={[8, 1.2, 2 * DSLR.humpW - 6]} /></mesh>
      {/* the AF module under the floor: housing, field lens, the sensor with its line arrays */}
      <group>
        <mesh position={[14.5, -34.5, -2]} material={mat("blackPlastic", "#22242a")} {...sh}><BevelGeometry args={[18, 6, 30]} /></mesh>
        <mesh position={[11, -27.8, -2]} material={glass("#cfe8ff", { opacity: 0.5 })}><boxGeometry args={[11, 1.4, 16]} /></mesh>
        <mesh position={[11, DSLR.afY, -2]} material={afLit > 0.04 ? glow(DSLR.colors.af, q(0.35 + 0.65 * afLit)) : mat("silicon")}><boxGeometry args={[12, 0.8, 14]} /></mesh>
        {afPoints > 0.04 && Array.from({ length: 9 }, (_, i) => {
          const on = 0.5 + 0.5 * Math.sin(f * 0.9 + i * 2.1);
          return <mesh key={`ap${i}`} position={[6.5 + (i % 3) * 4.5, DSLR.afY + 0.7, -2 - 5 + Math.floor(i / 3) * 5]} material={glow("#eaff9a", q(afPoints * (0.3 + 0.7 * on)))} userData={{ noClip: true }}><sphereGeometry args={[0.9, 10, 8]} /></mesh>;
        })}
      </group>
      {/* the focusing screen */}
      <mesh position={[24, DSLR.screenY + 0.75, -2]} material={glass("#e4eef6", { opacity: 0.55 })}><boxGeometry args={[36, 1.5, 34]} /></mesh>
      {/* the pentaprism and its silvered faces */}
      <mesh geometry={body.prism} material={glass("#bfe2ff", { opacity: 0.42 })} />
      <mesh position={[26, 34.8, 0]} rotation-z={Math.atan2(24.5, -10)} material={chrome("#c9d3de")}><boxGeometry args={[26.4, 0.5, 31]} /></mesh>
      {/* the eyepiece: its barrel, three lenses, the eyecup outside the back */}
      <mesh position={[-14, DSLR.eyeY, 0]} rotation-z={Math.PI / 2} material={mat("blackPlastic", "#15161a")}><cylinderGeometry args={[6.6, 6.6, 30, 28, 1, true]} /></mesh>
      {[-4, -13, -22].map((x, i) => (
        <mesh key={`ep${i}`} position={[x, DSLR.eyeY, 0]} scale={[i === 2 ? 1.6 : 1.2, 5.6, 5.6]} material={i === 2 && eyeLit > 0.04 ? glow("#fff2cc", q(0.25 + 0.75 * eyeLit)) : glass("#d4ecff", { opacity: 0.45 })}>
          <sphereGeometry args={[1, 24, 16]} />
        </mesh>
      ))}
      <mesh position={[-34.5, DSLR.eyeY, 0]} rotation-z={Math.PI / 2} material={rubber("#141417")} {...sh}><cylinderGeometry args={[11, 10, 9, 32, 1, true]} /></mesh>
      <mesh position={[-34.5, DSLR.eyeY, 0]} rotation-z={Math.PI / 2} material={rubber("#141417")}><torusGeometry args={[10.5, 1.6, 10, 32]} /></mesh>
      {/* the return spring from the mirror's carrier down to the box wall */}
      <group position={[springB[0], springB[1], -DSLR.mirrorW / 2 - 4]} rotation-z={Math.atan2(sdy, sdx) - Math.PI / 2 + trem * 0.1}>
        {Array.from({ length: 9 }, (_, i) => (
          <mesh key={`sp${i}`} position={[0, (i + 0.5) * (sL / 9), 0]} rotation-x={Math.PI / 2} material={spring > 0.04 ? glow(DSLR.colors.warn, q(0.35 + 0.65 * spring)) : steel("#b0b6be")}>
            <torusGeometry args={[1.4, 0.35, 6, 14]} />
          </mesh>
        ))}
      </group>
      {/* the mirrors (both), and a faint ghost of the main mirror swinging */}
      <group position={[0, trem, 0]}><Mirrors up={up} fold={fold} half={half} lit={mirrorLit} subLit={subLit} color={mirrorColor} /></group>
      {ghostMirror !== undefined && <group userData={{ noClip: true }}><Mirrors up={ghostMirror} fold={ghostMirror} half={0} lit={0} subLit={0} ghostOnly /></group>}
      {/* the shutter and sensor in place */}
      {!pulled && shutter}
      {/* electronics behind the sensor and the battery in the grip */}
      <mesh position={[-18.5, -24, -6]} material={mat("pcb")} {...sh}><BevelGeometry args={[2, 86, 40]} /></mesh>
      <mesh position={[-16.5, -10, -6]} material={mat("ceramic")}><BevelGeometry args={[2.2, 14, 14]} /></mesh>
      <mesh position={[-16.5, -40, -10]} material={mat("blackPlastic")}><BevelGeometry args={[2.2, 10, 18]} /></mesh>
      <mesh position={[7, -90, -6]} material={mat("battery", "#2d3039")} {...sh}><BevelGeometry args={[54, 24, 40]} /></mesh>
      <mesh position={[33.5, -90, -6]} material={copper("#d9b36a")}><boxGeometry args={[1, 8, 20]} /></mesh>
      {/* the mount on the body */}
      <mesh geometry={body.mount} material={chrome("#d3d8de")} {...sh} />
      {/* the lens: its barrel and focus ring, five glass groups */}
      {lens && (
        <group>
          <mesh geometry={body.lensBody} material={mat("blackPlastic", "#17181c", { roughness: 0.5 })} {...sh} />
          {Array.from({ length: 40 }, (_, i) => {
            const a = (i / 40) * Math.PI * 2;
            return <mesh key={`rg${i}`} position={[71, Math.cos(a) * 37, Math.sin(a) * 37]} rotation-x={-a} material={rubber("#202125")}><boxGeometry args={[19, 1.2, 1.6]} /></mesh>;
          })}
          <mesh position={[51.5, 0, 0]} rotation-z={Math.PI / 2} material={chrome("#c8cdd4")}><cylinderGeometry args={[29.2, 29.2, 1.5, 48, 1, true]} /></mesh>
          {[[52, 3, 21], [64, 4.2, 24], [73, 3.4, 25.5], [86, 4.2, 27], [94, 5, 28.8]].map(([x, t, r], i) => (
            <mesh key={`le${i}`} position={[x!, 0, 0]} scale={[t!, r!, r!]} material={glass(i === 4 ? "#bfd9ff" : "#d6f0ff", { opacity: 0.4 })}><sphereGeometry args={[1, 32, 18]} /></mesh>
          ))}
        </group>
      )}
    </group>
  );

  return (
    <group {...g}>
      <group position={[0, -DSLR.bottom * S, 0]} scale={S * (1 + 0.025 * pk)}>
        {cut ? <Cutaway normal={[0, 0, -1]} from={0} to={0} start={0} dur={1} cap="#3e434c">{inside}</Cutaway> : inside}
        {/* the near half, a ghost */}
        {cut && ghost > 0.02 && (
          <group userData={{ noClip: true }}>
            <mesh geometry={body.ghostHump} material={ghostM} />
            <mesh geometry={body.ghostShoulder} material={ghostM} />
          </group>
        )}
        {/* the right shoulder: the top LCD, the shutter button and the main dial (whole, over the ghost) */}
        <mesh position={[-4, DSLR.top + 0.6, -49]} rotation-x={-Math.PI / 2}>
          <planeGeometry args={[30, 24]} />
          <meshBasicMaterial map={topTexture(topBars, topAsk, topText, topLit)} toneMapped={false} />
        </mesh>
        <mesh position={[-4, DSLR.top + 0.2, -49]} material={mat("blackPlastic", "#101114")}><BevelGeometry args={[33, 0.8, 27]} /></mesh>
        <group position={[38, DSLR.top + 1.5 - 1.4 * c01(press), -56]}>
          <mesh material={chrome("#c9ced5")} {...sh}><cylinderGeometry args={[5.2, 5.4, 1.6, 28]} /></mesh>
          <mesh position={[0, 1.2, 0]} material={press > 0.05 ? glow(DSLR.colors.warn, q(0.4 + 0.6 * press)) : mat("blackPlastic", "#1d1e22", { roughness: 0.3 })}><cylinderGeometry args={[4, 4.4, 1.6, 28]} /></mesh>
        </group>
        <mesh position={[24, DSLR.top + 1.2, -64]} material={rubber("#1c1d21")} {...sh}><cylinderGeometry args={[8, 8, 4.5, 36]} /></mesh>
        {/* the back screen (whole) */}
        <group position={[DSLR.back - 0.9, -11, -38]}>
          <mesh position={[0.4, 0, 0]} material={mat("blackPlastic", "#0f1013")}><BevelGeometry args={[1.4, 54, 70]} /></mesh>
          <mesh position={[-0.4, 0, 0]} rotation-y={-Math.PI / 2}>
            <planeGeometry args={[64, 48]} />
            <meshBasicMaterial map={backTexture(backMode, run, focus, backText, backAsk)} toneMapped={false} color={backMode === "off" ? "#ffffff" : new THREE.Color(1, 1, 1).multiplyScalar(0.55 + 0.6 * c01(backGlow))} />
          </mesh>
          {backMode !== "off" && backGlow > 0.05 && (
            <mesh position={[-1.5, 0, 0]} rotation-y={-Math.PI / 2} material={glow("#8fc6ff", q(0.12 * backGlow, 20))} userData={{ noClip: true }}><planeGeometry args={[76, 58]} /></mesh>
          )}
        </group>
        {/* the eyepiece's view: a glow at the eyecup when the picture reaches it */}
        {eyeLit > 0.03 && (
          <mesh position={[-40, DSLR.eyeY, 0]} rotation-y={-Math.PI / 2} material={glow("#fff0c2", q(0.75 * eyeLit))} userData={{ noClip: true }}><circleGeometry args={[7.5, 32]} /></mesh>
        )}
        {/* the light */}
        {beamStyle === "soft" ? (
          <group>
            {/* the finder path starts at the mirror (the lens's own shaft below carries the light in) */}
            <SoftBeam f={f} pts={FINDER_PATH} k={c01(kFinder)} color={DSLR.colors.beam} />
            <SoftBeam f={f} pts={[[140, 0], [DSLR.hitMain[0], 0]]} k={c01(inBeam ?? Math.max(kThrough, kBack, kFinder))} w={8} color={DSLR.colors.beam} />
            <SoftBeam f={f} pts={[DSLR.hitMain, DSLR.hitSub]} k={c01(kThrough)} w={5} color={DSLR.colors.through} z={0.5} />
            <SoftBeam f={f} pts={[DSLR.hitSub, [DSLR.hitSub[0], DSLR.afY + 1]]} k={c01(kAf)} w={5} color={DSLR.colors.af} z={0.5} />
            <SoftBeam f={f} pts={[DSLR.hitMain, [DSLR.shutterX[1] + 0.6, 0]]} k={c01(kBack)} w={8} color={DSLR.colors.beam} />
          </group>
        ) : (
          <group>
            <Beam pts={[[140, 0], [DSLR.lensFront, 0], ...FINDER_PATH]} k={c01(kFinder)} color={DSLR.colors.beam} />
            <Beam pts={[[140, 0], [DSLR.hitMain[0], 0]]} k={c01(inBeam ?? Math.max(kThrough, kBack, kFinder))} w={7} color={DSLR.colors.beam} />
            <Beam pts={[DSLR.hitMain, DSLR.hitSub]} k={c01(kThrough)} w={5} color={DSLR.colors.through} z={0.5} />
            <Beam pts={[DSLR.hitSub, [DSLR.hitSub[0], DSLR.afY + 1]]} k={c01(kAf)} w={5} color={DSLR.colors.af} z={0.5} />
            <Beam pts={[DSLR.hitMain, [DSLR.shutterX[1] + 0.6, 0]]} k={c01(kBack)} w={7} color={DSLR.colors.beam} />
          </group>
        )}
        {/* the shutter and sensor pulled out of the cut, turned to face the camera, whole */}
        {pulled && (
          <group position={[4 + 14 * pullK, 0, 70 * pullK]} rotation-y={-1.0 * pullK} scale={1 + 0.5 * pullK}>
            {shutter}
          </group>
        )}
        {children}
      </group>
    </group>
  );
};
