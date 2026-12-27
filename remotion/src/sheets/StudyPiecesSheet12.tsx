/**
 * A test sheet for the 2026-12-27 Kaise Chalta Hai pieces (three/Studied9.tsx), 1080×1920 over 60 frames. Row 1:
 * `MythSplit` (a drill stalls on a solid rod from 0, crossed on 14; the hollow tube ticked on 30). Row 2: `ChoiceGrid`
 * (six chambers from 4, the winner picked on 24). Row 3: `TankSlosh` (half full, stops on 6) beside `BarrierSteps`
 * (step 0, fails 16, fixed 30). Row 4: `FilmStripFrame` (punch on 10) round a scene filmed by `ScaleDownCuts` (cuts on
 * 20 and 40). For checking the pieces in stills; not part of any video. The words here are sheet samples.
 */
import React from "react";
import { AbsoluteFill } from "remotion";
import { BarrierSteps, Camera3D, ChoiceGrid, FilmStripFrame, mat, moves, MythSplit, ScaleDownCuts, Stage3D, TankSlosh } from "../three";

export const StudyPiecesSheet12: React.FC = () => (
  <AbsoluteFill style={{ background: "#16202c" }}>
    <AbsoluteFill style={{ top: 0, height: 480 }}>
      <Stage3D shadowBox={6} vignette={0.3} width={1080} height={480}>
        <Camera3D keys={moves.hold(0, [0, 1.8, 7], [0, 0.9, 0], 35)} />
        <MythSplit at={14} factAt={30} drill drillAt={0} mythLabel="DRILL?" factLabel="ROLLED TUBE"
          myth={<mesh material={mat("aluminium", "#b9bfc8")} position={[0, 0.7, 0]}><cylinderGeometry args={[0.12, 0.12, 1.4, 24]} /></mesh>}
          fact={<mesh material={mat("aluminium", "#b9bfc8")} position={[0, 0.7, 0]}><cylinderGeometry args={[0.12, 0.12, 1.4, 24, 1, true]} /></mesh>} />
      </Stage3D>
    </AbsoluteFill>
    <AbsoluteFill style={{ top: 480, height: 480 }}>
      <Stage3D shadowBox={6} vignette={0.3} width={1080} height={480}>
        <Camera3D keys={moves.hold(0, [0, 0.4, 7], [0, 0.4, 0], 35)} />
        <group position={[0, 0.4, 0]}>
          <ChoiceGrid start={4} pickAt={24} winner={4} gap={1.3} label="LOADED"
            item={(i) => <mesh material={mat("brushed", i === 4 ? "#d9a441" : "#8a8f99")} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[1, 1, 0.6, 24]} /></mesh>} />
        </group>
      </Stage3D>
    </AbsoluteFill>
    <AbsoluteFill style={{ top: 960, height: 480 }}>
      <Stage3D shadowBox={6} vignette={0.3} width={1080} height={480}>
        <Camera3D keys={moves.hold(0, [0, 2.2, 8], [0, 0.8, 0], 35)} />
        <group position={[-1.8, 1, 0]}><TankSlosh at={6} length={2.8} radius={0.7} /></group>
        <group position={[2, 0, 0]}>
          <BarrierSteps tagAt={[0, 1.8, 0]} stages={[{
            key: "pile", step: 0, fail: 16, fix: 30, problemText: "WATER", fixText: "STEEL CASING",
            node: <mesh material={mat("clay", "#9aa3b0")} position={[0, 0.6, 0]}><boxGeometry args={[0.5, 1.2, 0.5]} /></mesh>,
            failure: <mesh material={mat("glass", "#3d8fd8")} position={[0, 0.3, 0.5]}><sphereGeometry args={[0.3, 16, 12]} /></mesh>,
            counter: <mesh material={mat("aluminium", "#c9ccd2")} position={[0, 0.6, 0]}><cylinderGeometry args={[0.6, 0.6, 1.3, 24, 1, true]} /></mesh>,
          }]} />
        </group>
      </Stage3D>
    </AbsoluteFill>
    <AbsoluteFill style={{ top: 1440, height: 480 }}>
      <FilmStripFrame at={10} caption="SHOLAY" border={70}>
        <Stage3D shadowBox={6} vignette={0.3} width={940} height={480}>
          <Camera3D keys={ScaleDownCuts([{ t: 0, look: [0, 0.5, 0], dist: 12 }, { t: 20, look: [0.5, 0.6, 0], dist: 5 }, { t: 40, look: [0.6, 0.7, 0.2], dist: 2 }])} />
          <mesh material={mat("clay", "#7a5a3a")} position={[0, 0.3, 0]}><boxGeometry args={[4, 0.6, 2]} /></mesh>
          <mesh material={mat("aluminium", "#c9ccd2")} position={[0.6, 0.75, 0.2]}><cylinderGeometry args={[0.15, 0.15, 0.3, 16]} /></mesh>
        </Stage3D>
      </FilmStripFrame>
    </AbsoluteFill>
  </AbsoluteFill>
);
