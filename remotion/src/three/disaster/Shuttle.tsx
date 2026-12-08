// Shuttle (2026-12-08, for v-20261208-41 Columbia): the Space Shuttle launch stack, the orbiter alone, the EarthGlobe from
// orbit, re-entry plasma and the foam-impact test range (gas gun + carbon leading-edge panel). Illustrations, not to scale.
// Units: about 2 m. The launch stack stands along +y: the orange external tank at the origin, the two white boosters
// at x = ±3.3, the orbiter in front of the tank (+z), its belly toward the tank, nose up, its left wing toward -x.
//   - ShuttleOrbiter: fuselage, nose and windows, payload bay (doors open with `bay`), double-delta wings whose leading
//     edge is a row of 22 grey carbon panels per side (`panelHot(i)` lights one, 1 = the root), fin, OMS pods,
//     three main engines; the left leading edge is where the story happens;
//   - ShuttleStack: the tank, its foam ramp near the top, the boosters, and the plumes;
//   - FoamBlock, FoamBurst (white foam powder and carbon chips), EarthGlobe (a painted globe with clouds), GunRange (the test
//     hall: the gas gun, the carbon panel on its steel frame, the hole).
// Pure functions of the frame. Machines and places only; every figure comes in through the beat's params.
import React, { useMemo } from "react";
import * as THREE from "three";
import { random } from "remotion";
import { rnd, type V3 } from "../core";
import { glow } from "../Proc";
import { canvasTexture } from "../textures";
import { useDLook } from "./look";
import { Plume } from "../daylight/rocket";

const SH_TAU = Math.PI * 2;
const clampS = (x: number) => Math.min(1, Math.max(0, x));
const smoothS = (x: number) => { const c = clampS(x); return c * c * (3 - 2 * c); };
const q = (x: number, n = 20) => Math.round(clampS(x) * n) / n;

// ---------------------------------------------------------------- dimensions

export const SHUTTLE_ET = { r: 2.1, top: 19, nose: 23.6 } as const;
export const SHUTTLE_SRB = { x: 3.3, r: 0.92, bottom: 0.2, top: 20.6, nose: 22.6 } as const;
export const SHUTTLE_ORB_Z = 3.9; // the orbiter's fuselage axis in front of the tank
const SH_WING_Z = -0.85; // the wing plane below the fuselage axis (belly side, toward the tank)
/** The leading edge of the right wing (x > 0) in the orbiter's own x-y plane; the left wing mirrors it. */
const SH_LE: [number, number][] = [[1.0, 13.0], [1.6, 9.6], [6.0, 3.4]];
export const SHUTTLE_PANELS = 22;

function shLeLen(): number { let s = 0; for (let i = 1; i < SH_LE.length; i++) s += Math.hypot(SH_LE[i]![0] - SH_LE[i - 1]![0], SH_LE[i]![1] - SH_LE[i - 1]![1]); return s; }
const SH_LE_LEN = shLeLen();
/** A point and direction along the leading edge at distance s from the root. */
function shLeAt(s: number): { p: [number, number]; a: number } {
  let left = s;
  for (let i = 1; i < SH_LE.length; i++) {
    const a = SH_LE[i - 1]!, b = SH_LE[i]!;
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (left <= L || i === SH_LE.length - 1) {
      const k = Math.min(1, left / L);
      return { p: [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k], a: Math.atan2(b[1] - a[1], b[0] - a[0]) };
    }
    left -= L;
  }
  return { p: SH_LE[0]!, a: 0 };
}
/** Panel i's centre (1 = root, 22 = tip) on the LEFT wing, in the orbiter's own space. */
export function shuttlePanelLocal(i: number): V3 { const { p } = shLeAt(((i - 0.5) / SHUTTLE_PANELS) * SH_LE_LEN); return [-p[0], p[1], SH_WING_Z]; }
/** Panel i's centre on the left wing in stack space (orbiter at z = SHUTTLE_ORB_Z). */
export function shuttlePanelWorld(i: number): V3 { const l = shuttlePanelLocal(i); return [l[0], l[1], l[2] + SHUTTLE_ORB_Z]; }

// ---------------------------------------------------------------- materials

function useShuttleMats() {
  const { paint } = useDLook();
  return {
    white: paint("body", "#eef0f2"),
    tile: paint("dark", "#1d1f23"),
    rcc: paint("steel", "#55595f"),
    tank: paint("concrete", "#c4682c"),
    tankDark: paint("concrete", "#9c4f1f"),
    booster: paint("body", "#e9e7e2"),
    metal: paint("metal", "#9aa2ac"),
    glass: paint("glass", "#0e141c"),
    bay: paint("steel", "#8a9098"),
    gold: paint("metal", "#c9a24a"),
    steel: paint("steel", "#5e666f"),
    floor: paint("concrete", "#4a4d52"),
    wall: paint("concrete", "#2c2f34"),
    yellow: paint("accent", "#f2c230"),
    foam: paint("concrete", "#d27a35"),
  };
}

// ---------------------------------------------------------------- the orbiter

/** One wing (x > 0 drawn, `side` -1 mirrors it to the left) with its carbon leading edge. */
const ShuttleWing: React.FC<{ side: 1 | -1; panelHot?: (i: number) => number; panelOut?: (i: number) => number; heat?: number }> = ({ side, panelHot, panelOut, heat = 0 }) => {
  const M = useShuttleMats();
  const shape = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(1.0, 13.0); s.lineTo(1.6, 9.6); s.lineTo(6.0, 3.4); s.lineTo(6.0, 2.3); s.lineTo(4.2, 2.1); s.lineTo(1.0, 2.0); s.closePath();
    return s;
  }, []);
  const panels = useMemo(() => Array.from({ length: SHUTTLE_PANELS }, (_, k) => {
    const { p, a } = shLeAt(((k + 0.5) / SHUTTLE_PANELS) * SH_LE_LEN);
    return { p, a, len: (SH_LE_LEN / SHUTTLE_PANELS) * 0.94 };
  }), []);
  return (
    <group scale={[side, 1, 1]}>
      <mesh position={[0, 0, SH_WING_Z - 0.05]} material={M.white} castShadow receiveShadow>
        <extrudeGeometry args={[shape, { depth: 0.28, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.06, bevelSegments: 2 }]} />
      </mesh>
      <mesh position={[0, 0, SH_WING_Z - 0.1]} material={M.tile}>
        <extrudeGeometry args={[shape, { depth: 0.06, bevelEnabled: false }]} />
      </mesh>
      {/* elevons: a darker hinge line at the trailing edge */}
      <mesh position={[3.6, 2.35, SH_WING_Z + 0.28]} material={M.tile}><boxGeometry args={[4.6, 0.06, 0.02]} /></mesh>
      {panels.map(({ p, a, len }, k) => {
        const i = k + 1;
        const hot = panelHot ? panelHot(i) : 0;
        const out = panelOut ? panelOut(i) : 0;
        const nx = Math.cos(a + Math.PI / 2), ny = Math.sin(a + Math.PI / 2); // outward from the wing
        const flip = side === 1 ? 1 : 1;
        const hx = heat > 0 ? q(heat) : 0;
        return (
          <group key={k} position={[p[0] + nx * 0.08 * flip + nx * out * 0.9, p[1] + ny * 0.08 + ny * out * 0.9, SH_WING_Z + 0.1 + out * 0.6]} rotation-z={a}>
            <mesh rotation-z={Math.PI / 2} material={M.rcc} castShadow>
              <cylinderGeometry args={[0.2, 0.2, len, 14, 1]} />
            </mesh>
            {hot > 0.02 ? <mesh rotation-z={Math.PI / 2} material={glow(hot > 0.6 ? "#ff3b30" : "#ffb23e", q(0.35 + 0.6 * hot))}><cylinderGeometry args={[0.215, 0.215, len * 0.98, 14, 1]} /></mesh> : null}
            {hx > 0.02 ? <mesh rotation-z={Math.PI / 2} material={glow("#ffd9a0", q(0.25 + 0.6 * hx))}><cylinderGeometry args={[0.23, 0.23, len, 10, 1]} /></mesh> : null}
            {/* the seam between panels */}
            <mesh position={[len / 2, 0, 0]} rotation-z={Math.PI / 2} material={M.tile}><cylinderGeometry args={[0.205, 0.205, 0.03, 12, 1]} /></mesh>
          </group>
        );
      })}
    </group>
  );
};

export type ShuttleOrbiterProps = { bay?: number; panelHot?: (i: number) => number; panelOut?: (i: number) => number; heat?: number; engines?: number; f?: number };

/** The orbiter in its own space: nose +y, top +z, belly -z, left wing -x. */
export const ShuttleOrbiter: React.FC<ShuttleOrbiterProps> = ({ bay = 0, panelHot, panelOut, heat = 0, engines = 0, f = 0 }) => {
  const M = useShuttleMats();
  const finShape = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(0.9, 6.6); s.lineTo(4.7, 2.7); s.lineTo(4.7, 1.5); s.lineTo(0.9, 0.9); s.closePath();
    return s;
  }, []);
  const door = 0.55 + 1.9 * smoothS(bay);
  return (
    <group>
      {/* fuselage: a slightly boxy cylinder */}
      <mesh position={[0, 8.2, 0]} scale={[1.12, 1, 1]} material={M.white} castShadow receiveShadow><cylinderGeometry args={[1.2, 1.25, 12.6, 28]} /></mesh>
      {/* black belly tiles */}
      <mesh position={[0, 8.6, -0.55]} scale={[1.13, 1, 0.62]} material={M.tile}><cylinderGeometry args={[1.21, 1.26, 12.0, 28, 1, true, Math.PI * 0.55, Math.PI * 0.9]} /></mesh>
      {/* nose */}
      <mesh position={[0, 14.5, 0]} scale={[1.12, 2.4, 1]} material={M.white} castShadow><sphereGeometry args={[1.2, 28, 16, 0, SH_TAU, 0, Math.PI / 2]} /></mesh>
      <mesh position={[0, 14.6, -0.05]} scale={[1.13, 2.42, 1.01]} material={M.tile}><sphereGeometry args={[1.2, 28, 16, Math.PI * 0.6, Math.PI * 0.8, 0, Math.PI / 2]} /></mesh>
      <mesh position={[0, 17.15, 0]} material={M.tile}><sphereGeometry args={[0.32, 16, 10]} /></mesh>
      {/* cockpit windows */}
      {[-0.55, -0.18, 0.18, 0.55].map((x, i) => (
        <mesh key={i} position={[x, 15.4, 0.92 - Math.abs(x) * 0.25]} rotation-x={-0.7} material={M.glass}><boxGeometry args={[0.3, 0.34, 0.04]} /></mesh>
      ))}
      {/* payload bay: the door seam, or the doors open on `bay` */}
      {bay > 0.01 ? (
        <group>
          <mesh position={[0, 8.0, 0.75]} material={M.bay}><boxGeometry args={[1.9, 10.4, 0.4]} /></mesh>
          <mesh position={[0, 6.4, 1.0]} rotation-x={Math.PI / 2} material={M.white}><cylinderGeometry args={[0.72, 0.72, 4.2, 20]} /></mesh>
          <mesh position={[0, 10.6, 0.95]} rotation-x={Math.PI / 2} material={M.gold}><cylinderGeometry args={[0.5, 0.5, 2.2, 18]} /></mesh>
          {[-1, 1].map((s) => (
            <group key={s} position={[s * 1.1, 8.0, 1.0]} rotation-y={s * -door}>
              <mesh position={[s * 1.0, 0, 0]} material={M.white}><boxGeometry args={[2.0, 10.4, 0.08]} /></mesh>
              <mesh position={[s * 1.0, 0, 0.05]} material={M.metal}><boxGeometry args={[1.7, 10.0, 0.02]} /></mesh>
            </group>
          ))}
        </group>
      ) : (
        <mesh position={[0, 8.0, 1.2]} material={M.tile}><boxGeometry args={[0.04, 10.4, 0.04]} /></mesh>
      )}
      <ShuttleWing side={1} heat={heat} />
      <ShuttleWing side={-1} panelHot={panelHot} panelOut={panelOut} heat={heat} />
      {/* fin and rudder */}
      <mesh rotation-y={-Math.PI / 2} position={[0.12, 0, 0]} material={M.white} castShadow><extrudeGeometry args={[finShape, { depth: 0.24, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.04, bevelSegments: 1 }]} /></mesh>
      {/* OMS pods */}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.85, 3.0, 0.85]} rotation-x={0} material={M.white} castShadow><capsuleGeometry args={[0.42, 2.4, 6, 14]} /></mesh>
      ))}
      {/* main engines */}
      {([[0, 0.55], [-0.72, -0.35], [0.72, -0.35]] as [number, number][]).map(([x, z], i) => (
        <group key={i} position={[x, 1.2, z]}>
          <mesh position={[0, -0.45, 0]} material={M.metal}><cylinderGeometry args={[0.22, 0.52, 1.0, 20, 1, true]} /></mesh>
          {engines > 0 ? <group position={[0, -0.95, 0]}><Plume f={f} k={engines} r={0.42} len={7} seed={`ssme${i}`} /></group> : null}
        </group>
      ))}
      <mesh position={[0, 1.7, 0]} material={M.white}><boxGeometry args={[2.4, 0.5, 1.9]} /></mesh>
    </group>
  );
};

// ---------------------------------------------------------------- the stack

/** The external tank: foam orange, an ogive nose, the foam ramp (bipod) facing the orbiter near the top. */
export const ShuttleTank: React.FC<{ ramp?: boolean; rampHot?: number }> = ({ ramp = true, rampHot = 0 }) => {
  const M = useShuttleMats();
  const nose = useMemo(() => {
    const pts: THREE.Vector2[] = [];
    for (let i = 0; i <= 16; i++) { const k = i / 16; pts.push(new THREE.Vector2(SHUTTLE_ET.r * Math.cos(k * Math.PI / 2) ** 0.8, SHUTTLE_ET.top + (SHUTTLE_ET.nose - SHUTTLE_ET.top) * Math.sin(k * Math.PI / 2))); }
    return pts;
  }, []);
  return (
    <group>
      <mesh position={[0, SHUTTLE_ET.top / 2, 0]} material={M.tank} castShadow receiveShadow><cylinderGeometry args={[SHUTTLE_ET.r, SHUTTLE_ET.r, SHUTTLE_ET.top, 40]} /></mesh>
      <mesh material={M.tank} castShadow><latheGeometry args={[nose, 40]} /></mesh>
      {[4.2, 9.6, 13.4].map((y, i) => (
        <mesh key={i} position={[0, y, 0]} rotation-x={Math.PI / 2} material={M.tankDark}><torusGeometry args={[SHUTTLE_ET.r + 0.01, 0.05, 6, 40]} /></mesh>
      ))}
      {/* the feed line down the side */}
      <mesh position={[1.3, 9.5, 1.75]} material={M.tankDark}><cylinderGeometry args={[0.16, 0.16, 15, 10]} /></mesh>
      {/* the forward attach strut (bipod) and its foam ramp */}
      <mesh position={[0, 16.4, 2.9]} rotation-x={0.3} material={M.metal}><boxGeometry args={[0.18, 1.2, 0.18]} /></mesh>
      {ramp ? <mesh position={[0, 17.0, SHUTTLE_ET.r + 0.12]} material={rampHot > 0.05 ? glow("#ffb23e", q(0.4 + 0.5 * rampHot)) : M.foam}><boxGeometry args={[0.6, 0.9, 0.3]} /></mesh> : null}
    </group>
  );
};

/** A solid rocket booster. */
export const ShuttleBooster: React.FC<{ x: number; flame?: number; f?: number }> = ({ x, flame = 0, f = 0 }) => {
  const M = useShuttleMats();
  return (
    <group position={[x, 0, 0]}>
      <mesh position={[0, (SHUTTLE_SRB.top + SHUTTLE_SRB.bottom) / 2, 0]} material={M.booster} castShadow><cylinderGeometry args={[SHUTTLE_SRB.r, SHUTTLE_SRB.r, SHUTTLE_SRB.top - SHUTTLE_SRB.bottom, 28]} /></mesh>
      <mesh position={[0, SHUTTLE_SRB.top + 1, 0]} material={M.booster} castShadow><coneGeometry args={[SHUTTLE_SRB.r, 2, 28]} /></mesh>
      <mesh position={[0, SHUTTLE_SRB.bottom - 0.5, 0]} material={M.booster}><cylinderGeometry args={[SHUTTLE_SRB.r, 1.25, 1.0, 28]} /></mesh>
      {[5, 10, 15].map((y) => <mesh key={y} position={[0, y, 0]} rotation-x={Math.PI / 2} material={M.metal}><torusGeometry args={[SHUTTLE_SRB.r + 0.01, 0.04, 6, 28]} /></mesh>)}
      {flame > 0 ? <group position={[0, SHUTTLE_SRB.bottom - 1.0, 0]}><Plume f={f} k={flame} r={0.9} len={16} seed={`srb${x}`} /></group> : null}
    </group>
  );
};

/** The whole launch stack climbing: tank, boosters, orbiter in front. */
export const ShuttleStack: React.FC<{ f: number; panelHot?: (i: number) => number; ramp?: boolean; rampHot?: number }> = ({ f, panelHot, ramp = true, rampHot = 0 }) => (
  <group>
    <ShuttleTank ramp={ramp} rampHot={rampHot} />
    <ShuttleBooster x={-SHUTTLE_SRB.x} flame={1} f={f} />
    <ShuttleBooster x={SHUTTLE_SRB.x} flame={1} f={f} />
    <group position={[0, 0, SHUTTLE_ORB_Z]}><ShuttleOrbiter panelHot={panelHot} engines={0.9} f={f} /></group>
    <ShuttleExhaust f={f} />
  </group>
);

/** The long white exhaust trail below the stack, billowing. */
const ShuttleExhaust: React.FC<{ f: number }> = ({ f }) => {
  const mats = useMemo(() => [0, 1, 2, 3].map((i) => new THREE.MeshStandardMaterial({ color: "#e9e4da", roughness: 1, transparent: true, opacity: 0.5 - i * 0.09, depthWrite: false })), []);
  return (
    <group>
      {Array.from({ length: 16 }, (_, i) => {
        const y = -6 - i * 5 - ((f * 0.9) % 5);
        const r = 2.2 + i * 0.45 + 0.25 * Math.sin(i * 1.7 + f * 0.05);
        return <mesh key={i} position={[0.3 * Math.sin(i), y, 0.6 * Math.cos(i * 0.7)]} material={mats[Math.min(3, Math.floor(i / 4))]}><sphereGeometry args={[r, 14, 10]} /></mesh>;
      })}
    </group>
  );
};

/** Air rushing past the climbing stack: thin streaks sliding down. */
export const AirStreaks: React.FC<{ f: number; k?: number; at?: V3; size?: V3; seed?: string }> = ({ f, k = 1, at = [0, 10, 3], size = [18, 30, 10], seed = "air" }) => {
  const mat = useMemo(() => new THREE.MeshBasicMaterial({ color: "#cfe3ff", transparent: true, opacity: 0.35, depthWrite: false }), []);
  if (k <= 0.01) return null;
  return (
    <group position={at}>
      {Array.from({ length: 40 }, (_, i) => {
        const x = (rnd(seed, i) - 0.5) * size[0], z = (rnd(seed, i + 99) - 0.5) * size[2];
        const sp = 0.6 + rnd(seed, i + 7) * 0.8;
        const y = size[1] / 2 - ((f * sp + rnd(seed, i + 3) * size[1]) % size[1]);
        return <mesh key={i} position={[x, y, z]} material={mat} scale={[1, k, 1]}><boxGeometry args={[0.03, 2.2, 0.03]} /></mesh>;
      })}
    </group>
  );
};

// ---------------------------------------------------------------- foam and fragments

/** The foam block: a dense orange-brown slab with a cut face. */
export const FoamBlock: React.FC<{ at: V3; rot?: V3; s?: number; hot?: number }> = ({ at, rot = [0, 0, 0], s = 1, hot = 0 }) => {
  const M = useShuttleMats();
  return (
    <group position={at} rotation={rot} scale={s}>
      <mesh material={M.foam} castShadow><boxGeometry args={[0.5, 0.34, 0.2]} /></mesh>
      <mesh position={[0, 0, 0.101]} material={hot > 0.05 ? glow("#ffb23e", q(0.3 + 0.6 * hot)) : M.tank}><boxGeometry args={[0.46, 0.3, 0.005]} /></mesh>
    </group>
  );
};

/** A burst of white foam powder and dark carbon chips flying from `at` along `dir`, k 0 → 1. */
export const FoamBurst: React.FC<{ at: V3; dir: V3; k: number; seed: string; n?: number; reach?: number; chips?: boolean }> = ({ at, dir, k, seed, n = 46, reach = 2.2, chips = true }) => {
  const puff = useMemo(() => new THREE.MeshStandardMaterial({ color: "#f4efe6", roughness: 1, transparent: true, opacity: 0.85, depthWrite: false }), []);
  const M = useShuttleMats();
  if (k <= 0 || k >= 1.4) return null;
  const fade = 1 - smoothS((k - 0.7) / 0.7);
  puff.opacity = 0.85 * fade;
  return (
    <group position={at}>
      {Array.from({ length: n }, (_, i) => {
        const a = rnd(seed, i) * SH_TAU, b = (rnd(seed, i + 50) - 0.5) * 2;
        const sp = 0.4 + rnd(seed, i + 9) * 0.8;
        const d = reach * sp * (1 - Math.pow(1 - Math.min(1, k), 2));
        const v: V3 = [dir[0] * 0.7 + Math.cos(a) * 0.7, dir[1] * 0.7 + b * 0.6, dir[2] * 0.7 + Math.sin(a) * 0.7];
        const chip = chips && i % 4 === 0;
        const r = chip ? 0.06 : (0.08 + rnd(seed, i + 3) * 0.16) * (1 + k);
        return chip
          ? <mesh key={i} position={[v[0] * d, v[1] * d - 0.6 * k * k, v[2] * d]} rotation={[k * 6 * i, k * 4, i]} material={M.rcc}><boxGeometry args={[r * 2.2, r * 0.5, r * 1.6]} /></mesh>
          : <mesh key={i} position={[v[0] * d, v[1] * d, v[2] * d]} material={puff}><sphereGeometry args={[r, 8, 6]} /></mesh>;
      })}
    </group>
  );
};

// ---------------------------------------------------------------- the EarthGlobe

function earthGlobeTexture(): THREE.Texture {
  return canvasTexture("cf-earth", 1024, 512, (g) => {
    const grd = g.createLinearGradient(0, 0, 0, 512);
    grd.addColorStop(0, "#0d3a6e"); grd.addColorStop(0.5, "#14558f"); grd.addColorStop(1, "#0d3a6e");
    g.fillStyle = grd; g.fillRect(0, 0, 1024, 512);
    for (let i = 0; i < 26; i++) {
      const x = random(`ld${i}`) * 1024, y = 120 + random(`ly${i}`) * 280, r = 30 + random(`lr${i}`) * 90;
      g.fillStyle = i % 3 === 0 ? "#8a7a4e" : "#3f6b36";
      g.beginPath();
      for (let k = 0; k <= 18; k++) { const a = (k / 18) * SH_TAU; const rr = r * (0.6 + 0.5 * random(`lk${i}-${k}`)); g.lineTo(x + Math.cos(a) * rr * 1.4, y + Math.sin(a) * rr * 0.8); }
      g.fill();
    }
    g.globalAlpha = 0.75;
    for (let i = 0; i < 70; i++) {
      const x = random(`cx${i}`) * 1024, y = random(`cy${i}`) * 512, w = 40 + random(`cw${i}`) * 160;
      g.fillStyle = "#f4f7fa";
      g.beginPath(); g.ellipse(x, y, w, 6 + random(`ch${i}`) * 14, random(`ca${i}`) * 0.5, 0, SH_TAU); g.fill();
    }
    g.globalAlpha = 1;
  });
}

/** The EarthGlobe below: a painted globe with clouds and a blue rim of air. */
export const EarthGlobe: React.FC<{ at: V3; radius: number; spin?: number }> = ({ at, radius, spin = 0 }) => {
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ map: earthGlobeTexture(), roughness: 0.9, metalness: 0 }), []);
  const air = useMemo(() => new THREE.MeshBasicMaterial({ color: "#5fb2ff", transparent: true, opacity: 0.22, side: THREE.BackSide, depthWrite: false }), []);
  return (
    <group position={at}>
      <mesh rotation={[0.3, spin, 0.1]} material={mat}><sphereGeometry args={[radius, 96, 64]} /></mesh>
      <mesh material={air}><sphereGeometry args={[radius * 1.03, 64, 48]} /></mesh>
    </group>
  );
};

/** Re-entry plasma: glowing sheets streaming back (-y) from the orbiter's nose and left wing edge. */
export const ReentryPlasma: React.FC<{ k: number; f: number; leftHot?: number }> = ({ k, f, leftHot = 0 }) => {
  if (k <= 0.01) return null;
  const fl = 0.9 + 0.1 * Math.sin(f * 0.9);
  return (
    <group>
      <mesh position={[0, 17.0, -0.3]} scale={[1.6, 1.2, 1.2]} material={glow("#ffd6a0", q(0.55 * k * fl))}><sphereGeometry args={[1.0, 18, 12]} /></mesh>
      {Array.from({ length: 10 }, (_, i) => {
        const pl = shuttlePanelLocal(2 + i * 2);
        return (
          <mesh key={i} position={[pl[0] - 0.15, pl[1] - 2.2 * k, pl[2]]} material={glow(i >= 3 && i <= 4 && leftHot > 0.3 ? "#ff5a3a" : "#ffb070", q(0.4 * k * fl))}>
            <cylinderGeometry args={[0.32, 0.05, 4.4 * k, 10, 1, true]} />
          </mesh>
        );
      })}
      {Array.from({ length: 10 }, (_, i) => {
        const pl = shuttlePanelLocal(2 + i * 2);
        return <mesh key={`r${i}`} position={[-pl[0] + 0.15, pl[1] - 2.2 * k, pl[2]]} material={glow("#ffb070", q(0.4 * k * fl))}><cylinderGeometry args={[0.32, 0.05, 4.4 * k, 10, 1, true]} /></mesh>;
      })}
    </group>
  );
};

// ---------------------------------------------------------------- the test range

/** The test hall (gun along +x toward the panel): floor, walls, work lights, the gas gun, the panel on its frame. */
export const GUN_RANGE = { muzzle: -1.2, y: 1.6 } as const;
export const GUN_PANEL_AT: V3 = [7.2, 1.6, 0];

/** A carbon leading-edge panel: a curved grey shell (open side toward +x), its face toward the gun, with `hole` 0..1. */
export const CarbonPanel: React.FC<{ hole?: number; hot?: number; shake?: number; f?: number; number?: React.ReactNode }> = ({ hole = 0, hot = 0, shake = 0 }) => {
  const M = useShuttleMats();
  const holeShape = useMemo(() => {
    const s = new THREE.Shape();
    for (let k = 0; k <= 26; k++) {
      const a = (k / 26) * SH_TAU, r = 0.5 * (0.75 + 0.35 * random(`hole${k}`));
      if (k === 0) s.moveTo(Math.cos(a) * r, Math.sin(a) * r); else s.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    return s;
  }, []);
  const dx = shake * Math.sin(shake * 40) * 0.05;
  return (
    <group position={[dx, 0, 0]}>
      <mesh rotation-z={0} material={M.rcc} castShadow receiveShadow>
        <cylinderGeometry args={[0.95, 0.95, 2.4, 40, 1, true, Math.PI, Math.PI]} />
      </mesh>
      <mesh material={M.rcc} position={[0.005, 0, 0]}><cylinderGeometry args={[0.92, 0.92, 2.4, 40, 1, true, Math.PI, Math.PI]} /></mesh>
      {hot > 0.02 ? <mesh material={glow(hot > 0.6 ? "#ff3b30" : "#ffb23e", q(0.25 + 0.5 * hot))}><cylinderGeometry args={[0.97, 0.97, 2.4, 40, 1, true, Math.PI, Math.PI]} /></mesh> : null}
      {hole > 0.01 ? (
        <group position={[-0.97, 0.05, 0]} rotation-y={-Math.PI / 2} scale={0.25 + 0.75 * smoothS(hole)}>
          <mesh material={glow("#140c08", 1)}><shapeGeometry args={[holeShape]} /></mesh>
          <mesh position={[0, 0, -0.01]} scale={1.12} material={glow("#ff6a2a", q(0.7 * hole))}><shapeGeometry args={[holeShape]} /></mesh>
        </group>
      ) : null}
    </group>
  );
};

export const GunRange: React.FC<{ f: number; breech?: number; puff?: number; lights?: number }> = ({ f, breech = 1, puff = 0, lights = 1 }) => {
  const M = useShuttleMats();
  const lamp = glow("#fff1d6", q(0.9 * lights));
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position={[2, 0, 0]} material={M.floor} receiveShadow><planeGeometry args={[60, 30]} /></mesh>
      <mesh position={[2, 6, -6]} material={M.wall} receiveShadow><boxGeometry args={[60, 12, 0.3]} /></mesh>
      {/* a hazard band and cable trays along the wall */}
      <mesh position={[2, 1.2, -5.8]} material={M.yellow}><boxGeometry args={[60, 0.5, 0.05]} /></mesh>
      {Array.from({ length: 30 }, (_, i) => <mesh key={`hz${i}`} position={[-27 + i * 2, 1.2, -5.76]} rotation-z={0.6} material={M.tile}><boxGeometry args={[0.35, 0.7, 0.02]} /></mesh>)}
      {[3.2, 4.0].map((y) => <mesh key={`ct${y}`} position={[2, y, -5.6]} material={M.steel}><boxGeometry args={[60, 0.12, 0.4]} /></mesh>)}
      {/* yellow floor lines */}
      {[-2.2, 2.2].map((z) => <mesh key={z} position={[2, 0.01, z]} rotation-x={-Math.PI / 2} material={M.yellow}><planeGeometry args={[26, 0.08]} /></mesh>)}
      {/* work lights on the wall */}
      {[-10, -4, 2, 8, 14].map((x) => (
        <group key={x} position={[x, 7.5, -5.7]}>
          <mesh material={lamp}><boxGeometry args={[1.6, 0.18, 0.2]} /></mesh>
          <pointLight position={[0, -1, 2]} intensity={14 * lights} distance={14} color="#ffe9c8" />
        </group>
      ))}
      {/* the gas gun: a long barrel on stands, the breech block, the pressure tank */}
      <mesh position={[GUN_RANGE.muzzle - 7, GUN_RANGE.y, 0]} rotation-z={Math.PI / 2} material={M.steel} castShadow><cylinderGeometry args={[0.28, 0.28, 14, 24]} /></mesh>
      <mesh position={[GUN_RANGE.muzzle + 0.05, GUN_RANGE.y, 0]} rotation-z={Math.PI / 2} material={M.metal}><cylinderGeometry args={[0.36, 0.36, 0.3, 24]} /></mesh>
      {[-12, -8, -4].map((x) => (
        <group key={x} position={[x, 0, 0]}>
          <mesh position={[0, GUN_RANGE.y / 2, 0]} material={M.steel}><boxGeometry args={[0.3, GUN_RANGE.y, 0.9]} /></mesh>
          <mesh position={[0, 0.06, 0]} material={M.steel}><boxGeometry args={[0.9, 0.12, 1.4]} /></mesh>
        </group>
      ))}
      <group position={[-14.6, GUN_RANGE.y, 0]}>
        <mesh material={M.metal} castShadow><boxGeometry args={[1.4, 1.1 * breech + 0.4, 1.1]} /></mesh>
        {[-0.45, 0.45].map((y) => [-0.4, 0.4].map((z) => <mesh key={`b${y}${z}`} position={[0.72, y * breech, z]} rotation-z={Math.PI / 2} material={M.tile}><cylinderGeometry args={[0.07, 0.07, 0.08, 10]} /></mesh>))}
        <group position={[0, 0.75 * breech + 0.25, 0.3]}>
          <mesh rotation-x={Math.PI / 2} material={M.white}><cylinderGeometry args={[0.28, 0.28, 0.1, 24]} /></mesh>
          <mesh position={[0, 0, 0.06]} rotation-z={-0.6 - 1.4 * puff} material={M.tile}><boxGeometry args={[0.03, 0.22, 0.02]} /></mesh>
        </group>
        <mesh position={[-0.9, 0.9, 0]} rotation-z={0.9} material={M.tile}><torusGeometry args={[0.6, 0.06, 8, 20, Math.PI]} /></mesh>
        <mesh position={[-1.6, -0.3, 0]} rotation-z={Math.PI / 2} material={M.yellow}><capsuleGeometry args={[0.55, 1.6, 6, 16]} /></mesh>
      </group>
      {puff > 0.01 && puff < 1.3 ? (
        <mesh position={[GUN_RANGE.muzzle + 0.5 * puff, GUN_RANGE.y, 0]} scale={0.4 + 1.1 * puff} material={glow("#f6efe2", q(0.6 * (1 - Math.min(1, puff))))}><sphereGeometry args={[0.5, 14, 10]} /></mesh>
      ) : null}
      {/* the steel test frame */}
      <group position={GUN_PANEL_AT}>
        {[-1.3, 1.3].map((z) => <mesh key={z} position={[0.6, 0, z]} material={M.steel} castShadow><boxGeometry args={[0.2, 3.6, 0.2]} /></mesh>)}
        <mesh position={[0.6, 1.4, 0]} material={M.steel}><boxGeometry args={[0.2, 0.2, 2.8]} /></mesh>
        <mesh position={[0.6, -1.4, 0]} material={M.steel}><boxGeometry args={[0.2, 0.2, 2.8]} /></mesh>
        <mesh position={[1.4, -GUN_PANEL_AT[1] + 0.1, 0]} material={M.steel}><boxGeometry args={[2.2, 0.2, 3]} /></mesh>
      </group>
    </group>
  );
};

