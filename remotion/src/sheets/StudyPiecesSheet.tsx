/**
 * A test sheet for the 2026-12-09 study-rule pieces, 1080×1920 over 90 frames: the flat `CountPop` stepping on
 * frames 15, 35 and 55 above, and the 3D `AccentCallout`, `DuctFlow` and `TermPin` below (a grey block whose top
 * part lights blue from frame 20, particles travelling a duct from frame 10, a check pin on a pier from frame 30).
 * For checking the pieces in stills; not part of any video.
 */
import React from "react";
import { AbsoluteFill } from "remotion";
import { CountPop } from "../flat/countpop";
import { AccentCallout, Camera3D, DuctFlow, mat, moves, Stage3D } from "../three";
import { TermPin } from "../three/daylight/termpin";

export const StudyPiecesSheet: React.FC = () => (
  <AbsoluteFill style={{ background: "#141824" }}>
    <AbsoluteFill style={{ top: 960 }}>
      <Stage3D shadowBox={6} vignette={0.4}>
        <Camera3D keys={moves.hold(0, [0.3, 3, 11], [0.3, 0.9, 0], 40)} />
        <group position={[-1.6, 0, 0]}>
          <mesh material={mat("aluminium", "#8a929c")} position={[0, 0.4, 0]}><boxGeometry args={[1.4, 0.8, 1]} /></mesh>
          <AccentCallout at={20} anchor={[0, 1.1, 0]} offset={[0.5, 0.7, 0]} label="CRANK">
            <mesh material={mat("aluminium", "#8a929c")} position={[0, 1.1, 0]}><boxGeometry args={[1.2, 0.6, 0.9]} /></mesh>
          </AccentCallout>
        </group>
        <DuctFlow start={10} path={[[0.6, 0.1, 0], [0.6, 1.6, 0], [2.2, 1.6, 0], [2.2, 0.1, 0]]} n={40} speed={1.2} size={0.05} />
        <mesh material={mat("clay", "#b9b2a6")} position={[1.4, 0.3, 1.2]}><cylinderGeometry args={[0.3, 0.35, 0.6, 24]} /></mesh>
        <TermPin at={[1.4, 0.6, 1.2]} term="PIER CAP" start={30} offset={[0.4, 0.6, 0]} />
      </Stage3D>
    </AbsoluteFill>
    <svg width={1080} height={960} viewBox="0 0 1080 960" style={{ position: "absolute", top: 0 }}>
      <CountPop x={540} y={480} size={220} values={["1", "2", "3"]} hits={[15, 35, 55]} label="NEIGHBOURS" />
    </svg>
  </AbsoluteFill>
);
