// Shared bits for v-20261201-23 (DLSS: frames the game never drew): the backdrop, an eased cue, the car's place
// across the picture at a frame, the scene painters and drifting dust so no frame is a flat wall.
import React from "react";
import { Easing } from "remotion";
import { cue, glow, mat, raceScene, rnd } from "../../three/index";

export const BACK = { top: "#121834", bottom: "#030409", glow: "rgba(56,225,255,0.10)" };
export const k01 = (f: number, a: number, d: number, e = Easing.inOut(Easing.cubic)) => cue(f, a, Math.max(1, d), e);
/** where the car is across the picture (0.15..0.85, looping) at frame f */
export const carAt = (f: number) => 0.15 + (((f * 0.006) % 0.7) + 0.7) % 0.7;
export const paintAt = (car: number) => (u: number, v: number) => raceScene(u, v, car);

/** Dust drifting in the dark around the set (a function of the frame). */
export const Dust: React.FC<{ f: number; n?: number; seed?: string; box?: [number, number, number]; at?: [number, number, number] }> = ({ f, n = 700, seed = "d", box = [12, 8, 8], at = [0, 2.5, -1] }) => (
  <group>
    {Array.from({ length: n }, (_, i) => {
      const x = at[0] + (rnd(seed, i) - 0.5) * box[0];
      const y = at[1] + box[1] / 2 - ((rnd(seed, i + 3000) * box[1] + f * 0.003) % box[1]);
      const z = at[2] + (rnd(seed, i + 6000) - 0.5) * box[2];
      return (
        <mesh key={i} position={[x, y, z]} material={glow(i % 4 === 0 ? "#38e1ff" : "#8fa6c8", i % 3 === 0 ? 0.6 : 0.35)}>
          <sphereGeometry args={[i % 7 === 0 ? 0.03 : 0.018, 5, 4]} />
        </mesh>
      );
    })}
  </group>
);

/** A flat picture card (a frame on the timeline): `real` white edge, else cyan. */
export const Card: React.FC<{ position: [number, number, number]; real?: boolean; k?: number; s?: number }> = ({ position, real = false, k = 1, s = 1 }) => (
  <group position={position} scale={s * k}>
    <mesh material={glow(real ? "#f4f7ff" : "#38e1ff", real ? 0.9 : 0.7)}><boxGeometry args={[1.06, 0.66, 0.02]} /></mesh>
  </group>
);

/** A graphics card drawn from plain materials (no canvas textures): a dark shroud with three spinning fans, a green
 * board edge and a lit strip. Fans face +y; `lit` 0..1 the strip, `f` the frame. */
export const Card3: React.FC<{ position?: [number, number, number]; scale?: number; f: number; lit?: number }> = ({ position = [0, 0, 0], scale = 1, f, lit = 0.8 }) => (
  <group position={position} scale={scale}>
    <mesh position={[0, 0.08, 0]} material={mat("brushed", "#2a2e37")}><boxGeometry args={[3.2, 0.36, 1.3]} /></mesh>
    <mesh position={[0, -0.14, 0]} material={mat("glossy", "#1f6b3a")}><boxGeometry args={[3.1, 0.08, 1.2]} /></mesh>
    <mesh position={[0, 0.08, 0.66]} material={glow("#76b900", Number(lit.toFixed(1)))}><boxGeometry args={[2.6, 0.06, 0.02]} /></mesh>
    {[-1, 0, 1].map((i) => (
      <group key={i} position={[i * 1.0, 0.27, 0]} rotation-y={f * 0.25 + i}>
        <mesh material={mat("glossy", "#15171c")}><cylinderGeometry args={[0.45, 0.45, 0.03, 32]} /></mesh>
        {Array.from({ length: 7 }, (_, j) => (
          <mesh key={j} rotation-y={(j / 7) * Math.PI * 2} position={[0, 0.03, 0]} material={mat("brushed", "#9aa3b0")}><boxGeometry args={[0.8, 0.02, 0.08]} /></mesh>
        ))}
      </group>
    ))}
  </group>
);

/** A chip seen face on (plain materials): a green substrate, a silver lid, gold pins along two edges. */
export const Chip3: React.FC<{ position?: [number, number, number]; size?: number }> = ({ position = [0, 0, 0], size = 1.8 }) => (
  <group position={position}>
    <mesh material={mat("glossy", "#1c4a2e")}><boxGeometry args={[size, size, 0.06]} /></mesh>
    <mesh position={[0, 0, 0.06]} material={mat("brushed", "#b9c0ca")}><boxGeometry args={[size * 0.7, size * 0.7, 0.06]} /></mesh>
    {Array.from({ length: 12 }, (_, i) => (
      <mesh key={i} position={[-size * 0.42 + (i * size * 0.84) / 11, size * 0.53, 0]} material={mat("gold")}><boxGeometry args={[0.04, size * 0.08, 0.02]} /></mesh>
    ))}
  </group>
);

export default { BACK, carAt };
