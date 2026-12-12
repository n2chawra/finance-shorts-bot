/**
 * A test sheet for the 2026-12-12 pieces, 1080×1920 over 90 frames. Top: `IndiaGrow` (today's India swelling to
 * 1.6× its area from frame 10, flat/indiagrow.tsx), a `PortraitPop` in each top corner (frames 5 and 15) and a
 * `CageDrop` over a stand-in figure from frame 30 (flat/studied2.tsx). Middle: Portugal and Brazil on a map, Brazil's
 * flag filling from frame 5 (`FlagFill`), and Spain, Portugal and France breaking apart from frame 40 (`Breakout`),
 * an `IconGrid` of 24 dots from frame 20. Bottom: `ForceArrows` (three/Studied4.tsx) on a pillar from frame 20.
 * For checking the pieces in stills; not part of any video. The words here are sheet samples, not a video's.
 */
import React from "react";
import { AbsoluteFill } from "remotion";
import { IndiaGrow } from "../flat/indiagrow";
import { Breakout, CageDrop, FlagFill, IconGrid, PortraitPop } from "../flat/studied2";
import { WorldMap } from "../flat/map";
import { Camera3D, ForceArrows, mat, moves, Stage3D } from "../three";
import { useCurrentFrame } from "remotion";

const Grow: React.FC = () => {
  const f = useCurrentFrame();
  return <IndiaGrow x={540} y={330} size={380} ratio={1.6} grow={Math.min(1, Math.max(0, (f - 10) / 30))} t={f} />;
};

export const StudyPiecesSheet4: React.FC = () => (
  <AbsoluteFill style={{ background: "#1d3a52" }}>
    <svg width={1080} height={1280} viewBox="0 0 1080 1280" style={{ position: "absolute", top: 0 }}>
      <Grow />
      <PortraitPop start={5} side="left" name="टीपू" r={95} y={140}><circle r={60} fill="#7a5230" /></PortraitPop>
      <PortraitPop start={15} side="right" name="Napoleon" r={95} y={140}><circle r={60} fill="#3a4a7a" /></PortraitPop>
      <rect x={880} y={480} width={60} height={140} rx={20} fill="#f2a33a" />
      <CageDrop x={910} y={640} start={30} w={170} h={220} />
      <svg x={0} y={680} width={1080} height={600}>
        <WorldMap w={1080} h={600} fit={["Portugal", "Spain", "France"]} pad={60} kind="flat">
          <FlagFill name="Portugal" start={5} />
          <Breakout names={["Spain", "France"]} start={40} />
        </WorldMap>
      </svg>
      <IconGrid n={24} start={20} x={40} y={700} cols={8} cell={46} highlight={0}><circle r={16} fill="#ffd84a" /></IconGrid>
    </svg>
    <AbsoluteFill style={{ top: 1280, height: 640 }}>
      <Stage3D shadowBox={6} vignette={0.3} width={1080} height={640}>
        <Camera3D keys={moves.hold(0, [0, 1.5, 9], [0, 0.8, 0], 40)} />
        <mesh material={mat("clay", "#b9b2a6")} position={[0, 0.9, 0]}><cylinderGeometry args={[0.45, 0.55, 1.8, 24]} /></mesh>
        <ForceArrows at={20} color="#3a8dff" label="CURRENT" forces={[
          { from: [-3, 0.4, 0], dir: [1, 0, 0], len: 2.2 },
          { from: [-3, 0.9, 0], dir: [1, 0, 0], len: 2.2, delay: 3 },
          { from: [-3, 1.4, 0], dir: [1, 0, 0], len: 2.2, delay: 6 },
        ]} />
      </Stage3D>
    </AbsoluteFill>
  </AbsoluteFill>
);
