// The Atlantic Southeast world (21 Aug 1995, west Georgia) as one lit 3D set. One unit ≈ 4 m.
// The airliner: a 30-seat twin turboprop of the Brasilia type, drawn to its proportions: a slim round fuselage,
// a low wing, two engine nacelles on the wing with four-blade propellers, a T-tail, a row of oval cabin windows.
// White with a dark-blue cheat line; generic markings, no airline's livery or logo.
// The left propeller (−z) can lose one blade (`lost`), glow one blade's root (`hot`), shake (`shake`) and its
// nacelle can twist down and out (`bent`). The places: hazy sky over the patchwork farms and pine woods of
// west Georgia, and a hayfield where the plane lies far off with smoke, fire engines and rescuers (no wreckage
// close up, nobody hurt on screen).
import React from "react";
import { clayMat, glow, rnd, type V3 } from "../../three/index";

const sh = { castShadow: true, receiveShadow: true } as const;
export const k01 = (x: number) => Math.max(0, Math.min(1, x));
const q10 = (x: number) => Math.round(k01(x) * 10) / 10;
const clay = (c: string, o: { emissive?: string; emissiveIntensity?: number; opacity?: number } = {}) => clayMat(c, { ao: 0.25, ...o });

export const M = {
  white: () => clay("#eef1f4"),
  grey: () => clay("#8b939b"),
  dark: () => clay("#1b2026"),
  blade: () => clay("#22272d"),
  stripe: () => clay("#1f3f73"),
  glass: () => clay("#16202b"),
  rubber: () => clay("#151515"),
  red: () => clay("#b3261e"),
  trunk: () => clay("#4a3a2a"),
  pine: () => clay("#2c4a2e"),
  road: () => clay("#5b5853"),
  hot: (k: number) => {
    const q = q10(k);
    return clay(q < 0.5 ? "#9a5a14" : "#8e1a14", { emissive: q < 0.5 ? "#e07a10" : "#e0281a", emissiveIntensity: 0.4 + 0.9 * q });
  },
  window: () => clay("#2b3a4a", { emissive: "#9fb6cc", emissiveIntensity: 0.15 }),
};

export const ENGINE_L: V3 = [0.62, -0.08, -0.95]; // the left propeller hub (plane coordinates)

export type PlaneProps = {
  position?: V3;
  pitch?: number; roll?: number; yaw?: number;
  frame?: number;
  /** propeller speed, radians a frame */
  prop?: number;
  /** the left propeller has lost its first blade */
  lost?: boolean;
  /** the first blade's root glows amber → red 0..1 */
  hot?: number;
  /** the left engine shakes 0..1 */
  shake?: number;
  /** the left nacelle twists down and out 0..1 */
  bent?: number;
};

/** One four-blade propeller: blade 0 may be missing or glowing. */
const Prop: React.FC<{ frame: number; speed: number; lost?: boolean; hot?: number }> = ({ frame, speed, lost = false, hot = 0 }) => (
  <group rotation-x={frame * speed}>
    <mesh rotation-z={-Math.PI / 2} material={M.dark()}><coneGeometry args={[0.085, 0.22, 18]} /></mesh>
    {Array.from({ length: 4 }, (_, i) => {
      if (i === 0 && lost) return null;
      const glowIt = i === 0 && hot > 0.02;
      return (
        <group key={i} rotation-x={(i / 4) * Math.PI * 2}>
          <mesh position={[-0.02, 0.24, 0]} rotation-y={0.35} material={M.blade()} {...sh}><boxGeometry args={[0.025, 0.42, 0.07]} /></mesh>
          {glowIt && <mesh position={[-0.02, 0.09, 0]} rotation-y={0.35} material={M.hot(hot)}><boxGeometry args={[0.04, 0.13, 0.085]} /></mesh>}
        </group>
      );
    })}
    {speed > 0.4 && <mesh rotation-z={Math.PI / 2} material={glow("#d9e2ea", 0.1)}><cylinderGeometry args={[0.46, 0.46, 0.004, 40]} /></mesh>}
  </group>
);

/** The airliner. Nose toward +x, wings along ±z (left wing −z), origin at the wing's middle. */
export const Brasilia: React.FC<PlaneProps> = ({ position = [0, 0, 0], pitch = 0, roll = 0, yaw = 0, frame = 0, prop = 0.9, lost = false, hot = 0, shake = 0, bent = 0 }) => {
  const R = 0.22, L = 3.6, span = 4.9, chord = 0.55;
  const blink = Math.floor(frame / 18) % 3 === 0 ? 1 : 0.15;
  const jx = shake * 0.035 * Math.sin(frame * 2.3), jy = shake * 0.03 * Math.sin(frame * 3.1 + 1);
  return (
    <group position={position} rotation-y={yaw}><group rotation-z={pitch}><group rotation-x={roll}>
      {/* fuselage, nose, tail cone */}
      <mesh rotation-z={Math.PI / 2} position={[-0.1, 0.12, 0]} material={M.white()} {...sh}><cylinderGeometry args={[R, R, L, 32]} /></mesh>
      <mesh position={[L / 2 - 0.1, 0.1, 0]} scale={[1.7, 0.92, 1]} material={M.white()} {...sh}><sphereGeometry args={[R, 28, 18, 0, Math.PI * 2, 0, Math.PI]} /></mesh>
      <mesh position={[-L / 2 - 0.62, 0.2, 0]} rotation-z={Math.PI / 2 - 0.1} material={M.white()} {...sh}><cylinderGeometry args={[R * 0.3, R, 1.05, 28]} /></mesh>
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh position={[-0.1, 0.1, s * (R + 0.002)]} material={M.stripe()}><boxGeometry args={[L * 0.98, 0.035, 0.005]} /></mesh>
          <mesh position={[L / 2 + 0.16, 0.2, s * 0.12]} rotation-y={s * 0.5} material={M.glass()}><boxGeometry args={[0.15, 0.07, 0.12]} /></mesh>
          {Array.from({ length: 12 }, (_, i) => (
            <mesh key={i} position={[-1.35 + i * 0.22, 0.2, s * (R + 0.003)]} scale={[0.8, 1, 1]} rotation-x={Math.PI / 2} material={M.window()}>
              <cylinderGeometry args={[0.04, 0.04, 0.006, 14]} />
            </mesh>
          ))}
        </group>
      ))}
      {/* the low wing, with flap lines and nav lights */}
      <group position={[0.15, -0.06, 0]}>
        <mesh {...sh}><boxGeometry args={[chord, 0.06, span]} /><meshStandardMaterial color="#d3d9df" metalness={0.5} roughness={0.35} /></mesh>
        <mesh position={[chord / 2, 0, 0]} scale={[0.35, 1, 1]} rotation-x={Math.PI / 2} material={M.white()}><cylinderGeometry args={[0.04, 0.04, span * 0.99, 12]} /></mesh>
        {[-1, 1].map((s) => <mesh key={s} position={[-chord / 2 + 0.06, 0.032, s * 1.5]}><boxGeometry args={[0.006, 0.004, 1.6]} /><meshStandardMaterial color="#5c656e" /></mesh>)}
        <mesh position={[0, 0, -span / 2]} material={glow("#ff3b30", 1)}><sphereGeometry args={[0.035, 8, 6]} /></mesh>
        <mesh position={[0, 0, span / 2]} material={glow("#3dff7a", 1)}><sphereGeometry args={[0.035, 8, 6]} /></mesh>
      </group>
      {/* nacelles and propellers: the left one shakes, bends and loses a blade */}
      {[-1, 1].map((s) => {
        const left = s === -1;
        return (
          <group key={s} position={[0.3 + (left ? jx : 0), -0.02 + (left ? jy : 0), s * 0.95]}
            rotation-z={left ? -0.38 * bent : 0} rotation-y={left ? 0.5 * bent : 0}>
            <mesh rotation-z={Math.PI / 2} material={left && bent > 0.05 ? M.hot(0.2 + 0.3 * bent) : M.white()} {...sh}><cylinderGeometry args={[0.12, 0.1, 0.95, 22]} /></mesh>
            <mesh position={[0.1, -0.1, 0]} scale={[1, 0.6, 1]} rotation-z={Math.PI / 2} material={M.grey()}><cylinderGeometry args={[0.07, 0.07, 0.4, 14]} /></mesh>
            <group position={[0.55, 0, 0]}>
              <Prop frame={frame} speed={prop} lost={left && lost} hot={left ? hot : 0} />
            </group>
          </group>
        );
      })}
      {/* T-tail */}
      <group position={[-L / 2 - 0.7, R * 0.9, 0]}>
        <mesh position={[0, 0.48, 0]} rotation-z={0.45} material={M.white()} {...sh}><boxGeometry args={[0.5, 1.0, 0.05]} /></mesh>
        <mesh position={[-0.05, 0.47, 0.03]} rotation-z={0.45} material={M.stripe()}><boxGeometry args={[0.42, 0.7, 0.01]} /></mesh>
        <mesh position={[-0.42, 0.97, 0]} material={M.white()} {...sh}><boxGeometry args={[0.38, 0.05, 1.5]} /></mesh>
        <mesh position={[-0.35, 1.0, 0]} material={glow("#ff2a2a", blink)}><sphereGeometry args={[0.03, 8, 6]} /></mesh>
      </group>
      <mesh position={[0, -R + 0.08, 0]} material={glow("#ff2a2a", blink)}><sphereGeometry args={[0.03, 8, 6]} /></mesh>
    </group></group></group>
  );
};

/** The lost blade, tumbling away from `from` along `dir` for `u` frames after it lets go. */
export const LooseBlade: React.FC<{ from: V3; u: number; dir?: V3 }> = ({ from, u, dir = [-0.05, 0.05, -0.09] }) => {
  if (u < 0) return null;
  const p: V3 = [from[0] + dir[0] * u, from[1] + dir[1] * u - 0.0006 * u * u, from[2] + dir[2] * u];
  return (
    <group position={p} rotation={[u * 0.5, u * 0.21, u * 0.33]}>
      <mesh material={M.blade()}><boxGeometry args={[0.025, 0.42, 0.07]} /></mesh>
      <mesh position={[0, -0.17, 0]} material={M.hot(0.9)}><boxGeometry args={[0.04, 0.1, 0.085]} /></mesh>
    </group>
  );
};

/** Sparks thrown from a point for a few frames after it. */
export const Sparks: React.FC<{ frame: number; at: number; pos: V3; n?: number }> = ({ frame, at, pos, n = 26 }) => {
  const u = frame - at;
  if (u < 0 || u > 28) return null;
  return (
    <group position={pos}>
      {Array.from({ length: n }, (_, i) => {
        const a = rnd("ka", i) * Math.PI * 2, v = 0.015 + rnd("kv", i) * 0.03;
        return <mesh key={i} position={[-0.02 * u, Math.cos(a) * v * u, Math.sin(a) * v * u]} material={glow(i % 3 ? "#ffb347" : "#fff1c0", 2 * (1 - u / 28))}><sphereGeometry args={[0.012, 6, 4]} /></mesh>;
      })}
    </group>
  );
};

/** Air streaks flowing past the left wing (−x), piling against the bent nacelle and breaking into swirls behind it. */
export const Airflow: React.FC<{ frame: number; k: number; spoil: number }> = ({ frame, k, spoil }) => {
  if (k <= 0) return null;
  return (
    <group>
      {Array.from({ length: 34 }, (_, i) => {
        const z = -0.2 - rnd("fz", i) * 2.3, y = -0.25 + rnd("fy", i) * 0.5;
        const ph = ((frame * 0.09 + rnd("fp", i) * 6) % 6);
        const x = 3 - ph;
        const near = Math.abs(z + 0.95) < 0.45 && Math.abs(y) < 0.2;
        const behind = x < 0.3 ? 1 : 0;
        const dy = near && x < 1 ? 0.25 * (1 - Math.abs(z + 0.95) / 0.45) * Math.min(1, 1 - x) : 0;
        const sw = behind * spoil * 0.12 * Math.sin(frame * 0.4 + i);
        return (
          <mesh key={i} position={[x, y + dy + sw, z + sw * 0.6]} rotation-z={dy > 0 ? 0.5 : 0} material={glow(near && x < 0.6 ? "#ffb3a8" : "#ffffff", 0.9 * k)}>
            <boxGeometry args={[0.45, 0.008, 0.008]} />
          </mesh>
        );
      })}
    </group>
  );
};

/** A force arrow (shaft and head) from `at` along +y of its own frame, `len` long. */
export const ForceArrow: React.FC<{ at: V3; rot: V3; len: number; color: string }> = ({ at, rot, len, color }) => {
  if (len <= 0.02) return null;
  return (
    <group position={at} rotation={rot}>
      <mesh position={[0, len / 2, 0]} material={glow(color, 1.2)}><cylinderGeometry args={[0.025, 0.025, len, 10]} /></mesh>
      <mesh position={[0, len + 0.07, 0]} material={glow(color, 1.2)}><coneGeometry args={[0.07, 0.16, 14]} /></mesh>
    </group>
  );
};

/** A pine tree. */
const Pine: React.FC<{ position: V3; h: number }> = ({ position, h }) => (
  <group position={position}>
    <mesh position={[0, h * 0.15, 0]} material={M.trunk()}><cylinderGeometry args={[0.04 * h, 0.05 * h, h * 0.3, 6]} /></mesh>
    <mesh position={[0, h * 0.6, 0]} material={M.pine()}><coneGeometry args={[h * 0.22, h * 0.8, 7]} /></mesh>
  </group>
);

const FIELD_COLS = ["#7f8f4a", "#a39256", "#5f7a3c", "#b6a368", "#6d8146", "#8c7a4a"];

/** West Georgia farmland at y = `y`: patchwork fields, pine woods, a road, a few barns. `scale` sizes everything. */
export const Farmland: React.FC<{ y: number; scale?: number }> = ({ y, scale = 1 }) => (
  <group position={[0, y, 0]} scale={scale}>
    <mesh rotation-x={-Math.PI / 2} receiveShadow material={clay("#5e7340")}><planeGeometry args={[400, 400]} /></mesh>
    {Array.from({ length: 64 }, (_, i) => {
      const cx = -70 + (i % 8) * 18 + rnd("px", i) * 4, cz = -70 + Math.floor(i / 8) * 18 + rnd("pz", i) * 4;
      return <mesh key={i} position={[cx, 0.02, cz]} rotation-x={-Math.PI / 2} rotation-z={rnd("pr", i) * 0.4} material={clay(FIELD_COLS[i % FIELD_COLS.length]!)}><planeGeometry args={[12 + rnd("pw", i) * 4, 10 + rnd("ph", i) * 5]} /></mesh>;
    })}
    <mesh position={[0, 0.04, 6]} rotation-x={-Math.PI / 2} rotation-z={0.2} material={M.road()}><planeGeometry args={[300, 0.9]} /></mesh>
    {Array.from({ length: 160 }, (_, i) => (
      <Pine key={i} position={[-80 + rnd("tx", i) * 160, 0, -80 + rnd("tz", i) * 160]} h={1.6 + rnd("th", i) * 1.4} />
    ))}
    {Array.from({ length: 6 }, (_, i) => (
      <group key={`b${i}`} position={[-40 + i * 16, 0, -10 + rnd("bz", i) * 30]}>
        <mesh position={[0, 0.6, 0]} material={M.red()} {...sh}><boxGeometry args={[2, 1.2, 1.4]} /></mesh>
        <mesh position={[0, 1.4, 0]} rotation-y={Math.PI / 4} material={M.grey()}><coneGeometry args={[1.35, 0.6, 4]} /></mesh>
      </group>
    ))}
  </group>
);

/** A fire engine with flashing lights. */
export const FireEngine: React.FC<{ position: V3; rot?: number; frame: number; phase?: number }> = ({ position, rot = 0, frame, phase = 0 }) => {
  const on = Math.floor((frame + phase) / 7) % 2 === 0;
  return (
    <group position={position} rotation-y={rot}>
      <mesh position={[0, 0.35, 0]} material={M.red()} {...sh}><boxGeometry args={[1.9, 0.5, 0.55]} /></mesh>
      <mesh position={[0.82, 0.62, 0]} material={M.red()} {...sh}><boxGeometry args={[0.36, 0.36, 0.55]} /></mesh>
      <mesh position={[0.96, 0.65, 0]} material={M.glass()}><boxGeometry args={[0.08, 0.2, 0.5]} /></mesh>
      <mesh position={[-0.2, 0.66, 0]} material={M.grey()}><boxGeometry args={[1.4, 0.06, 0.2]} /></mesh>
      {[-0.6, 0.6].map((x) => [-0.29, 0.29].map((z) => <mesh key={`${x}${z}`} position={[x, 0.12, z]} rotation-x={Math.PI / 2} material={M.rubber()}><cylinderGeometry args={[0.12, 0.12, 0.08, 14]} /></mesh>))}
      <mesh position={[0.82, 0.83, -0.15]} material={glow("#ff2a2a", on ? 1.4 : 0.15)}><sphereGeometry args={[0.06, 8, 6]} /></mesh>
      <mesh position={[0.82, 0.83, 0.15]} material={glow("#3a7bff", on ? 0.15 : 1.4)}><sphereGeometry args={[0.06, 8, 6]} /></mesh>
    </group>
  );
};

/** The hayfield near Carrollton: mown rows, a tree line, the plane far off lying in the field with smoke rising. */
export const Hayfield: React.FC<{ frame: number; smoke: number }> = ({ frame, smoke }) => (
  <group>
    <mesh rotation-x={-Math.PI / 2} receiveShadow material={clay("#a8995a")}><planeGeometry args={[300, 300]} /></mesh>
    {Array.from({ length: 40 }, (_, i) => <mesh key={i} position={[0, 0.01, -30 + i * 1.5]} rotation-x={-Math.PI / 2} material={clay(i % 2 ? "#9b8c50" : "#b3a466")}><planeGeometry args={[200, 0.6]} /></mesh>)}
    {Array.from({ length: 24 }, (_, i) => (
      <group key={`h${i}`} position={[-12 + rnd("hx", i) * 30, 0.25, -14 + rnd("hz", i) * 26]} rotation-z={Math.PI / 2}>
        <mesh material={clay("#c9b26a")}><cylinderGeometry args={[0.25, 0.25, 0.4, 14]} /></mesh>
      </group>
    ))}
    {Array.from({ length: 90 }, (_, i) => <Pine key={`p${i}`} position={[-60 + i * 1.4, 0, -32 - rnd("pz2", i) * 6]} h={2.4 + rnd("ph2", i) * 1.6} />)}
    {/* the plane, far off: a low white shape in the field, no detail, smoke rising from it */}
    <group position={[14, 0, -12]} rotation-y={0.5}>
      <mesh position={[0, 0.25, 0]} rotation-z={Math.PI / 2} material={M.white()}><cylinderGeometry args={[0.22, 0.22, 3.0, 16]} /></mesh>
      <mesh position={[0, 0.08, 0]} material={M.grey()}><boxGeometry args={[0.5, 0.06, 4.2]} /></mesh>
      {Array.from({ length: 16 }, (_, i) => {
        const life = ((frame * 0.5 + i * 15) % 120) / 120;
        return <mesh key={i} position={[Math.sin(i * 2.1) * 0.5 + life * 1.5, 0.6 + life * 8, Math.cos(i * 1.3) * 0.5]} material={clay("#4a4c50", { opacity: q10(0.65 * (1 - life) * smoke) })}><sphereGeometry args={[0.5 + life * 1.5, 10, 8]} /></mesh>;
      })}
    </group>
  </group>
);

export default Brasilia;
