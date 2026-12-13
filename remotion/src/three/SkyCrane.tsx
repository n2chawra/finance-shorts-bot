// SkyCrane (2026-12-13, for v-20261213-21, NASA Perseverance's landing): the Mars 2020 entry, descent and landing
// hardware as NASA's landing animations lay it out. `MarsRover` (a Perseverance-style rover, nose toward +x, wheel
// bottoms at y = 0: a white body box, the remote-sensing mast at the front right with its camera head, the folded
// robotic arm on the front, the finned power source (RTG) slanting off the back, six wheels on rocker-bogie legs;
// `wheels` spin, `mast` 0 folded → 1 up, `look` turns the head, `settle` sinks the body on its springs, `fold` tucks
// the wheels in for the drop, `lit` glows the body edge), `DescentStage` (the rocket pack, centre at the origin: a
// flat frame with four propellant tanks, eight throttled thrusters in four pairs at the corners pointing down and
// out; `fire` 0..1 or `fireAt(i)` lights each plume, `lit` glows its rim, the bridle spool under its belly), `Ropes`
// (the three nylon bridles from the stage's belly to the rover's deck: `top`/`bottom` points, `slack` 0..1 sags them,
// `cut` 0..1 drops them, `lit`), `STAGE_ROPE_TOP` / `ROVER_ROPE_AT` (attach points), `Aeroshell` (the capsule: the
// blunt heat shield under the conical backshell; `heat` 0..1 glows the shield, `shieldOff` 0..1 drops and tumbles it,
// `open` opens the backshell's bottom), `Parachute` (a disk-gap-band canopy in orange and white on its lines: `open`
// 0..1, `f` breathes it), `PlasmaTrail` (hot gas streaming off the shield, `k`), `MarsGround` (rusty plain with
// seeded rocks and low ridges to the horizon), `DustBlast` (dust pushed out along the ground and up from a point,
// `k`, `t`), `CrashPuff` (a far dust cloud), `MARS_SKY` (butterscotch sky backdrop). Units: metres, the rover about
// 3 m long. Pure functions of their props (drive them from the frame): no clocks, no Math.random. Figures come in
// as props from `params.fig`; nothing here types one. Illustrations, not to scale.
import React, { useMemo } from "react";
import * as THREE from "three";
import { TECH, rnd, type V3 } from "./core";
import { glow, mat } from "./Proc";
import { BevelGeometry } from "./Bevel";
import { brushedAluminium, paintedMetal, rubber, steel } from "./materials";
import { Plume } from "./daylight/rocket";
import { punch } from "./Turbofan";

const c01 = (x: number) => Math.min(1, Math.max(0, x));
const qz = (x: number, n = 10) => Math.round(c01(x) * n) / n;
const sh = { castShadow: true, receiveShadow: true } as const;

/** The butterscotch Martian sky, for <Stage3D backdrop>. */
export const MARS_SKY = { top: "#6b4a3c", bottom: "#d9a47a", glow: "rgba(255,214,170,0.12)" };
/** High above Mars, dark sky over the haze. */
export const MARS_HIGH = { top: "#0b0d16", bottom: "#5b3a2c", glow: "rgba(255,170,120,0.08)" };

const BB: React.FC<{ args: V3; radius?: number; position?: V3; rotation?: V3; material: THREE.Material }> = ({ args, radius, material, position, rotation }) => (
  <mesh position={position} rotation={rotation} material={material} {...sh}>
    <BevelGeometry args={args} radius={radius} />
  </mesh>
);

/** A rod from a to b (a cylinder turned to the segment). */
export const CraneRod: React.FC<{ a: V3; b: V3; r: number; material: THREE.Material; cast?: boolean }> = ({ a, b, r, material, cast = true }) => {
  const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b);
  const len = va.distanceTo(vb);
  const mid = va.clone().add(vb).multiplyScalar(0.5);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), vb.clone().sub(va).normalize());
  return (
    <mesh position={mid} quaternion={q} material={material} castShadow={cast}>
      <cylinderGeometry args={[r, r, Math.max(0.001, len), 8]} />
    </mesh>
  );
};

// ------------------------------------------------------------------------------------------------ the rover

export const ROVER = { L: 3.0, W: 2.7, wheelR: 0.27, wheelW: 0.32, bodyY: 1.0, bodyH: 0.55, bodyL: 2.1, bodyW: 1.5, wheelX: [1.05, 0, -1.05], wheelZ: 1.15 };
/** Where the three ropes tie on the rover's deck (rover space). */
export const ROVER_ROPE_AT: V3[] = [[0.75, 1.3, 0], [-0.55, 1.3, 0.6], [-0.55, 1.3, -0.6]];

const Wheel: React.FC<{ at: V3; spin: number; side: 1 | -1 }> = ({ at, spin, side }) => {
  const r = ROVER.wheelR, w = ROVER.wheelW;
  return (
    <group position={at} rotation-x={Math.PI / 2} rotation-y={0}>
      <group rotation-y={spin * side}>
        <mesh material={brushedAluminium("#b9bcc0")} {...sh}><cylinderGeometry args={[r, r, w, 28, 1, false]} /></mesh>
        {Array.from({ length: 12 }, (_, i) => (
          <mesh key={i} rotation-y={(i / 12) * Math.PI * 2} position={[0, 0, 0]} material={paintedMetal("#7d7f84")}>
            <boxGeometry args={[r * 2.04, w * 0.9, 0.025]} />
          </mesh>
        ))}
        <mesh position={[0, side * w * 0.52, 0]} material={paintedMetal("#2d2f33")}><cylinderGeometry args={[r * 0.55, r * 0.55, 0.02, 20]} /></mesh>
      </group>
    </group>
  );
};

export type MarsRoverProps = { f?: number; hit?: number | number[]; wheels?: number; mast?: number; look?: number; settle?: number; fold?: number; lit?: number; ghost?: number };

/** A Perseverance-style rover, nose toward +x, wheel bottoms at y = 0. */
export const MarsRover: React.FC<MarsRoverProps> = ({ f = 0, hit, wheels = 0, mast = 1, look = 0, settle = 0, fold = 0, lit = 0, ghost = 0 }) => {
  const white = useMemo(() => paintedMetal("#e7e3dc"), []);
  const grey = useMemo(() => paintedMetal("#6f7378"), []);
  const dark = useMemo(() => paintedMetal("#2a2c30"), []);
  const gold = useMemo(() => mat("gold", "#c9a24a"), []);
  const edge = glow(TECH.cyan, 1.6 * qz(lit));
  const by = ROVER.bodyY - 0.08 * c01(settle) + 0.18 * c01(fold);
  const wz = ROVER.wheelZ - 0.25 * c01(fold);
  const ghostMat = ghost > 0.02 ? mat("clay", "#9fd4ff", { transparent: true, opacity: 0.3 * qz(ghost), depthWrite: false }) : null;
  const body = ghostMat ?? white;
  const ps = 1 + 0.04 * punch(f, hit);
  return (
    <group scale={[ps, ps, ps]}>
      {/* body: the warm box with its deck */}
      <BB args={[ROVER.bodyL, ROVER.bodyH, ROVER.bodyW]} radius={0.05} position={[0, by, 0]} material={body} />
      <BB args={[ROVER.bodyL + 0.12, 0.06, ROVER.bodyW + 0.1]} radius={0.02} position={[0, by + ROVER.bodyH / 2 + 0.03, 0]} material={ghostMat ?? grey} />
      {lit > 0.02 && <mesh position={[0, by + ROVER.bodyH / 2 + 0.07, 0]} material={edge}><boxGeometry args={[ROVER.bodyL + 0.14, 0.02, ROVER.bodyW + 0.12]} /></mesh>}
      {/* the deck's sample tubes and antennas */}
      <mesh position={[-0.3, by + ROVER.bodyH / 2 + 0.12, 0.45]} material={grey} castShadow><cylinderGeometry args={[0.16, 0.16, 0.06, 20]} /></mesh>
      <mesh position={[0.35, by + ROVER.bodyH / 2 + 0.1, -0.45]} material={dark} castShadow><boxGeometry args={[0.35, 0.06, 0.25]} /></mesh>
      {/* RTG: the finned power source slanting off the back */}
      <group position={[-ROVER.bodyL / 2 - 0.2, by + 0.2, 0]} rotation-z={0.55}>
        <mesh material={dark} {...sh}><cylinderGeometry args={[0.16, 0.16, 0.7, 16]} /></mesh>
        {Array.from({ length: 8 }, (_, i) => (
          <mesh key={i} rotation-y={(i / 8) * Math.PI} material={grey}><boxGeometry args={[0.6, 0.62, 0.02]} /></mesh>
        ))}
      </group>
      {/* the mast at the front right, folding up */}
      <group position={[ROVER.bodyL / 2 - 0.15, by + ROVER.bodyH / 2, -0.5]} rotation-z={(1 - c01(mast)) * -1.45}>
        <mesh position={[0, 0.55, 0]} material={white} castShadow><cylinderGeometry args={[0.06, 0.07, 1.1, 12]} /></mesh>
        <group position={[0, 1.15, 0]} rotation-y={look}>
          <BB args={[0.26, 0.2, 0.5]} radius={0.03} position={[0, 0, 0]} material={white} />
          {[-0.14, 0.14].map((z) => <mesh key={z} position={[0.14, 0, z]} rotation-z={Math.PI / 2} material={dark}><cylinderGeometry args={[0.055, 0.055, 0.04, 16]} /></mesh>)}
          <mesh position={[0.14, 0.05, 0]} rotation-z={Math.PI / 2} material={glow("#7fd7ff", 1.2 * qz(lit))}><cylinderGeometry args={[0.03, 0.03, 0.045, 12]} /></mesh>
        </group>
      </group>
      {/* the folded robotic arm across the front */}
      <group position={[ROVER.bodyL / 2 + 0.08, by - 0.05, 0]}>
        <mesh rotation-x={Math.PI / 2} material={white} castShadow><cylinderGeometry args={[0.05, 0.05, 1.1, 10]} /></mesh>
        <BB args={[0.22, 0.25, 0.3]} radius={0.03} position={[0.05, -0.1, 0.45]} material={grey} />
        <mesh position={[0.08, -0.05, -0.45]} material={gold}><cylinderGeometry args={[0.09, 0.09, 0.2, 12]} /></mesh>
      </group>
      {/* rocker-bogie legs and six wheels */}
      {([1, -1] as const).map((s) => {
        const hip: V3 = [0.15, by - 0.1, s * (ROVER.bodyW / 2 + 0.05)];
        const front: V3 = [ROVER.wheelX[0]!, ROVER.wheelR, s * wz];
        const bogie: V3 = [-0.55, ROVER.wheelR + 0.38, s * wz];
        const mid: V3 = [ROVER.wheelX[1]!, ROVER.wheelR, s * wz];
        const back: V3 = [ROVER.wheelX[2]!, ROVER.wheelR, s * wz];
        return (
          <group key={s}>
            <CraneRod a={hip} b={[front[0], front[1] + 0.05, front[2]]} r={0.035} material={white} />
            <CraneRod a={hip} b={bogie} r={0.035} material={white} />
            <CraneRod a={bogie} b={[mid[0], mid[1] + 0.05, mid[2]]} r={0.03} material={white} />
            <CraneRod a={bogie} b={[back[0], back[1] + 0.05, back[2]]} r={0.03} material={white} />
            {[front, mid, back].map((w, i) => <Wheel key={i} at={w} spin={wheels} side={s} />)}
          </group>
        );
      })}
      {/* the rover's belly shadow block, wheels hidden behind it read as one machine */}
      <mesh position={[0, by - ROVER.bodyH / 2 - 0.02, 0]} material={dark}><boxGeometry args={[ROVER.bodyL * 0.9, 0.04, ROVER.bodyW * 0.9]} /></mesh>
    </group>
  );
};

// ------------------------------------------------------------------------------------------------ the rocket pack

/** The eight nozzles: four pairs at the corners, each canted out. Stage space; the stage's centre at the origin. */
export const STAGE_THRUSTERS: { at: V3; out: V3 }[] = ([[1, 1], [1, -1], [-1, 1], [-1, -1]] as const).flatMap(([sx, sz]) => [
  { at: [sx * 1.55, -0.25, sz * 1.05] as V3, out: [sx * 0.25, 0, sz * 0.1] as V3 },
  { at: [sx * 1.25, -0.25, sz * 1.35] as V3, out: [sx * 0.1, 0, sz * 0.25] as V3 },
]);
/** The bridle spool under the stage's belly, where the ropes come out. */
export const STAGE_ROPE_TOP: V3[] = [[0.25, -0.45, 0], [-0.12, -0.45, 0.2], [-0.12, -0.45, -0.2]];

export type DescentStageProps = { hit?: number | number[]; fire?: number; fireAt?: (i: number) => number; f?: number; plume?: number; lit?: number; ringLit?: number; ghost?: number };

/** The descent stage, centre at the origin, thrusters pointing down. */
export const DescentStage: React.FC<DescentStageProps> = ({ hit, fire = 0, fireAt, f = 0, plume = 1.6, lit = 0, ringLit = 0, ghost = 0 }) => {
  const frameMat = useMemo(() => paintedMetal("#8e8f92"), []);
  const foil = useMemo(() => mat("gold", "#c79a3e"), []);
  const tankMat = useMemo(() => steel("#c9ccd1"), []);
  const nozzleMat = useMemo(() => paintedMetal("#2b2b2e"), []);
  const ghostMat = ghost > 0.02 ? mat("clay", "#ff9b7a", { transparent: true, opacity: 0.35 * qz(ghost), depthWrite: false }) : null;
  const rim = glow(TECH.amber, 1.8 * qz(lit));
  const ring = glow("#ffb347", 2.2 * qz(ringLit));
  const shape = useMemo(() => {
    const s = new THREE.Shape();
    const pts: [number, number][] = [[1.7, 0.7], [0.9, 1.5], [-0.9, 1.5], [-1.7, 0.7], [-1.7, -0.7], [-0.9, -1.5], [0.9, -1.5], [1.7, -0.7]];
    pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
    s.closePath();
    return s;
  }, []);
  const ps = 1 + 0.04 * punch(f, hit);
  return (
    <group scale={[ps, ps, ps]}>
      {/* the octagonal deck with its foil-wrapped body */}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.1, 0]} material={ghostMat ?? frameMat} {...sh}>
        <extrudeGeometry args={[shape, { depth: 0.2, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 2 }]} />
      </mesh>
      <BB args={[1.6, 0.42, 1.4]} radius={0.06} position={[0, -0.12, 0]} material={ghostMat ?? foil} />
      {lit > 0.02 && <mesh rotation-x={-Math.PI / 2} position={[0, 0.34, 0]} material={rim}><ringGeometry args={[1.55, 1.68, 8]} /></mesh>}
      {/* four propellant tanks on top */}
      {([[0.85, 0.75], [0.85, -0.75], [-0.85, 0.75], [-0.85, -0.75]] as const).map(([x, z], i) => (
        <mesh key={i} position={[x, 0.62, z]} material={ghostMat ?? tankMat} {...sh}><sphereGeometry args={[0.42, 24, 16]} /></mesh>
      ))}
      <mesh position={[0, 0.55, 0]} material={ghostMat ?? frameMat} castShadow><cylinderGeometry args={[0.32, 0.32, 0.5, 18]} /></mesh>
      {/* the bridle spool under the belly */}
      <mesh position={[0, -0.4, 0]} rotation-x={Math.PI / 2} material={ghostMat ?? nozzleMat}><cylinderGeometry args={[0.18, 0.18, 0.4, 16]} /></mesh>
      {/* eight thrusters on arms */}
      {STAGE_THRUSTERS.map((t, i) => {
        const k = fireAt ? fireAt(i) : fire;
        const tilt = new THREE.Euler(t.out[2] * 1.1, 0, -t.out[0] * 1.1);
        return (
          <group key={i}>
            <CraneRod a={[t.at[0] * 0.6, 0, t.at[2] * 0.6]} b={[t.at[0], t.at[1] + 0.12, t.at[2]]} r={0.04} material={ghostMat ?? frameMat} />
            <group position={t.at} rotation={tilt}>
              <mesh position={[0, 0.05, 0]} material={ghostMat ?? frameMat}><cylinderGeometry args={[0.09, 0.09, 0.14, 12]} /></mesh>
              <mesh position={[0, -0.12, 0]} material={nozzleMat} castShadow><cylinderGeometry args={[0.07, 0.15, 0.22, 16, 1, true]} /></mesh>
              {ringLit > 0.02 && <mesh position={[0, -0.24, 0]} rotation-x={Math.PI / 2} material={ring}><torusGeometry args={[0.15, 0.02, 8, 20]} /></mesh>}
              <group position={[0, -0.23, 0]}>
                <Plume f={f + i * 3} k={k} r={0.12} len={plume} seed={`ds${i}`} />
              </group>
            </group>
          </group>
        );
      })}
    </group>
  );
};

// ------------------------------------------------------------------------------------------------ the ropes

/** The three bridles from `top` points (world) down to `bottom` points (world); `slack` sags them, `cut` drops them. */
export const Ropes: React.FC<{ top: V3[]; bottom: V3[]; slack?: number; cut?: number; lit?: number }> = ({ top, bottom, slack = 0, cut = 0, lit = 0 }) => {
  const rope = useMemo(() => mat("clay", "#efe6cf"), []);
  const hot = glow(TECH.cyan, 1.8 * qz(lit));
  const n = 8;
  return (
    <group>
      {top.map((a, r) => {
        const b = bottom[r] ?? bottom[0]!;
        const pts: V3[] = Array.from({ length: n + 1 }, (_, i) => {
          const u = i / n;
          const sag = Math.sin(u * Math.PI) * 0.5 * c01(slack);
          // after the cut the rope falls from its top: the top end drops onto the deck
          const drop = c01(cut) * (1 - u) * (a[1] - b[1]) * 0.98;
          return [a[0] + (b[0] - a[0]) * u + sag * 0.6 * (r - 1), a[1] + (b[1] - a[1]) * u - drop - sag * 0.2, a[2] + (b[2] - a[2]) * u + sag * 0.4];
        });
        return (
          <group key={r}>
            {pts.slice(1).map((p, i) => <CraneRod key={i} a={pts[i]!} b={p} r={0.022} material={lit > 0.02 ? hot : rope} cast={false} />)}
          </group>
        );
      })}
    </group>
  );
};

// ------------------------------------------------------------------------------------------------ the capsule

/** The aeroshell, centre of the shield's face at the origin, nose (heat shield) toward -y. */
export const Aeroshell: React.FC<{ heat?: number; shieldOff?: number; f?: number; open?: number; hit?: number | number[] }> = ({ heat = 0, shieldOff = 0, f = 0, open = 0, hit }) => {
  const shell = useMemo(() => paintedMetal("#ecebe6"), []);
  const shieldMat = useMemo(() => paintedMetal("#5b3a26"), []);
  const hot = glow("#ff7a2a", 2.4 * qz(heat));
  const drop = c01(shieldOff);
  const ps = 1 + 0.04 * punch(f, hit);
  return (
    <group scale={[ps, ps, ps]}>
      {/* backshell: a wide cone tapering up, with its parachute canister on top */}
      <mesh position={[0, 1.15, 0]} material={shell} {...sh}><cylinderGeometry args={[0.95, 2.25, 2.1, 48, 1, true]} /></mesh>
      <mesh position={[0, 2.3, 0]} material={shell} castShadow><cylinderGeometry args={[0.7, 0.95, 0.3, 32]} /></mesh>
      <mesh position={[0, 2.55, 0]} material={paintedMetal("#9a9ca0")}><cylinderGeometry args={[0.45, 0.6, 0.25, 24]} /></mesh>
      {open < 0.98 && <mesh position={[0, 0.05, 0]} rotation-x={Math.PI / 2} material={shell}><ringGeometry args={[0, 2.25 * (1 - c01(open)), 48]} /></mesh>}
      {/* heat shield: a blunt cone under it, dropping and tumbling away */}
      {drop < 0.99 && <group position={[0.4 * drop, -10 * drop * drop, 0]} rotation-z={1.6 * drop}>
        <mesh position={[0, -0.35, 0]} rotation-x={Math.PI} material={shieldMat} {...sh}><coneGeometry args={[2.3, 0.7, 48]} /></mesh>
        {heat > 0.02 && <mesh position={[0, -0.38, 0]} rotation-x={Math.PI} scale={[1.02 + 0.01 * Math.sin(f * 1.3), 1.02, 1.02]} material={hot}><coneGeometry args={[2.3, 0.72, 48, 1, true]} /></mesh>}
      </group>}
    </group>
  );
};

/** Hot gas streaming back off the heat shield (the shield's face at the origin, flow toward +y). */
export const PlasmaTrail: React.FC<{ k: number; f: number }> = ({ k, f }) => {
  const mats = useMemo(() => ["#fff1c9", "#ffa040", "#ff4a1a"].map((c) => new THREE.MeshBasicMaterial({ color: c, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, side: THREE.DoubleSide })), []);
  if (k <= 0.01) return null;
  mats.forEach((m, i) => (m.opacity = [0.55, 0.35, 0.22][i]! * k));
  const fl = 1 + 0.06 * Math.sin(f * 1.9);
  return (
    <group>
      {mats.map((m, i) => (
        <mesh key={i} position={[0, 3 + i * 2.2, 0]} material={m} scale={[fl, 1, fl]}><cylinderGeometry args={[2.6 + i * 0.6, 1.2 + i * 0.4, 7 + i * 4, 32, 1, true]} /></mesh>
      ))}
    </group>
  );
};

/** A disk-gap-band parachute, its canopy's mouth at y = 0 opening up; lines run down to `to` (local). */
export const Parachute: React.FC<{ open: number; f?: number; to?: V3; r?: number }> = ({ open, f = 0, to = [0, -9, 0], r = 5 }) => {
  const orange = useMemo(() => mat("clay", "#e0632a", { side: THREE.DoubleSide }), []);
  const whiteC = useMemo(() => mat("clay", "#f2ede3", { side: THREE.DoubleSide }), []);
  const line = useMemo(() => mat("clay", "#d9d2c3"), []);
  const k = c01(open);
  if (k <= 0.01) return null;
  const breathe = 1 + 0.03 * Math.sin(f * 0.35);
  const R = r * (0.15 + 0.85 * k) * breathe;
  const gores = 16;
  return (
    <group>
      {/* the disk on top, a gap, then the band */}
      {Array.from({ length: gores }, (_, i) => (
        <mesh key={`d${i}`} position={[0, R * 0.42, 0]} material={i % 2 ? orange : whiteC}>
          <sphereGeometry args={[R, 4, 6, (i / gores) * Math.PI * 2, (Math.PI * 2) / gores, 0, Math.PI * 0.3]} />
        </mesh>
      ))}
      {Array.from({ length: gores }, (_, i) => (
        <mesh key={`b${i}`} position={[0, R * 0.42, 0]} material={i % 4 < 2 ? whiteC : orange}>
          <sphereGeometry args={[R, 4, 4, (i / gores) * Math.PI * 2, (Math.PI * 2) / gores, Math.PI * 0.34, Math.PI * 0.18]} />
        </mesh>
      ))}
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i / 12) * Math.PI * 2;
        return <CraneRod key={`l${i}`} a={[Math.cos(a) * R * 0.86, R * 0.42 - R * Math.cos(Math.PI * 0.52), Math.sin(a) * R * 0.86]} b={to} r={0.02} material={line} cast={false} />;
      })}
    </group>
  );
};

// ------------------------------------------------------------------------------------------------ the place

const groundTex = new Map<string, THREE.CanvasTexture>();
function marsGroundTexture(seed: string): THREE.CanvasTexture {
  const hit = groundTex.get(seed);
  if (hit) return hit;
  const W = 1024;
  const c = document.createElement("canvas");
  c.width = W; c.height = W;
  const g = c.getContext("2d")!;
  g.fillStyle = "#a8613a"; g.fillRect(0, 0, W, W);
  for (let i = 0; i < 260; i++) {
    const x = rnd(`${seed}gx`, i) * W, y = rnd(`${seed}gy`, i) * W, r = 20 + 90 * rnd(`${seed}gr`, i);
    const grad = g.createRadialGradient(x, y, 0, x, y, r);
    grad.addColorStop(0, rnd(`${seed}gt`, i) > 0.5 ? "rgba(70,34,18,0.35)" : "rgba(214,150,100,0.3)");
    grad.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = grad; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
  }
  for (let i = 0; i < 14000; i++) {
    g.globalAlpha = 0.25 + 0.35 * rnd(`${seed}pa`, i);
    g.fillStyle = rnd(`${seed}pc`, i) > 0.55 ? "#5a2c16" : "#d79a6c";
    const s = 1 + 3 * rnd(`${seed}ps`, i);
    g.fillRect(rnd(`${seed}px`, i) * W, rnd(`${seed}py`, i) * W, s, s);
  }
  g.globalAlpha = 1;
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(14, 14);
  t.anisotropy = 8;
  groundTex.set(seed, t);
  return t;
}

/** The rusty Martian plain at y = 0, with seeded rocks near the middle and low ridges far off. */
export const MarsGround: React.FC<{ seed?: string; size?: number; rocks?: number; blown?: number; blowAt?: V3 }> = ({ seed = "jezero", size = 400, rocks = 90, blown = 0, blowAt = [0, 0, 0] }) => {
  const ground = useMemo(() => new THREE.MeshStandardMaterial({ map: marsGroundTexture(seed), roughness: 1, metalness: 0, bumpMap: marsGroundTexture(seed), bumpScale: 0.6 }), [seed]);
  const rockMat = useMemo(() => new THREE.MeshStandardMaterial({ color: "#6e3a22", roughness: 0.95 }), []);
  const ridge = useMemo(() => new THREE.MeshStandardMaterial({ color: "#8a5034", roughness: 1 }), []);
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} material={ground} receiveShadow><planeGeometry args={[size, size, 1, 1]} /></mesh>
      {Array.from({ length: rocks }, (_, i) => {
        const a = rnd(`${seed}ra`, i) * Math.PI * 2, d = 2.2 + 26 * rnd(`${seed}rd`, i) ** 1.4;
        const s = 0.08 + 0.35 * rnd(`${seed}rs`, i) ** 2;
        let x = Math.cos(a) * d, z = Math.sin(a) * d;
        // the blast pushes the small rocks out from under it
        const dx = x - blowAt[0], dz = z - blowAt[2], dd = Math.hypot(dx, dz) || 1;
        const push = c01(blown) * Math.max(0, 6 - dd) * (s < 0.2 ? 1 : 0.15);
        x += (dx / dd) * push; z += (dz / dd) * push;
        return (
          <mesh key={i} position={[x, s * 0.35, z]} rotation={[rnd(`${seed}rx`, i) * 3, rnd(`${seed}ry`, i) * 3, 0]} scale={[s * 1.3, s * 0.7, s]} material={rockMat} castShadow receiveShadow>
            <dodecahedronGeometry args={[1, 0]} />
          </mesh>
        );
      })}
      {Array.from({ length: 9 }, (_, i) => {
        const a = (i / 9) * Math.PI * 2 + rnd(`${seed}ha`, i), d = 120 + 40 * rnd(`${seed}hd`, i);
        return <mesh key={`h${i}`} position={[Math.cos(a) * d, -2, Math.sin(a) * d]} scale={[30 + 30 * rnd(`${seed}hw`, i), 6 + 8 * rnd(`${seed}hh`, i), 22]} material={ridge}><sphereGeometry args={[1, 16, 8]} /></mesh>;
      })}
    </group>
  );
};

/** Dust pushed out along the ground and up from `at` by a blast (`k` 0..1 strength, `t` frames). */
export const DustBlast: React.FC<{ at?: V3; k: number; t: number; n?: number; reach?: number; seed?: string; color?: string }> = ({ at = [0, 0, 0], k, t, n = 70, reach = 7, seed = "dust", color = "#c98a5e" }) => {
  const dust = useMemo(() => new THREE.MeshStandardMaterial({ color, roughness: 1, transparent: true, depthWrite: false }), [color]);
  if (k <= 0.01) return null;
  dust.opacity = 0.42 * qz(k, 20);
  return (
    <group position={at}>
      {Array.from({ length: n }, (_, i) => {
        const a = rnd(`${seed}a`, i) * Math.PI * 2;
        const life = 50 + 30 * rnd(`${seed}l`, i);
        const u = ((t + rnd(`${seed}o`, i) * life) % life) / life;
        const d = 0.4 + reach * u * (0.6 + 0.4 * rnd(`${seed}d`, i));
        const y = 0.15 + 1.6 * u * rnd(`${seed}y`, i);
        const s = (0.25 + 0.9 * u) * (0.6 + 0.6 * rnd(`${seed}s`, i)) * k;
        return <mesh key={i} position={[Math.cos(a) * d, y, Math.sin(a) * d]} scale={[s, s * 0.7, s]} material={dust}><sphereGeometry args={[1, 8, 6]} /></mesh>;
      })}
    </group>
  );
};

/** A dust cloud rising where something hit the ground far off (`k` 0..1 since the hit). */
export const CrashPuff: React.FC<{ at: V3; k: number; seed?: string }> = ({ at, k, seed = "crash" }) => {
  const dust = useMemo(() => new THREE.MeshStandardMaterial({ color: "#b9774c", roughness: 1, transparent: true, depthWrite: false }), []);
  if (k <= 0.01) return null;
  dust.opacity = 0.7 * (1 - 0.5 * qz(k, 20));
  return (
    <group position={at}>
      {Array.from({ length: 22 }, (_, i) => {
        const a = rnd(`${seed}a`, i) * Math.PI * 2, r = 0.4 + 3 * k * rnd(`${seed}r`, i);
        const y = 0.5 + 6 * k * rnd(`${seed}y`, i);
        const s = (1 + 3 * k) * (0.6 + 0.6 * rnd(`${seed}s`, i));
        return <mesh key={i} position={[Math.cos(a) * r, y, Math.sin(a) * r]} scale={s} material={dust}><sphereGeometry args={[1, 10, 8]} /></mesh>;
      })}
      {k < 0.25 && <mesh position={[0, 0.6, 0]} scale={1 + 6 * k} material={glow("#ffb060", 3 * qz(1 - k / 0.25))}><sphereGeometry args={[1, 14, 10]} /></mesh>}
    </group>
  );
};
