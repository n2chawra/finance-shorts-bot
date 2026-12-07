// Subsea: the pieces of an undersea fibre-cable story (2026-12-01, for v-20261201-22, TAT-8): a cable lying on the
// seabed with light pulses running in it (SubseaCable), a seabed repeater spliced into it that catches faint pulses and
// sends them on bright (Repeater), the shore station's laser blinking into a glass fibre (LaserBox, GlassFibre), a
// telephone exchange's board of call lamps (CallBoard), a modern cable cut open to show its fibre pairs (FibreBundle),
// and a seabed with seeded rocks (SeaFloor). Every piece runs along x; pure functions of their props and the frame
// `f` (seeded with `rnd`, no clocks or Math.random). Illustrations, not to scale.
import React from "react";
import { glow, mat } from "./Proc";
import { rnd, TECH } from "./core";

type Group = React.JSX.IntrinsicElements["group"];
const qz = (x: number, n = 10) => Math.round(Math.min(1, Math.max(0, x)) * n) / n;

export const SUBSEA = { r: 0.22, light: "#ff4d6d", sand: "#05090c", jacket: "#15171c" } as const;

/** Dark sand `size` across at y = 0 with seeded low rocks. */
export const SeaFloor: React.FC<Group & { size?: number; seed?: string }> = ({ size = 50, seed = "floor", ...g }) => (
  <group {...g}>
    <mesh rotation-x={-Math.PI / 2} material={mat("clay", SUBSEA.sand)} receiveShadow>
      <planeGeometry args={[size, size]} />
    </mesh>
    {/* a faint survey grid across the sand */}
    {Array.from({ length: 41 }, (_, i) => (
      <mesh key={`gx${i}`} position={[-10 + i * 0.5, 0.008, 0]} rotation-x={-Math.PI / 2} material={mat("clay", "#1f3442")}>
        <planeGeometry args={[0.025, 20]} />
      </mesh>
    ))}
    {Array.from({ length: 41 }, (_, i) => (
      <mesh key={`gz${i}`} position={[0, 0.008, -10 + i * 0.5]} rotation-x={-Math.PI / 2} material={mat("clay", "#1f3442")}>
        <planeGeometry args={[40, 0.025]} />
      </mesh>
    ))}
    {/* sand ripples */}
    {Array.from({ length: 40 }, (_, i) => (
      <mesh key={`r${i}`} position={[0, 0.005, -12 + i * 0.6 + rnd(seed, i + 300) * 0.2]} rotation-x={-Math.PI / 2} material={mat("clay", i % 2 ? "#0c1419" : "#03060a")}>
        <planeGeometry args={[size, 0.22]} />
      </mesh>
    ))}
    {Array.from({ length: 640 }, (_, i) => {
      const x = (rnd(seed, i) - 0.5) * size * 0.5, z = (rnd(seed, i + 4000) - 0.5) * 16;
      if (Math.abs(z) < 0.6) return null;
      const s = 0.03 + rnd(seed, i + 8000) * (i % 5 === 0 ? 0.3 : 0.08);
      return (
        <mesh key={i} position={[x, s * 0.3, z]} scale={[s, s * 0.55, s * 0.8]} material={mat("clay", "#1a2630")}>
          <sphereGeometry args={[1, 10, 8]} />
        </mesh>
      );
    })}
  </group>
);

/** A cable along x from x0 to x1 lying on y = 0 (centre at y = SUBSEA.r). Light pulses run along it toward +x, seen
 * through a seam on top: `pulse` 0..1 their brightness, `speed` world units a frame, `fade(x)` 0..1 how much of
 * the pulse is left at x (1 = full, for light dimming along the fibre), `color`. */
export const SubseaCable: React.FC<Group & { x0?: number; x1?: number; f: number; pulse?: number; speed?: number; fade?: (x: number) => number; color?: string; gap?: number }> = ({
  x0 = -20, x1 = 20, f, pulse = 1, speed = 0.12, fade, color = SUBSEA.light, gap = 1.1, ...g
}) => {
  const r = SUBSEA.r;
  const n = Math.floor((x1 - x0) / gap);
  const L = x1 - x0;
  return (
    <group {...g}>
      <mesh position={[(x0 + x1) / 2, r, 0]} rotation-z={Math.PI / 2} castShadow material={mat("glossy", SUBSEA.jacket, { roughness: 0.35 })}>
        <cylinderGeometry args={[r, r, L, 36, 1]} />
      </mesh>
      <mesh position={[(x0 + x1) / 2, r * 2 - 0.004, 0]} material={mat("glossy", "#1c0d12")}>
        <boxGeometry args={[L, 0.012, 0.06]} />
      </mesh>
      {pulse > 0.02 && Array.from({ length: n }, (_, i) => {
        const x = x0 + ((((i * gap + f * speed) % L) + L) % L);
        const k = qz(pulse * (fade ? fade(x) : 1));
        if (k < 0.05) return null;
        return (
          <mesh key={i} position={[x, r * 2 + 0.004, 0]} material={glow(color, k)}>
            <boxGeometry args={[0.36, 0.018, 0.06]} />
          </mesh>
        );
      })}
    </group>
  );
};

/** A seabed repeater at the origin, spliced into a cable along x: a steel barrel with tapered ends and ribbed
 * collars. `see` 0..1 opens a window in its side onto the amplifier inside, which flashes with `boost` 0..1. */
export const Repeater: React.FC<Group & { see?: number; boost?: number; length?: number }> = ({ see = 0, boost = 0, length = 2.4, ...g }) => {
  const R = SUBSEA.r * 2.6;
  return (
    <group {...g}>
      <mesh position={[0, R, 0]} rotation-z={Math.PI / 2} material={mat("brushed", "#8d959f")} castShadow>
        <cylinderGeometry args={[R, R, length, 40, 1, see > 0.5, see > 0.5 ? Math.PI : 0, see > 0.5 ? Math.PI : Math.PI * 2]} />
      </mesh>
      {[1, -1].map((s) => (
        <group key={s}>
          <mesh position={[s * (length / 2 + 0.35), R * 0.6, 0]} rotation-z={s * Math.PI / 2} material={mat("brushed", "#6d7480")}>
            <cylinderGeometry args={[SUBSEA.r * 1.05, R, 0.7, 32]} />
          </mesh>
          {[0.2, 0.45].map((d) => (
            <mesh key={d} position={[s * (length / 2 - d), R, 0]} rotation-z={Math.PI / 2} material={mat("brushed", "#b7bec8")}>
              <torusGeometry args={[R * 1.01, 0.03, 8, 40]} />
            </mesh>
          ))}
        </group>
      ))}
      {see > 0.5 && (
        <group position={[0, R, 0]}>
          {/* the amplifier board: receiver, the box that remakes the pulse, the laser that sends it on */}
          <mesh material={mat("pcb")}><boxGeometry args={[length * 0.8, 0.04, R * 1.3]} /></mesh>
          <mesh position={[-length * 0.25, 0.1, 0]} material={mat("blackPlastic", "#15171d")}><boxGeometry args={[0.3, 0.16, 0.3]} /></mesh>
          <mesh position={[0, 0.12, 0]} material={boost > 0.05 ? glow(TECH.amber, qz(0.4 + 0.6 * boost)) : mat("blackPlastic", "#202329")}>
            <boxGeometry args={[0.46, 0.2, 0.4]} />
          </mesh>
          <mesh position={[length * 0.25, 0.1, 0]} material={boost > 0.05 ? glow(SUBSEA.light, qz(0.4 + 0.6 * boost)) : mat("brushed", "#c9ced6")}>
            <boxGeometry args={[0.3, 0.14, 0.24]} />
          </mesh>
        </group>
      )}
    </group>
  );
};

/** The shore station's laser transmitter at the origin: a rack box with a front panel, a laser head on its right
 * (+x) face lit when `on` 0..1. */
export const LaserBox: React.FC<Group & { on?: number }> = ({ on = 0, ...g }) => (
  <group {...g}>
    <mesh position={[0, 0.5, 0]} material={mat("glossy", "#cfd4dc")} castShadow><boxGeometry args={[1.6, 1.0, 1.0]} /></mesh>
    <mesh position={[0, 0.5, 0.505]} material={mat("glossy", "#2b2f39")}><boxGeometry args={[1.4, 0.8, 0.01]} /></mesh>
    {Array.from({ length: 4 }, (_, i) => (
      <mesh key={i} position={[-0.45 + i * 0.3, 0.7, 0.515]} material={glow(i === 0 ? TECH.lime : "#ffd36b", 0.8)}><sphereGeometry args={[0.035, 8, 6]} /></mesh>
    ))}
    <mesh position={[0.9, 0.5, 0]} rotation-z={Math.PI / 2} material={mat("brushed", "#9aa3b0")}><cylinderGeometry args={[0.12, 0.16, 0.25, 24]} /></mesh>
    <mesh position={[1.04, 0.5, 0]} rotation-z={Math.PI / 2} material={on > 0.05 ? glow(SUBSEA.light, qz(on)) : mat("blackPlastic", "#111")}>
      <cylinderGeometry args={[0.06, 0.06, 0.04, 16]} />
    </mesh>
    {on > 0.3 && <pointLight position={[1.3, 0.5, 0]} intensity={3 * on} color={SUBSEA.light} distance={3} />}
  </group>
);

/** A bare glass fibre along x from x0 to x1 at height y, with flashes of light travelling toward +x: `flashes` gives
 * each flash's x (world units) and brightness 0..1. */
export const GlassFibre: React.FC<Group & { x0?: number; x1?: number; y?: number; r?: number; flashes?: { x: number; k: number }[] }> = ({
  x0 = 0, x1 = 10, y = 0.5, r = 0.03, flashes = [], ...g
}) => (
  <group {...g}>
    <mesh position={[(x0 + x1) / 2, y, 0]} rotation-z={Math.PI / 2} material={mat("glass", "#bfe6ff")}>
      <cylinderGeometry args={[r, r, x1 - x0, 12]} />
    </mesh>
    {flashes.map((p, i) => (p.k > 0.05 && p.x > x0 && p.x < x1 ? (
      <mesh key={i} position={[p.x, y, 0]} rotation-z={Math.PI / 2} material={glow(SUBSEA.light, qz(p.k))}>
        <cylinderGeometry args={[r * 2.2, r * 2.2, 0.35, 12]} />
      </mesh>
    ) : null))}
  </group>
);

/** A telephone exchange's board: `rows` × `cols` call lamps on a dark panel standing at the origin (facing +z),
 * `lit` 0..1 the share of lamps on (filled row by row), `f` for a soft flicker. */
export const CallBoard: React.FC<Group & { rows?: number; cols?: number; lit?: number; f?: number; w?: number; h?: number }> = ({ rows = 14, cols = 10, lit = 0, f = 0, w = 3.2, h = 4.4, ...g }) => (
  <group {...g}>
    <mesh position={[0, h / 2, 0]} material={mat("glossy", "#1a1e28")} castShadow><boxGeometry args={[w, h, 0.25]} /></mesh>
    {Array.from({ length: rows * cols }, (_, i) => {
      const rI = Math.floor(i / cols), c = i % cols;
      const on = (i + 0.5) / (rows * cols) < lit;
      const fl = on && rnd("cb", i + Math.floor(f / 6)) > 0.92 ? 0.6 : 1;
      return (
        <mesh key={i} position={[-w / 2 + (c + 0.5) * (w / cols), h - (rI + 0.5) * (h / rows), 0.13]}
          material={on ? glow(TECH.amber, fl) : mat("blackPlastic", "#2a2e37")}>
          <sphereGeometry args={[Math.min(w / cols, h / rows) * 0.28, 10, 8]} />
        </mesh>
      );
    })}
  </group>
);

/** A modern cable's cut end at the origin, its axis along x: the black jacket, steel wires, a copper tube and, in its
 * middle, `pairs` fibre pairs (2 × pairs coloured fibres in a ring), each lit by `lit(i)` 0..1. `open` 0..1 slides the
 * outer layers back to bare the fibres. */
export const FibreBundle: React.FC<Group & { pairs?: number; lit?: (i: number) => number; open?: number; r?: number }> = ({ pairs = 12, lit, open = 1, r = 1, ...g }) => {
  const n = pairs * 2;
  const COLS = ["#3d8bff", "#ff9f1c", "#2ec27e", "#a0522d", "#9aa3b0", "#f4f7ff", "#ff4d4d", "#222", "#ffd23f", "#8b5cff", "#ff70b8", "#38e1ff"];
  return (
    <group {...g}>
      <mesh position={[-1.5 - open * 0.9, 0, 0]} rotation-z={Math.PI / 2} material={mat("glossy", SUBSEA.jacket)}>
        <cylinderGeometry args={[r, r, 3, 48]} />
      </mesh>
      <mesh position={[-1.2 - open * 0.5, 0, 0]} rotation-z={Math.PI / 2} material={mat("brushed", "#9aa3ad")}>
        <cylinderGeometry args={[r * 0.82, r * 0.82, 3, 40]} />
      </mesh>
      <mesh position={[-1.0 - open * 0.2, 0, 0]} rotation-z={Math.PI / 2} material={mat("copper", "#d9894f")}>
        <cylinderGeometry args={[r * 0.6, r * 0.6, 3, 40]} />
      </mesh>
      {Array.from({ length: n }, (_, i) => {
        const a = (i / n) * Math.PI * 2;
        const pair = Math.floor(i / 2);
        const k = qz(lit ? lit(pair) : 0);
        const rr = r * (i % 2 === 0 ? 0.42 : 0.3);
        return (
          <mesh key={i} position={[-0.6, Math.cos(a) * rr, Math.sin(a) * rr]} rotation-z={Math.PI / 2}
            material={k > 0.05 ? glow(COLS[pair % COLS.length]!, Math.max(0.5, k)) : mat("glossy", COLS[pair % COLS.length]!)}>
            <cylinderGeometry args={[r * 0.05, r * 0.05, 3.2, 10]} />
          </mesh>
        );
      })}
    </group>
  );
};
