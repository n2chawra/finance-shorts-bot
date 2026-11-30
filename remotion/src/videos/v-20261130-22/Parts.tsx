// Parts: what this video's beats share. The living-room wall with a lamp plugged into a socket (the hook opens
// and the loop ends there), Faraday's workbench by candlelight with his copper disc between a horseshoe magnet's
// poles (the kit's FaradayDisc, HorseshoeMagnet, Meter3D; remotion/src/three/Dynamo.tsx), field lines, electron
// dots, a camera helper. No figures here. Units: y up; the bench top is y = 0; the disc stands in the x-y plane.
import React from "react";
import { Easing } from "remotion";
import { cue, FaradayDisc, glow, GlowLine, HorseshoeMagnet, mat, TECH, type V3, WallSocket } from "../../three/index";

export const k01 = (f: number, a: number, d: number, e = Easing.inOut(Easing.cubic)) => cue(f, a, Math.max(1, d), e);
export const q = (x: number, n = 10) => Math.round(Math.min(1, Math.max(0, x)) * n) / n;

export const R = 1; // the disc's radius
export const LIFT = 0.35;
export const CY = R + LIFT; // the axle's height
export const POLE_X = 0.86; // the magnet's pole tips straddle the disc's right edge here
export const WARM = { top: "#1d140e", bottom: "#050302", glow: "rgba(255,170,90,0.14)" };
export const NIGHT = { top: "#0b1430", bottom: "#020409", glow: "rgba(90,140,255,0.12)" };

/** Where the living-room wall set sits (far from the bench, so both can share a stage). */
export const WALL_AT: V3 = [-40, 0, 0];
export const SOCKET: V3 = [WALL_AT[0], 0.9, WALL_AT[2] + 0.05];
/** The hook's first framing, which the loop ends on. */
export const OPEN_POS: V3 = [SOCKET[0] + 0.3, 1.25, 2.6];
export const OPEN_LOOK: V3 = [SOCKET[0] - 0.05, 0.95, 0];

/** The living-room wall at night: wallpaper, skirting, a socket with a plug, a lamp on a side table. */
export const WallSet: React.FC<{ lit?: number; f: number }> = ({ lit = 0, f }) => (
  <group position={WALL_AT}>
    <mesh position={[0, 2, -0.02]} material={mat("clay", "#3a4a63", { roughness: 0.9 })} receiveShadow><boxGeometry args={[12, 4.5, 0.04]} /></mesh>
    {Array.from({ length: 16 }, (_, i) => (
      <mesh key={i} position={[-6 + i * 0.8, 2, 0.002]} material={mat("clay", "#33425a")}><boxGeometry args={[0.04, 4.5, 0.01]} /></mesh>
    ))}
    {/* wallpaper: small gold diamonds */}
    {Array.from({ length: 16 * 22 }, (_, i) => (
      <mesh key={`d${i}`} position={[-3.2 + (i % 16) * 0.4 + (Math.floor(i / 16) % 2) * 0.2, 0.3 + Math.floor(i / 16) * 0.2, 0.004]} rotation-z={Math.PI / 4} material={mat("clay", "#c4b071")}><boxGeometry args={[0.06, 0.06, 0.005]} /></mesh>
    ))}
    <mesh position={[0, 0.08, 0.02]} material={mat("white", "#d9d4c8")}><boxGeometry args={[12, 0.16, 0.05]} /></mesh>
    <mesh position={[0, -0.01, 2]} rotation-x={-Math.PI / 2} material={mat("clay", "#4a3426", { roughness: 0.8 })} receiveShadow><planeGeometry args={[12, 4]} /></mesh>
    <WallSocket position={[0, 0.9, 0.05]} lit={lit} />
    {/* a framed picture, a clock, a sofa arm and a rug so the room reads as a room */}
    <mesh position={[-1.2, 2.6, 0.03]} material={mat("clay", "#7a5a3a")}><boxGeometry args={[1.3, 0.9, 0.05]} /></mesh>
    <mesh position={[-1.2, 2.6, 0.06]} material={glow("#e0a86a", 0.7)}><boxGeometry args={[1.1, 0.7, 0.01]} /></mesh>
    <mesh position={[0.9, 2.9, 0.04]} rotation-x={Math.PI / 2} material={mat("white", "#efe9dc")}><cylinderGeometry args={[0.28, 0.28, 0.05, 32]} /></mesh>
    <mesh position={[0.9, 2.95, 0.07]} rotation-z={(f * 0.02) % (Math.PI * 2)} material={mat("blackPlastic")}><boxGeometry args={[0.02, 0.2, 0.01]} /></mesh>
    <mesh position={[1.6, 0.45, 0.8]} material={mat("clay", "#7c3a33")} castShadow><boxGeometry args={[1.0, 0.9, 1.4]} /></mesh>
    <mesh position={[1.2, 0.75, 0.8]} material={mat("clay", "#8e4a40")}><boxGeometry args={[0.3, 0.5, 1.4]} /></mesh>
    <mesh position={[-0.3, 0.005, 1.6]} rotation-x={-Math.PI / 2} material={mat("clay", "#6a4a7a")}><planeGeometry args={[2.6, 1.6]} /></mesh>
    {/* the cord from the plug to the lamp on its table */}
    <GlowLine points={[[0, 0.5, 0.2], [0, 0.2, 0.4], [-0.6, 0.05, 0.6], [-1.2, 0.05, 0.6], [-1.6, 0.75, 0.6]]} color={lit > 0.1 ? TECH.amber : "#2a2d33"} width={5} k={1} />
    <mesh position={[-1.6, 0.35, 0.6]} material={mat("clay", "#5a3d2b")} castShadow><boxGeometry args={[0.9, 0.7, 0.6]} /></mesh>
    <mesh position={[-1.6, 0.95, 0.6]} material={mat("brushed", "#b9a27a")}><cylinderGeometry args={[0.04, 0.12, 0.5, 12]} /></mesh>
    <mesh position={[-1.6, 1.35, 0.6]} material={glow("#ffd59a", q(0.5 + 0.5 * lit + 0.05 * Math.sin(f * 0.2)))}><cylinderGeometry args={[0.22, 0.38, 0.4, 20, 1, true]} /></mesh>
    <pointLight position={[-1.6, 1.3, 1.0]} intensity={4 + 4 * lit} color="#ffcf8a" distance={7} />
    <ambientLight intensity={0.25} color="#8fa6d6" />
  </group>
);

/** Faraday's workbench: a wooden top, candles, papers, the disc on its stand and the magnet whose poles straddle
 * the disc's right edge. */
export const Bench: React.FC<{ angle: number; rim?: number; contacts?: number; poles?: number; f: number; candles?: boolean }> = ({ angle, rim = 0, contacts = 0, poles = 0, f, candles = true }) => (
  <group>
    <mesh position={[0, -0.1, 0]} material={mat("clay", "#5b3c24", { roughness: 0.75 })} receiveShadow><boxGeometry args={[9, 0.2, 4]} /></mesh>
    {Array.from({ length: 9 }, (_, i) => (
      <mesh key={i} position={[-4.5 + i, 0.001, 0]} rotation-x={-Math.PI / 2} material={mat("clay", "#4e331f")}><planeGeometry args={[0.02, 4]} /></mesh>
    ))}
    <mesh position={[-2.6, 0.01, 1.1]} rotation={[-Math.PI / 2, 0, 0.3]} material={mat("white", "#e8dcc0")}><planeGeometry args={[0.9, 1.2]} /></mesh>
    <FaradayDisc r={R} lift={LIFT} angle={angle} rim={rim} contacts={contacts} />
    <HorseshoeMagnet position={[POLE_X, CY, 0]} rotation-y={Math.PI} gap={0.3} length={1.7} thick={0.24} glow={poles} />
    {candles && [[-3.2, -1.2], [3.4, -1.0]].map(([x, z], i) => (
      <group key={i} position={[x!, 0, z!]}>
        <mesh position={[0, 0.3, 0]} material={mat("white", "#efe6cf")}><cylinderGeometry args={[0.08, 0.08, 0.6, 12]} /></mesh>
        <mesh position={[0, 0.68, 0]} scale={[1, 1.6 + 0.2 * Math.sin(f * 0.5 + i), 1]} material={glow("#ffcf6b", 1)}><sphereGeometry args={[0.05, 10, 10]} /></mesh>
        <pointLight position={[0, 0.9, 0]} intensity={3} color="#ffb867" distance={8} />
      </group>
    ))}
    <ambientLight intensity={0.35} color="#ffd9b0" />
    <directionalLight position={[3, 6, 5]} intensity={0.9} color="#ffe2bf" castShadow />
  </group>
);

/** Field lines across the gap between the poles (z), around the disc's right edge. */
export const PoleField: React.FC<{ k: number; f: number }> = ({ k, f }) => (
  <group>
    {[-0.22, -0.11, 0, 0.11, 0.22].map((dy, i) => (
      <GlowLine key={i} points={[[POLE_X - 0.06, CY + dy, 0.2], [POLE_X - 0.08, CY + dy, 0], [POLE_X - 0.06, CY + dy, -0.2]]} color="#ffd36b" width={3} k={k} dashed dash={0.05} gap={0.03} flow={f * 0.01} />
    ))}
  </group>
);

/** Blue electron dots pushed along the copper from the axle to the rim (toward the poles), `k` 0..1 shown. */
export const Electrons: React.FC<{ f: number; k: number; speed?: number; n?: number }> = ({ f, k, speed = 0.012, n = 7 }) => {
  if (k <= 0.01) return null;
  return (
    <group>
      {[-0.12, 0, 0.12].map((dy, row) => Array.from({ length: n }, (_, i) => {
        const u = ((i / n + f * speed + row * 0.13) % 1);
        return (
          <mesh key={`${row}-${i}`} position={[0.08 + u * (R - 0.12), CY + dy, 0.03]} material={glow("#5fb2ff", q(k))}>
            <sphereGeometry args={[0.03, 10, 10]} />
          </mesh>
        );
      }))}
    </group>
  );
};

export type CamShot = { at: number; pos: V3; look: V3; fov?: number; blend?: number };
/** The camera pose at frame f: each shot eases in from the previous over `blend` frames (0 = a cut). */
export function camAt(f: number, shots: CamShot[]): { pos: V3; look: V3; fov: number } {
  let pos = shots[0]!.pos, look = shots[0]!.look, fov = shots[0]!.fov ?? 38;
  for (let i = 1; i < shots.length; i++) {
    const s = shots[i]!;
    if (f < s.at) break;
    const b = s.blend ?? 14;
    const t = b <= 0 ? 1 : k01(f, s.at, b);
    pos = [pos[0] + (s.pos[0] - pos[0]) * t, pos[1] + (s.pos[1] - pos[1]) * t, pos[2] + (s.pos[2] - pos[2]) * t];
    look = [look[0] + (s.look[0] - look[0]) * t, look[1] + (s.look[1] - look[1]) * t, look[2] + (s.look[2] - look[2]) * t];
    fov = fov + ((s.fov ?? fov) - fov) * t;
  }
  return { pos, look, fov };
}

export default Bench;
