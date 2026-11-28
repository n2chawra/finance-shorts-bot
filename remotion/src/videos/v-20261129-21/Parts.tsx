// Parts: the models this video's beats share (all procedural, nothing downloaded).
// ASML's EUV light source, simplified: a round vacuum chamber cut open toward the camera, a droplet nozzle on
// its left wall firing molten tin drops across it to a catcher on the right, the collector mirror (a wide
// shining bowl) under the chamber's centre with the laser coming up through the hole in its middle, the
// pre-pulse and main pulse, the flattened drop, the plasma ball and its light. Also the phone chip on its
// pedestal (hook and loop), the scanner cabinet, the mirror row, mask and wafer. Geometry only: no figures.
import React from "react";
import { Easing } from "remotion";
import { Block, ChipPackage, cue, Die, glow, mat, rnd, TECH, xray, type V3 } from "../../three/index";

type Group = React.JSX.IntrinsicElements["group"];

export const k01 = (f: number, a: number, d: number, e = Easing.inOut(Easing.cubic)) => cue(f, a, Math.max(1, d), e);
export const q = (x: number, n = 20) => Math.round(Math.min(1, Math.max(0, x)) * n) / n;

export const BACK = { top: "#0c1322", bottom: "#030409", glow: "rgba(139,92,255,0.10)" };
export const TIN = "#d9dde4";
export const RED = "#ff3b3b";
export const PLASMA = "#c9a6ff";

/** the chamber's centre: where the drops cross the laser and turn to light */
export const C: V3 = [0, 2.2, 0];
/** the nozzle's tip and the catcher's mouth on the drops' line */
export const NOZZLE_X = -2.2;
export const CATCH_X = 2.2;
/** the collector mirror's rim height, its depth and the laser's start under it */
export const COLLECTOR_Y = C[1] - 1.95;
export const BEAM_FROM: V3 = [0, -0.4, 0];
/** where the gathered light comes to a point above the chamber */
export const FOCUS: V3 = [0, C[1] + 3.4, 0];

// ------------------------------------------------------------------ the chamber
/** The vacuum chamber: a tall steel drum with its front half cut away, glowing rims, a dark floor. */
export const Chamber: React.FC<Group & { lit?: number }> = ({ lit = 0.3, ...g }) => (
  <group {...g}>
    <mesh position={[0, C[1], 0]} material={mat("brushed", "#7a8494", { side: 2 })} receiveShadow>
      <cylinderGeometry args={[2.7, 2.7, 4.4, 64, 1, true, Math.PI / 2, Math.PI]} />
    </mesh>
    {/* service panels and lit ribs on the back wall, so the chamber reads as a machine from any angle */}
    {Array.from({ length: 11 }, (_, i) => {
      const a = Math.PI / 2 + ((i + 0.5) / 11) * Math.PI;
      return (
        <group key={i} position={[Math.sin(a) * 2.64, C[1], Math.cos(a) * 2.64]} rotation-y={a}>
          <mesh material={glow(i % 2 ? TECH.cyan : TECH.violet, q(0.12 + 0.25 * lit))}>
            <boxGeometry args={[0.04, 3.9, 0.02]} />
          </mesh>
          {i % 2 === 0 && (
            <mesh position={[0, -0.6 + 0.3 * (i % 4), 0]} material={mat("glossy", "#1a2233")}>
              <boxGeometry args={[0.62, 0.9, 0.03]} />
            </mesh>
          )}
        </group>
      );
    })}
    {[C[1] - 0.9, C[1] + 0.9].map((y) => (
      <mesh key={y} position={[0, y, 0]} rotation-x={Math.PI / 2} rotation-z={Math.PI} material={glow(TECH.cyan, q(0.08 + 0.2 * lit))}>
        <torusGeometry args={[2.62, 0.012, 6, 96, Math.PI]} />
      </mesh>
    ))}
    {[C[1] - 2.2, C[1] + 2.2].map((y) => (
      <mesh key={y} position={[0, y, 0]} rotation-x={Math.PI / 2} material={glow(TECH.cyan, q(0.25 + 0.5 * lit))}>
        <torusGeometry args={[2.7, 0.035, 8, 96, Math.PI]} />
      </mesh>
    ))}
    <mesh position={[0, C[1] - 2.2, 0]} rotation-x={-Math.PI / 2} material={mat("glossy")} receiveShadow>
      <circleGeometry args={[2.7, 64]} />
    </mesh>
    {/* bolts round the back wall */}
    {Array.from({ length: 9 }, (_, i) => {
      const a = Math.PI / 2 + ((i + 0.5) / 9) * Math.PI;
      return (
        <mesh key={i} position={[Math.sin(a) * 2.62, C[1] + 1.9, Math.cos(a) * 2.62]} material={mat("solder")}>
          <sphereGeometry args={[0.05, 10, 8]} />
        </mesh>
      );
    })}
  </group>
);

/** The droplet nozzle on the left wall, pointing +x along the drops' line, and the catcher on the right. */
export const Nozzle: React.FC<{ lit?: number }> = ({ lit = 0 }) => (
  <group position={[NOZZLE_X, C[1], 0]}>
    <mesh position={[-0.35, 0, 0]} rotation-z={Math.PI / 2} material={mat("brushed", "#9aa3b0")} castShadow>
      <cylinderGeometry args={[0.2, 0.2, 0.7, 32]} />
    </mesh>
    <mesh position={[0.1, 0, 0]} rotation-z={-Math.PI / 2} material={lit > 0.05 ? glow(TECH.amber, q(0.4 + 0.6 * lit)) : mat("solder")}>
      <coneGeometry args={[0.13, 0.26, 24]} />
    </mesh>
    <mesh position={[-0.7, 0, 0]} rotation-z={Math.PI / 2} material={mat("brushed", "#6f7784")}>
      <cylinderGeometry args={[0.32, 0.32, 0.12, 32]} />
    </mesh>
  </group>
);

export const Catcher: React.FC = () => (
  <group position={[CATCH_X + 0.15, C[1], 0]}>
    <mesh rotation-z={Math.PI / 2} material={mat("brushed", "#7d8693", { side: 2 })}>
      <cylinderGeometry args={[0.24, 0.16, 0.4, 32, 1, true]} />
    </mesh>
    <mesh position={[0.22, 0, 0]} rotation-z={Math.PI / 2} material={mat("glossy")}>
      <cylinderGeometry args={[0.17, 0.17, 0.04, 32]} />
    </mesh>
  </group>
);

/** The collector mirror: a wide shining bowl under the chamber's centre, a hole in its middle for the laser. */
export const Collector: React.FC<{ lit?: number }> = ({ lit = 0 }) => {
  const l = q(lit);
  // a spherical cap opening upward: radius 2.6, rim 1.97 wide
  const R = 2.2, cap = Math.asin(1.25 / R);
  return (
    <group position={[0, COLLECTOR_Y + R, 0]}>
      <mesh material={mat("solder", "#7d74b8", { side: 2, roughness: 0.4, emissive: TECH.violet, emissiveIntensity: 0.05 + 0.25 * l, iridescence: 0.7 })} receiveShadow>
        <sphereGeometry args={[R, 72, 16, 0, Math.PI * 2, Math.PI - cap, cap - 0.09]} />
      </mesh>
      <mesh position={[0, -R * Math.cos(cap), 0]} rotation-x={Math.PI / 2} material={glow(TECH.violet, q(0.2 + 0.5 * l))}>
        <torusGeometry args={[1.25, 0.022, 8, 96]} />
      </mesh>
    </group>
  );
};

// ------------------------------------------------------------------ lasers
/** A laser beam up the axis from under the collector to the chamber's centre. */
export const Beam: React.FC<{ o: number; w?: number; color?: string }> = ({ o, w = 0.05, color = RED }) => {
  if (o <= 0.01) return null;
  const h = C[1] - BEAM_FROM[1];
  return (
    <mesh position={[0, BEAM_FROM[1] + h / 2, 0]} material={glow(color, q(o))} userData={{ noClip: true }}>
      <cylinderGeometry args={[w, w, h, 16, 1, true]} />
    </mesh>
  );
};

/** A pulse racing up the beam: `k` 0 at the start, 1 when it reaches the centre. */
export const Pulse: React.FC<{ k: number; w?: number; color?: string }> = ({ k, w = 0.09, color = RED }) => {
  if (k <= 0 || k >= 1) return null;
  const y = BEAM_FROM[1] + (C[1] - BEAM_FROM[1]) * k;
  return (
    <mesh position={[0, y, 0]} material={glow(color, 1)} userData={{ noClip: true }}>
      <cylinderGeometry args={[w, w, 0.5, 16]} />
    </mesh>
  );
};

/** The laser window in the floor under the collector. */
export const LaserPort: React.FC<{ lit?: number }> = ({ lit = 0 }) => (
  <group position={[0, BEAM_FROM[1] + 0.1, 0]}>
    <mesh material={mat("brushed", "#59606c")}>
      <cylinderGeometry args={[0.42, 0.5, 0.3, 32]} />
    </mesh>
    <mesh position={[0, 0.16, 0]} material={lit > 0.05 ? glow(RED, q(0.3 + 0.7 * lit)) : mat("glass")}>
      <cylinderGeometry args={[0.22, 0.22, 0.03, 32]} />
    </mesh>
  </group>
);

// ------------------------------------------------------------------ the tin
/** One drop of molten tin. `flat` 0..1 squashes it into a thin disc across the beam. */
export const Drop: React.FC<Group & { r?: number; flat?: number; hot?: number }> = ({ r = 0.1, flat = 0, hot = 0, ...g }) => (
  <group {...g}>
    <mesh scale={[1 + 1.8 * flat, 1 - 0.82 * flat, 1 + 1.8 * flat]} material={hot > 0.05 ? glow(TECH.amber, q(0.3 + 0.7 * hot)) : mat("solder", TIN)} castShadow>
      <sphereGeometry args={[r, 32, 24]} />
    </mesh>
  </group>
);

/** The stream of drops from the nozzle to the catcher. `phase` moves them along (in drop gaps); `skip` hides
 * the drop that sits at the centre (the beat draws that one itself). */
export const Stream: React.FC<{ phase: number; n?: number; r?: number; from?: number; o?: number; hideCentre?: boolean }> = ({ phase, n = 9, r = 0.07, from = 0, o = 1, hideCentre = false }) => {
  const span = CATCH_X - NOZZLE_X - 0.1;
  const gap = span / n;
  const out: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const s = ((((i + phase) * gap) % span) + span) % span;
    if (s > from * span) continue;
    const x = NOZZLE_X + 0.15 + s;
    if (hideCentre && Math.abs(x - C[0]) < gap * 0.5) continue;
    if (o < 0.05) continue;
    out.push(<Drop key={i} r={r} position={[x, C[1], 0]} />);
  }
  return <group>{out}</group>;
};

/** The plasma: a white-hot core in a violet glow, swelling with `k`, pulsing with `beat`. */
export const PlasmaBall: React.FC<{ k: number; beat?: number }> = ({ k, beat = 0 }) => {
  if (k <= 0.01) return null;
  const r = 0.1 + 0.24 * k + 0.03 * beat;
  return (
    <group position={C} userData={{ noClip: true }}>
      <mesh material={glow("#ffffff", 1)}>
        <sphereGeometry args={[r * 0.45, 24, 16]} />
      </mesh>
      <mesh material={glow(PLASMA, q(0.55 * k + 0.2))}>
        <sphereGeometry args={[r * 0.8, 32, 24]} />
      </mesh>
      <mesh material={glow(TECH.violet, q(0.12 * k + 0.04))}>
        <sphereGeometry args={[r * 1.35, 32, 24]} />
      </mesh>
    </group>
  );
};

/** Sparks of charged tin flying out of the plasma: `k` 0..1 how far they have gone. */
export const Sparks: React.FC<{ k: number; n?: number; seed?: string }> = ({ k, n = 40, seed = "sparks" }) => {
  if (k <= 0 || k >= 1) return null;
  return (
    <group position={C} userData={{ noClip: true }}>
      {Array.from({ length: n }, (_, i) => {
        const th = rnd(seed, i) * Math.PI * 2;
        const ph = Math.acos(2 * rnd(seed, i + 100) - 1);
        const d = (0.3 + 1.5 * rnd(seed, i + 200)) * k;
        return (
          <mesh key={i} position={[Math.sin(ph) * Math.cos(th) * d, Math.cos(ph) * d, Math.sin(ph) * Math.sin(th) * d]} material={glow(i % 3 ? PLASMA : TECH.amber, q(1 - k))}>
            <sphereGeometry args={[0.025, 8, 6]} />
          </mesh>
        );
      })}
    </group>
  );
};

/** Rings of light spreading out of the plasma: `t` frames since they started, a new ring every `every`. */
export const LightRings: React.FC<{ t: number; every?: number; max?: number; o?: number }> = ({ t, every = 10, max = 2.6, o = 1 }) => {
  if (t < 0 || o <= 0.02) return null;
  const rings: React.ReactNode[] = [];
  for (let i = 0; i < 4; i++) {
    const age = ((t + i * every) % (every * 4)) / (every * 4);
    if (t < i * every) continue;
    rings.push(
      <mesh key={i} position={C} scale={0.3 + max * age} material={glow(TECH.violet, q((1 - age) * 0.25 * o))} userData={{ noClip: true }}>
        <sphereGeometry args={[1, 32, 16]} />
      </mesh>,
    );
  }
  return <group>{rings}</group>;
};

// ------------------------------------------------------------------ light paths
/** A straight glowing ray from a to b, drawn on with `k`. */
export const Ray: React.FC<{ a: V3; b: V3; k: number; color?: string; w?: number }> = ({ a, b, k, color = PLASMA, w = 0.02 }) => {
  if (k <= 0.01) return null;
  const t = Math.min(1, k);
  const d: V3 = [(b[0] - a[0]) * t, (b[1] - a[1]) * t, (b[2] - a[2]) * t];
  const len = Math.hypot(d[0], d[1], d[2]);
  if (len < 1e-4) return null;
  const mid: V3 = [a[0] + d[0] / 2, a[1] + d[1] / 2, a[2] + d[2] / 2];
  // tilt the cylinder's +y toward +z by acos(dy), then turn it about y toward the ray (Euler YXZ)
  const rx = Math.acos(Math.max(-1, Math.min(1, d[1] / len)));
  const ry = Math.atan2(d[0], d[2]);
  return (
    <mesh position={mid} rotation={[rx, ry, 0, "YXZ"]} material={glow(color, 0.9)} userData={{ noClip: true }}>
      <cylinderGeometry args={[w, w, len, 8, 1, true]} />
    </mesh>
  );
};

/** A flat round mirror facing `normal`. */
export const Mirror: React.FC<Group & { r?: number; lit?: number }> = ({ r = 0.55, lit = 0, ...g }) => (
  <group {...g}>
    <mesh rotation-x={Math.PI / 2} material={mat("solder", "#e6e1ff", { emissive: TECH.violet, emissiveIntensity: 0.1 + 0.8 * q(lit) })}>
      <cylinderGeometry args={[r, r, 0.08, 40]} />
    </mesh>
    <mesh rotation-x={Math.PI / 2} position={[0, 0, -0.08]} material={mat("brushed", "#59606c")}>
      <cylinderGeometry args={[r * 1.06, r * 1.06, 0.1, 40]} />
    </mesh>
  </group>
);

/** The mask: a quartz plate with a chip's pattern on it. */
export const Mask: React.FC<Group & { lit?: number }> = ({ lit = 0, ...g }) => (
  <group {...g}>
    <Block size={[1.5, 0.08, 1.5]} preset="glass" />
    <Die size={1.2} cores={[3, 3]} lit={0.2 + 0.7 * q(lit)} seed="euv-mask" thick={0.03} position={[0, 0.05, 0]} />
  </group>
);

// ------------------------------------------------------------------ the studio pieces
/** A phone's chip on a dark pedestal: the hook's and the loop's foreground. */
export const ChipOnPedestal: React.FC<Group & { lit?: number }> = ({ lit = 0.5, ...g }) => (
  <group {...g}>
    <Block size={[1.3, 0.9, 1.3]} preset="glossy" position={[0, 0.45, 0]} />
    <mesh position={[0, 0.905, 0]} rotation-x={-Math.PI / 2} material={glow(TECH.cyan, 0.35)}>
      <ringGeometry args={[0.62, 0.66, 4, 1, Math.PI / 4]} />
    </mesh>
    <ChipPackage size={0.9} lid={false} seed="euv-phone-chip" lit={0.3 + 0.7 * q(lit)} position={[0, 0.92, 0]} />
  </group>
);

/** A bar of violet light sweeping across the chip: `k` 0..1 from left to right. */
export const Sweep: React.FC<{ at: V3; k: number; w?: number }> = ({ at, k, w = 1.1 }) => {
  if (k <= 0 || k >= 1) return null;
  return (
    <mesh position={[at[0] - w / 2 + w * k, at[1] + 0.06, at[2]]} material={glow(TECH.violet, 0.9)} userData={{ noClip: true }}>
      <boxGeometry args={[0.05, 0.03, w * 0.95]} />
    </mesh>
  );
};

/** The scanner: a long white cabinet behind the light source, with dark service windows. */
export const Cabinet: React.FC<Group> = (g) => (
  <group {...g}>
    <Block size={[8, 4.2, 4]} preset="white" color="#e7eaf0" position={[4.0 + 2.9, 2.1, -0.8]} radius={0.12} />
    {[0, 1, 2, 3].map((i) => (
      <Block key={i} size={[1.4, 1.2, 0.05]} preset="glossy" position={[3.8 + i * 1.75, 2.7, 1.23]} />
    ))}
    <Block size={[8, 0.25, 4]} preset="brushed" color="#8b929e" position={[4.0 + 2.9, 0.12, -0.8]} />
  </group>
);

/** A cut-away tag line (xray outline) round the chamber, for the wide shot from outside. */
export const Shell: React.FC<{ o?: number }> = ({ o = 0.6 }) => (
  <mesh position={[0, C[1], 0]} material={xray(TECH.cyan, o)} userData={{ noClip: true }}>
    <cylinderGeometry args={[2.75, 2.75, 4.5, 48, 1, true, -Math.PI / 2, Math.PI]} />
  </mesh>
);

export default Chamber;
