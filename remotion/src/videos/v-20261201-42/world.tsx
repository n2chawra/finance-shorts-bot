// The Grayrigg world (23 Feb 2007, Cumbria) as one lit 3D set at night. The line runs along x on a ballast
// embankment; the ground drops away on the +z side (the bank the coaches slid down). The points sit at x 0..4:
// two fixed rails (the kit's Track), two moving rails inside them, tied by three stretcher bars with bolts at each
// end. `shift` slides the moving rails across together; `loose` lets them wobble free; `broken` hangs the bars.
// Glows only; no people hurt: the aftermath is lamps, blue lights and rescuers.
import React from "react";
import { clayMat, glow, rnd, type V3 } from "../../three/index";

const sh = { castShadow: true, receiveShadow: true } as const;
const k01 = (x: number) => Math.max(0, Math.min(1, x));
const q10 = (x: number) => Math.round(k01(x) * 10) / 10;
const clay = (c: string, o: { emissive?: string; emissiveIntensity?: number; opacity?: number } = {}) => clayMat(c, { ao: 0.25, ...o });

export const C = {
  steel: () => clay("#9aa3ad"),
  bar: () => clay("#6d767e"),
  bolt: () => clay("#c9ced3"),
  ballast: () => clay("#2f2b28"),
  grass: () => clay("#2c3a2e"),
  bank: () => clay("#3a4436"),
  hill: () => clay("#1f2a24"),
  hot: (k: number) => {
    const q = q10(k);
    return clay(q < 0.5 ? "#9a5a14" : "#8e1a14", { emissive: q < 0.5 ? "#e07a10" : "#e0281a", emissiveIntensity: 0.4 + 0.9 * q });
  },
};

const STONES = [clay("#7d766d"), clay("#5f5952"), clay("#948c80")];

export const RAIL_Z = 0.2; // the fixed rails' z
export const BAR_X = [0.5, 1.2, 1.9];

export type PointsProps = {
  /** the moving rails' sideways slide (world units, + toward +z) */
  shift?: number;
  /** how hot the moving rails glow 0..1 (amber → red) */
  hot?: number;
  /** which bars glow (0..1 each) */
  barsLit?: number[];
  /** bars broken: the third without bolts, the others cracked and hanging */
  broken?: number;
  /** the moving rails rattle free 0..1 */
  loose?: number;
  frame?: number;
};

/** The two moving rails and their stretcher bars (the fixed rails are the kit's Track). */
export const Points: React.FC<PointsProps> = ({ shift = 0, hot = 0, barsLit = [], broken = 0, loose = 0, frame = 0 }) => {
  const wob = loose * 0.03 * Math.sin(frame * 1.7);
  const mat = hot > 0.02 ? C.hot(hot) : C.steel();
  const zl = -RAIL_Z + 0.025 + shift + wob, zr = RAIL_Z - 0.11 + shift - wob * 0.6;
  return (
    <group>
      {/* the moving rails, tapering to their toes at x = 0 */}
      {[zl, zr].map((z, i) => (
        <group key={i} position={[2, 0.075, z]}>
          <mesh material={mat} {...sh}><boxGeometry args={[4, 0.04, 0.028]} /></mesh>
          <mesh position={[-2, 0, 0]} rotation-y={Math.PI / 4} material={mat}><boxGeometry args={[0.03, 0.04, 0.03]} /></mesh>
        </group>
      ))}
      {/* the stretcher bars: the third loses its bolts, the others crack and hang */}
      {BAR_X.map((x, i) => {
        const lit = barsLit[i] ?? 0;
        const isLost = i === 2;
        const drop = isLost ? 0 : broken * 0.04;
        const m = broken > 0.5 ? C.hot(isLost ? 0.45 : 0.95) : lit > 0.02 ? C.hot(0.35 * lit) : C.bar();
        return (
          <group key={i} position={[x, 0.05 - drop, (zl + zr) / 2]} rotation-x={broken * (isLost ? 0.15 : -0.25)}>
            {broken > 0.5 && !isLost ? (
              <>
                <mesh position={[0, 0, -0.07]} rotation-z={0.2} material={m}><boxGeometry args={[0.05, 0.02, zr - zl - 0.15]} /></mesh>
                <mesh position={[0, -0.015, 0.08]} rotation-z={-0.25} material={m}><boxGeometry args={[0.05, 0.02, zr - zl - 0.18]} /></mesh>
              </>
            ) : <mesh material={m} {...sh}><boxGeometry args={[0.05, 0.02, zr - zl + 0.04]} /></mesh>}
            {[-1, 1].map((s) => (isLost && broken > 0.3 ? (
              <mesh key={s} position={[0, 0.012, s * (zr - zl) / 2]} material={glow("#ff3b30", 1.3)}><cylinderGeometry args={[0.012, 0.012, 0.01, 10]} /></mesh>
            ) : (
              <mesh key={s} position={[0, 0.02, s * (zr - zl) / 2]} material={C.bolt()}><cylinderGeometry args={[0.012, 0.012, 0.03, 8]} /></mesh>
            )))}
          </group>
        );
      })}
    </group>
  );
};

/** The night land: the ballast bank under the line, the slope down on +z, the field below, dark hills. */
export const Land: React.FC = () => (
  <group>
    <mesh position={[0, -0.35, -1]} material={C.ballast()} receiveShadow><boxGeometry args={[200, 0.7, 3.2]} /></mesh>
    <mesh position={[0, -0.7, 1.88]} rotation-x={-(Math.PI / 2 - 0.5)} material={C.bank()} receiveShadow><planeGeometry args={[200, 2.95]} /></mesh>
    {/* the overhead line: masts on the far side with arms over the track, the contact wire and its catenary */}
    {Array.from({ length: 24 }, (_, i) => (
      <group key={`ms${i}`} position={[-60 + i * 5.5, 0, -1.3]}>
        <mesh position={[0, 0.95, 0]} material={C.bar()} {...sh}><boxGeometry args={[0.07, 1.9, 0.07]} /></mesh>
        <mesh position={[0, 1.62, 0.65]} material={C.bar()}><boxGeometry args={[0.04, 0.04, 1.4]} /></mesh>
        <mesh position={[0, 1.35, 0.65]} rotation-x={0.45} material={C.bar()}><boxGeometry args={[0.03, 0.03, 1.4]} /></mesh>
        <mesh position={[0, 0.3, 0]} material={glow("#ffd27a", 0.25)}><boxGeometry args={[0.12, 0.08, 0.05]} /></mesh>
      </group>
    ))}
    <mesh position={[0, 1.28, 0]} material={C.bar()}><boxGeometry args={[200, 0.012, 0.012]} /></mesh>
    <mesh position={[0, 1.58, 0]} material={C.bar()}><boxGeometry args={[200, 0.012, 0.012]} /></mesh>
    {/* lineside: a relay cabinet and a signal near the points */}
    <group position={[-2.5, 0, -1.6]}>
      <mesh position={[0, 0.3, 0]} material={clay("#5b6b55")} {...sh}><boxGeometry args={[0.6, 0.6, 0.4]} /></mesh>
      <mesh position={[1.8, 0.8, 0]} material={C.bar()}><boxGeometry args={[0.05, 1.6, 0.05]} /></mesh>
      <mesh position={[1.8, 1.55, 0.05]} material={clay("#14181c")}><boxGeometry args={[0.2, 0.45, 0.08]} /></mesh>
      <mesh position={[1.8, 1.65, 0.1]} material={glow("#3dff7a", 1.4)}><sphereGeometry args={[0.04, 8, 6]} /></mesh>
    </group>
    {/* ballast: rounded stones round the points and along the line near the camera */}
    {Array.from({ length: 700 }, (_, i) => (
      <mesh key={`st${i}`} position={[-6 + rnd("sx", i) * 13, 0.0, -1.1 + rnd("sz", i) * 1.65]} rotation={[rnd("ra", i) * 3, rnd("rb", i) * 3, 0]} scale={[1, 0.55, 1]} material={STONES[i % 3]!}>
        <dodecahedronGeometry args={[0.025 + rnd("ss", i) * 0.025, 0]} />
      </mesh>
    ))}
    {Array.from({ length: 0 }, (_, i) => (
      <mesh key={`st${i}`} position={[-14 + rnd("sx", i) * 28, 0.01, -1.2 + rnd("sz", i) * 1.8]} rotation-y={rnd("sr", i) * 3} material={clay(["#57524c", "#6b655e", "#45413c"][i % 3]!)}>
        <boxGeometry args={[0.05 + rnd("ss", i) * 0.05, 0.03, 0.05]} />
      </mesh>
    ))}
    {Array.from({ length: 60 }, (_, i) => (
      <mesh key={`tf${i}`} position={[-30 + rnd("tx", i) * 60, -0.7 + rnd("ty", i) * 0.4, 0.9 + rnd("tz", i) * 2]} material={C.grass()}>
        <coneGeometry args={[0.08, 0.25, 5]} />
      </mesh>
    ))}
    <mesh position={[0, -1.4, 40]} rotation-x={-Math.PI / 2} material={C.grass()} receiveShadow><planeGeometry args={[200, 76]} /></mesh>
    <mesh position={[0, -0.7, -40]} rotation-x={-Math.PI / 2} material={C.grass()} receiveShadow><planeGeometry args={[200, 76]} /></mesh>
    {Array.from({ length: 14 }, (_, i) => (
      <mesh key={i} position={[-90 + i * 14, -1.4, -45 - rnd("hz", i) * 20]} scale={[1, 0.35 + rnd("hs", i) * 0.25, 1]} material={C.hill()}>
        <sphereGeometry args={[14 + rnd("hr", i) * 8, 16, 10]} />
      </mesh>
    ))}
    {Array.from({ length: 40 }, (_, i) => (
      <mesh key={`b${i}`} position={[-60 + rnd("bx", i) * 120, -1.2, 10 + rnd("bz", i) * 25]} material={C.hill()}>
        <coneGeometry args={[0.4 + rnd("bs", i) * 0.4, 1.6, 6]} />
      </mesh>
    ))}
  </group>
);

/** Train headlights: two bright lamps and a beam ahead (the train's front at `x`). */
export const Headlights: React.FC<{ x: number; on?: number }> = ({ x, on = 1 }) => (
  <group position={[x + 0.05, 0.5, 0]}>
    {[-0.2, 0.2].map((z) => <mesh key={z} position={[0, 0, z]} material={glow("#fff4d6", 2 * on)}><sphereGeometry args={[0.06, 10, 8]} /></mesh>)}
    <spotLight position={[0.1, 0.1, 0]} target-position={[x + 10, 0, 0]} angle={0.4} penumbra={0.7} intensity={12 * on} distance={18} color="#fff1d0" />
  </group>
);

/** Rescue lights: blue lamps flashing in turn, and work lamps on stands. */
export const RescueLights: React.FC<{ frame: number; at: V3; k: number }> = ({ frame, at, k }) => (
  <group position={at}>
    {[0, 1, 2].map((i) => {
      const on = Math.floor((frame + i * 5) / 7) % 2 === 0;
      return (
        <group key={i} position={[-3 + i * 3, 0, 0]}>
          <mesh position={[0, 0.6, 0]} material={glow("#3a7bff", on ? 1.6 * k : 0.2 * k)}><sphereGeometry args={[0.08, 8, 6]} /></mesh>
          <pointLight position={[0, 0.9, 0]} intensity={(on ? 3 : 1) * k} distance={8} color="#3a7bff" />
        </group>
      );
    })}
    {[-1.5, 2].map((x, i) => (
      <group key={`w${i}`} position={[x, 0, -0.8]}>
        <mesh position={[0, 0.5, 0]} material={C.bar()}><cylinderGeometry args={[0.02, 0.02, 1, 6]} /></mesh>
        <mesh position={[0, 1.0, 0]} material={glow("#fff2cf", 1.4 * k)}><boxGeometry args={[0.25, 0.12, 0.1]} /></mesh>
        <pointLight position={[0, 1.0, 0.4]} intensity={4 * k} distance={9} color="#ffe9c0" />
      </group>
    ))}
  </group>
);

/** Sparks: glowing chips thrown from a point for a few frames after `at`. */
export const Sparks: React.FC<{ frame: number; at: number; pos: V3; n?: number }> = ({ frame, at, pos, n = 24 }) => {
  const u = frame - at;
  if (u < 0 || u > 30) return null;
  return (
    <group position={pos}>
      {Array.from({ length: n }, (_, i) => {
        const a = rnd("sa", i) * Math.PI * 2, v = 0.02 + rnd("sv", i) * 0.04;
        return <mesh key={i} position={[Math.cos(a) * v * u, 0.03 * u - 0.0015 * u * u, Math.sin(a) * v * u]} material={glow(i % 3 ? "#ffb347" : "#fff1c0", 2 * (1 - u / 30))}><sphereGeometry args={[0.015, 6, 4]} /></mesh>;
      })}
    </group>
  );
};
export default Points;
