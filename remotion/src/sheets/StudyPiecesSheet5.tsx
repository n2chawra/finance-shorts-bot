/**
 * A test sheet for the 2026-12-13 study-rule piece `XRayShell`, 1080×1920 over 60 frames: a grey casing that
 * dissolves to 15% from frame 10 over 0.5 s while the orange gear inside starts turning. For checking the piece
 * in stills; not part of any video.
 */
import React from "react";
import { AbsoluteFill } from "remotion";
import { Camera3D, mat, moves, Stage3D, XRayShell } from "../three";

export const StudyPiecesSheet5: React.FC = () => (
  <AbsoluteFill style={{ background: "#141824" }}>
    <Stage3D shadowBox={6} vignette={0.4}>
      <Camera3D keys={moves.hold(0, [0, 2.2, 7], [0, 0.9, 0], 40)} />
      <XRayShell
        at={10}
        shell={<mesh material={mat("aluminium", "#8a929c")} position={[0, 0.9, 0]}><boxGeometry args={[2.4, 1.8, 1.6]} /></mesh>}
        inside={(t) => (
          <group position={[0, 0.9, 0]} rotation={[Math.PI / 2, (t / 30) * Math.PI, 0]}>
            <mesh material={mat("glossy", "#ff8a3c")}><cylinderGeometry args={[0.6, 0.6, 0.3, 12]} /></mesh>
            <mesh material={mat("glossy", "#ff8a3c")} position={[0.65, 0, 0]}><boxGeometry args={[0.3, 0.3, 0.2]} /></mesh>
          </group>
        )}
      />
    </Stage3D>
  </AbsoluteFill>
);
