/**
 * A test sheet for the 2026-12-28 Kaise Chalta Hai piece (three/Studied11.tsx), 1080×1920 over 40 frames. Top:
 * `ShellSwap` on a tanker body from a steel shell to a white milk shell on frame 10. Bottom: `ShellSwap` on the liquid
 * inside a `TankSlosh`, water to petrol on frame 10. For checking the piece in stills; not part of any video.
 */
import React from "react";
import { AbsoluteFill } from "remotion";
import { Camera3D, mat, moves, ShellSwap, Stage3D, TankSlosh } from "../three";

const Tanker: React.FC<{ shell: string; look: Parameters<typeof mat>[0] }> = ({ shell, look }) => (
  <group>
    <mesh material={mat(look, shell)} position={[0, 1.1, 0]} rotation-z={Math.PI / 2}><capsuleGeometry args={[0.8, 3, 8, 24]} /></mesh>
    <mesh material={mat("clay", "#3a3f48")} position={[0, 0.25, 0]}><boxGeometry args={[4.6, 0.3, 1.2]} /></mesh>
  </group>
);

export const StudyPiecesSheet14: React.FC = () => (
  <AbsoluteFill style={{ background: "#16202c" }}>
    <AbsoluteFill style={{ top: 0, height: 960 }}>
      <Stage3D shadowBox={6} vignette={0.3} width={1080} height={960}>
        <Camera3D keys={moves.hold(0, [2, 2.4, 7], [0, 0.9, 0], 38)} />
        <ShellSwap at={10} radius={2.2} center={[0, 1.1, 0]} from={<Tanker shell="#9aa1ab" look="brushed" />} to={<Tanker shell="#f2f2ee" look="clay" />} />
      </Stage3D>
    </AbsoluteFill>
    <AbsoluteFill style={{ top: 960, height: 960 }}>
      <Stage3D shadowBox={6} vignette={0.3} width={1080} height={960}>
        <Camera3D keys={moves.hold(0, [0, 1.4, 6], [0, 0.5, 0], 38)} />
        <group position={[0, 0.6, 0]}>
          <ShellSwap at={10} radius={1.8} center={[0, 0, 0]} from={<TankSlosh at={200} liquid="#3d8fd8" />} to={<TankSlosh at={200} liquid="#e8a01f" />} />
        </group>
      </Stage3D>
    </AbsoluteFill>
  </AbsoluteFill>
);
