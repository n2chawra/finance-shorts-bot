// KickStart (2026-12-08, for v-20261208-23): a single-cylinder motorcycle engine (the kick-start Royal Enfield Bullet
// 350's layout) cut open and seen side-on, everything in the x-y plane facing +z. The crank at the origin (two flywheel
// discs, a crank pin, a con rod, the piston in its barrel, the head with its spark plug), the primary chain from the
// engine sprocket back to the clutch on the gearbox mainshaft, a gearbox gear on that shaft, the kick gear under it
// on the kick-start shaft with the pawl that catches it and the trip plate that holds the pawl out at rest, the kick lever with its pedal and return spring, and a rider's boot.
// Illustrations, not to scale. Pure functions of their props; no figures are drawn here.
import React from "react";
import { TECH, type V3 } from "./core";
import { glow, mat, xray } from "./Proc";
import { punch } from "./Turbofan";
import { BevelGeometry } from "./Bevel";

type Group = React.JSX.IntrinsicElements["group"];
const qz = (x: number, n = 10) => Math.round(Math.min(1, Math.max(0, x)) * n) / n;
const c01 = (x: number) => Math.min(1, Math.max(0, x));

/** Shared layout (world units). */
export const KICK = {
  throw: 0.34,
  rod: 1.25,
  bore: 0.42,
  barrelY0: 0.75,
  barrelY1: 2.45,
  clutch: [-2.3, -0.15, 0] as V3,
  /** the ratchet gear sits on the mainshaft (clutch axis), in front */
  ratchetR: 0.3,
  quadR: 0.62,
  /** the kick-start shaft under the ratchet: centre distance = ratchetR + quadR */
  kickShaft: [-2.3, -1.07, 0] as V3,
  leverLen: 1.35,
  /** lever angle (radians from +x, about z) at rest and at the bottom of the kick */
  leverUp: 2.25,
  leverDown: 3.75,
  engineR: 0.22,
  clutchR: 0.55,
  steel: "#a9b1bd",
} as const;

/** Piston height (pin y) for a crank angle (0 = top dead centre). */
export const pistonY = (crank: number) => {
  const r = KICK.throw, l = KICK.rod;
  return r * Math.cos(crank) + Math.sqrt(l * l - (r * Math.sin(crank)) ** 2);
};

/** The kick lever's angle for a stroke 0 (up) .. 1 (down). */
export const leverAngle = (kick: number) => KICK.leverUp + (KICK.leverDown - KICK.leverUp) * c01(kick);

/** Where the pedal sits for a stroke (for the boot, labels and the camera). */
export const pedalAt = (kick: number): V3 => {
  const a = leverAngle(kick);
  const [x, y] = KICK.kickShaft;
  return [x + Math.cos(a) * KICK.leverLen, y + Math.sin(a) * KICK.leverLen, 0.75];
};

/** A flat gear (or a slice of one) in the x-y plane: `teeth` round a radius, from angle a0 over `span`. */
const FlatGear: React.FC<Group & { r: number; teeth: number; angle?: number; span?: number; a0?: number; depth?: number; m: ReturnType<typeof mat>; tm?: ReturnType<typeof mat> }> = ({
  r, teeth, angle = 0, span = Math.PI * 2, a0 = 0, depth = 0.14, m, tm, ...g
}) => {
  const full = span >= Math.PI * 2 - 1e-6;
  const n = Math.max(3, Math.round((teeth * span) / (Math.PI * 2)));
  return (
    <group {...g}>
      <group rotation-z={angle}>
        <mesh rotation-x={Math.PI / 2} material={m} castShadow>
          <cylinderGeometry args={[r - 0.05, r - 0.05, depth, 48, 1, false, full ? 0 : a0 + Math.PI / 2, full ? Math.PI * 2 : span]} />
        </mesh>
        {Array.from({ length: n }, (_, i) => {
          const a = a0 + ((i + 0.5) / n) * span;
          return (
            <mesh key={i} position={[Math.cos(a) * r, Math.sin(a) * r, 0]} rotation-z={a} material={tm ?? m}>
              <BevelGeometry args={[0.1, ((2 * Math.PI * r) / teeth) * 0.5, depth]} />
            </mesh>
          );
        })}
      </group>
    </group>
  );
};

export type KickEngineProps = Group & {
  /** kick stroke 0 (lever up) .. 1 (pedal down) */
  kick?: number;
  /** crank angle, radians (0 = piston at the top) */
  crank?: number;
  /** turn of the clutch, mainshaft and (when gripping) the ratchet gear */
  clutch?: number;
  /** turn of the gearbox gear in mesh with the kick gear */
  ratchet?: number;
  /** turn of the kick gear (it follows the lever while the pawl grips) */
  kickGear?: number;
  /** the pawl swung out 0 (held in by the trip plate) .. 1 (gripping the kick gear) */
  pawl?: number;
  pawlLit?: number;
  tripLit?: number;
  /** burning charge in the cylinder 0..1, and the plug's spark 0..1 */
  fire?: number;
  spark?: number;
  /** squeezed charge glow under the piston's crown 0..1 */
  squeeze?: number;
  quadLit?: number;
  ratchetLit?: number;
  chainLit?: number;
  crankLit?: number;
  pistonLit?: number;
  springLit?: number;
  /** show the crankcase and barrel as x-ray shells */
  shell?: boolean;
  f?: number;
  hit?: number | number[];
};

/** The whole cut-open engine with its kick-start. */
export const KickEngine: React.FC<KickEngineProps> = ({
  kick = 0, crank = 0, clutch = 0, ratchet = 0, kickGear = 0, pawl = 0, pawlLit = 0, tripLit = 0, fire = 0, spark = 0, squeeze = 0,
  quadLit = 0, ratchetLit = 0, chainLit = 0, crankLit = 0, pistonLit = 0, springLit = 0, shell = true, f = 0, hit, ...g
}) => {
  const K = KICK;
  const kickK = 1 + 0.04 * punch(f, hit);
  const steel = mat("brushed", K.steel);
  const darkSteel = mat("brushed", "#6d7580");
  const lit = (v: number, c: string) => (v > 0.05 ? glow(c, Math.max(0.4, qz(v))) : null);
  const py = pistonY(crank);
  const pin: V3 = [Math.sin(crank) * K.throw, Math.cos(crank) * K.throw, 0.18];
  const rodLen = Math.hypot(pin[0], py - pin[1]);
  const rodAng = Math.atan2(-pin[0], py - pin[1]);
  const la = leverAngle(kick);
  // the chain: a loop round the engine sprocket (origin) and the clutch, its links moving with the crank
  const cx = K.clutch[0], cy = K.clutch[1];
  const links = 34;
  const chainPhase = ((crank * K.engineR) / 0.16) % 1;
  const chainPts = Array.from({ length: links }, (_, i) => {
    const u = ((i + chainPhase) / links) % 1;
    // top run 0..0.4, clutch arc 0.4..0.5, bottom run 0.5..0.9, engine arc 0.9..1
    if (u < 0.4) { const t = u / 0.4; return [lerp(0, cx, t), lerp(K.engineR + 0.04, cy + K.clutchR + 0.04, t)] as [number, number]; }
    if (u < 0.5) { const t = (u - 0.4) / 0.1; const a = Math.PI / 2 + t * Math.PI; return [cx + Math.cos(a) * (K.clutchR + 0.04), cy + Math.sin(a) * (K.clutchR + 0.04)] as [number, number]; }
    if (u < 0.9) { const t = (u - 0.5) / 0.4; return [lerp(cx, 0, t), lerp(cy - K.clutchR - 0.04, -K.engineR - 0.04, t)] as [number, number]; }
    const t = (u - 0.9) / 0.1; const a = -Math.PI / 2 + t * Math.PI; return [Math.cos(a) * (K.engineR + 0.04), Math.sin(a) * (K.engineR + 0.04)] as [number, number];
  });
  const chainM = lit(chainLit, TECH.cyan) ?? mat("brushed", "#8f97a3");
  const firQ = qz(fire, 5), spQ = qz(spark, 5), sqQ = qz(squeeze, 5);
  return (
    <group {...g} scale={kickK}>
      {/* crank: two flywheel discs (a counterweight half opposite the pin), turning with the crank */}
      {[-0.12, 0.42].map((z) => (
        <group key={z} position={[0, 0, z]} rotation-z={-crank}>
          <mesh rotation-x={Math.PI / 2} material={lit(crankLit, TECH.amber) ?? steel} castShadow>
            <cylinderGeometry args={[0.6, 0.6, 0.08, 48]} />
          </mesh>
          <mesh position={[0, -0.32, 0.05]} material={mat("brushed", "#6d7580")}>
            <BevelGeometry args={[0.7, 0.3, 0.04]} />
          </mesh>
        </group>
      ))}
      <mesh position={[pin[0], pin[1], 0.15]} rotation-x={Math.PI / 2} material={darkSteel}>
        <cylinderGeometry args={[0.07, 0.07, 0.6, 16]} />
      </mesh>
      {/* con rod */}
      <group position={[pin[0], pin[1], 0.15]} rotation-z={rodAng}>
        <mesh position={[0, rodLen / 2, 0]} material={lit(crankLit, TECH.amber) ?? steel} castShadow>
          <BevelGeometry args={[0.12, rodLen, 0.1]} />
        </mesh>
      </group>
      {/* piston and its crown */}
      <group position={[0, py, 0.15]}>
        <mesh position={[0, 0.12, 0]} material={lit(pistonLit, TECH.cyan) ?? mat("aluminium")} castShadow>
          <cylinderGeometry args={[K.bore - 0.02, K.bore - 0.02, 0.42, 32]} />
        </mesh>
        {[0.22, 0.28].map((y) => (
          <mesh key={y} position={[0, y, 0]} material={darkSteel}>
            <torusGeometry args={[K.bore - 0.015, 0.012, 6, 32]} />
          </mesh>
        ))}
      </group>
      {/* the charge above the piston: squeezed (cyan), burning (orange) */}
      {(sqQ > 0 || firQ > 0) && (
        <mesh position={[0, (py + 0.33 + K.barrelY1) / 2, 0.15]} material={glow(firQ > 0 ? "#ff7a2e" : TECH.cyan, Math.round(Math.max(0.2, Math.max(firQ * 0.7, sqQ * 0.35)) * 10) / 10)}>
          <cylinderGeometry args={[K.bore - 0.04, K.bore - 0.04, Math.max(0.05, K.barrelY1 - py - 0.36), 28]} />
        </mesh>
      )}
      {/* barrel (cut away in front), fins, head and plug */}
      <mesh position={[0, (K.barrelY0 + K.barrelY1) / 2, 0.15]} material={shell ? xray("#6fb6ff", 0.55) : mat("brushed", "#59606b")}>
        <cylinderGeometry args={[K.bore + 0.05, K.bore + 0.05, K.barrelY1 - K.barrelY0, 32, 1, true, Math.PI / 2, Math.PI]} />
      </mesh>
      {Array.from({ length: 7 }, (_, i) => (
        <mesh key={i} position={[0, K.barrelY0 + 0.2 + i * 0.22, -0.02]} material={mat("brushed", "#4a515c")}>
          <BevelGeometry args={[1.5 - i * 0.03, 0.05, 0.5]} />
        </mesh>
      ))}
      <mesh position={[0, K.barrelY1 + 0.15, 0.1]} material={mat("brushed", "#59606b")} castShadow>
        <BevelGeometry args={[1.25, 0.3, 0.7]} />
      </mesh>
      <group position={[0.18, K.barrelY1 + 0.4, 0.15]} rotation-z={-0.35}>
        <mesh material={mat("ceramic")}>
          <cylinderGeometry args={[0.06, 0.06, 0.32, 16]} />
        </mesh>
        <mesh position={[0, 0.2, 0]} material={mat("rubber")}>
          <cylinderGeometry args={[0.07, 0.05, 0.12, 16]} />
        </mesh>
      </group>
      {spQ > 0 && (
        <mesh position={[0.1, K.barrelY1 - 0.05, 0.25]} material={glow("#bfe8ff", 1)}>
          <sphereGeometry args={[0.07 + 0.12 * spQ, 16, 12]} />
        </mesh>
      )}
      {/* primary: engine sprocket, chain, clutch drum on the mainshaft */}
      <FlatGear position={[0, 0, 0.62]} r={K.engineR} teeth={18} angle={-crank} m={steel} />
      {chainPts.map(([x, y], i) => (
        <mesh key={i} position={[x, y, 0.62]} material={chainM}>
          <BevelGeometry args={[0.09, 0.05, 0.1]} />
        </mesh>
      ))}
      <FlatGear position={[cx, cy, 0.62]} r={K.clutchR} teeth={40} angle={-clutch} m={mat("brushed", "#8b939f")} tm={steel} />
      <mesh position={[cx, cy, 0.62]} rotation-x={Math.PI / 2} material={darkSteel}>
        <cylinderGeometry args={[0.08, 0.08, 1.2, 16]} />
      </mesh>
      {/* the gearbox gear on the mainshaft, in front, in mesh with the kick gear below it */}
      <FlatGear position={[cx, cy, 0.95]} r={K.ratchetR} teeth={12} angle={-ratchet} depth={0.16} m={lit(ratchetLit, TECH.lime) ?? mat("brushed", "#c3cad4")} />
      {/* the kick gear: free on the kick-start shaft, ratchet teeth round its bore; the pawl on the shaft swings out
          (`pawl` 0..1) and catches them; the trip plate holds it in while the lever is at rest */}
      <group position={[K.kickShaft[0], K.kickShaft[1], 0.95]}>
        <FlatGear r={K.quadR} teeth={35} angle={kickGear} depth={0.12} m={lit(quadLit, TECH.amber) ?? mat("brushed", "#c4a46a")} />
        <group rotation-z={kickGear}>
          {Array.from({ length: 10 }, (_, i) => (
            <mesh key={i} position={[Math.cos((i / 10) * Math.PI * 2) * 0.27, Math.sin((i / 10) * Math.PI * 2) * 0.27, 0.07]} rotation-z={(i / 10) * Math.PI * 2 + 0.5}
              material={mat("brushed", "#7c6a45")}>
              <BevelGeometry args={[0.08, 0.06, 0.06]} />
            </mesh>
          ))}
        </group>
        <mesh position={[0, 0, 0.075]} material={mat("brushed", "#2a2f38")}>
          <cylinderGeometry args={[0.24, 0.24, 0.02, 32]} />
        </mesh>
        {/* the pawl: a hinged catch on the shaft, turning with the lever */}
        <group rotation-z={la - K.leverUp}>
          <group position={[0.1, 0, 0.1]} rotation-z={0.15 + 0.6 * c01(pawl)}>
            <mesh position={[0.08, 0, 0]} material={lit(pawlLit, TECH.lime) ?? mat("brushed", "#d7dce4")}>
              <BevelGeometry args={[0.17, 0.06, 0.05]} />
            </mesh>
          </group>
        </group>
        {/* the trip plate at the lever's rest position */}
        <mesh position={[Math.cos(0.6) * 0.2, Math.sin(0.6) * 0.2, 0.14]} rotation-z={0.6} material={lit(tripLit, TECH.pink) ?? mat("brushed", "#59606b")}>
          <BevelGeometry args={[0.07, 0.2, 0.03]} />
        </mesh>
      </group>
      {/* return spring: a coil round the kick shaft */}
      <mesh position={[K.kickShaft[0], K.kickShaft[1], 1.12]} material={lit(springLit, TECH.pink) ?? mat("brushed", "#d7dce4")}>
        <torusGeometry args={[0.17, 0.025, 8, 28, Math.PI * 1.6]} />
      </mesh>
      {/* the kick lever: an arm from the shaft and a folding pedal */}
      <group position={[K.kickShaft[0], K.kickShaft[1], 1.25]} rotation-z={la}>
        <mesh position={[K.leverLen / 2, 0, 0]} material={mat("glossy", "#c7ccd6")} castShadow>
          <BevelGeometry args={[K.leverLen, 0.1, 0.08]} />
        </mesh>
        <mesh position={[K.leverLen, 0, -0.5]} rotation-x={Math.PI / 2} material={mat("rubber")}>
          <cylinderGeometry args={[0.06, 0.06, 0.42, 14]} />
        </mesh>
      </group>
      {/* crankcase */}
      {shell && (
        <mesh position={[-1.15, -0.25, 0.3]} material={xray("#6fb6ff", 0.4)}>
          <BevelGeometry args={[3.6, 1.9, 1.3]} />
        </mesh>
      )}
    </group>
  );
};

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** A rider's boot side-on, sole down, toe toward -x: put it on the pedal with `pedalAt`. */
export const Boot: React.FC<Group & { press?: number }> = ({ press = 0, ...g }) => (
  <group {...g} rotation-z={-0.15 * c01(press)}>
    <mesh position={[-0.12, 0.06, 0]} material={mat("rubber")} castShadow>
      <BevelGeometry args={[0.62, 0.1, 0.26]} />
    </mesh>
    <mesh position={[-0.08, 0.2, 0]} material={mat("clay", "#5a3b26")} castShadow>
      <BevelGeometry args={[0.55, 0.2, 0.24]} />
    </mesh>
    <mesh position={[0.08, 0.62, 0]} material={mat("clay", "#5a3b26")} castShadow>
      <cylinderGeometry args={[0.14, 0.15, 0.7, 18]} />
    </mesh>
    <mesh position={[0.08, 1.15, 0]} material={mat("clay", "#2f3a4f")}>
      <cylinderGeometry args={[0.13, 0.14, 0.4, 18]} />
    </mesh>
  </group>
);

export default KickEngine;

/** The bike around the engine, side-on: the teardrop fuel tank over the head, the seat, the frame tubes down to the
 * engine and the handlebar; toward -x is the rear. `lit` brightens the tank's pinstripe. */
export const BikeTop: React.FC<Group & { lit?: number; tank?: string }> = ({ lit = 0, tank = "#1d2a4a", ...g }) => (
  <group {...g}>
    <group position={[-0.5, 3.45, 0.15]} scale={[1.5, 0.48, 0.5]}>
      <mesh material={mat("glossy", tank, { clearcoat: 1, roughness: 0.25 })} castShadow>
        <sphereGeometry args={[1, 32, 20]} />
      </mesh>
    </group>
    <mesh position={[-0.5, 3.5, 0.66]} material={lit > 0.05 ? glow("#e8c46a", qz(0.4 + 0.5 * lit)) : mat("gold", "#d4a441")}>
      <BevelGeometry args={[1.8, 0.04, 0.02]} />
    </mesh>
    <mesh position={[-2.6, 3.35, 0.15]} material={mat("rubber")} castShadow>
      <BevelGeometry args={[1.5, 0.22, 0.5]} />
    </mesh>
    {([[[0.9, 3.4], [0.6, 1.0]], [[-2.0, 3.2], [-1.4, 0.75]], [[-0.5, 3.0], [-3.3, 3.2]]] as [[number, number], [number, number]][]).map(([a, b], i) => {
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      return (
        <mesh key={i} position={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, -0.25]} rotation-z={Math.atan2(b[1] - a[1], b[0] - a[0]) - Math.PI / 2} material={mat("glossy", "#14161c")}>
          <cylinderGeometry args={[0.06, 0.06, len, 12]} />
        </mesh>
      );
    })}
    <mesh position={[1.25, 4.05, 0.15]} rotation-x={Math.PI / 2} material={mat("brushed", "#c7ccd6")}>
      <cylinderGeometry args={[0.04, 0.04, 1.4, 12]} />
    </mesh>
    <mesh position={[1.0, 3.7, 0.15]} rotation-z={0.5} material={mat("brushed", "#c7ccd6")}>
      <cylinderGeometry args={[0.05, 0.05, 0.8, 12]} />
    </mesh>
  </group>
);
