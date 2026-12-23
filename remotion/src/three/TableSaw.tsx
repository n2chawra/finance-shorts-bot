// TableSaw (2026-12-23, for v-20261223-22, how a SawStop table saw stops its blade on skin): a cabinet table saw in metres,
// built from the parts a real one shows: a ground cast-iron top with two mitre slots and a throat plate with a blade slot,
// cast extension wings, a fence rail at the front (a yellow brand stripe and badge plate, no lettering, a scale strip of
// ticks) and one at the back, a T-square rip fence with HDPE faces, a lock lever and a cursor window, the cabinet (painted
// steel, vents on one side, a motor cover with louvres on the other), the height handwheel on the front, the bevel wheel and
// its scale on the side, the switch box hanging under the front rail (a red paddle, the status LEDs), an optional needle
// gauge, a dust port and a power cord at the back, the plinth and its feet. Inside (see through it with `see`): the
// front and rear trunnions with their rods, the arbor arm on its pivot shaft, the arbor with its pulley and the belt down
// to the motor, the elevation shaft, gearbox and lead screw, the riving knife, and the brake cartridge on its mount plate
// behind the blade. The arm swings down on its pivot (`drop`) and carries the blade, the knife and the cartridge with it.
//
// Orientation: the operator stands at +x (the front: handwheel, switch box, fence lock), wood is fed toward -x, the blade
// stands in the x-y plane at z = 0 and turns clockwise seen from +z (its top teeth move toward the operator, +x), the
// fence and the motor cover are on the +z side, the floor is y = 0, the table surface y = SAW.top. The brake cartridge sits
// behind the blade (outfeed side, -x, below the table), as on the real saw: there the teeth move upward, so when the
// block bites them the blade's own spin rolls it down the block and yanks the arm down.
//
//   `TableSaw`        the saw (props below)
//   `Blade`           a 10-inch carbide-tipped blade, 40 teeth, expansion slots, flanges and arbor nut (centre at origin)
//   `BrakeCartridge`  the brake cartridge alone, at any size (local frame below)
//   `HotDog`, `PineBoard`, `Workshop`   the props and the place for the Hook and the Loop
//   `SAW`, `CART`     layout constants; `bladeCentre(drop)`, `toothTop(drop)`, `cartridgeCentre(drop)`, `brakeContact(drop)`
// Pure functions of their props (`f` frames): no clocks, no Math.random. No figures or lettering are drawn here.
import React from "react";
import * as THREE from "three";
import { mergeBufferGeometries } from "three-stdlib";
import { rnd, type V3 } from "./core";
import { glow, mat, xray } from "./Proc";
import { BevelGeometry, bevelExtrude } from "./Bevel";
import { brushedAluminium, concrete, finish, paintedMetal, plastic, rubber, steel } from "./materials";
import { canvasTexture } from "./textures";
import { punch } from "./Turbofan";

type Group = React.JSX.IntrinsicElements["group"];
type P2 = [number, number];
const TAU = Math.PI * 2;
const c01 = (x: number) => Math.min(1, Math.max(0, x));
const q = (x: number, n = 10) => Math.round(c01(x) * n) / n;
const pol = (a: number, r: number): P2 => [r * Math.cos(a), r * Math.sin(a)];
const sh = { castShadow: true, receiveShadow: true } as const;

// ---------------------------------------------------------------------------------------------------------------
// layout (metres)

const ARBOR: P2 = [0, 0.813];
const PIVOT: P2 = [0.25, 0.7];
const R_TIP = 0.127;
/** the arm's swing (radians, counter-clockwise seen from +z) that puts the blade's top 12 mm under the table */
const DROP_ANGLE = (() => {
  const dx = ARBOR[0] - PIVOT[0], dy = ARBOR[1] - PIVOT[1];
  const r = Math.hypot(dx, dy), a0 = Math.atan2(dy, dx);
  const a1 = Math.PI - Math.asin((0.86 - R_TIP - 0.012 - PIVOT[1]) / r);
  return a1 - a0;
})();
const CART_ANGLE = (200 * Math.PI) / 180;
const CART_DIST = 0.177;

export const SAW = {
  /** table surface height, the cast top's thickness */
  top: 0.86, thick: 0.045,
  /** the main table (x front-back, z side to side) and each cast wing's width beyond it */
  table: { x: [-0.345, 0.345] as P2, z: [-0.255, 0.255] as P2, wing: 0.255 },
  /** the two mitre slots: centre z, width, depth */
  slots: { z: [-0.17, 0.13] as P2, w: 0.019, depth: 0.0095 },
  /** the throat plate (x range, z half width) and the blade slot in it (x range, half width) */
  throat: { x: [-0.18, 0.18] as P2, half: 0.0515, slot: [-0.152, 0.128] as P2, slotHalf: 0.003 },
  /** the blade: tip radius (10 inch), plate thickness, kerf, teeth */
  blade: { r: R_TIP, plate: 0.0024, kerf: 0.0032, teeth: 40 },
  /** the arbor centre (raised), the arm's pivot, the arm's full swing at drop = 1 */
  arbor: [ARBOR[0], ARBOR[1], 0] as V3, pivot: [PIVOT[0], PIVOT[1], 0] as V3, dropAngle: DROP_ANGLE,
  /** the brake cartridge: its angle around the arbor (from +x, counter-clockwise; 200° = behind and a little below the
   * centre) and its centre's distance from the arbor; it rides on the arm */
  cart: { angle: CART_ANGLE, dist: CART_DIST },
  /** the cabinet box, the fence's centre line, the rails */
  cabinet: { x: [-0.29, 0.29] as P2, z: [-0.26, 0.26] as P2, y: [0.06, 0.815] as P2 },
  fenceZ: 0.22,
  rail: { front: 0.39, rear: -0.37, z: [-0.55, 0.95] as P2 },
  /** the front panel's parts: the height handwheel's hub, the switch box's LEDs, the gauge */
  handwheel: [0.355, 0.5, 0] as V3, leds: [0.443, 0.775, -0.26] as V3, gauge: [0.296, 0.64, 0.15] as V3,
  /** the whole saw's bounding box (for a turntable): x, y, z ranges */
  bounds: { x: [-0.39, 0.47] as P2, y: [0, 0.94] as P2, z: [-0.56, 0.96] as P2 },
} as const;

/** a point on the arm (given at the raised position) after the arm has swung by `drop` */
function onArm(p: P2, drop: number): P2 {
  const a = DROP_ANGLE * c01(drop), c = Math.cos(a), s = Math.sin(a);
  const dx = p[0] - PIVOT[0], dy = p[1] - PIVOT[1];
  return [PIVOT[0] + dx * c - dy * s, PIVOT[1] + dx * s + dy * c];
}
/** The blade's centre in world (metres) for an arm `drop` 0 (raised) .. 1 (below the table). */
export const bladeCentre = (drop = 0): V3 => { const p = onArm(ARBOR, drop); return [p[0], p[1], 0]; };
/** The top of the blade (its highest tooth) for `drop`. */
export const toothTop = (drop = 0): V3 => { const c = bladeCentre(drop); return [c[0], c[1] + R_TIP, 0]; };
/** The brake cartridge's centre for `drop`. */
export const cartridgeCentre = (drop = 0): V3 => {
  const p = onArm([ARBOR[0] + CART_DIST * Math.cos(CART_ANGLE), ARBOR[1] + CART_DIST * Math.sin(CART_ANGLE)], drop);
  return [p[0], p[1], 0];
};
/** Where the brake block meets the teeth (on the blade's rim, behind the blade) for `drop`. */
export const brakeContact = (drop = 0): V3 => {
  const p = onArm([ARBOR[0] + R_TIP * Math.cos(CART_ANGLE), ARBOR[1] + R_TIP * Math.sin(CART_ANGLE)], drop);
  return [p[0], p[1], 0];
};

// ---------------------------------------------------------------------------------------------------------------
// caches: static geometry and own materials, made once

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

/** ground cast iron (the table and the wings): grey, satin, ground streaks */
const castTop = () => own("top", () => finish(new THREE.MeshPhysicalMaterial({ color: "#8f949b", metalness: 0.85, roughness: 0.34 }), "brushed"));
/** rough cast iron (trunnions, arm) */
const castIron = () => own("iron", () => finish(new THREE.MeshPhysicalMaterial({ color: "#50545b", metalness: 0.7, roughness: 0.62 }), "metal"));
const CAB = "#2c2f35";
const cabinet = () => paintedMetal(CAB);
const cabinetLight = () => paintedMetal("#3b3f47");
const railPaint = () => paintedMetal("#24262b");
const yellow = () => plastic("#f4c20d", true);
const blackPlastic = () => plastic("#1c1d21");
const bladeSteel = () => steel("#d0d4da");
const carbide = () => steel("#4f5258");

/** a see-through version of a surface (opacity snapped to tenths) */
const faded = (color: string, see: number, metal = 0.4, rough = 0.45) =>
  mat("white", color, { metalness: metal, roughness: rough, transparent: true, opacity: Math.max(0.06, 1 - 0.9 * q(see)), depthWrite: false });
const XR = "#7fd8ff";

/** A part of the shell (cabinet panel, table slab): solid, or with `see` a faded copy under an x-ray rim. */
const Shell: React.FC<{ see: number; base: THREE.Material; color: string; metal?: number; rough?: number; geometry?: THREE.BufferGeometry; args?: V3; position?: V3; rotation?: V3 }> = ({
  see, base, color, metal, rough, geometry, args, position, rotation,
}) => {
  const s = q(see);
  const m = s > 0 ? faded(color, s, metal, rough) : base;
  return (
    <group position={position} rotation={rotation}>
      {geometry ? <mesh geometry={geometry} material={m} castShadow={s < 0.5} receiveShadow />
        : <mesh material={m} castShadow={s < 0.5} receiveShadow><BevelGeometry args={args!} /></mesh>}
      {s > 0 && (geometry ? <mesh geometry={geometry} material={xray(XR, s)} scale={1.002} userData={{ noClip: true }} />
        : <mesh material={xray(XR, s)} scale={1.002} userData={{ noClip: true }}><BevelGeometry args={args!} /></mesh>)}
    </group>
  );
};

/** A bevelled box mesh (casts and takes shadows). */
const BBox: React.FC<{ args: V3; position?: V3; material: THREE.Material; radius?: number; "rotation-y"?: number }> = ({ args, position, material, radius, ...r }) => (
  <mesh position={position} material={material} {...sh} {...r}><BevelGeometry args={args} radius={radius} /></mesh>
);

/** A cylinder from a to b. */
const Seg: React.FC<{ a: V3; b: V3; r: number; material: THREE.Material; seg?: number; cast?: boolean }> = ({ a, b, r, material, seg = 8, cast = true }) => {
  const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const len = d.length() || 1e-4;
  const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  return (
    <mesh position={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]} quaternion={quat} material={material} castShadow={cast}>
      <cylinderGeometry args={[r, r, len, seg]} />
    </mesh>
  );
};

/** points of a rounded rectangle (x0..x1, y0..y1, corner r), counter-clockwise */
function rrect(x0: number, x1: number, y0: number, y1: number, r: number, n = 6): P2[] {
  const out: P2[] = [];
  const cs: [number, number, number][] = [[x1 - r, y0 + r, -Math.PI / 2], [x1 - r, y1 - r, 0], [x0 + r, y1 - r, Math.PI / 2], [x0 + r, y0 + r, Math.PI]];
  for (const [cx, cy, a0] of cs) for (let i = 0; i <= n; i++) { const a = a0 + (i / n) * (Math.PI / 2); out.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); }
  return out;
}
const circle = (cx: number, cy: number, r: number, n = 24): P2[] => Array.from({ length: n }, (_, i) => [cx + r * Math.cos((i / n) * TAU), cy + r * Math.sin((i / n) * TAU)]);

/** A horizontal slab from an outline in (x, z) with holes, `thick` deep, centred on y = 0. */
function slab(outline: P2[], holes: P2[][], thick: number, bevel = 0.002): THREE.BufferGeometry {
  const s = new THREE.Shape(outline.map(([x, z]) => new THREE.Vector2(x, -z)));
  for (const h of holes) s.holes.push(new THREE.Path(h.map(([x, z]) => new THREE.Vector2(x, -z))));
  const g = bevelExtrude(s, thick, bevel, 2, 12);
  g.rotateX(-Math.PI / 2);
  return g;
}
/** An upright plate (in x-y) from an outline, `thick` deep in z, centred on z = 0. */
function plateXY(outline: P2[], holes: P2[][], thick: number, bevel = 0.001): THREE.BufferGeometry {
  const s = new THREE.Shape(outline.map(([x, y]) => new THREE.Vector2(x, y)));
  for (const h of holes) s.holes.push(new THREE.Path(h.map(([x, y]) => new THREE.Vector2(x, y))));
  return bevelExtrude(s, thick, bevel, 2, 12);
}
/** the outline round two circles (a stadium between unequal bosses), counter-clockwise */
function hull2(a: P2, ra: number, b: P2, rb: number, n = 14): P2[] {
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const out: P2[] = [];
  for (let i = 0; i <= n; i++) { const t = ang + Math.PI / 2 + (i / n) * Math.PI; out.push([a[0] + ra * Math.cos(t), a[1] + ra * Math.sin(t)]); }
  for (let i = 0; i <= n; i++) { const t = ang - Math.PI / 2 + (i / n) * Math.PI; out.push([b[0] + rb * Math.cos(t), b[1] + rb * Math.sin(t)]); }
  return out;
}

// ---------------------------------------------------------------------------------------------------------------
// textures (code-made)

/** the blade spinning: concentric bands (plate, blurred slots, the gullet ring, the dark carbide rim), alpha outside */
const blurTex = () => canvasTexture("saw-blur", 512, 512, (g) => {
  const c = 256, R = 255;
  const gr = g.createRadialGradient(c, c, 0, c, c, R);
  const stops: [number, string][] = [
    [0, "rgba(120,124,130,1)"], [0.2, "rgba(196,200,206,0.97)"], [0.62, "rgba(204,208,214,0.95)"],
    [0.65, "rgba(150,154,160,0.9)"], [0.84, "rgba(160,164,170,0.9)"], [0.86, "rgba(200,204,210,0.92)"],
    [0.88, "rgba(190,194,200,0.7)"], [0.93, "rgba(175,178,184,0.5)"], [0.95, "rgba(70,72,78,0.75)"],
    [0.995, "rgba(60,62,68,0.7)"], [1, "rgba(60,62,68,0)"],
  ];
  for (const [t, col] of stops) gr.addColorStop(t, col);
  g.fillStyle = gr;
  g.beginPath(); g.arc(c, c, R, 0, TAU); g.fill();
  // faint tangential streaks
  g.globalAlpha = 0.18; g.strokeStyle = "#ffffff"; g.lineWidth = 2;
  for (let i = 0; i < 24; i++) { const r = R * (0.25 + 0.6 * rnd("saw-blur", i)); const a = TAU * rnd("saw-blur-a", i); g.beginPath(); g.arc(c, c, r, a, a + 1.2); g.stroke(); }
  g.globalAlpha = 1;
});

/** the fence rail's scale: pale strip with ticks only */
const scaleTex = () => canvasTexture("saw-scale", 2048, 64, (g) => {
  g.fillStyle = "#ebe7da"; g.fillRect(0, 0, 2048, 64);
  g.fillStyle = "#16171a";
  for (let i = 0; i <= 2048; i += 16) {
    const h = i % 256 === 0 ? 44 : i % 64 === 0 ? 30 : 16;
    g.fillRect(i, 0, i % 256 === 0 ? 4 : 2, h);
  }
  g.fillStyle = "#c8261e"; g.fillRect(0, 58, 2048, 6);
});

/** the gauge's face: ticks round a 270° arc, a green-to-red band, no figures */
const dialTex = () => canvasTexture("saw-dial", 256, 256, (g) => {
  g.fillStyle = "#f1efe8"; g.beginPath(); g.arc(128, 128, 126, 0, TAU); g.fill();
  const a0 = Math.PI * 0.75, span = Math.PI * 1.5;
  const band = (t0: number, t1: number, col: string) => { g.strokeStyle = col; g.lineWidth = 16; g.beginPath(); g.arc(128, 128, 96, a0 + span * t0, a0 + span * t1); g.stroke(); };
  band(0, 0.55, "#3fae5a"); band(0.55, 0.8, "#f0b429"); band(0.8, 1, "#d23a2a");
  g.strokeStyle = "#1a1b1f";
  for (let i = 0; i <= 20; i++) {
    const a = a0 + span * (i / 20), r1 = i % 5 === 0 ? 70 : 80;
    g.lineWidth = i % 5 === 0 ? 5 : 3;
    g.beginPath(); g.moveTo(128 + r1 * Math.cos(a), 128 + r1 * Math.sin(a)); g.lineTo(128 + 108 * Math.cos(a), 128 + 108 * Math.sin(a)); g.stroke();
  }
});

/** pegboard: brown hardboard with a grid of holes */
const pegTex = () => canvasTexture("saw-peg", 1024, 512, (g) => {
  g.fillStyle = "#9c7650"; g.fillRect(0, 0, 1024, 512);
  for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(80,55,30,${0.05 + 0.08 * rnd("peg", i)})`; g.fillRect(rnd("pegx", i) * 1024, rnd("pegy", i) * 512, 40, 3); }
  g.fillStyle = "#2a1d12";
  for (let y = 12; y < 512; y += 24) for (let x = 12; x < 1024; x += 24) { g.beginPath(); g.arc(x, y, 4.5, 0, TAU); g.fill(); }
});

/** pine: pale yellow wood with wavy grain lines and a knot or two */
function pineTex(seed: string) {
  return canvasTexture(`saw-pine|${seed}`, 1024, 256, (g) => {
    const gr = g.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0, "#e9cd97"); gr.addColorStop(0.5, "#e2c189"); gr.addColorStop(1, "#ebd2a0");
    g.fillStyle = gr; g.fillRect(0, 0, 1024, 256);
    const knots: P2[] = [[220 + 500 * rnd(seed, 1), 60 + 140 * rnd(seed, 2)], [700 + 250 * rnd(seed, 3), 40 + 170 * rnd(seed, 4)]];
    for (let i = 0; i < 34; i++) {
      const y0 = (i / 34) * 256 + 6 * rnd(seed, 10 + i), w = 1 + 3 * rnd(seed, 50 + i);
      g.strokeStyle = `rgba(${150 + 30 * rnd(seed, 90 + i)},${95 + 25 * rnd(seed, 130 + i)},45,${0.25 + 0.4 * rnd(seed, 170 + i)})`;
      g.lineWidth = w;
      g.beginPath();
      for (let x = 0; x <= 1024; x += 16) {
        let y = y0 + 5 * Math.sin(x * 0.006 + i * 0.7) + 3 * Math.sin(x * 0.019 + i);
        for (const [kx, ky] of knots) { const d = Math.hypot(x - kx, (y - ky) * 2); if (d < 90) y += (y > ky ? 1 : -1) * (90 - d) * 0.25; }
        if (x === 0) g.moveTo(x, y); else g.lineTo(x, y);
      }
      g.stroke();
    }
    for (const [kx, ky] of knots) {
      for (let r = 16; r > 0; r -= 3) { g.fillStyle = r > 12 ? "rgba(140,85,35,0.6)" : r > 6 ? "#7a4a22" : "#5a3418"; g.beginPath(); g.ellipse(kx, ky, r * 1.5, r, 0, 0, TAU); g.fill(); }
    }
  });
}

// ---------------------------------------------------------------------------------------------------------------
// the blade

function plateGeo() {
  return geo("blade-plate", () => {
    const n = SAW.blade.teeth, s = TAU / n;
    const seq: P2[] = [[0, 0.1095], [0, 0.1235], [0.012, 0.1228], [0.05, 0.1195], [0.088, 0.1155], [0.104, 0.112],
      [0.114, 0.1075], [0.124, 0.1045], [0.134, 0.1035], [0.143, 0.1045], [0.151, 0.107]];
    const pts: P2[] = [];
    for (let i = 0; i < n; i++) for (const [da, r] of seq) pts.push(pol(i * s + da, r));
    const holes: P2[][] = [circle(0, 0, 0.008, 32)];
    for (let k = 0; k < 4; k++) {
      const a = Math.PI / 4 + (k * Math.PI) / 2, w = 0.0009;
      const p = (r: number, o: number): P2 => [r * Math.cos(a) - o * Math.sin(a), r * Math.sin(a) + o * Math.cos(a)];
      holes.push([p(0.0855, -w), p(0.106, -w), p(0.106, w), p(0.0855, w)]);
      const c = pol(a, 0.0825);
      holes.push(circle(c[0], c[1], 0.0026, 16));
    }
    return plateXY(pts, holes, SAW.blade.plate, 0.0003);
  });
}
function carbideGeo() {
  return geo("blade-carbide", () => {
    const n = SAW.blade.teeth;
    const parts = Array.from({ length: n }, (_, i) => {
      const b = new THREE.BoxGeometry(0.0095, 0.0036, SAW.blade.kerf);
      b.translate(0.1222, 0.0018, 0);
      b.rotateZ((i * TAU) / n);
      return b;
    });
    return mergeBufferGeometries(parts)!;
  });
}

/** A 10-inch carbide-tipped saw blade, centre at the origin, in the x-y plane. `angle` (radians) turns it clockwise seen
 * from +z (the cutting direction when it stands in the saw); `blur` 0..1 turns it to a motion-blurred disc; `glow` 0..1
 * lights a blue signal ring round its rim. */
export const Blade: React.FC<Group & { angle?: number; blur?: number; glow?: number }> = ({ angle = 0, blur = 0, glow: gl = 0, ...g }) => {
  const b = q(blur), gq = q(gl);
  const plateM = b > 0 ? mat("white", "#d0d4da", { metalness: 1, roughness: 0.3, transparent: true, opacity: 1 - b }) : bladeSteel();
  const tipM = b > 0 ? mat("white", "#4f5258", { metalness: 1, roughness: 0.4, transparent: true, opacity: 1 - b }) : carbide();
  const blurM = own(`blur|${b}`, () => finish(new THREE.MeshStandardMaterial({ map: blurTex(), transparent: true, opacity: b, metalness: 0.75, roughness: 0.32, depthWrite: false, side: THREE.DoubleSide }), "metal"));
  return (
    <group {...g}>
      <group rotation-z={-angle}>
        {b < 0.95 && <mesh geometry={plateGeo()} material={plateM} {...sh} />}
        {b < 0.95 && <mesh geometry={carbideGeo()} material={tipM} castShadow />}
        {/* flanges, the arbor nut and the arbor's threaded end (they turn with the blade) */}
        {[-1, 1].map((sd) => (
          <mesh key={sd} position={[0, 0, sd * 0.0031]} rotation-x={Math.PI / 2} material={steel("#a9aeb6")} castShadow>
            <cylinderGeometry args={[0.032, 0.032, 0.0038, 40]} />
          </mesh>
        ))}
        <mesh position={[0, 0, 0.0055]} rotation-x={Math.PI / 2} material={steel("#bfc4cb")}><cylinderGeometry args={[0.019, 0.02, 0.0015, 32]} /></mesh>
        <mesh position={[0, 0, 0.011]} rotation-x={Math.PI / 2} material={steel("#8e949c")} castShadow><cylinderGeometry args={[0.0135, 0.0135, 0.01, 6]} /></mesh>
        <mesh position={[0, 0, 0.019]} rotation-x={Math.PI / 2} material={steel("#b4b9c0")}><cylinderGeometry args={[0.0079, 0.0079, 0.007, 16]} /></mesh>
        {/* a punched mark on the flange so the turn reads */}
        <mesh position={[0.024, 0, 0.0051]} material={mat("blackPlastic", "#2a2c30")}><boxGeometry args={[0.008, 0.0025, 0.0004]} /></mesh>
      </group>
      {b > 0 && [-1, 1].map((sd) => (
        <mesh key={`d${sd}`} position={[0, 0, sd * 0.0019]} material={blurM} userData={{ noClip: true }}><circleGeometry args={[R_TIP + 0.0003, 96]} /></mesh>
      ))}
      {gq > 0 && [-1, 1].map((sd) => (
        <mesh key={`g${sd}`} position={[0, 0, sd * 0.0026]} rotation-y={sd < 0 ? Math.PI : 0} material={glow("#3d9bff", gq)} userData={{ noClip: true }}>
          <ringGeometry args={[0.113, R_TIP + 0.004 + 0.004 * gq, 96]} />
        </mesh>
      ))}
    </group>
  );
};

// ---------------------------------------------------------------------------------------------------------------
// the brake cartridge

/** The cartridge's size (metres): length along local x (+x faces the blade), height (y), thickness (z, the lid on +z);
 * the brake block's pivot pin and its face (x) when ready. */
export const CART = { L: 0.09, H: 0.072, T: 0.028, pin: [0.006, -0.028] as P2, face: 0.045, swing: 0.22 } as const;

const rotAbout = (p: P2, c: P2, a: number): P2 => {
  const s = Math.sin(a), co = Math.cos(a), dx = p[0] - c[0], dy = p[1] - c[1];
  return [c[0] + dx * co - dy * s, c[1] + dx * s + dy * co];
};

class Helix extends THREE.Curve<THREE.Vector3> {
  constructor(private x0: number, private len: number, private r: number, private turns: number) { super(); }
  override getPoint(t: number, out = new THREE.Vector3()) {
    const a = t * this.turns * TAU;
    return out.set(this.x0 + t * this.len, this.r * Math.cos(a), this.r * Math.sin(a));
  }
}

/** Sparks spraying from a point along +y (local), streaming while `spark` > 0 (`f` keeps them moving). */
const Sparks: React.FC<Group & { spark: number; f: number; n?: number; reach?: number; seed?: string }> = ({ spark, f, n = 26, reach = 0.09, seed = "saw-spark", ...g }) => {
  const s = q(spark);
  if (s <= 0) return null;
  return (
    <group {...g}>
      {Array.from({ length: n }, (_, i) => {
        const th = (rnd(seed, i) - 0.35) * 1.4, ph = (rnd(seed, i + 100) - 0.5) * 1.2;
        const d = new THREE.Vector3(Math.sin(th), Math.cos(th), Math.sin(ph)).normalize();
        const t = (f / 7 + rnd(seed, i + 200)) % 1;
        const dist = (0.15 + 0.85 * t) * reach * (0.5 + 0.5 * rnd(seed, i + 300)) * (0.4 + 0.6 * s);
        const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d);
        const len = 0.004 + 0.01 * rnd(seed, i + 400);
        return (
          <mesh key={i} position={[d.x * dist, d.y * dist - 0.3 * dist * dist, d.z * dist]} quaternion={quat}
            material={glow(i % 3 ? "#ffb347" : "#fff1b8", q(s * (1 - t)))} userData={{ noClip: true }}>
            <boxGeometry args={[0.0011, len, 0.0011]} />
          </mesh>
        );
      })}
      <mesh material={glow("#ffd27a", q(0.8 * s))} userData={{ noClip: true }}><sphereGeometry args={[0.004 + 0.004 * s, 12, 8]} /></mesh>
    </group>
  );
};

/** The brake cartridge alone: a yellow plastic shell (its +z lid hinges open on its top edge with `open` 0..1), the
 * aluminium brake block on its pivot pin at the blade end (+x; `brake` 0 ready → 1 swung out against the teeth), the coiled
 * spring behind it (`spring` 0 compressed → 1 released), the fuse wire holding the block back (`wire` 0 intact, 0.5 glowing
 * hot, 1 snapped), the circuit board and its capacitor, the connector at the back, and `spark` at the block's face. Local
 * frame: centre at the origin, +x toward the blade, +y up, the lid on +z; L × H × T = CART. */
export const BrakeCartridge: React.FC<Group & { brake?: number; open?: number; spring?: number; wire?: number; spark?: number; f?: number; marks?: number; led?: "green" | "red" | "off"; hit?: number | number[] }> = ({
  brake = 0, open = 0, spring = 0, wire = 0, spark = 0, f = 0, marks = 0, led = "off", hit, ...g
}) => {
  const pk = 1 + 0.05 * punch(f, hit);
  const { L, H, T, pin, swing } = CART;
  const a = -swing * q(brake, 20);
  const Ls = 0.036 + 0.008 * q(spring, 10);
  const springGeo = geo(`cart-spring|${Ls.toFixed(4)}`, () => new THREE.TubeGeometry(new Helix(-0.039, Ls, 0.0082, 7), 140, 0.0012, 6));
  const hook = rotAbout([0.004, 0.022], pin, a);
  const anchor: P2 = [-0.03, 0.027];
  const w = c01(wire);
  const hot = w <= 0.5 ? w / 0.5 : 1 - 0.6 * ((w - 0.5) / 0.5);
  const snapped = w >= 0.97;
  const wireM = hot < 0.1 ? steel("#b8bcc2") : glow("#ff7a1a", q(0.35 + 0.65 * hot));
  const face = rotAbout([CART.face + 0.002, 0.0], pin, a);
  const lid = q(open, 20);
  return (
    <group {...g}>
     <group scale={pk}>
      {/* the shell: far wall, top, bottom, back */}
      <mesh position={[0, 0, -T / 2 + 0.002]} material={yellow()} {...sh}><boxGeometry args={[L, H, 0.004]} /></mesh>
      <BBox args={[L, 0.005, T]} position={[0, H / 2 - 0.0025, 0]} material={yellow()} radius={0.0012} />
      <BBox args={[L, 0.005, T]} position={[0, -H / 2 + 0.0025, 0]} material={yellow()} radius={0.0012} />
      <BBox args={[0.006, H, T]} position={[-L / 2 + 0.003, 0, 0]} material={yellow()} radius={0.0012} />
      {/* moulded ribs on the top */}
      {[-0.025, 0, 0.025].map((x) => <mesh key={x} position={[x, H / 2 + 0.0008, 0]} material={plastic("#e2b108", true)}><boxGeometry args={[0.004, 0.0016, T * 0.8]} /></mesh>)}
      {/* the lid, hinged on its top edge */}
      <group position={[0, H / 2, T / 2]} rotation-x={-2.9 * lid}>
        <mesh position={[0, -H / 2, -0.002]} material={yellow()} {...sh}><boxGeometry args={[L, H, 0.004]} /></mesh>
        <mesh position={[-0.008, -H / 2 + 0.008, 0.0004]} material={plastic("#d9a908")}><boxGeometry args={[0.052, 0.026, 0.0009]} /></mesh>
        <mesh position={[-0.008, -H / 2 + 0.008, 0.0009]} material={blackPlastic()}><boxGeometry args={[0.04, 0.006, 0.0004]} /></mesh>
        {[pin, [-0.036, -0.028] as P2].map(([x, y], i) => (
          <mesh key={i} position={[x, y - H / 2, 0.0012]} rotation-x={Math.PI / 2} material={plastic("#e7b70a", true)}><cylinderGeometry args={[0.0058, 0.0058, 0.0024, 20]} /></mesh>
        ))}
      </group>
      {/* the pins it hangs on (pivot pin of the block, positioning pin) */}
      {[pin, [-0.036, -0.028] as P2].map(([x, y], i) => (
        <mesh key={`p${i}`} position={[x, y, 0]} rotation-x={Math.PI / 2} material={steel("#c4c8ce")}><cylinderGeometry args={[0.0032, 0.0032, T + 0.012, 16]} /></mesh>
      ))}
      {/* the brake block on its pivot pin */}
      <group position={[pin[0], pin[1], 0]} rotation-z={a}>
        <BBox args={[0.045, 0.058, 0.018]} position={[0.0165, 0.027, 0]} material={brushedAluminium("#cdd2d9")} radius={0.0025} />
        {/* grip grooves on its face */}
        {[-0.016, -0.006, 0.004, 0.014].map((y) => (
          <mesh key={y} position={[0.0392, 0.027 + y, 0]} material={steel("#8d939b")}><boxGeometry args={[0.0012, 0.003, 0.0182]} /></mesh>
        ))}
        {/* the teeth's gouges in its face (`marks` 0..1) */}
        {q(marks) > 0 && [-0.02, -0.011, -0.002, 0.007, 0.016].map((y, i) => (
          <mesh key={`mk${i}`} position={[0.0393, 0.027 + y, 0]} rotation-z={0.5} material={mat("glossy", "#3a3d42")}>
            <boxGeometry args={[0.0016, 0.006 * q(marks), 0.0186]} />
          </mesh>
        ))}
        {/* the wire's hook post */}
        <mesh position={[-0.002, 0.05, 0]} rotation-x={Math.PI / 2} material={steel("#9aa0a8")}><cylinderGeometry args={[0.0018, 0.0018, 0.012, 10]} /></mesh>
      </group>
      {/* the spring and its seat on the back wall */}
      <mesh geometry={springGeo} position={[0, 0.008, 0]} material={steel("#8e949c")} castShadow />
      <mesh position={[-0.0395, 0.008, 0]} rotation-z={Math.PI / 2} material={steel("#a4a9b0")}><cylinderGeometry args={[0.0105, 0.0105, 0.003, 24]} /></mesh>
      {/* the fuse wire: from its copper anchor post to the block's hook */}
      <mesh position={[anchor[0], anchor[1], -0.006]} rotation-x={Math.PI / 2} material={mat("copper")}><cylinderGeometry args={[0.0024, 0.0024, 0.012, 12]} /></mesh>
      {!snapped ? (
        <Seg a={[anchor[0], anchor[1], 0]} b={[hook[0], hook[1], 0]} r={0.0009} material={wireM} seg={6} />
      ) : (
        <>
          <Seg a={[anchor[0], anchor[1], 0]} b={[anchor[0] + 0.008, anchor[1] - 0.006, 0.002]} r={0.0009} material={glow("#ff7a1a", 0.4)} seg={6} />
          <Seg a={[hook[0], hook[1], 0]} b={[hook[0] - 0.007, hook[1] + 0.004, -0.002]} r={0.0009} material={glow("#ff7a1a", 0.4)} seg={6} />
        </>
      )}
      {hot > 0.3 && !snapped && (
        <mesh position={[(anchor[0] + hook[0]) / 2, (anchor[1] + hook[1]) / 2, 0]} material={glow("#ffb25a", q(0.5 * hot))} userData={{ noClip: true }}><sphereGeometry args={[0.004, 10, 8]} /></mesh>
      )}
      {/* the circuit board, its chips and the capacitor that blows the wire */}
      <mesh position={[-0.018, -0.02, -T / 2 + 0.0045]} material={mat("pcb")}><boxGeometry args={[0.028, 0.022, 0.0012]} /></mesh>
      {[[-0.028, -0.012], [-0.009, -0.027], [-0.009, -0.013]].map(([x, y], i) => (
        <mesh key={`c${i}`} position={[x!, y!, -T / 2 + 0.0058]} material={mat("glossy")}><boxGeometry args={[0.006, 0.005, 0.0016]} /></mesh>
      ))}
      <mesh position={[-0.018, -0.021, -0.003]} rotation-z={Math.PI / 2} material={plastic("#1d3f8a", true)}><cylinderGeometry args={[0.0055, 0.0055, 0.017, 20]} /></mesh>
      {/* the status LED on its top (`led`) */}
      {led !== "off" && <mesh position={[-0.03, H / 2 + 0.002, 0.006]} material={glow(led === "green" ? "#39ff6a" : "#ff3030", 1)}><sphereGeometry args={[0.0032, 12, 8]} /></mesh>}
      {/* the connector and its cable at the back */}
      <BBox args={[0.008, 0.02, 0.016]} position={[-L / 2 - 0.004, -0.015, 0]} material={blackPlastic()} radius={0.0015} />
      <Seg a={[-L / 2 - 0.008, -0.015, 0]} b={[-L / 2 - 0.03, -0.03, 0]} r={0.0028} material={rubber("#202125")} />
      <Sparks spark={spark} f={f} position={[face[0], face[1], 0]} reach={0.08} />
     </group>
    </group>
  );
};

// ---------------------------------------------------------------------------------------------------------------
// small parts of the saw

/** A handwheel in the local x-y plane, axis +z (rim, three spokes, hub, lock knob, rubber crank handle). */
const Handwheel: React.FC<Group & { r?: number }> = ({ r = 0.075, ...g }) => (
  <group {...g}>
    <mesh material={steel("#b2b7be")} castShadow><torusGeometry args={[r, 0.0085, 14, 56]} /></mesh>
    {[0, 1, 2].map((i) => (
      <mesh key={i} rotation-z={(i * TAU) / 3 + 0.3} position={[0, 0, -0.004]} material={steel("#9ea3aa")}>
        <boxGeometry args={[r * 2 * 0.98, 0.012, 0.007]} />
      </mesh>
    ))}
    <mesh rotation-x={Math.PI / 2} position={[0, 0, -0.004]} material={castIron()} castShadow><cylinderGeometry args={[0.022, 0.024, 0.032, 24]} /></mesh>
    {/* lock knob in the hub */}
    <mesh rotation-x={Math.PI / 2} position={[0, 0, 0.022]} material={blackPlastic()} castShadow><cylinderGeometry args={[0.017, 0.019, 0.016, 10]} /></mesh>
    <mesh rotation-x={Math.PI / 2} position={[0, 0, 0.031]} material={plastic("#2a2b30", true)}><cylinderGeometry args={[0.012, 0.016, 0.003, 20]} /></mesh>
    {/* the crank handle */}
    <mesh rotation-x={Math.PI / 2} position={[r * 0.82 * Math.cos(1.2), r * 0.82 * Math.sin(1.2), 0.034]} material={rubber("#1f2024")} castShadow>
      <cylinderGeometry args={[0.0105, 0.0115, 0.055, 16]} />
    </mesh>
  </group>
);

/** the drive belt between two pulleys (in the x-y plane at z) */
const Belt: React.FC<{ a: P2; ra: number; b: P2; rb: number; z: number }> = ({ a, ra, b, rb, z }) => {
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]), n: P2 = [-Math.sin(ang), Math.cos(ang)];
  const m = rubber("#18191c");
  return (
    <group>
      {[1, -1].map((s) => (
        <Seg key={s} a={[a[0] + n[0] * ra * s, a[1] + n[1] * ra * s, z]} b={[b[0] + n[0] * rb * s, b[1] + n[1] * rb * s, z]} r={0.004} material={m} seg={6} />
      ))}
      <mesh position={[a[0], a[1], z]} material={m}><torusGeometry args={[ra, 0.004, 6, 40]} /></mesh>
      <mesh position={[b[0], b[1], z]} material={m}><torusGeometry args={[rb, 0.004, 6, 32]} /></mesh>
    </group>
  );
};

/** the riving knife's outline (around the blade's back, from its top down to the clamp), in arm coordinates */
function knifeGeo() {
  return geo("saw-knife", () => {
    const pts: P2[] = [];
    const n = 24, a0 = (92 * Math.PI) / 180, a1 = (178 * Math.PI) / 180;
    for (let i = 0; i <= n; i++) { const a = a0 + ((a1 - a0) * i) / n; pts.push(pol(a, R_TIP + 0.012 + 0.016 * (i / n))); }
    for (let i = n; i >= 0; i--) { const a = a0 + ((a1 - a0) * i) / n; pts.push(pol(a, R_TIP + 0.006)); }
    const g = plateXY(pts, [], 0.0022, 0.0003);
    g.translate(ARBOR[0], ARBOR[1], 0);
    return g;
  });
}

/** the spring-held bracket under the arm (see TableSaw): pin at LATCH.pin, the hook's tip under the arm at LATCH.tip */
export const LATCH = { pin: [0.12, 0.7] as P2, tip: [0.075, 0.746] as P2, z: -0.04 };
const Latch: React.FC<{ k: number; f: number }> = ({ k, f }) => {
  const a = 0.75 * q(k, 20);
  const fl = k > 0.5 ? 0.25 * Math.sin(f * 1.3) * Math.exp(-(k - 0.5) * 3) : 0;
  const shape = geo("saw-latch", () => plateXY([[0.11, 0.69], [0.13, 0.69], [0.13, 0.71], [0.085, 0.746], [0.066, 0.746], [0.066, 0.738], [0.08, 0.734]].map(([x, y]) => [x! - LATCH.pin[0], y! - LATCH.pin[1]] as P2), [], 0.012, 0.001));
  const springTop: P2 = rotAbout([0.1, 0.725], LATCH.pin, a);
  return (
    <group>
      <group position={[LATCH.pin[0], LATCH.pin[1], LATCH.z]} rotation-z={a}>
        <mesh geometry={shape} material={steel("#8d939b")} {...sh} />
      </group>
      <mesh position={[LATCH.pin[0], LATCH.pin[1], LATCH.z]} rotation-x={Math.PI / 2} material={steel("#b0b5bc")}><cylinderGeometry args={[0.006, 0.006, 0.03, 12]} /></mesh>
      <Seg a={[0.16, 0.705 + fl * 0.02, LATCH.z]} b={[springTop[0], springTop[1], LATCH.z]} r={0.0035} material={steel("#c4a24a")} seg={8} />
      <mesh position={[0.16, 0.705, LATCH.z]} material={castIron()}><boxGeometry args={[0.02, 0.03, 0.02]} /></mesh>
    </group>
  );
};

// ---------------------------------------------------------------------------------------------------------------
// the saw

export type TableSawProps = Group & {
  blade?: number; blur?: number; bladeGlow?: number; drop?: number; see?: number;
  brake?: number; cartridgeOpen?: number; spring?: number; wire?: number; spark?: number;
  light?: "green" | "red"; meter?: number; f?: number;
  /** the rip fence's z (default SAW.fenceZ), or false to leave it off; `ext` false leaves off the extension table, its
   * legs and the rails' far ends (for side-on cutaways); `latch` 0 the spring-held bracket holds the arm up, 1 it has
   * snapped away; `cartridgeSlide` 0 the cartridge in place .. 1 pulled out along -z; `marks` the teeth's gouges in the
   * block; `cartLed` a status LED on the cartridge */
  fence?: number | false; ext?: boolean; cartridge?: boolean;
  /** frame(s) of spoken words the blade and its arm react on (a quick jolt) */
  hit?: number | number[]; latch?: number; cartridgeSlide?: number; marks?: number; cartLed?: "green" | "red" | "off";
};

/** The cabinet table saw (layout in SAW). `blade` angle (radians, cutting direction), `blur` 0..1 spinning disc, `bladeGlow`
 * 0..1 blue signal ring, `drop` 0 raised → 1 the arm swung down and the blade under the table, `see` 0..1 cabinet and table
 * turn to an x-ray shell, `brake` / `cartridgeOpen` / `spring` / `wire` / `spark` drive the cartridge (BrakeCartridge),
 * `light` the status LED, `meter` 0..1 shows a needle gauge on the front (left out: no gauge), `f` frame for idle life. */
export const TableSaw: React.FC<TableSawProps> = ({
  blade = 0, blur = 0, bladeGlow = 0, drop = 0, see = 0, brake = 0, cartridgeOpen = 0, spring = 0, wire = 0, spark = 0,
  light = "green", meter, f = 0, fence = SAW.fenceZ, ext = true, cartridge = true, hit, latch = 0, cartridgeSlide = 0, marks = 0, cartLed = "off", ...g
}) => {
  const T = SAW.top, th = SAW.thick, s = q(see);
  const [tx0, tx1] = SAW.table.x, [tz0, tz1] = SAW.table.z;
  const sw = SAW.slots.w / 2;
  const [sz0, sz1] = SAW.slots.z;
  const thr = SAW.throat;
  const topY = T - th / 2;
  const dropA = DROP_ANGLE * c01(drop);
  const arbor = onArm(ARBOR, drop);
  const motorP: P2 = [-0.04, 0.46];
  const [cx0, cx1] = SAW.cabinet.x, [cz0, cz1] = SAW.cabinet.z, [cy0, cy1] = SAW.cabinet.y;
  const ch = cy1 - cy0, cyc = (cy0 + cy1) / 2;
  const fz = fence === false ? 0 : fence;
  const rz0 = SAW.rail.z[0], rz1 = ext ? SAW.rail.z[1] : tz1 + SAW.table.wing + 0.02, rl = rz1 - rz0, rzc = (rz0 + rz1) / 2;
  const cartPos = [ARBOR[0] + CART_DIST * Math.cos(CART_ANGLE), ARBOR[1] + CART_DIST * Math.sin(CART_ANGLE)] as P2;

  // the table's slabs: three strips between the mitre slots (the middle one holds the throat opening), two wings
  const stripA = geo("saw-stripA", () => slab(rrect(tx0, tx1, tz0, sz0 - sw, 0.003), [], th));
  const stripB = geo("saw-stripB", () => slab(rrect(tx0, tx1, sz0 + sw, sz1 - sw, 0.003), [rrect(thr.x[0], thr.x[1], -thr.half - 0.001, thr.half + 0.001, 0.03)], th));
  const stripC = geo("saw-stripC", () => slab(rrect(tx0, tx1, sz1 + sw, tz1, 0.003), [], th));
  const wingL = geo("saw-wingL", () => slab(rrect(tx0, tx1, tz1 + 0.002, tz1 + SAW.table.wing, 0.006), [], th));
  const wingR = geo("saw-wingR", () => slab(rrect(tx0, tx1, tz0 - SAW.table.wing, tz0 - 0.002, 0.006), [], th));
  const throat = geo("saw-throat", () => slab(rrect(thr.x[0], thr.x[1], -thr.half, thr.half, 0.029),
    [rrect(thr.slot[0], thr.slot[1], -thr.slotHalf, thr.slotHalf, 0.0029, 3), circle(-0.163, 0, 0.008)], 0.01, 0.001));
  const arm = geo("saw-arm", () => plateXY(hull2(PIVOT, 0.03, ARBOR, 0.034), [circle(PIVOT[0], PIVOT[1], 0.012), circle(ARBOR[0], ARBOR[1], 0.009)], 0.022, 0.003));
  const mount = geo("saw-mount", () => plateXY(hull2(ARBOR, 0.028, cartPos, 0.03), [], 0.008, 0.0015));
  const topColor = "#8f949b";

  return (
    <group {...g}>
      {/* ---------- the cast-iron top, wings, slots and throat plate */}
      {[stripA, stripB, stripC, wingL, wingR].map((sg, i) => (
        <Shell key={i} see={s} base={castTop()} color={topColor} metal={0.8} rough={0.35} geometry={sg} position={[0, topY, 0]} />
      ))}
      {[sz0, sz1].map((z) => (
        <Shell key={z} see={s} base={castTop()} color={topColor} metal={0.8} rough={0.35}
          args={[tx1 - tx0, th - SAW.slots.depth, SAW.slots.w + 0.001]} position={[0, T - th + (th - SAW.slots.depth) / 2, z]} />
      ))}
      <Shell see={s} base={paintedMetal("#1d1f23")} color="#1d1f23" geometry={throat} position={[0, T - 0.0052, 0]} />
      {[[0.163, 0.026], [0.163, -0.026], [-0.135, 0.03], [-0.135, -0.03]].map(([x, z], i) => (
        <mesh key={`ts${i}`} position={[x!, T - 0.0002, z!]} material={steel("#9aa0a8")}><cylinderGeometry args={[0.0042, 0.0034, 0.0012, 16]} /></mesh>
      ))}
      {/* the levelling screws' heads on the wing joints */}
      {[tz1 + 0.001, tz0 - 0.001].flatMap((z) => [-0.25, 0, 0.25].map((x) => (
        <mesh key={`wj${z}${x}`} position={[x, T - th - 0.006, z]} material={steel("#7e848c")}><boxGeometry args={[0.02, 0.012, 0.012]} /></mesh>
      )))}

      {/* ---------- the rails: front (yellow stripe, badge plate, scale) and rear */}
      <BBox args={[0.06, 0.065, rl]} position={[SAW.rail.front, 0.8175, rzc]} material={railPaint()} radius={0.004} />
      <mesh position={[0.352, 0.83, rzc]} material={steel("#6b7078")} castShadow><boxGeometry args={[0.014, 0.04, rl - 0.02]} /></mesh>
      <mesh position={[SAW.rail.front + 0.0305, 0.8, rzc]} material={yellow()}><boxGeometry args={[0.0015, 0.013, rl - 0.04]} /></mesh>
      <group position={[SAW.rail.front + 0.0312, 0.822, 0.0]}>
        <BBox args={[0.003, 0.036, 0.17]} material={yellow()} radius={0.001} />
        <mesh position={[0.0018, 0, -0.03]} material={mat("glossy")}><boxGeometry args={[0.0008, 0.016, 0.085]} /></mesh>
        <mesh position={[0.0018, 0, 0.056]} material={mat("glossy")}><boxGeometry args={[0.0008, 0.016, 0.016]} /></mesh>
      </group>
      <mesh position={[SAW.rail.front, 0.8502, (0.0 + rz1) / 2]} rotation={[-Math.PI / 2, 0, Math.PI / 2]} material={own("scale", () => finish(new THREE.MeshStandardMaterial({ map: scaleTex(), roughness: 0.4 }), "plastic"))}>
        <planeGeometry args={[rz1 - 0.0, 0.04]} />
      </mesh>
      {[rz0 - 0.008, rz1 + 0.008].map((z) => <BBox key={z} args={[0.062, 0.067, 0.016]} position={[SAW.rail.front, 0.8175, z]} material={blackPlastic()} radius={0.004} />)}
      <BBox args={[0.03, 0.05, rl]} position={[SAW.rail.rear, 0.825, rzc]} material={railPaint()} radius={0.003} />
      <mesh position={[-0.351, 0.83, rzc]} material={steel("#6b7078")}><boxGeometry args={[0.012, 0.035, rl - 0.02]} /></mesh>
      {ext && <>
      {/* the extension table between the rails, beyond the wing: laminate top, dark edge banding */}
      <BBox args={[0.7, 0.025, rz1 - 0.06 - (tz1 + SAW.table.wing + 0.004)]} position={[0.005, T - 0.0125, (tz1 + SAW.table.wing + 0.004 + rz1 - 0.06) / 2]} material={plastic("#e2dfd5")} radius={0.003} />
      <mesh position={[0.005, T - 0.0255, (tz1 + SAW.table.wing + 0.004 + rz1 - 0.06) / 2]} material={mat("glossy", "#202226")}><boxGeometry args={[0.706, 0.004, rz1 - 0.055 - (tz1 + SAW.table.wing + 0.004)]} /></mesh>
      {/* a leg holding the rails' far end */}
      <mesh position={[0.39, 0.4, rz1 - 0.03]} material={railPaint()} castShadow><boxGeometry args={[0.035, 0.8, 0.035]} /></mesh>
      <mesh position={[-0.37, 0.4, rz1 - 0.03]} material={railPaint()} castShadow><boxGeometry args={[0.035, 0.8, 0.035]} /></mesh>
      <mesh position={[0.01, 0.77, rz1 - 0.03]} material={railPaint()}><boxGeometry args={[0.78, 0.03, 0.03]} /></mesh>
      </>}

      {/* ---------- the rip fence */}
      {fence !== false && <group position={[0, 0, fz]}>
        <BBox args={[0.665, 0.063, 0.05]} position={[0.033, T + 0.0325, 0]} material={brushedAluminium("#b9bec6")} radius={0.004} />
        {[-1, 1].map((sd) => (
          <mesh key={sd} position={[0.033, T + 0.0325, sd * 0.028]} material={plastic("#eceae2")} {...sh}><boxGeometry args={[0.66, 0.062, 0.006]} /></mesh>
        ))}
        <mesh position={[0.033, T + 0.065, 0]} material={blackPlastic()}><boxGeometry args={[0.66, 0.003, 0.044]} /></mesh>
        {/* the head: over the rail and down its front */}
        <BBox args={[0.09, 0.08, 0.1]} position={[0.405, 0.893, 0]} material={paintedMetal("#2b2d32")} radius={0.006} />
        <BBox args={[0.022, 0.07, 0.1]} position={[0.436, 0.82, 0]} material={paintedMetal("#2b2d32")} radius={0.005} />
        <mesh position={[0.395, 0.9335, -0.03]} material={mat("glass")}><boxGeometry args={[0.03, 0.002, 0.03]} /></mesh>
        <mesh position={[0.395, 0.9328, -0.03]} material={glow("#ff3b2f", 0.9)}><boxGeometry args={[0.0012, 0.0006, 0.028]} /></mesh>
        {/* the lock lever */}
        <group position={[0.44, 0.925, 0.02]} rotation-z={-0.55}>
          <mesh position={[0, 0.045, 0]} material={steel("#8d939b")} castShadow><boxGeometry args={[0.012, 0.09, 0.012]} /></mesh>
          <mesh position={[0, 0.1, 0]} material={rubber("#1c1d21")} castShadow><capsuleGeometry args={[0.012, 0.035, 6, 14]} /></mesh>
        </group>
        <mesh position={[0.44, 0.925, 0.02]} rotation-x={Math.PI / 2} material={steel("#a3a8af")}><cylinderGeometry args={[0.009, 0.009, 0.03, 16]} /></mesh>
        {/* the rear clamp on the rear rail */}
        <BBox args={[0.045, 0.05, 0.05]} position={[-0.32, 0.858, 0]} material={blackPlastic()} radius={0.004} />
      </group>}

      {/* ---------- the cabinet */}
      <Shell see={s} base={cabinet()} color={CAB} args={[0.012, ch, cz1 - cz0]} position={[cx1 - 0.006, cyc, 0]} />
      <Shell see={s} base={cabinet()} color={CAB} args={[0.012, ch, cz1 - cz0]} position={[cx0 + 0.006, cyc, 0]} />
      <Shell see={s} base={cabinet()} color={CAB} args={[cx1 - cx0, ch, 0.012]} position={[0, cyc, cz1 - 0.006]} />
      <Shell see={s} base={cabinet()} color={CAB} args={[cx1 - cx0, ch, 0.012]} position={[0, cyc, cz0 + 0.006]} />
      {/* the plinth and its feet */}
      <BBox args={[cx1 - cx0 + 0.04, 0.05, cz1 - cz0 + 0.04]} position={[0, 0.037, 0]} material={paintedMetal("#1f2125")} radius={0.006} />
      {[[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([sx, sz], i) => (
        <mesh key={`ft${i}`} position={[sx! * (cx1 - 0.01), 0.006, sz! * (cz1 - 0.01)]} material={rubber()} castShadow><cylinderGeometry args={[0.02, 0.024, 0.012, 20]} /></mesh>
      ))}
      {s < 0.6 && (
        <>
          {/* the front: badge strip, the handwheel and its shaft */}
          <mesh position={[cx1 + 0.001, 0.15, 0]} material={yellow()}><boxGeometry args={[0.002, 0.012, cz1 - cz0 - 0.04]} /></mesh>
          <mesh position={[cx1 + 0.03, SAW.handwheel[1], 0]} rotation-z={Math.PI / 2} material={steel("#a7acb3")}><cylinderGeometry args={[0.008, 0.008, 0.06, 14]} /></mesh>
          <mesh position={[cx1 + 0.003, SAW.handwheel[1], 0]} rotation-z={Math.PI / 2} material={cabinetLight()}><cylinderGeometry args={[0.03, 0.034, 0.008, 28]} /></mesh>
          {/* side +z: the motor cover with louvres and its knob, the bevel wheel and its scale */}
          <group position={[-0.1, 0.5, cz1 + 0.01]}>
            <BBox args={[0.26, 0.32, 0.02]} material={cabinetLight()} radius={0.008} />
            {Array.from({ length: 9 }, (_, i) => (
              <mesh key={i} position={[0, -0.12 + i * 0.03, 0.0102]} material={mat("glossy", "#0b0c0f")}><boxGeometry args={[0.18, 0.009, 0.001]} /></mesh>
            ))}
            <mesh position={[0.1, 0.13, 0.016]} rotation-x={Math.PI / 2} material={blackPlastic()}><cylinderGeometry args={[0.012, 0.014, 0.014, 12]} /></mesh>
          </group>
          <group position={[0.15, 0.33, cz1 + 0.03]}>
            <Handwheel r={0.065} />
            <mesh position={[0, 0, -0.02]} rotation-x={Math.PI / 2} material={steel("#a7acb3")}><cylinderGeometry args={[0.008, 0.008, 0.04, 14]} /></mesh>
          </group>
          <group position={[0.15, 0.33, cz1 + 0.002]}>
            <mesh position={[0, 0, 0]} material={brushedAluminium("#c6cbd2")}><ringGeometry args={[0.09, 0.115, 40, 1, Math.PI * 0.2, Math.PI * 0.6]} /></mesh>
            {Array.from({ length: 10 }, (_, i) => {
              const a = Math.PI * 0.2 + (Math.PI * 0.6 * i) / 9;
              return <mesh key={i} position={[0.104 * Math.cos(a), 0.104 * Math.sin(a), 0.001]} rotation-z={a} material={mat("glossy", "#15161a")}><boxGeometry args={[0.014, 0.0018, 0.0006]} /></mesh>;
            })}
            <mesh position={[0, 0.098, 0.002]} material={mat("white", "#d23a2a")}><boxGeometry args={[0.003, 0.022, 0.001]} /></mesh>
          </group>
          {/* side -z: a vent grille */}
          {Array.from({ length: 24 }, (_, i) => (
            <mesh key={`v${i}`} position={[-0.12 + (i % 6) * 0.05, 0.32 + Math.floor(i / 6) * 0.04, cz0 - 0.0005]} material={mat("glossy", "#0b0c0f")}><boxGeometry args={[0.038, 0.012, 0.001]} /></mesh>
          ))}
          {/* the back: the dust port and the power cord */}
          <group position={[cx0, 0.22, 0.06]}>
            <mesh position={[-0.003, 0, 0]} material={blackPlastic()}><boxGeometry args={[0.006, 0.14, 0.14]} /></mesh>
            <mesh position={[-0.035, 0, 0]} rotation-z={Math.PI / 2} material={blackPlastic()} castShadow><cylinderGeometry args={[0.052, 0.052, 0.06, 32, 1, true]} /></mesh>
            <mesh position={[-0.066, 0, 0]} rotation-z={Math.PI / 2} material={blackPlastic()}><torusGeometry args={[0.052, 0.004, 8, 32]} /></mesh>
            <mesh position={[-0.02, 0, 0]} rotation-y={-Math.PI / 2} material={mat("glossy", "#050506")}><circleGeometry args={[0.049, 32]} /></mesh>
          </group>
          <mesh geometry={geo("saw-cord", () => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
            new THREE.Vector3(cx0, 0.62, -0.17), new THREE.Vector3(cx0 - 0.06, 0.55, -0.19), new THREE.Vector3(cx0 - 0.1, 0.2, -0.2),
            new THREE.Vector3(cx0 - 0.14, 0.012, -0.3), new THREE.Vector3(cx0 - 0.4, 0.012, -0.55)]), 60, 0.006, 8))} material={rubber("#141518")} castShadow />
          <mesh position={[cx0 - 0.002, 0.62, -0.17]} rotation-z={Math.PI / 2} material={blackPlastic()}><cylinderGeometry args={[0.012, 0.012, 0.012, 14]} /></mesh>
        </>
      )}
      {/* the height handwheel on the front */}
      <Handwheel position={SAW.handwheel} rotation-y={Math.PI / 2} r={0.075} />
      {/* the gauge */}
      {meter !== undefined && (
        <group position={SAW.gauge} rotation-y={Math.PI / 2}>
          <mesh rotation-x={Math.PI / 2} material={steel("#b9bec5")} castShadow><cylinderGeometry args={[0.04, 0.042, 0.012, 40]} /></mesh>
          <mesh position={[0, 0, 0.0062]} material={own("dial", () => new THREE.MeshStandardMaterial({ map: dialTex(), roughness: 0.5 }))}><circleGeometry args={[0.035, 40]} /></mesh>
          <group position={[0, 0, 0.0075]} rotation-z={-Math.PI * 0.25 - Math.PI * 1.5 * q(c01(meter) + 0.012 * Math.sin(f * 0.9) * (meter > 0.05 ? 1 : 0), 100)}>
            <mesh position={[0, -0.014, 0]} material={mat("white", "#d23a2a")}><boxGeometry args={[0.0022, 0.03, 0.001]} /></mesh>
          </group>
          <mesh position={[0, 0, 0.008]} rotation-x={Math.PI / 2} material={blackPlastic()}><cylinderGeometry args={[0.0035, 0.0035, 0.002, 12]} /></mesh>
          <mesh position={[0, 0, 0.0085]} material={mat("glass")}><circleGeometry args={[0.036, 40]} /></mesh>
        </group>
      )}

      {/* ---------- the switch box under the front rail: the red paddle, the status LEDs, the key */}
      <group>
        <BBox args={[0.07, 0.085, 0.14]} position={[0.405, 0.742, -0.26]} material={blackPlastic()} radius={0.008} />
        <BBox args={[0.012, 0.062, 0.13]} position={[0.446, 0.728, -0.26]} material={plastic("#c8261e", true)} radius={0.004} />
        <mesh position={[0.453, 0.728, -0.26]} material={plastic("#a81e17", true)}><boxGeometry args={[0.003, 0.012, 0.1]} /></mesh>
        <mesh position={[0.441, 0.775, -0.26]} material={mat("glossy", "#0a0b0d")}><boxGeometry args={[0.002, 0.014, 0.09]} /></mesh>
        <mesh position={[SAW.leds[0], SAW.leds[1], SAW.leds[2] + 0.022]} material={glow("#39ff6a", light === "green" ? 1 : 0.12)}><sphereGeometry args={[0.0045, 14, 10]} /></mesh>
        <mesh position={[SAW.leds[0], SAW.leds[1], SAW.leds[2] - 0.0]} material={glow("#ff3030", light === "red" ? 1 : 0.12)}><sphereGeometry args={[0.0045, 14, 10]} /></mesh>
        <mesh position={[SAW.leds[0], SAW.leds[1], SAW.leds[2] - 0.03]} rotation-z={Math.PI / 2} material={steel("#a3a8af")}><cylinderGeometry args={[0.006, 0.006, 0.004, 16]} /></mesh>
      </group>

      {/* ---------- inside: trunnions, rods, the pivot shaft */}
      <BBox args={[0.04, 0.08, 0.3]} position={[0.255, 0.775, 0]} material={castIron()} radius={0.006} />
      <BBox args={[0.035, 0.07, 0.3]} position={[-0.257, 0.78, 0]} material={castIron()} radius={0.006} />
      <BBox args={[0.04, 0.1, 0.04]} position={[0.255, 0.715, -0.065]} material={castIron()} radius={0.005} />
      {[-0.12, 0.12].map((z) => <Seg key={z} a={[-0.24, 0.8, z]} b={[0.235, 0.8, z]} r={0.01} material={steel("#a0a5ac")} seg={12} />)}
      <mesh position={[PIVOT[0], PIVOT[1], -0.035]} rotation-x={Math.PI / 2} material={steel("#b0b5bc")}><cylinderGeometry args={[0.012, 0.012, 0.11, 16]} /></mesh>
      {/* the elevation shaft, gearbox and lead screw */}
      <Seg a={[cx1, SAW.handwheel[1], 0]} b={[0.13, SAW.handwheel[1], 0]} r={0.008} material={steel("#a7acb3")} seg={12} />
      <BBox args={[0.05, 0.05, 0.05]} position={[0.12, SAW.handwheel[1], 0]} material={castIron()} radius={0.006} />
      <Seg a={[0.12, SAW.handwheel[1] + 0.025, 0]} b={[0.12, 0.735, 0]} r={0.0075} material={steel("#8f959d")} seg={12} />
      {/* the motor, its fins, fan cover, junction box, pulley, bracket */}
      <group position={[motorP[0], motorP[1], 0]}>
        <mesh position={[0, 0, 0.06]} rotation-x={Math.PI / 2} material={paintedMetal("#4a5361")} {...sh}><cylinderGeometry args={[0.075, 0.075, 0.22, 40]} /></mesh>
        {Array.from({ length: 9 }, (_, i) => (
          <mesh key={i} position={[0, 0, -0.03 + i * 0.022]} rotation-x={Math.PI / 2} material={paintedMetal("#434b58")}><cylinderGeometry args={[0.079, 0.079, 0.005, 40]} /></mesh>
        ))}
        {[-0.055, 0.175].map((z) => <mesh key={z} position={[0, 0, z]} rotation-x={Math.PI / 2} material={castIron()} castShadow><cylinderGeometry args={[0.068, 0.072, 0.02, 32]} /></mesh>)}
        <mesh position={[0, 0, 0.2]} rotation-x={Math.PI / 2} material={blackPlastic()}><cylinderGeometry args={[0.066, 0.068, 0.03, 32]} /></mesh>
        <BBox args={[0.06, 0.035, 0.06]} position={[0.02, 0.09, 0.08]} material={paintedMetal("#3e4652")} radius={0.005} />
        <mesh position={[0, 0, -0.08]} rotation-x={Math.PI / 2} material={steel("#a8adb4")}><cylinderGeometry args={[0.008, 0.008, 0.05, 12]} /></mesh>
        <mesh position={[0, 0, -0.095]} rotation-x={Math.PI / 2} material={steel("#8a9098")} castShadow><cylinderGeometry args={[0.025, 0.025, 0.018, 28]} /></mesh>
      </group>
      <Seg a={[-0.25, 0.75, -0.06]} b={[motorP[0] - 0.05, motorP[1] + 0.06, -0.06]} r={0.012} material={castIron()} seg={10} />
      <Belt a={arbor} ra={0.034} b={motorP} rb={0.027} z={-0.095} />

      {/* ---------- the spring-held bracket under the arm: a hooked steel plate on a pin, pulled up under the arm by a
          coil spring; on `latch` it snaps away (the arm's shove tears it out) and its spring flicks */}
      <Latch k={latch} f={f} />
      {/* ---------- the arbor arm and everything it carries (swings on the pivot with `drop`) */}
      <group position={[PIVOT[0], PIVOT[1] + 0.003 * punch(f, hit), 0]} rotation-z={dropA}>
        <group position={[-PIVOT[0], -PIVOT[1], 0]}>
          <mesh geometry={arm} position={[0, 0, -0.04]} material={castIron()} {...sh} />
          <mesh position={[ARBOR[0], ARBOR[1], -0.04]} rotation-x={Math.PI / 2} material={castIron()} castShadow><cylinderGeometry args={[0.024, 0.024, 0.034, 28]} /></mesh>
          <mesh position={[ARBOR[0], ARBOR[1], -0.05]} rotation-x={Math.PI / 2} material={steel("#b4b9c0")}><cylinderGeometry args={[0.0079, 0.0079, 0.12, 16]} /></mesh>
          <mesh position={[ARBOR[0], ARBOR[1], -0.095]} rotation-x={Math.PI / 2} material={steel("#8a9098")} castShadow><cylinderGeometry args={[0.032, 0.032, 0.02, 32]} /></mesh>
          {[-0.088, -0.095, -0.102].map((z) => (
            <mesh key={z} position={[ARBOR[0], ARBOR[1], z]} rotation-x={Math.PI / 2} material={steel("#6f757d")}><torusGeometry args={[0.0325, 0.0012, 4, 40]} /></mesh>
          ))}
          <mesh geometry={mount} position={[0, 0, -0.021]} material={castIron()} castShadow />
          <mesh geometry={knifeGeo()} material={steel("#aeb3ba")} {...sh} />
          <BBox args={[0.03, 0.026, 0.02]} position={[ARBOR[0] + Math.cos((180 * Math.PI) / 180) * (R_TIP + 0.03), ARBOR[1] + 0.001, -0.004]} material={castIron()} radius={0.004} />
          <Blade position={[ARBOR[0], ARBOR[1], 0]} angle={blade} blur={blur} glow={bladeGlow} />
          {cartridge && <BrakeCartridge position={[cartPos[0], cartPos[1], -0.5 * c01(cartridgeSlide)]} rotation-z={CART_ANGLE - Math.PI}
            brake={brake} open={cartridgeOpen} spring={spring} wire={wire} spark={spark} f={f} marks={marks} led={cartLed} />}
        </group>
      </group>
    </group>
  );
};

// ---------------------------------------------------------------------------------------------------------------
// props and the place

/** A hot dog (a sausage) lying along x with its underside on y = 0: glossy, slightly curved, darker ends; `nick` 0..1 a
 * small cut across its top at the middle. `length` metres (default 0.15). */
export const HotDog: React.FC<Group & { nick?: number; length?: number; f?: number; hit?: number | number[] }> = ({ nick = 0, length = 0.15, f = 0, hit, ...g }) => {
  const sq = punch(f, hit);
  const r = 0.011, L = length;
  const body = geo(`hotdog|${L.toFixed(3)}`, () => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
    new THREE.Vector3(-L / 2 + r, 0, -0.004), new THREE.Vector3(-L / 4, 0, 0.002), new THREE.Vector3(0, 0, 0.005),
    new THREE.Vector3(L / 4, 0, 0.002), new THREE.Vector3(L / 2 - r, 0, -0.004)]), 48, r, 24));
  const skin = mat("glossy", "#a8482c", { roughness: 0.3, clearcoat: 0.7, clearcoatRoughness: 0.18 });
  const ends = mat("glossy", "#8a3820", { roughness: 0.35, clearcoat: 0.6 });
  const k = q(nick, 20);
  return (
    <group {...g}>
      <group position={[0, r, 0]} scale={[1 + 0.04 * sq, 1 - 0.12 * sq, 1 + 0.08 * sq]}>
        <mesh geometry={body} material={skin} {...sh} />
        {[-1, 1].map((sd) => (
          <mesh key={sd} position={[sd * (L / 2 - r), 0, -0.004]} material={ends} castShadow><sphereGeometry args={[r, 20, 14]} /></mesh>
        ))}
        {/* the twist marks at each end */}
        {[-1, 1].map((sd) => (
          <mesh key={`t${sd}`} position={[sd * (L / 2 - r * 0.15), 0, -0.004]} rotation-z={Math.PI / 2} material={mat("glossy", "#6e2c18")}><cylinderGeometry args={[0.0025, 0.004, 0.004, 10]} /></mesh>
        ))}
        {k > 0 && (
          <group position={[0, r * 0.97, 0.005]}>
            <mesh material={mat("white", "#e7a08a", { roughness: 0.6 })}><boxGeometry args={[0.0016, 0.0012, 0.004 + 0.012 * k]} /></mesh>
            <mesh position={[0, 0.0004, 0]} material={mat("white", "#7a1d12", { roughness: 0.5 })}><boxGeometry args={[0.0007, 0.0012, 0.003 + 0.011 * k]} /></mesh>
          </group>
        )}
      </group>
    </group>
  );
};

/** A pine plank lying flat, length along x, its underside on y = 0: `size` [length, thickness, width] (default a 1×6,
 * 0.6 m), pale wood with wavy grain and knots (`seed` changes them). */
export const PineBoard: React.FC<Group & { size?: V3; seed?: string }> = ({ size = [0.6, 0.019, 0.14], seed = "pine", ...g }) => {
  const m = own(`pine|${seed}`, () => finish(new THREE.MeshPhysicalMaterial({ map: pineTex(seed), roughness: 0.72, metalness: 0, sheen: 0.2 }), "clay"));
  return (
    <group {...g}>
      <BBox args={size} position={[0, size[1] / 2, 0]} material={m} radius={0.0015} />
    </group>
  );
};

/** A home woodshop round the saw (the saw itself stands at the origin): a concrete floor, a block wall behind (z = -1.8) with
 * a pegboard of tools (hammer, adjustable wrench, framing square, hand saw, two F-clamps), a workbench with a vise and boards,
 * a side wall with a shelf of cans, a shop vac, a hanging shop light over the saw and a clamp lamp (warm). `lamp` 0..1. */
export const Workshop: React.FC<Group & { lamp?: number; f?: number }> = ({ lamp = 1, f = 0, ...g }) => {
  const wood = (c: string) => mat("clay", c, { roughness: 0.75 });
  const peg = own("pegboard", () => finish(new THREE.MeshPhysicalMaterial({ map: pegTex(), roughness: 0.85 }), "clay"));
  const hum = 0.97 + 0.03 * Math.sin(f * 0.21);
  return (
    <group {...g}>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.0005, 0]} material={concrete("#a29d93", [5, 5])} receiveShadow><planeGeometry args={[9, 9]} /></mesh>
      {/* the back wall and its pegboard */}
      <mesh position={[0, 1.4, -1.8]} material={concrete("#cdc6b6", [3, 1.5])} receiveShadow><planeGeometry args={[9, 2.8]} /></mesh>
      <mesh position={[-0.7, 1.45, -1.795]} material={peg} receiveShadow><boxGeometry args={[2.6, 1.2, 0.006]} /></mesh>
      <group position={[0, 0, -1.78]}>
        {/* hammer */}
        <group position={[-1.6, 1.5, 0]} rotation-z={0.08}>
          <mesh material={wood("#b5834f")} castShadow><cylinderGeometry args={[0.014, 0.016, 0.33, 12]} /></mesh>
          <BBox args={[0.13, 0.03, 0.026]} position={[0.02, 0.17, 0]} material={steel("#6e737a")} radius={0.004} />
        </group>
        {/* adjustable wrench */}
        <group position={[-1.25, 1.55, 0]} rotation-z={-0.1}>
          <mesh material={steel("#b4b9c0")} castShadow><boxGeometry args={[0.03, 0.25, 0.008]} /></mesh>
          <mesh position={[0, 0.14, 0]} material={steel("#b4b9c0")}><torusGeometry args={[0.03, 0.01, 8, 20, Math.PI * 1.5]} /></mesh>
        </group>
        {/* framing square */}
        <group position={[-0.95, 1.2, 0]}>
          <mesh position={[0, 0.3, 0]} material={steel("#c9ced5")} castShadow><boxGeometry args={[0.04, 0.6, 0.003]} /></mesh>
          <mesh position={[0.2, 0.02, 0]} material={steel("#c9ced5")} castShadow><boxGeometry args={[0.4, 0.04, 0.003]} /></mesh>
        </group>
        {/* hand saw */}
        <group position={[-0.25, 1.55, 0]} rotation-z={-0.15}>
          <mesh material={steel("#c3c8cf")} castShadow geometry={geo("handsaw", () => plateXY([[-0.25, -0.05], [0.25, -0.02], [0.25, 0.06], [-0.25, 0.08]], [], 0.002))} />
          <BBox args={[0.1, 0.12, 0.022]} position={[0.29, 0.02, 0]} material={wood("#7a4a2a")} radius={0.01} />
        </group>
        {/* two F-clamps */}
        {[0.3, 0.45].map((x, i) => (
          <group key={i} position={[x, 1.45, 0.01]}>
            <mesh material={steel("#8d939b")} castShadow><boxGeometry args={[0.02, 0.42, 0.008]} /></mesh>
            <BBox args={[0.09, 0.025, 0.02]} position={[0.035, 0.2, 0]} material={steel("#8d939b")} radius={0.004} />
            <BBox args={[0.09, 0.025, 0.02]} position={[0.035, -0.05 + 0.04 * i, 0]} material={paintedMetal(i ? "#c8261e" : "#e0a21a")} radius={0.004} />
            <mesh position={[0.07, -0.11 + 0.04 * i, 0]} material={wood("#c08a4f")}><cylinderGeometry args={[0.012, 0.012, 0.1, 12]} /></mesh>
          </group>
        ))}
        {/* pegs */}
        {[[-1.6, 1.7], [-1.25, 1.72], [-0.95, 1.83], [-0.25, 1.66], [0.3, 1.68], [0.45, 1.68]].map(([x, y], i) => (
          <mesh key={`pg${i}`} position={[x!, y!, 0.02]} rotation-x={Math.PI / 2} material={steel("#9aa0a8")}><cylinderGeometry args={[0.003, 0.003, 0.04, 6]} /></mesh>
        ))}
      </group>
      {/* the workbench, its vise and a stack of boards */}
      <group position={[-1.3, 0, -1.4]}>
        <BBox args={[2.0, 0.07, 0.7]} position={[0, 0.88, 0]} material={wood("#c79c62")} radius={0.01} />
        {[[-0.95, -0.3], [0.95, -0.3], [-0.95, 0.3], [0.95, 0.3]].map(([x, z], i) => (
          <BBox key={i} args={[0.07, 0.85, 0.07]} position={[x!, 0.425, z!]} material={wood("#b48a52")} radius={0.006} />
        ))}
        <BBox args={[1.9, 0.03, 0.6]} position={[0, 0.2, 0]} material={wood("#b48a52")} radius={0.005} />
        <group position={[0.85, 0.86, 0.38]}>
          <BBox args={[0.18, 0.08, 0.06]} material={paintedMetal("#2f5d8a")} radius={0.008} />
          <mesh position={[0, -0.01, 0.07]} rotation-x={Math.PI / 2} material={steel("#a8adb4")}><cylinderGeometry args={[0.008, 0.008, 0.1, 10]} /></mesh>
        </group>
        {[0, 1, 2].map((i) => <PineBoard key={i} seed={`bench${i}`} size={[1.2, 0.019, 0.14]} position={[-0.3 + 0.01 * i, 0.915 + 0.019 * i, -0.1 + 0.005 * i]} rotation-y={0.02 * i} />)}
        {/* a clamp lamp on the bench, warm */}
        <group position={[-0.8, 0.915, -0.2]}>
          <mesh material={steel("#8d939b")}><cylinderGeometry args={[0.05, 0.06, 0.02, 20]} /></mesh>
          <Seg a={[0, 0.01, 0]} b={[0.12, 0.35, 0.05]} r={0.006} material={steel("#8d939b")} />
          <Seg a={[0.12, 0.35, 0.05]} b={[0.3, 0.45, 0.15]} r={0.006} material={steel("#8d939b")} />
          <mesh position={[0.32, 0.42, 0.17]} rotation-x={0.6} material={mat("white", "#c79a2e", { side: THREE.DoubleSide, metalness: 0.5, roughness: 0.4 })}><coneGeometry args={[0.08, 0.1, 24, 1, true]} /></mesh>
          <mesh position={[0.32, 0.39, 0.19]} material={glow("#ffe0a8", q(lamp))}><sphereGeometry args={[0.025, 12, 8]} /></mesh>
          <pointLight position={[0.32, 0.36, 0.22]} intensity={1.2 * lamp} distance={2.5} decay={2} color="#ffcf8a" />
        </group>
      </group>
      {/* the side wall, a shelf of cans, the shop vac */}
      <mesh position={[-2.8, 1.4, 0.6]} rotation-y={Math.PI / 2} material={concrete("#c9c2b2", [3, 1.5])} receiveShadow><planeGeometry args={[5, 2.8]} /></mesh>
      <BBox args={[0.3, 0.025, 1.2]} position={[-2.64, 1.35, 0.2]} material={wood("#a67c48")} radius={0.004} />
      {Array.from({ length: 6 }, (_, i) => (
        <mesh key={`can${i}`} position={[-2.64, 1.36 + 0.06 + 0.02 * (i % 2), -0.3 + i * 0.19]} material={paintedMetal(["#b23a2a", "#2f6aa8", "#e0c050", "#5a8a4a", "#d8d4cc", "#3a3d44"][i]!)} castShadow>
          <cylinderGeometry args={[0.06, 0.06, 0.12 + 0.04 * (i % 2), 24]} />
        </mesh>
      ))}
      <group position={[-1.2, 0, 1.0]}>
        <mesh position={[0, 0.25, 0]} material={plastic("#c8261e", true)} castShadow><cylinderGeometry args={[0.2, 0.18, 0.46, 32]} /></mesh>
        <mesh position={[0, 0.5, 0]} material={plastic("#1c1d21")} castShadow><cylinderGeometry args={[0.17, 0.2, 0.08, 32]} /></mesh>
        <mesh geometry={geo("vac-hose", () => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
          new THREE.Vector3(0.1, 0.5, 0), new THREE.Vector3(0.35, 0.35, -0.2), new THREE.Vector3(0.5, 0.04, -0.5), new THREE.Vector3(0.8, 0.12, -0.95)]), 40, 0.025, 10))}
          material={plastic("#26272c")} castShadow />
        {[0, 1, 2, 3].map((i) => <mesh key={i} position={[0.15 * Math.cos(i * 1.57), 0.02, 0.15 * Math.sin(i * 1.57)]} material={blackPlastic()}><sphereGeometry args={[0.025, 10, 8]} /></mesh>)}
      </group>
      {/* the shop light over the saw */}
      <group position={[0, 2.3, 0.1]}>
        <BBox args={[1.2, 0.05, 0.16]} material={paintedMetal("#d8d6d0")} radius={0.008} />
        {[-0.04, 0.04].map((z) => <mesh key={z} position={[0, -0.035, z]} rotation-z={Math.PI / 2} material={glow("#fff1d6", q(lamp * hum, 20))}><cylinderGeometry args={[0.013, 0.013, 1.1, 12]} /></mesh>)}
        {[-0.5, 0.5].map((x) => <Seg key={x} a={[x, 0.03, 0]} b={[x, 0.6, 0]} r={0.003} material={steel("#8d939b")} />)}
        <pointLight position={[0, -0.25, 0]} intensity={2.4 * lamp} distance={5} decay={2} color="#ffe2b8" />
      </group>
    </group>
  );
};


