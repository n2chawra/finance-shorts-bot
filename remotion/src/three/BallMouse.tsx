// BallMouse (2026-12-24, for v-20261224-22, how Apple's ball mouse counts flashes of light): the beige one-button Apple
// mouse of the Lisa and the first Macintosh, in millimetres, built from the parts its makers name (Stanford, Making the
// Macintosh, Bill Lapson's "Lore of the Mice", 1982): a "photo-optical" mouse whose steel ball turns two steel shafts,
// held against them by a sprung idler wheel; each shaft carries a slotted encoder wheel that spins in a detector block
// between a small light and two sensors set a little out of step (so the order of their flashes gives the direction);
// a black ribcage holds it all on the base, the ball sits in a black ball-retainer ring, the board under the button
// carries the switch and the chips, the cable leaves through a grommet at the front. Also the costlier earlier mouse
// it had to beat (ball bearings, a contact disk read by brushes that wear away), eraser crumbs, a formica desk, an early
// Apple screen with an arrow cursor, and a hand that rests on the mouse.
//
// Frame (millimetres; `MOUSE.S` world units per mm, `mousePt` converts): the mouse's front (button, cable) toward +x,
// up +y, its width along z, the desk at y = 0. Shaft X (axis along z, on the ball's +x side) turns when the mouse moves
// along x (forward/back); shaft Z (axis along x, on the ball's -z side) turns when it moves along z (side to side).
// The idler presses from the opposite diagonal (-x, +z).
//
//   `BallMouse`      the mouse (props below)
//   `EncoderWheel`   a slotted encoder wheel alone (its own frame: axis along z, centred on the origin)
//   `Detector`       a detector block alone (wheel frame: the wheel's axis along z at the origin), light + two sensors
//   `LabMouse`       the costly earlier mouse (ball bearings, contact disks and brushes; `wear` rubs them away)
//   `ContactDisk`    one of its contact disks with its two brushes, alone
//   `EraserCrumbs`   pink eraser crumbs (`k` 0..1 how many have arrived)
//   `FormicaDesk`    the place: a formica desk top with a sheet of paper, a pencil and an eraser
//   `AppleScreen`    an early Apple screen: beige case, a grey desktop with a menu bar and a window, the arrow cursor
//   `MouseHand`      a right hand cupping the mouse (`ghost` turns it into an outline)
//   `PaperSheet`, `FreeCord`, `cordPoints`   a sheet of notes or the layout sketch; a cord through points
//   `MOUSE`, `mousePt`, `mousePart`, `labPart`, `rollMouse`, `slotOpen`, `sensorOpen`, `flashCount`   layout and arithmetic
// Pure functions of their props: no clocks, no Math.random (seeded `rnd` only). No figures or lettering drawn here.
import React from "react";
import * as THREE from "three";
import { rnd, type V3 } from "./core";
import { glow, mat, xray } from "./Proc";
import { BevelGeometry, bevelExtrude } from "./Bevel";
import { brushedAluminium, chrome, copper, finish, plastic, rubber, steel } from "./materials";
import { canvasTexture, pcbTexture } from "./textures";
import { punch } from "./Turbofan";

type Group = React.JSX.IntrinsicElements["group"];
type P2 = [number, number];
const TAU = Math.PI * 2;
const c01 = (x: number) => Math.min(1, Math.max(0, x));
const q = (x: number, n = 10) => Math.round(c01(x) * n) / n;
const sh = { castShadow: true, receiveShadow: true } as const;

// ---------------------------------------------------------------------------------------------------------------
// layout (millimetres)

const L = 112, W = 62, H = 36, FOOT = 1.5;
const BALL_R = 11;
const BALL: V3 = [-6, BALL_R, 0];
const SHAFT_R = 1.5;
const WHEEL_R = 6.2;
const SLOTS = 18;
const PITCH = TAU / SLOTS;
/** the two sensors' angular spacing round the wheel: one and a quarter slot pitches, so they are a quarter out of step */
const SENSOR_GAP = 1.25 * PITCH;

export const MOUSE = {
  /** world units per millimetre */
  S: 0.04,
  /** length (x, front at +x), width (z), the shell's highest point, the feet */
  L, W, H, foot: FOOT,
  /** the ball's centre and radius */
  ball: BALL, ballR: BALL_R,
  /** shaft X: axis along z at x, from z0 to z1, its wheel at zw; shaft Z: axis along x at z, from x0 to x1, its wheel
   * at xw; both at the ball's centre height */
  shaftR: SHAFT_R,
  shaftX: { x: BALL[0] + BALL_R + SHAFT_R, z0: -5, z1: 25, zw: 20.5 },
  shaftZ: { z: -(BALL_R + SHAFT_R), x0: -33, x1: 0, xw: -27.5 },
  /** the encoder wheels: radius, slots, where the beams cross the slots (fraction of the radius), the sensors' spacing */
  wheelR: WHEEL_R, slots: SLOTS, beamAt: 0.72, sensorGap: SENSOR_GAP,
  /** the idler wheel: its radius and the unit direction it presses from */
  idlerR: 4, idlerDir: [-Math.SQRT1_2, 0, Math.SQRT1_2] as V3,
  /** where the button starts (x), the board (x, z ranges, bottom, thickness), the switch under the button */
  buttonX: 18, pcb: { x: [14, 50] as P2, z: [-25, 25] as P2, y: 5, t: 1.6 }, switchX: 40,
  /** the cable's exit at the front */
  cableAt: [56, 9, 0] as V3,
  colors: { shell: "#d9cdb1", button: "#cdbf9f", base: "#b9ab8c", rib: "#2a2c31", beam: "#ff5a3c", led: "#ff3b2f", litA: "#ffd36b", litB: "#7fe0ff", xr: "#ffd9a0", skin: "#c99272" },
} as const;

/** Mouse millimetres → world units (the mouse standing on the desk at y = 0, centred on the origin). */
export const mousePt = (x: number, y: number, z = 0): V3 => [x * MOUSE.S, y * MOUSE.S, z * MOUSE.S];

/** The shell's top height at x (mm): highest a little behind the middle, lower at the front where the button is. */
export const shellTop = (x: number) => {
  const u = c01((x + L / 2) / L);
  return FOOT + (H - FOOT) * (0.74 + 0.26 * Math.sin(Math.PI * (0.15 + 0.85 * u)));
};

/** Where a part is (mm) for labels and cameras: "ball", "shaftX", "shaftZ", "wheelX", "wheelZ", "beamX", "beamZ",
 * "ledX", "ledZ", "sensorX", "sensorZ", "idler", "spring", "pcb", "switch", "button", "cable", "retainer", "top". */
export function mousePart(name: string): V3 {
  const { shaftX: a, shaftZ: b } = MOUSE;
  const by = BALL[1] + MOUSE.beamAt * WHEEL_R;
  const d = MOUSE.idlerDir, ri = BALL_R + MOUSE.idlerR;
  switch (name) {
    case "ball": return BALL;
    case "shaftX": return [a.x, BALL[1], (a.z0 + a.z1) / 2];
    case "shaftZ": return [(b.x0 + b.x1) / 2, BALL[1], b.z];
    case "wheelX": return [a.x, BALL[1], a.zw];
    case "wheelZ": return [b.xw, BALL[1], b.z];
    case "beamX": return [a.x, by, a.zw];
    case "beamZ": return [b.xw, by, b.z];
    case "ledX": return [a.x, by, a.zw - 3];
    case "sensorX": return [a.x, by, a.zw + 3];
    case "ledZ": return [b.xw + 3, by, b.z];
    case "sensorZ": return [b.xw - 3, by, b.z];
    case "idler": return [BALL[0] + d[0] * ri, BALL[1], BALL[2] + d[2] * ri];
    case "spring": return [BALL[0] + d[0] * (ri + 8), BALL[1], BALL[2] + d[2] * (ri + 8)];
    case "pcb": return [32, MOUSE.pcb.y + 1, 0];
    case "switch": return [MOUSE.switchX, 9, 0];
    case "button": return [38, shellTop(38), 0];
    case "cable": return MOUSE.cableAt;
    case "retainer": return [BALL[0], FOOT, 0];
    default: return [0, H, 0];
  }
}

/** The roll for a travel of the mouse over the desk (mm along x and z): the ball's rotation (axis-angle, rolling
 * without slipping) and the two shafts' (and their wheels') angles. */
export function rollMouse(dx: number, dz: number): { axis: V3; angle: number; shaftX: number; shaftZ: number } {
  const wx = -dz / BALL_R, wz = dx / BALL_R;
  const angle = Math.hypot(wx, wz);
  return { axis: angle > 1e-9 ? [wx / angle, 0, wz / angle] : [0, 0, 1], angle, shaftX: dx / SHAFT_R, shaftZ: -dz / SHAFT_R };
}

/** How open a beam at the wheel's top is at that wheel angle (1 a slot in the beam, 0 a spoke). */
export function slotOpen(angle: number, slots: number = SLOTS): number {
  const ph = ((((angle * slots) / TAU) % 1) + 1) % 1;
  return ph > 0.14 && ph < 0.5 ? 1 : 0;
}

/** Whether sensor 0 (the one a turn of +angle reaches first) or sensor 1 sees light at that wheel angle. */
export const sensorOpen = (angle: number, which: 0 | 1) => slotOpen(angle + (which === 0 ? 1 : -1) * (SENSOR_GAP / 2));

/** How many flashes a wheel has let through after turning `angle` radians from rest. */
export const flashCount = (angle: number, slots: number = SLOTS) => Math.floor((Math.abs(angle) * slots) / TAU);

// ---------------------------------------------------------------------------------------------------------------
// caches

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

const shellPlastic = () => own("shell", () => finish(new THREE.MeshPhysicalMaterial({ color: MOUSE.colors.shell, roughness: 0.48, metalness: 0, clearcoat: 0.25, clearcoatRoughness: 0.5 }), "plastic"));
const buttonPlastic = () => own("button", () => finish(new THREE.MeshPhysicalMaterial({ color: MOUSE.colors.button, roughness: 0.4, metalness: 0, clearcoat: 0.3, clearcoatRoughness: 0.45 }), "plastic"));
const basePlastic = () => plastic(MOUSE.colors.base);
const ribPlastic = () => plastic(MOUSE.colors.rib);
const black = () => plastic("#141518", true);
/** the steel ball, with faint scuffs so its roll reads */
const ballSteel = () => own("ball", () => {
  const t = canvasTexture("ball-scuffs", 512, 256, (c) => {
    c.fillStyle = "#a9aeb5"; c.fillRect(0, 0, 512, 256);
    for (let i = 0; i < 90; i++) {
      c.fillStyle = i % 3 ? "rgba(60,64,70,0.55)" : "rgba(220,224,230,0.6)";
      const x = rnd("bs", i) * 512, y = 20 + rnd("bt", i) * 216, r = 1.5 + rnd("br", i) * 4;
      c.beginPath(); c.ellipse(x, y, r * 2.2, r, rnd("ba", i) * 3, 0, TAU); c.fill();
    }
  });
  return finish(new THREE.MeshPhysicalMaterial({ map: t, metalness: 1, roughness: 0.22 }), "metal");
});
const shaftSteel = () => steel("#b9bec6");
const wheelMetal = () => steel("#7d838c");
const nylon = () => plastic("#efeadf");

/** a see-through version of a surface (opacity snapped to tenths) */
const faded = (color: string, see: number) =>
  mat("white", color, { metalness: 0, roughness: 0.45, transparent: true, opacity: Math.max(0.05, 1 - 0.92 * q(see)), depthWrite: false });

/** An outer part: solid, or with `see` a faded copy under an x-ray rim. */
const Shell: React.FC<{ see: number; base: THREE.Material; color: string; geometry: THREE.BufferGeometry; position?: V3; xr?: string }> = ({
  see, base, color, geometry, position, xr = MOUSE.colors.xr,
}) => {
  const s = q(see);
  return (
    <group position={position}>
      <mesh geometry={geometry} material={s > 0 ? faded(color, s) : base} castShadow={s < 0.5} receiveShadow />
      {s > 0 && <mesh geometry={geometry} material={xray(xr, Math.round((0.35 + 0.5 * s) * 10) / 10)} userData={{ noClip: true }} />}
    </group>
  );
};

/** A highlight halo over a part (0 none .. 1 full): an x-ray copy a little larger. */
const Halo: React.FC<{ k?: number; geometry: THREE.BufferGeometry; color?: string; s?: number; position?: V3 }> = ({ k = 0, geometry, color = "#ffb340", s = 1.12, position }) =>
  k > 0.04 ? <mesh geometry={geometry} material={xray(color, q(k) * 1.6)} position={position} scale={s} userData={{ noClip: true }} /> : null;

/** A cylinder from a to b (mm). */
const Seg: React.FC<{ a: V3; b: V3; r: number; material: THREE.Material; seg?: number; r2?: number; cast?: boolean }> = ({ a, b, r, material, seg = 12, r2, cast = true }) => {
  const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const len = d.length() || 1e-4;
  const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  return (
    <mesh position={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]} quaternion={quat} material={material} castShadow={cast} receiveShadow={cast}>
      <cylinderGeometry args={[r2 ?? r, r, len, seg]} />
    </mesh>
  );
};

/** A bevelled box (mm). */
const BBox: React.FC<{ args: V3; position?: V3; material: THREE.Material; radius?: number; rotation?: V3 }> = ({ args, position, material, radius, rotation }) => (
  <mesh position={position} rotation={rotation} material={material} {...sh}><BevelGeometry args={args} radius={radius} /></mesh>
);

// ---------------------------------------------------------------------------------------------------------------
// geometry

/** The side profile (x-y) of the shell, counter-clockwise: flat bottom, rounded rear and front, the curved top. */
function shellOutline(): P2[] {
  const pts: P2[] = [];
  const x0 = -L / 2, x1 = L / 2, yb = FOOT + 0.8;
  const rf = 9, rr = 11, rb = 3;
  const arc = (cx: number, cy: number, r: number, a0: number, a1: number, n = 10) => {
    for (let i = 0; i <= n; i++) { const a = a0 + ((a1 - a0) * i) / n; pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); }
  };
  arc(x0 + rb, yb + rb, rb, Math.PI, Math.PI * 1.5, 4);
  arc(x1 - rb, yb + rb, rb, -Math.PI / 2, 0, 4);
  arc(x1 - rf, shellTop(x1 - rf) - rf, rf, 0, Math.PI / 2, 10);
  for (let i = 1; i < 40; i++) { const x = x1 - rf - ((L - rf - rr) * i) / 40; pts.push([x, shellTop(x)]); }
  arc(x0 + rr, shellTop(x0 + rr) - rr, rr, Math.PI / 2, Math.PI, 10);
  return pts;
}

const shellGeo = () => geo("shell", () => {
  const s = new THREE.Shape(shellOutline().map(([x, y]) => new THREE.Vector2(x, y)));
  return bevelExtrude(s, W, 7, 6, 48);
});

/** The button: the top band of the shell from MOUSE.buttonX to the front, 3.2 mm thick, a hair proud of the shell. */
const buttonGeo = () => geo("button", () => {
  const out = shellOutline();
  const n = out.length;
  const norm = (i: number): P2 => {
    const a = out[(i - 1 + n) % n]!, b = out[(i + 1) % n]!;
    const tx = b[0] - a[0], ty = b[1] - a[1], l = Math.hypot(tx, ty) || 1;
    return [ty / l, -tx / l]; // outward for a counter-clockwise outline
  };
  const idx = out.map((_, i) => i).filter((i) => out[i]![0] >= MOUSE.buttonX && out[i]![1] > 17);
  const outer = idx.map((i) => { const p = out[i]!, m = norm(i); return [p[0] + 0.5 * m[0], p[1] + 0.5 * m[1]] as P2; });
  const inner = idx.map((i) => { const p = out[i]!, m = norm(i); return [p[0] - 2.8 * m[0], p[1] - 2.8 * m[1]] as P2; }).reverse();
  const s = new THREE.Shape([...outer, ...inner].map(([x, y]) => new THREE.Vector2(x, y)));
  return bevelExtrude(s, W - 9, 1.2, 3, 24);
});

/** The base pan with the hole for the ball (its top at y = 0 of its own frame, 2.6 mm thick downward). */
const baseGeo = () => geo("base", () => {
  const s = new THREE.Shape();
  const x0 = -L / 2 + 2, x1 = L / 2 - 2, z0 = -W / 2 + 2, z1 = W / 2 - 2, r = 7;
  s.moveTo(x0 + r, z0); s.lineTo(x1 - r, z0); s.quadraticCurveTo(x1, z0, x1, z0 + r); s.lineTo(x1, z1 - r);
  s.quadraticCurveTo(x1, z1, x1 - r, z1); s.lineTo(x0 + r, z1); s.quadraticCurveTo(x0, z1, x0, z1 - r); s.lineTo(x0, z0 + r);
  s.quadraticCurveTo(x0, z0, x0 + r, z0);
  const hole = new THREE.Path();
  hole.absarc(BALL[0], BALL[2], BALL_R + 0.9, 0, TAU, true);
  s.holes.push(hole);
  const g = bevelExtrude(s, 2.6, 0.5, 2, 40);
  g.rotateX(Math.PI / 2); // shape x-y → x-z (z flips sign: the outline is symmetric in z, the ball's hole at z = 0)
  return g;
});

/** A slotted encoder wheel in its own frame: face in x-y, axis along z, `slots` radial windows near the rim. */
export function encoderGeometry(r = WHEEL_R, slots = SLOTS, t = 0.7): THREE.BufferGeometry {
  return geo(`enc${r}|${slots}|${t}`, () => {
    const s = new THREE.Shape();
    s.absarc(0, 0, r, 0, TAU, false);
    const ri = r * 0.5, ro = r * 0.9, p = TAU / slots;
    for (let i = 0; i < slots; i++) {
      // window i spans [π/2 + i p - 0.5 p, π/2 + i p - 0.14 p] at rest
      const a0 = Math.PI / 2 + i * p - 0.14 * p, a1 = a0 - 0.36 * p;
      const hole = new THREE.Path();
      hole.moveTo(ri * Math.cos(a0), ri * Math.sin(a0));
      hole.lineTo(ri * Math.cos(a1), ri * Math.sin(a1));
      hole.lineTo(ro * Math.cos(a1), ro * Math.sin(a1));
      hole.lineTo(ro * Math.cos(a0), ro * Math.sin(a0));
      hole.closePath();
      s.holes.push(hole);
    }
    const hub = new THREE.Path();
    hub.absarc(0, 0, SHAFT_R * 0.98, 0, TAU, true);
    s.holes.push(hub);
    return bevelExtrude(s, t, 0.12, 1, 36);
  });
}

/** The slotted encoder wheel (mm, axis along z, centred): the disk, its hub collar and a set screw. `angle` turns it. */
export const EncoderWheel: React.FC<Group & { angle?: number; r?: number; slots?: number; hi?: number }> = ({ angle = 0, r = WHEEL_R, slots = SLOTS, hi = 0, ...g }) => {
  const disk = encoderGeometry(r, slots);
  return (
    <group {...g}>
      <group rotation-z={angle}>
        <mesh geometry={disk} material={wheelMetal()} {...sh} />
        <mesh rotation-x={Math.PI / 2} position={[0, 0, -1.1]} material={brushedAluminium("#b8bcc3")} {...sh}><cylinderGeometry args={[SHAFT_R * 1.9, SHAFT_R * 1.9, 1.6, 20]} /></mesh>
        <mesh position={[0, SHAFT_R * 1.9, -1.1]} material={steel("#55595f")}><cylinderGeometry args={[0.45, 0.45, 0.8, 8]} /></mesh>
        <Halo k={hi} geometry={disk} s={1.08} />
      </group>
    </group>
  );
};

/** A shaft (mm, axis along z, from z0 to z1): a steel rod, thicker where it meets the ball, a flat mark so its turn reads. */
const Shaft: React.FC<{ z0: number; z1: number; contact: number; angle: number; hi?: number }> = ({ z0, z1, contact, angle, hi = 0 }) => {
  const len = z1 - z0;
  const rod = geo(`rod${len}`, () => new THREE.CylinderGeometry(SHAFT_R * 0.6, SHAFT_R * 0.6, len, 14).rotateX(Math.PI / 2));
  const mid = geo("rodmid", () => new THREE.CylinderGeometry(SHAFT_R, SHAFT_R, 12, 20).rotateX(Math.PI / 2));
  return (
    <group rotation-z={angle}>
      <mesh position={[0, 0, (z0 + z1) / 2]} geometry={rod} material={shaftSteel()} {...sh} />
      <mesh position={[0, 0, contact]} geometry={mid} material={shaftSteel()} {...sh} />
      <mesh position={[0, SHAFT_R * 0.92, contact]} material={steel("#5f646b")}><boxGeometry args={[0.5, 0.25, 11]} /></mesh>
      <Halo k={hi} geometry={mid} s={1.5} position={[0, 0, contact]} />
    </group>
  );
};

/** Where sensor 0 or 1 sits (mm, wheel frame: axis along z, the wheel's face at z = 0). */
export const sensorAt = (which: 0 | 1): V3 => {
  const rb = MOUSE.beamAt * WHEEL_R, a = Math.PI / 2 + (which === 0 ? -1 : 1) * (SENSOR_GAP / 2);
  return [rb * Math.cos(a), rb * Math.sin(a), 2.3];
};

/** The detector block round one wheel's top edge (mm, wheel frame: axis along z at the origin, the wheel's face at
 * z = 0): a black U housing over the rim, the small light (LED) at -z, two sensors side by side at +z set a little
 * out of step round the rim, and the beams. `angle` is the wheel's angle (it decides which sensor sees light); `beam`
 * 0..1 the light on; `see` 0..1 the housing see-through; `hiA` / `hiB` ring one sensor's window. */
export const Detector: React.FC<Group & { angle?: number; beam?: number; hi?: number; see?: number; hiA?: number; hiB?: number; flare?: number }> = ({
  angle = 0, beam = 0, hi = 0, see = 0, hiA = 0, hiB = 0, flare = 0, ...g
}) => {
  const by = MOUSE.beamAt * WHEEL_R;
  const housing = q(see) > 0 ? faded("#18191c", see) : black();
  const cols = [MOUSE.colors.litA, MOUSE.colors.litB];
  const his = [hiA, hiB];
  return (
    <group {...g}>
      {/* the two uprights and the bridge over the wheel's rim */}
      <BBox args={[6.4, 7.5, 1.8]} position={[0, by - 1.2, -3.3]} material={housing} radius={0.4} />
      <BBox args={[6.4, 7.5, 1.8]} position={[0, by - 1.2, 3.3]} material={housing} radius={0.4} />
      <BBox args={[6.4, 1.6, 8.4]} position={[0, by + 3.3, 0]} material={housing} radius={0.4} />
      {/* the light: a small red dome on the inner face of one upright */}
      <mesh position={[0, by, -2.35]} rotation-x={Math.PI / 2} material={beam > 0.05 ? glow(MOUSE.colors.led, q(0.5 + 0.5 * beam)) : mat("glass", "#ff8a7a")}>
        <sphereGeometry args={[1.1, 16, 10, 0, TAU, 0, Math.PI / 2]} />
      </mesh>
      {([0, 1] as const).map((w) => {
        const [x, y] = sensorAt(w);
        const lit = beam * sensorOpen(angle, w);
        return (
          <group key={w}>
            <BBox args={[1.9, 1.9, 0.6]} position={[x, y, 2.3]} material={plastic("#1d2433", true)} radius={0.2} />
            <mesh position={[x, y, 1.98]} rotation-y={Math.PI} material={lit > 0.05 ? glow(cols[w]!, q(0.45 + 0.55 * lit)) : mat("glass", "#3d5068")}><planeGeometry args={[1.1, 1.1]} /></mesh>
            {his[w]! > 0.04 && <mesh position={[x, y, 1.9]} rotation-y={Math.PI} material={glow(cols[w]!, q(0.6 * his[w]!))}><ringGeometry args={[0.9, 1.25, 20]} /></mesh>}
            {beam > 0.05 && <Seg a={[0, by, -2.2]} b={[x, y, -0.45]} r={0.32} material={glow(MOUSE.colors.beam, q(0.3 + 0.4 * beam))} cast={false} />}
            {lit > 0.05 && <Seg a={[x, y, -0.45]} b={[x, y, 2.0]} r={0.36} material={glow(MOUSE.colors.beam, q(0.4 + 0.6 * lit))} cast={false} />}
            {lit > 0.05 && <mesh position={[x, y, 1.9]} rotation-y={Math.PI} material={glow(cols[w]!, q(0.35 * lit))}><circleGeometry args={[1.5, 20]} /></mesh>}
            {/* flare: a bright burst round the sensor on each flash, big enough to read from a medium shot */}
            {flare > 0.04 && lit > 0.05 && <mesh position={[x, y, 2.6]} material={xray(cols[w]!, q(Math.min(1, flare) * lit) * 2)} userData={{ noClip: true }}><sphereGeometry args={[1.6 + 2.2 * Math.min(2, flare), 20, 14]} /></mesh>}
            {flare > 0.04 && lit > 0.05 && <mesh position={[x, y, 2.7]} material={glow(cols[w]!, q(0.6 + 0.4 * lit))} userData={{ noClip: true }}><sphereGeometry args={[0.6 + 0.6 * Math.min(2, flare), 14, 10]} /></mesh>}
          </group>
        );
      })}
      {/* the leads down to the board */}
      {[-3.3, 3.3].map((z) => [-1.6, 1.6].map((x) => <Seg key={`${z}${x}`} a={[x, by - 5, z]} b={[x, -BALL_R + 5.2, z]} r={0.2} material={copper("#c9a066")} seg={5} cast={false} />))}
      <Halo k={hi} geometry={geo("dethalo", () => new THREE.BoxGeometry(6.8, 9, 9))} position={[0, by, 0]} s={1.05} />
    </group>
  );
};

// ---------------------------------------------------------------------------------------------------------------
// the mouse

export type BallMouseProps = Group & {
  /** 0..1 the shell, button and base turn see-through */
  see?: number;
  /** 0..1 the parts lift apart in layers (shell and button highest) */
  explode?: number;
  /** the mouse's travel over the desk since rest (mm along x and z): turns the ball, both shafts and wheels */
  travel?: [number, number];
  /** 0..1 the lights on (beams through the slots) */
  beam?: number;
  /** 0..1 the button pressed */
  press?: number;
  /** 0..1 the idler's spring pushes in (1: the idler wheel snug on the ball) */
  idler?: number;
  /** 0..1 how far the ball has dropped into its socket from above (1 seated; for a build-up) */
  seat?: number;
  /** highlights 0..1 on parts */
  hi?: Partial<Record<"ball" | "shaftX" | "shaftZ" | "wheelX" | "wheelZ" | "detX" | "detZ" | "idler" | "spring" | "pcb" | "switch", number>>;
  /** draw the cable */
  cable?: boolean;
  /** hide the shell, button, base and feet (the works alone) */
  works?: boolean;
  /** 0..1 the shell and button alone lift off (mm above, `openBy`), the works staying on the base */
  open?: number;
  openBy?: number;
  /** the detector blocks' own see-through (default: half of `see`) */
  detSee?: number;
  /** frame(s) of the spoken word(s) the mouse reacts on (a small punch of scale; needs `f`) */
  hit?: number | number[];
  f?: number;
  /** 0..2 each flash bursts round its sensor (1 reads from a close shot, 2 from a medium one) */
  flare?: number;
};

/** The Apple ball mouse (world units; its own millimetre frame scaled by MOUSE.S). */
export const BallMouse: React.FC<BallMouseProps> = ({
  see = 0, explode = 0, travel = [0, 0], beam = 0, press = 0, idler = 1, seat = 1, hi = {}, cable = true, works = false, open = 0, openBy = 60, detSee, hit, f = 0, flare = 0, ...g
}) => {
  const pk = 1 + 0.018 * punch(f, hit);
  const e = c01(explode);
  const up = openBy * c01(open);
  const ds = detSee ?? see * 0.5;
  const lift = (mm: number): V3 => [0, mm * e, 0];
  const roll = rollMouse(travel[0], travel[1]);
  const ballQ = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(...roll.axis), roll.angle);
  const { shaftX: a, shaftZ: b } = MOUSE;
  const d = MOUSE.idlerDir;
  const ri = BALL_R + MOUSE.idlerR + (1 - c01(idler)) * 1.6;
  const idlerAt: V3 = [BALL[0] + d[0] * ri, BALL[1], BALL[2] + d[2] * ri];
  const idlerAngle = roll.angle * (BALL_R / MOUSE.idlerR);
  const springFrom: V3 = [idlerAt[0] + d[0] * 2.6, BALL[1], idlerAt[2] + d[2] * 2.6];
  const springLen = 9.5 - 1.6 * (1 - q(idler));
  const springGeo = geo(`spring${q(idler)}`, () => {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 160; i++) { const t = i / 160, an = t * TAU * 7; pts.push(new THREE.Vector3(1.3 * Math.cos(an), t * springLen, 1.3 * Math.sin(an))); }
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 220, 0.22, 6, false);
  });
  const springQ = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(d[0], 0, d[2]));
  const seatD = BALL_R + MOUSE.idlerR + 2.6 + 9.5 + 2;
  const seatEnd: V3 = [BALL[0] + d[0] * seatD, 8.5, BALL[2] + d[2] * seatD];
  const sx = MOUSE.switchX, pc = MOUSE.pcb;
  const ballY = BALL[1] + 30 * e + (1 - c01(seat)) * 40;
  return (
    <group {...g}>
      <group scale={MOUSE.S * pk}>
        {/* ---- outside: shell, button, base pan, retainer ring, feet */}
        {!works && (
          <group>
            <Shell see={see} base={shellPlastic()} color={MOUSE.colors.shell} geometry={shellGeo()} position={[0, 55 * e + up, 0]} />
            <Shell see={see} base={buttonPlastic()} color={MOUSE.colors.button} geometry={buttonGeo()} position={[0, 70 * e + up * 1.15 - 0.9 * c01(press), 0]} />
            <Shell see={see * 0.85} base={basePlastic()} color={MOUSE.colors.base} geometry={baseGeo()} position={[0, FOOT + 1.3, 0]} />
            {[[-44, -22], [-44, 22], [44, -22], [44, 22]].map(([x, z], i) => (
              <mesh key={i} position={[x!, FOOT / 2, z!]} material={rubber("#2c2b2a")} {...sh}><cylinderGeometry args={[3.2, 3.4, FOOT, 18]} /></mesh>
            ))}
            <mesh position={[BALL[0], FOOT + 0.3, BALL[2]]} rotation-x={Math.PI / 2} material={black()} {...sh}><torusGeometry args={[BALL_R + 3.2, 2.1, 10, 48]} /></mesh>
            {[0, Math.PI].map((an, i) => (
              <BBox key={i} args={[3, 1.4, 4.5]} position={[BALL[0] + (BALL_R + 6.4) * Math.cos(an), FOOT + 0.4, (BALL_R + 6.4) * Math.sin(an)]} material={black()} radius={0.4} />
            ))}
          </group>
        )}

        {/* ---- the ribcage: a black frame on the base round the ball, and the posts that hold the shafts */}
        <group position={lift(8)}>
          <mesh position={[BALL[0], 4 + 1.5, BALL[2]]} material={ribPlastic()} {...sh}>
            <cylinderGeometry args={[BALL_R + 2.2, BALL_R + 2.2, 3, 40, 1, true]} />
          </mesh>
          {Array.from({ length: 6 }, (_, i) => {
            const an = Math.PI * (0.7 + i * 0.17);
            return <BBox key={i} args={[1.4, 5, 7]} position={[BALL[0] + (BALL_R + 6.5) * Math.sin(an), 6.5, (BALL_R + 6.5) * Math.cos(an)]} rotation={[0, an, 0]} material={ribPlastic()} radius={0.3} />;
          })}
          {[a.z0 + 1, a.z1 + 0.6, a.zw - 5.2].map((z, i) => <BBox key={`px${i}`} args={[4.2, BALL[1] - 3.5, 2.2]} position={[a.x, 4 + (BALL[1] - 3.5) / 2 - 1.4, z]} material={ribPlastic()} radius={0.4} />)}
          {[b.x0 - 0.6, b.x1 - 1, b.xw + 5.2].map((x, i) => <BBox key={`pz${i}`} args={[2.2, BALL[1] - 3.5, 4.2]} position={[x, 4 + (BALL[1] - 3.5) / 2 - 1.4, b.z]} material={ribPlastic()} radius={0.4} />)}
          <BBox args={[4.5, 9, 4.5]} position={seatEnd} rotation={[0, Math.PI / 4, 0]} material={ribPlastic()} radius={0.5} />
        </group>

        {/* ---- the steel ball */}
        <group position={[BALL[0], ballY, BALL[2]]}>
          <mesh quaternion={ballQ} material={ballSteel()} {...sh}><sphereGeometry args={[BALL_R, 48, 32]} /></mesh>
          <Halo k={hi.ball} geometry={geo("ballhalo", () => new THREE.SphereGeometry(BALL_R, 32, 20))} s={1.06} />
        </group>

        {/* ---- shaft X (axis z, the ball's +x side) with its wheel and detector */}
        <group position={[a.x, BALL[1] + 18 * e, 0]}>
          <Shaft z0={a.z0} z1={a.z1} contact={0} angle={roll.shaftX} hi={hi.shaftX} />
          <EncoderWheel position={[0, 0, a.zw]} angle={roll.shaftX} hi={hi.wheelX} />
          <Detector position={[0, 6 * e, a.zw]} angle={roll.shaftX} beam={beam} hi={hi.detX} see={ds} flare={flare} />
        </group>

        {/* ---- shaft Z (axis x, the ball's -z side): the same parts turned a quarter (local z = world -x) */}
        <group position={[0, BALL[1] + 18 * e, b.z]} rotation-y={-Math.PI / 2}>
          <Shaft z0={-b.x1} z1={-b.x0} contact={-BALL[0]} angle={roll.shaftZ} hi={hi.shaftZ} />
          <EncoderWheel position={[0, 0, -b.xw]} angle={roll.shaftZ} hi={hi.wheelZ} />
          <Detector position={[0, 6 * e, -b.xw]} angle={roll.shaftZ} beam={beam} hi={hi.detZ} see={ds} flare={flare} />
        </group>

        {/* ---- the idler: a white nylon wheel in its yoke, pushed onto the ball by a coil spring */}
        <group position={[idlerAt[0], idlerAt[1] + 22 * e, idlerAt[2]]} rotation-y={Math.PI / 4}>
          <group rotation-x={idlerAngle}>
            <mesh rotation-z={Math.PI / 2} material={nylon()} {...sh}><cylinderGeometry args={[MOUSE.idlerR, MOUSE.idlerR, 2.6, 28]} /></mesh>
            <mesh rotation-y={Math.PI / 2} position={[1.32, 0, 0]} material={plastic("#d8d2c4")}><ringGeometry args={[1, MOUSE.idlerR * 0.7, 6]} /></mesh>
          </group>
          <mesh rotation-z={Math.PI / 2} material={shaftSteel()} {...sh}><cylinderGeometry args={[0.6, 0.6, 6.4, 10]} /></mesh>
          {[-2.6, 2.6].map((x) => <BBox key={x} args={[0.9, 3.4, 5.6]} position={[x, 0, -1.6]} material={steel("#8c9198")} radius={0.2} />)}
          <Halo k={hi.idler} geometry={geo("idlerhalo", () => new THREE.CylinderGeometry(MOUSE.idlerR, MOUSE.idlerR, 2.6, 24).rotateZ(Math.PI / 2))} s={1.15} />
        </group>
        <group position={[springFrom[0], springFrom[1] + 22 * e, springFrom[2]]} quaternion={springQ}>
          <mesh geometry={springGeo} material={steel("#c5cad1")} {...sh} />
          <Halo k={hi.spring} geometry={springGeo} s={1.2} />
        </group>

        {/* ---- the board under the button: switch, chips, resistors, a capacitor, the cable's header */}
        <group position={lift(12)}>
          <mesh position={[(pc.x[0] + pc.x[1]) / 2, pc.y + pc.t / 2, 0]} material={own("pcb", () => finish(new THREE.MeshPhysicalMaterial({ map: pcbTexture("mouse-pcb", "map", "#1f5a3a", 512), roughness: 0.5, metalness: 0.1 }), "plastic"))} {...sh}>
            <BevelGeometry args={[pc.x[1] - pc.x[0], pc.t, pc.z[1] - pc.z[0]]} />
          </mesh>
          <Halo k={hi.pcb} geometry={geo("pcbhalo", () => new THREE.BoxGeometry(pc.x[1] - pc.x[0], pc.t, pc.z[1] - pc.z[0]))} position={[(pc.x[0] + pc.x[1]) / 2, pc.y + pc.t / 2, 0]} s={1.02} />
          {[[24, -11], [24, 11]].map(([x, z], i) => (
            <group key={i} position={[x!, pc.y + pc.t, z!]}>
              <BBox args={[9, 2.2, 5.2]} position={[0, 1.1, 0]} material={black()} radius={0.3} />
              {Array.from({ length: 8 }, (_, j) => [-1, 1].map((s) => (
                <mesh key={`${j}${s}`} position={[-3.5 + j, 0.5, s * 2.9]} material={steel("#cfd3d8")}><boxGeometry args={[0.4, 1, 0.5]} /></mesh>
              )))}
            </group>
          ))}
          {[-4, 0, 4].map((z, i) => <Seg key={i} a={[31, pc.y + pc.t + 0.9, z - 1.6]} b={[31, pc.y + pc.t + 0.9, z + 1.6]} r={0.7} material={plastic(["#c9a56b", "#b48a55", "#c9a56b"][i]!)} />)}
          <mesh position={[45, pc.y + pc.t + 2, -16]} material={plastic("#26355e", true)} {...sh}><cylinderGeometry args={[1.8, 1.8, 4, 16]} /></mesh>
          <group position={[sx, pc.y + pc.t, 0]}>
            <BBox args={[10, 5, 6]} position={[0, 2.5, 0]} material={plastic("#2b2f3a", true)} radius={0.5} />
            <mesh position={[0, 5.6 - 0.9 * c01(press), 0]} material={plastic("#e9e5da")}><cylinderGeometry args={[1, 1, 1.6, 12]} /></mesh>
            <Halo k={hi.switch} geometry={geo("swhalo", () => new THREE.BoxGeometry(10, 5, 6))} position={[0, 2.5, 0]} s={1.08} />
          </group>
          <BBox args={[5, 3.4, 10]} position={[49, pc.y + pc.t + 1.7, 0]} material={plastic("#e8e3d6")} radius={0.4} />
          <Seg a={[a.x, 5.6, a.zw]} b={[pc.x[0] + 1, pc.y + pc.t, 18]} r={0.35} material={plastic("#b23a2a")} seg={6} />
          <Seg a={[b.xw, 5.6, b.z]} b={[pc.x[0] + 1, pc.y + pc.t, -18]} r={0.35} material={plastic("#2a4ab2")} seg={6} />
          <Seg a={[49, pc.y + pc.t + 1.7, 0]} b={[L / 2 - 2, MOUSE.cableAt[1], 0]} r={0.9} material={plastic("#e8e3d6")} seg={8} />
        </group>
        {!works && <Seg a={[sx, pc.y + pc.t + 6.4 + 12 * e, 0]} b={[sx, shellTop(sx) - 2.6 + 70 * e + up * 1.15 - 0.9 * c01(press), 0]} r={1.1} material={faded(MOUSE.colors.button, see * 0.6)} />}

        {/* ---- the cable: a grommet at the front, then the cord running off over the desk */}
        {cable && (
          <group>
            <Seg a={[L / 2 - 2, MOUSE.cableAt[1], 0]} b={[L / 2 + 10, MOUSE.cableAt[1] - 1.2, 0]} r={2.6} r2={3.8} material={rubber("#c8bc9e")} seg={16} />
            <mesh material={rubber("#cfc3a5")} {...sh} geometry={geo("cord", () => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
              new THREE.Vector3(L / 2 + 9, MOUSE.cableAt[1] - 1.2, 0), new THREE.Vector3(L / 2 + 24, 4, 1), new THREE.Vector3(L / 2 + 50, 1.6, 10),
              new THREE.Vector3(L / 2 + 95, 1.6, 34), new THREE.Vector3(L / 2 + 150, 1.6, 48), new THREE.Vector3(L / 2 + 230, 1.6, 40),
            ]), 120, 1.7, 10, false))} />
          </group>
        )}
      </group>
    </group>
  );
};

/** Points along the mouse's cord (mm, the mouse's frame), t 0 at the grommet .. 1 at the far end. */
export const cordPt = (t: number): V3 => {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(L / 2 + 9, MOUSE.cableAt[1] - 1.2, 0), new THREE.Vector3(L / 2 + 24, 4, 1), new THREE.Vector3(L / 2 + 50, 1.6, 10),
    new THREE.Vector3(L / 2 + 95, 1.6, 34), new THREE.Vector3(L / 2 + 150, 1.6, 48), new THREE.Vector3(L / 2 + 230, 1.6, 40),
  ]);
  const p = curve.getPoint(c01(t));
  return [p.x, p.y + 1.8, p.z];
};

// ---------------------------------------------------------------------------------------------------------------
// the earlier mouse, crumbs, the desk, the screen, the hand

/** The costly earlier mouse (world units, the same millimetre frame and scale; front +x): a heavier, squarer grey body
 * on metal runners with three square buttons, its ball held by three ball bearings, and each axis read by a copper
 * contact disk with two brushes pressing on it. `see` opens the body, `wear` 0..1 rubs the brushes down to stubs and
 * dusts the disks, `angle` turns the disks, `jam` 0..1 packs crumbs round the ball, `ballTurn` turns the ball, `hiBrush`
 * lights the brushes. */
export const LabMouse: React.FC<Group & { see?: number; wear?: number; angle?: number; jam?: number; ballTurn?: number; hit?: number | number[]; f?: number; hiBrush?: number }> = ({ see = 0, wear = 0, angle = 0, jam = 0, ballTurn = 0, hit, f = 0, hiBrush = 0, ...g }) => {
  const pk = 1 + 0.02 * punch(f, hit);
  const body = geo("labbody", () => {
    const s = new THREE.Shape();
    const x0 = -58, x1 = 58, y0 = 3, y1 = 34, r = 8;
    s.moveTo(x0 + 3, y0); s.lineTo(x1 - 3, y0); s.quadraticCurveTo(x1, y0, x1, y0 + 3); s.lineTo(x1, y1 - r - 4);
    s.quadraticCurveTo(x1, y1 - 4, x1 - r, y1 - 4); s.lineTo(x0 + r + 6, y1); s.quadraticCurveTo(x0, y1, x0, y1 - r);
    s.lineTo(x0, y0 + 3); s.quadraticCurveTo(x0, y0, x0 + 3, y0);
    return bevelExtrude(s, 70, 4, 4, 24);
  });
  const ball = labPart("ball");
  return (
    <group {...g}>
      <group scale={MOUSE.S * pk}>
        <Shell see={see} base={own("labgrey", () => finish(new THREE.MeshPhysicalMaterial({ color: "#5b5f66", roughness: 0.55, metalness: 0.2 }), "paint"))} color="#5b5f66" geometry={body} xr="#9fd0ff" />
        {[-27, 27].map((z) => <BBox key={z} args={[100, 2.4, 5]} position={[0, 1.6, z]} material={brushedAluminium("#a9aeb5")} radius={0.6} />)}
        {[-16, 0, 16].map((z) => <BBox key={z} args={[16, 3, 13]} position={[38, 31, z]} material={plastic("#1d1f24", true)} radius={1} />)}
        <Seg a={[58, 12, 0]} b={[90, 2, 10]} r={1.8} material={rubber("#2b2c30")} />
        <mesh position={ball} rotation-z={ballTurn} material={steel("#8c9097")} {...sh}><sphereGeometry args={[12, 40, 28]} /></mesh>
        {[0, TAU / 3, (2 * TAU) / 3].map((an, i) => (
          <group key={i} position={[ball[0] + 12.4 * Math.cos(an), ball[1] + 6, 12.4 * Math.sin(an)]}>
            <mesh material={chrome()} {...sh}><sphereGeometry args={[2.6, 20, 14]} /></mesh>
            <mesh position={[0, 3.6, 0]} material={steel("#6d7279")}><cylinderGeometry args={[1.4, 1.4, 5, 10]} /></mesh>
          </group>
        ))}
        <ContactDisk position={labPart("diskX")} angle={angle} wear={wear} seed="x" hi={hiBrush} />
        <ContactDisk position={labPart("diskZ")} rotation-y={Math.PI / 2} angle={angle} wear={wear} seed="z" hi={hiBrush} />
        {c01(jam) > 0.05 && <EraserCrumbs k={jam} n={26} spread={[16, 6]} at={[ball[0], 1.5, 0]} seed="jam" mm />}
      </group>
    </group>
  );
};

/** One of the earlier mouse's contact disks (mm, axis along z, centred): a dark disk with twelve radial copper strips
 * on its face, its axle, and two copper brushes pressing on it from above. `wear` 0..1 rubs the brushes down to stubs and
 * sheds dust under them; `angle` turns the disk; `hi` lights the brushes. */
export const ContactDisk: React.FC<Group & { angle?: number; wear?: number; seed?: string; hi?: number; hit?: number | number[]; f?: number }> = ({ angle = 0, wear = 0, seed = "d", hi = 0, hit, f = 0, ...g }) => {
  const pk = 1 + 0.03 * punch(f, hit);
  const brushLen = 7 * (1 - 0.82 * c01(wear));
  const brush = hi > 0.04 ? glow("#ffb340", q(0.4 + 0.6 * hi)) : copper("#e0a868");
  return (
    <group {...g} scale={pk}>
      <group rotation-z={angle}>
        <mesh rotation-x={Math.PI / 2} material={plastic("#2d3a2e")} {...sh}><cylinderGeometry args={[9, 9, 1.6, 36]} /></mesh>
        {Array.from({ length: 12 }, (_, j) => (
          <mesh key={j} rotation-z={(j * TAU) / 12} position={[0, 0, 0.85]} material={copper()}><boxGeometry args={[1.4, 15, 0.2]} /></mesh>
        ))}
        <mesh rotation-x={Math.PI / 2} material={steel()}><cylinderGeometry args={[1.2, 1.2, 14, 10]} /></mesh>
      </group>
      {[-1.6, 1.6].map((x) => (
        <group key={x} position={[x, 9.5, 1.4]}>
          <mesh position={[0, -brushLen / 2 + 0.4, 0]} rotation-x={-0.25} material={brush} {...sh}><boxGeometry args={[1.2, brushLen, 0.5]} /></mesh>
          <BBox args={[2.4, 2.4, 2.4]} position={[0, 1.4, 0]} material={plastic("#202226")} radius={0.3} />
        </group>
      ))}
      {c01(wear) > 0.1 && Array.from({ length: 14 }, (_, j) => (
        <mesh key={`d${j}`} position={[(rnd(`dust${seed}`, j) - 0.5) * 12, -2 - rnd(`dusty${seed}`, j) * 8 * c01(wear), 1.5]} material={mat("clay", "#3b2a1e")}>
          <sphereGeometry args={[0.35 + 0.3 * rnd(`dr${seed}`, j), 6, 4]} />
        </mesh>
      ))}
    </group>
  );
};

/** Where the earlier mouse's parts are (mm, its own frame): "ball", "diskX", "diskZ", "brushes", "buttons", "tag". */
export function labPart(name: string): V3 {
  switch (name) {
    case "ball": return [-4, 12, 0];
    case "diskX": return [24, 16, -14];
    case "diskZ": return [-32, 16, 18];
    case "brushes": return [24, 25, -12.6];
    case "buttons": return [38, 33, 0];
    case "tag": return [80, 4, 10];
    default: return [0, 20, 0];
  }
}

/** Pink eraser crumbs (curled rubber rolls) scattered round `at` (world units, or mm inside a mouse with `mm`):
 * `k` 0..1 how many have arrived (each drops in from just above), `at` and `spread` in mm (the scatter's centre and half
 * size; without `mm` the group is scaled by MOUSE.S, so they are mm of the mouse's frame). */
export const EraserCrumbs: React.FC<Group & { k?: number; n?: number; spread?: P2; at?: V3; seed?: string; mm?: boolean }> = ({
  k = 1, n = 40, spread = [40, 30], at = [0, 0, 0], seed = "crumbs", mm = false, ...g
}) => {
  const m = rubber("#e88f9c");
  const m2 = rubber("#d27583");
  const cap = geo("crumb", () => new THREE.CapsuleGeometry(0.9, 2.6, 4, 8));
  const inner = (
    <>
      {Array.from({ length: n }, (_, i) => {
        const t = c01(k * n - i);
        if (t <= 0) return null;
        const x = at[0] + (rnd(seed, i) - 0.5) * 2 * spread[0];
        const z = at[2] + (rnd(seed, i + 100) - 0.5) * 2 * spread[1];
        const y = at[1] + 0.9 + (1 - t) * 6;
        const sc = 0.7 + 0.8 * rnd(seed, i + 200);
        return <mesh key={i} geometry={cap} material={i % 3 ? m : m2} position={[x, y, z]} rotation={[Math.PI / 2, rnd(seed, i + 300) * TAU, rnd(seed, i + 400) * 0.6]} scale={sc} castShadow />;
      })}
    </>
  );
  return <group {...g}>{mm ? inner : <group scale={MOUSE.S}>{inner}</group>}</group>;
};

const formicaTex = () => canvasTexture("formica", 1024, 1024, (c) => {
  c.fillStyle = "#d9d4c6"; c.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 14000; i++) {
    const x = rnd("fx", i) * 1024, y = rnd("fy", i) * 1024, r = 0.6 + rnd("fr", i) * 1.8;
    c.fillStyle = ["#b9b2a2", "#efebe1", "#a49c8b", "#c8c1b1"][i % 4]!;
    c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
  }
});

/** The place: a formica desk top (world units; its surface at y = 0, `size` its x and z) with a sheet of paper, a
 * pencil and an eraser off to one side (`props` false: the top alone). `tint` recolours the laminate. */
export const FormicaDesk: React.FC<Group & { size?: P2; props?: boolean; tint?: string }> = ({ size = [30, 22], props = true, tint = "#ffffff", ...g }) => {
  const top = own(`formica${tint}`, () => {
    const t = formicaTex();
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(4, 3);
    return finish(new THREE.MeshPhysicalMaterial({ map: t, color: tint, roughness: 0.32, metalness: 0, clearcoat: 0.6, clearcoatRoughness: 0.25 }), "gloss");
  });
  return (
    <group {...g}>
      <mesh rotation-x={-Math.PI / 2} material={top} receiveShadow><planeGeometry args={size} /></mesh>
      <mesh position={[0, -0.35, size[1] / 2]} material={brushedAluminium("#bfc3c9")} receiveShadow><boxGeometry args={[size[0], 0.7, 0.08]} /></mesh>
      {props && (
        <group scale={MOUSE.S}>
          <mesh position={[-120, 0.15, -95]} rotation={[-Math.PI / 2, 0, 0.12]} material={mat("clay", "#f6f3ea")} receiveShadow><planeGeometry args={[216, 280]} /></mesh>
          <group position={[-40, 3.6, -70]} rotation-y={0.5}>
            <mesh rotation-z={Math.PI / 2} material={plastic("#e7b52c")} {...sh}><cylinderGeometry args={[3.6, 3.6, 150, 6]} /></mesh>
            <mesh position={[-82, 0, 0]} rotation-z={Math.PI / 2} material={mat("clay", "#e3c39a")}><coneGeometry args={[3.6, 14, 6]} /></mesh>
            <mesh position={[80, 0, 0]} rotation-z={Math.PI / 2} material={rubber("#e88f9c")}><cylinderGeometry args={[3.6, 3.6, 10, 12]} /></mesh>
          </group>
          <BBox args={[48, 12, 20]} position={[-150, 6, 60]} rotation={[0, 0.3, 0]} material={rubber("#e88f9c")} radius={2} />
        </group>
      )}
    </group>
  );
};

const desktopTex = () => canvasTexture("apple-desktop", 640, 480, (c) => {
  // a grey dither desktop, a white menu bar and one window (no lettering)
  c.fillStyle = "#8d8f93"; c.fillRect(0, 0, 640, 480);
  c.fillStyle = "#a6a8ac";
  for (let y = 0; y < 480; y += 2) for (let x = (y / 2) % 2 ? 0 : 1; x < 640; x += 2) c.fillRect(x, y, 1, 1);
  c.fillStyle = "#f4f4f0"; c.fillRect(0, 0, 640, 26); c.fillStyle = "#111"; c.fillRect(0, 26, 640, 2);
  for (let i = 0; i < 5; i++) { c.fillStyle = "#3a3a3a"; c.fillRect(18 + i * 72, 9, 44, 8); }
  c.fillStyle = "#f4f4f0"; c.fillRect(120, 90, 380, 260); c.strokeStyle = "#111"; c.lineWidth = 3; c.strokeRect(120, 90, 380, 260);
  c.fillStyle = "#111"; c.fillRect(120, 90, 380, 24);
  for (let i = 0; i < 6; i++) { c.fillStyle = "#c7c7c2"; c.fillRect(150, 140 + i * 32, 200 + ((i * 53) % 110), 10); }
});

/** The screen's size and centre height in its own millimetre frame (for placing things on it). */
export const SCREEN = { w: 230, h: 172, cy: 175, z: 25 } as const;
/** A point on the screen (0..1 across, 0..1 down) in the screen's millimetre frame. */
export const screenPt = (u: number, v: number): V3 => [-SCREEN.w / 2 + c01(u) * SCREEN.w, SCREEN.cy + SCREEN.h / 2 - c01(v) * SCREEN.h, SCREEN.z + 0.6];

/** An early Apple screen (world units, millimetre frame scaled by MOUSE.S; the screen faces +z, standing on y = 0):
 * a beige case with a recessed screen showing a grey desktop, and the arrow cursor at `cursor` (0..1 across, 0..1
 * down). `children` are drawn in the screen's millimetre frame (marks on the screen). */
export const AppleScreen: React.FC<Group & { cursor?: P2; glowK?: number; children?: React.ReactNode }> = ({ cursor = [0.5, 0.5], glowK = 1, children, ...g }) => {
  const gk = q(glowK, 5);
  const scr = own(`desk${gk}`, () => new THREE.MeshBasicMaterial({ map: desktopTex(), color: new THREE.Color(0.55 + 0.45 * gk, 0.55 + 0.45 * gk, 0.6 + 0.4 * gk), toneMapped: false }));
  const arrow = geo("arrow", () => {
    const s = new THREE.Shape([[0, 0], [0, -17], [4.5, -12.6], [8, -20], [11, -18.6], [7.6, -11.4], [13, -11.4]].map(([x, y]) => new THREE.Vector2(x!, y!)));
    return new THREE.ShapeGeometry(s);
  });
  const c = screenPt(cursor[0], cursor[1]);
  return (
    <group {...g}>
      <group scale={MOUSE.S}>
        <BBox args={[310, 270, 240]} position={[0, 175, -110]} material={shellPlastic()} radius={14} />
        <BBox args={[270, 220, 20]} position={[0, SCREEN.cy, 14]} material={buttonPlastic()} radius={10} />
        <mesh position={[0, SCREEN.cy, 24.2]} material={black()}><planeGeometry args={[SCREEN.w + 18, SCREEN.h + 18]} /></mesh>
        <mesh position={[0, SCREEN.cy, SCREEN.z - 0.4]} material={scr}><planeGeometry args={[SCREEN.w, SCREEN.h]} /></mesh>
        <group position={[c[0], c[1], SCREEN.z + 0.4]} scale={1.6}>
          <mesh geometry={arrow} scale={1.25} position={[-0.8, 0.8, -0.1]} material={mat("white", "#ffffff", { emissive: "#ffffff", emissiveIntensity: 0.6 })} />
          <mesh geometry={arrow} material={mat("white", "#0b0b0c")} />
        </group>
        {children}
        {Array.from({ length: 7 }, (_, i) => <BBox key={i} args={[40, 3, 6]} position={[110, 50 + i * 8, 22]} material={basePlastic()} radius={1} />)}
        <BBox args={[260, 30, 200]} position={[0, 15, -100]} material={basePlastic()} radius={8} />
      </group>
    </group>
  );
};

/** A right hand cupping the mouse (world units, the mouse's millimetre frame: give it the mouse's position): the palm
 * over the rear of the shell, the back of the hand with its four knuckles, four jointed fingers (three phalanges with
 * knuckle joints and nails, the middle longest) lying along the shell and the button toward +x, the thumb in two joints
 * on the -z side, the wrist and forearm going back and up (animator 2026-12-24: was capsules). `lift` raises it (mm),
 * `ghost` 0..1 fades it to a glowing outline (`outline` its colour), `curl` 0..1 bends the fingers a little more. */
export const MouseHand: React.FC<Group & { lift?: number; ghost?: number; outline?: string; curl?: number }> = ({ lift = 0, ghost = 0, outline = "#ffd9b0", curl = 0, ...g }) => {
  const gq = q(ghost);
  const solid = gq <= 0;
  const skin = solid ? mat("clay", MOUSE.colors.skin, { roughness: 0.62 }) : mat("white", MOUSE.colors.skin, { transparent: true, opacity: Math.max(0.04, 1 - gq), depthWrite: false, roughness: 0.7 });
  const knuckleSkin = solid ? mat("clay", "#b98063", { roughness: 0.66 }) : skin;
  const nail = solid ? mat("glossy", "#f0cdb8") : skin;
  const rim = !solid ? xray(outline, Math.round((0.5 + 0.9 * gq) * 10) / 10) : null;
  const sphereG = geo("hand-sph", () => new THREE.SphereGeometry(1, 28, 18));
  const blob = (key: string, p: V3, s: V3, r: V3 = [0, 0, 0], m: THREE.Material = skin) => (
    <group key={key} position={p} rotation={r} scale={s}>
      <mesh geometry={sphereG} material={m} castShadow={solid} receiveShadow={solid} />
      {rim && <mesh geometry={sphereG} material={rim} scale={1.03} userData={{ noClip: true }} />}
    </group>
  );
  /** a rounded bone from a to b (mm) of radius r (r2 at b), a capsule */
  const bone = (key: string, a: V3, b: V3, r: number, r2 = r) => {
    const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const len = d.length() || 1e-3;
    const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
    const rr = (r + r2) / 2;
    return (
      <group key={key} position={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]} quaternion={quat}>
        <mesh material={skin} castShadow={solid} receiveShadow={solid}><capsuleGeometry args={[rr, Math.max(0.01, len - 2 * rr * 0.6), 8, 18]} /></mesh>
        {rim && <mesh material={rim} userData={{ noClip: true }}><capsuleGeometry args={[rr * 1.03, Math.max(0.01, len - 2 * rr * 0.6), 6, 14]} /></mesh>}
      </group>
    );
  };
  // fingers: z across the shell (index at -z next to the thumb), lengths of the three phalanges, radius
  const fingers: { z: number; l: [number, number, number]; r: number }[] = [
    { z: -13.5, l: [17, 10, 8], r: 4.3 }, { z: -4.5, l: [19, 11, 8.5], r: 4.5 }, { z: 4.6, l: [18, 10.5, 8], r: 4.3 }, { z: 13.2, l: [14, 8, 7], r: 3.7 },
  ];
  const kx = 3; // the knuckle line (mm along x)
  const out: React.ReactNode[] = [];
  fingers.forEach((fg, i) => {
    const sp = (i - 1.5) * 0.04; // the fingers fan a little
    let x = kx - (i === 3 ? 3 : i === 0 ? 1 : 0), z = fg.z;
    let y = shellTop(x) + fg.r * 0.95;
    out.push(blob(`k${i}`, [x, y + 0.6, z], [fg.r * 1.15, fg.r * 0.95, fg.r * 1.1], [0, 0, 0], knuckleSkin));
    let ang = 0;
    fg.l.forEach((len, j) => {
      // follow the shell's top, bending down a little more at each joint (and more with curl)
      const x2 = x + len * Math.cos(ang);
      const zz = z + len * sp;
      const lift2 = j === 2 ? -1.2 - 2.2 * curl : -0.4 * curl;
      const y2 = Math.max(shellTop(Math.min(x2, L / 2 - 4)) + fg.r * (0.92 - j * 0.08) + lift2, 2);
      const r1 = fg.r * (1 - j * 0.1), r2 = fg.r * (0.92 - j * 0.1);
      out.push(bone(`p${i}${j}`, [x, y, z], [x2, y2, zz], r1, r2));
      if (j < 2) out.push(blob(`j${i}${j}`, [x2, y2 + 0.2, zz], [r2 * 1.06, r2 * 1.0, r2 * 1.04], [0, 0, 0], knuckleSkin));
      else out.push(blob(`n${i}`, [x2 - r2 * 0.55, y2 + r2 * 0.72, zz], [r2 * 1.05, r2 * 0.22, r2 * 0.72], [0, 0, -0.12], nail));
      ang -= 0.08 + 0.1 * curl;
      x = x2; y = y2; z = zz;
    });
  });
  return (
    <group {...g}>
      <group scale={MOUSE.S} position={[0, lift * MOUSE.S, 0]}>
        {/* the palm and the back of the hand over the rear of the shell, the heel of the hand behind it */}
        {blob("palm", [-24, shellTop(-24) + 6.5, 0], [29, 7.5, 23], [0, 0, -0.1])}
        {blob("back", [-8, shellTop(-8) + 6, 0.5], [15, 6, 21], [0, 0, -0.06])}
        {blob("heel", [-45, shellTop(-45) + 5, 5], [12, 7.5, 15])}
        {blob("pad", [-36, shellTop(-36) + 3.5, -16], [11, 6.5, 8.5])}
        {/* the wrist and forearm, going back and up off the mouse */}
        {bone("wrist", [-50, shellTop(-50) + 9, 2], [-80, shellTop(-56) + 22, 6], 14, 16)}
        {bone("arm", [-78, shellTop(-56) + 23, 6], [-150, shellTop(-56) + 52, 12], 17, 20)}
        {out}
        {/* the thumb on the -z side: its base on the palm, two joints, the nail */}
        {blob("thumbBase", [-20, 16, -26], [10, 8, 7.5], [0.5, 0.3, 0])}
        {bone("thumb1", [-14, 14, -30], [0, 11.5, -34.5], 5.4, 5)}
        {blob("thumbJ", [0, 11.6, -34.5], [5.1, 5, 5.1], [0, 0, 0], knuckleSkin)}
        {bone("thumb2", [0, 11.5, -34.5], [11, 9.5, -34], 5, 4.4)}
        {blob("thumbNail", [9.5, 9.8, -37.8], [3.4, 2.4, 0.9], [0, -0.1, 0], nail)}
      </group>
    </group>
  );
};

// ---------------------------------------------------------------------------------------------------------------
// paper and a free cord

const ruledTex = () => canvasTexture("mouse-ruled", 512, 680, (c) => {
  c.fillStyle = "#f5f1e6"; c.fillRect(0, 0, 512, 680);
  c.fillStyle = "#2d3b5a"; c.fillRect(40, 40, 260, 26);
  for (let i = 0; i < 14; i++) { c.fillStyle = "#b9b4a6"; c.fillRect(40, 110 + i * 36, 300 + ((i * 71) % 130), 9); }
});
const sketchTex = () => canvasTexture("mouse-sketch", 512, 512, (c) => {
  // a pencil sketch of the mouse's layout from above: the ball, two shafts at right angles, their wheels, the idler
  c.fillStyle = "#efe9d9"; c.fillRect(0, 0, 512, 512);
  c.strokeStyle = "#5a5f6b"; c.lineWidth = 4;
  c.beginPath(); c.arc(220, 260, 70, 0, TAU); c.stroke();
  c.beginPath(); c.moveTo(310, 120); c.lineTo(310, 440); c.stroke();
  c.beginPath(); c.moveTo(80, 360); c.lineTo(420, 360); c.stroke();
  c.beginPath(); c.arc(310, 430, 34, 0, TAU); c.stroke();
  c.beginPath(); c.arc(90, 360, 34, 0, TAU); c.stroke();
  c.beginPath(); c.arc(160, 190, 22, 0, TAU); c.stroke();
  c.lineWidth = 2;
  for (let i = 0; i < 30; i++) { c.beginPath(); const x = 30 + rnd("sk", i) * 450, y = 30 + rnd("sky", i) * 450; c.moveTo(x, y); c.lineTo(x + 30, y + 6); c.stroke(); }
});

/** A sheet of paper (world units, facing +z, or lying flat with `flat`): ruled notes, or a pencil sketch of the mouse's
 * layout (`kind: "sketch"`). `opacity` fades it. */
export const PaperSheet: React.FC<{ at: V3; size: P2; flat?: boolean; kind?: "ruled" | "sketch"; rotZ?: number; opacity?: number }> = ({ at, size, flat = false, kind = "ruled", rotZ = 0, opacity = 1 }) => {
  if (opacity <= 0.02) return null;
  const o = q(opacity);
  const m = own(`paper${kind}${o}`, () => finish(new THREE.MeshPhysicalMaterial({ map: kind === "ruled" ? ruledTex() : sketchTex(), roughness: 0.85, transparent: o < 1, opacity: o }), "clay"));
  return (
    <mesh position={at} rotation={flat ? [-Math.PI / 2, 0, rotZ] : [0, 0, rotZ]} material={m} receiveShadow castShadow={!flat}>
      <planeGeometry args={size} />
    </mesh>
  );
};

/** A mouse cord through world points (a smooth tube), and points along it for pulses. */
export const FreeCord: React.FC<{ points: V3[]; r?: number; color?: string }> = ({ points, r = 0.068, color = "#cfc3a5" }) => {
  const g = geo(`freecord${JSON.stringify(points)}${r}`, () => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p))), 80, r, 10, false));
  return <mesh geometry={g} material={rubber(color)} castShadow receiveShadow />;
};
export function cordPoints(points: V3[], n = 60, lift = 0.04): V3[] {
  const c = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
  return Array.from({ length: n + 1 }, (_, i) => { const v = c.getPoint(i / n); return [v.x, v.y + lift, v.z] as V3; });
}
