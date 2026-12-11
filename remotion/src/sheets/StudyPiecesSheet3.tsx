/**
 * A test sheet for the 2026-12-11 study-rule pieces (three/Studied3.tsx), 1080×1920 over 120 frames. Above: a ground
 * cross-section (`CutawayAssembly`) whose floor, walls and roof drop in on frames 4–24 under a fixed camera, a
 * measurement line across the room from frame 30 (`DimensionCallout`), a bomb from frame 40 answered by a concrete
 * cap and a drone from frame 80 answered by a shield (`ThreatResponse`). Below: a part tinted green from frame 10 to
 * 55 (`GreenHighlight`), gas rolling in from frame 50, and a section revealed downward from frame 20. For checking
 * the pieces in stills; not part of any video. The words and figures here are sheet samples, not a video's.
 */
import React from "react";
import { AbsoluteFill } from "remotion";
import { Camera3D, CutawayAssembly, DimensionCallout, GreenHighlight, mat, moves, Stage3D, ThreatResponse } from "../three";

const Room: React.FC = () => (
  <CutawayAssembly pit={[-2, 2, -0.5, -2.8]} parts={[
    { pos: [0, -2.7, -0.7], size: [4, 0.2, 1.4], at: 4 },
    { pos: [-1.9, -1.6, -0.7], size: [0.2, 2, 1.4], at: 10 },
    { pos: [1.9, -1.6, -0.7], size: [0.2, 2, 1.4], at: 16 },
    { pos: [0, -0.62, -0.7], size: [3.6, 0.22, 1.4], at: 24, color: "#9aa0aa" },
  ]} />
);

export const StudyPiecesSheet3: React.FC = () => (
  <AbsoluteFill style={{ background: "#141824" }}>
    <AbsoluteFill style={{ height: 960 }}>
      <Stage3D shadowBox={8} vignette={0.3} width={1080} height={960}>
        <Camera3D keys={moves.hold(0, [0, 1.2, 12], [0, -0.6, 0], 40)} />
        <Room />
        <DimensionCallout a={[-1.8, -2.55, 0.1]} b={[1.8, -2.55, 0.1]} lift={[0, 0.5, 0]} at={30} text="4 M" sub="room width" offset={[-0.6, 0.9, 0]} />
        <ThreatResponse target={[0, 0.1, -0.7]} size={2} rounds={[
          { threat: "bomb", at: 40, fix: <mesh position={[0, 0.25, -0.7]} material={mat("clay", "#b8bcc4")}><boxGeometry args={[4.6, 0.34, 1.6]} /></mesh>, threatLabel: "BOMB", fixLabel: "CONCRETE CAP" },
          { threat: "drone", at: 80, fix: <mesh position={[0, 0.7, -0.7]} material={mat("aluminium", "#8fa0b4")}><boxGeometry args={[5, 0.08, 1.8]} /></mesh>, threatLabel: "DRONE" },
        ]} />
      </Stage3D>
    </AbsoluteFill>
    <AbsoluteFill style={{ top: 960, height: 960 }}>
      <Stage3D shadowBox={8} vignette={0.3} width={1080} height={960}>
        <Camera3D keys={moves.hold(0, [0, 1.6, 12], [0, -0.8, 0], 40)} />
        <group position={[-2.2, 0, 0]} scale={0.55}>
          <CutawayAssembly pit={[-2, 2, -0.5, -2.8]} reveal={{ at: 20, dur: 40 }}>
            <mesh position={[0, -1.6, -0.7]} material={mat("clay", "#c9ccd2")}><boxGeometry args={[3.6, 2, 1]} /></mesh>
          </CutawayAssembly>
        </group>
        <GreenHighlight at={10} anchor={[2.2, 1.2, 0]} offset={[-0.4, 0.8, 0]} label="NEW COUPLER">
          <mesh position={[2.2, 0.6, 0]} material={mat("aluminium", "#8a929c")} castShadow><boxGeometry args={[1.6, 1.2, 1]} /></mesh>
        </GreenHighlight>
        <ThreatResponse target={[2.2, 0, 0]} rounds={[{ threat: "gas", at: 50 }]} />
      </Stage3D>
    </AbsoluteFill>
  </AbsoluteFill>
);
