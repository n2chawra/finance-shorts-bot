// The close set under the chariot's front for v-20261230-72 (crack, road, log, grip, stop): the front wheels on the sand,
// the brake log on its chains, a what-if clamp on a wheel's rim and the crack it makes. Metres, pure functions of props.
import React from "react";
import { random } from "remotion";
import { Debris } from "../../three/daylight/nature";
import { FRONT_WHEEL, k01, type V3 } from "./world";
import { rollAt } from "./Hook";
import { SLIP_T0 } from "./Slip";

/** where the chariot stands in the close beats (it has come this far down the road) */
export const R1 = rollAt(SLIP_T0 + 2.6) + 0.6;

/** where the clamp bites the rim: the front-low point of the front right outer wheel (radians from the hub, +x forward) */
export const BITE = -0.62;
const WR = 1.05;
const rimPoint = (w: V3, a: number, r = WR): V3 => [w[0] + Math.cos(a) * r, w[1] + Math.sin(a) * r, w[2]];

/** a heavy red G-clamp biting the front wheel's iron rim from both faces, low at the front (`k` 0..1 it closes: the
 * screw winds in, its T-handle spinning) */
export const Clamp: React.FC<{ k: number; roll?: number }> = ({ k, roll = R1 }) => {
  if (k <= 0.01) return null;
  const w = FRONT_WHEEL(roll);
  const p = rimPoint(w, BITE, WR - 0.06);
  const gap = 0.22 * (1 - k);
  const steel = <meshStandardMaterial color="#8d969a" metalness={0.75} roughness={0.32} />;
  const red = <meshStandardMaterial color="#c4301f" metalness={0.35} roughness={0.42} />;
  const reach = 0.18 + 0.07 + gap;   // half rim width + jaw pad, plus the open gap
  return (
    <group position={p} rotation-z={BITE} scale={0.6 + 0.4 * Math.min(1, k * 3)}>
      {/* the C frame: a back bar outside the rim and two arms down both faces */}
      <mesh position={[0.34, 0, 0]} castShadow><boxGeometry args={[0.16, 0.2, 2 * reach + 0.32]} />{red}</mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[0.08, 0, s * (reach + 0.08)]} castShadow><boxGeometry args={[0.58, 0.2, 0.14]} />{red}</mesh>
      ))}
      {/* jaw pads pressing the rim faces */}
      {[-1, 1].map((s) => (
        <mesh key={`j${s}`} position={[-0.08, 0, s * (0.18 + 0.035 + gap)]} castShadow><boxGeometry args={[0.24, 0.26, 0.07]} />{steel}</mesh>
      ))}
      {/* the screw through the outer arm and its T-handle, turning as it winds in */}
      <mesh position={[-0.08, 0, -(reach + 0.3)]} rotation-x={Math.PI / 2} castShadow><cylinderGeometry args={[0.035, 0.035, 0.5, 12]} />{steel}</mesh>
      <group position={[-0.08, 0, -(reach + 0.55)]} rotation-z={k * 9}>
        <mesh rotation-z={Math.PI / 2} castShadow><cylinderGeometry args={[0.028, 0.028, 0.62, 10]} />{steel}</mesh>
        <mesh rotation-x={Math.PI / 2}><cylinderGeometry args={[0.06, 0.06, 0.08, 14]} />{steel}</mesh>
      </group>
    </group>
  );
};

/** cracks running up the outer face of the front wheel from where the clamp bites, toward the hub, along the spokes and
 * across the felloe (`k` 0..1 how far), splinters jumping off (`t` seconds since) */
export const Crack: React.FC<{ k: number; t: number; roll?: number }> = ({ k, t, roll = R1 }) => {
  if (k <= 0.01) return null;
  const w = FRONT_WHEEL(roll);
  const face = w[2] - 0.195;
  // jagged paths in the wheel's plane (hub-relative x, y): from the bite point inward, and along the rim each way
  const paths: [number, number][][] = [0, 1, 2, 3, 4].map((i) => {
    const pts: [number, number][] = [];
    const a0 = BITE + (i - 2) * 0.16;
    const along = i === 0 || i === 4;
    for (let j = 0; j <= 7; j++) {
      const q = j / 7;
      const jit = (random(`crk${i}:${j}`) - 0.5) * 0.08;
      if (along) {
        const a = a0 + (i === 0 ? -1 : 1) * q * 0.5;
        const r = WR - 0.12 + jit * 0.5;
        pts.push([Math.cos(a) * r, Math.sin(a) * r]);
      } else {
        const r = WR - 0.08 - q * 0.75;
        const a = a0 + jit;
        pts.push([Math.cos(a) * r, Math.sin(a) * r]);
      }
    }
    return pts;
  });
  const out = rimPoint(w, BITE, WR + 0.05);
  return (
    <group>
      <group position={[w[0], w[1], face]}>
        {paths.map((pts, i) => pts.slice(1).map((b, j) => {
          const a = pts[j]!;
          const grow = Math.min(1, Math.max(0, k * 8 - j - i * 0.4));
          if (grow <= 0) return null;
          const dx = (b[0] - a[0]) * grow, dy = (b[1] - a[1]) * grow;
          const len = Math.hypot(dx, dy);
          const wd = 0.045 - j * 0.004;
          return (
            <group key={`${i}:${j}`}>
              <mesh position={[a[0] + dx / 2, a[1] + dy / 2, 0]} rotation-z={Math.atan2(dy, dx)}>
                <boxGeometry args={[len + 0.01, wd, 0.012]} /><meshBasicMaterial color="#120a05" />
              </mesh>
              <mesh position={[a[0] + dx / 2, a[1] + dy / 2 + wd * 0.7, -0.002]} rotation-z={Math.atan2(dy, dx)}>
                <boxGeometry args={[len + 0.01, wd * 0.5, 0.012]} /><meshStandardMaterial color="#e2b67a" roughness={0.9} />
              </mesh>
            </group>
          );
        }))}
      </group>
      {t >= 0 && <Debris kind="rock" tint="#d2a066" at={out} t={t} area={[0.25, 0.25, 0.3]} size={0.06} count={30} push={[1.8, 2.2, -1.6]} spread={0.9} floorY={w[1] - WR} stagger={0.12} dust={0.6} seed={9} />}
    </group>
  );
};
void k01;
export default {};
