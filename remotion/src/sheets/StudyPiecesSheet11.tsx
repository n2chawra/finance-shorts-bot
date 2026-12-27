/**
 * A test sheet for the 2026-12-27 How Tech pieces (three/Studied8.tsx), 1080×1920 over 60 frames. Row 1: `FailFlip`
 * (a tailless plane flips on frame 4) beside `ModularBuild` (wing on 8, the tail fails on 18 and lands on 28). Row 2:
 * `ClearHousing` (the case clears from 4) from `TopDownCam`. Row 3: `AccentAdd` (a red spring from 6, blending back
 * from 36), `RadialArray` (7 typebars fan out from 4) and `ChainPulse` (0.4x from 4). Row 4: `RenderInset` as a card
 * (in on 6). For checking the pieces in stills; not part of any video. The words here are sheet samples.
 */
import React from "react";
import { AbsoluteFill } from "remotion";
import {
  AccentAdd, Camera3D, ChainPulse, ClearHousing, FailFlip, mat, ModularBuild, moves, RadialArray, RenderInset, Stage3D, TopDownCam,
} from "../three";

type P3 = [number, number, number];

const Plane: React.FC<{ tail?: boolean }> = ({ tail = true }) => (
  <group>
    <mesh material={mat("white", "#e8ecf2")} position={[0, 0.5, 0]} rotation={[0, 0, Math.PI / 2]}><capsuleGeometry args={[0.18, 1.4, 8, 16]} /></mesh>
    <mesh material={mat("aluminium", "#9aa3b0")} position={[0.1, 0.5, 0]}><boxGeometry args={[0.4, 0.04, 1.8]} /></mesh>
    {tail && <mesh material={mat("aluminium", "#9aa3b0")} position={[-0.8, 0.75, 0]}><boxGeometry args={[0.3, 0.45, 0.04]} /></mesh>}
  </group>
);

const Gear: React.FC<{ r: number; color: string; at: P3; flat?: boolean }> = ({ r, color, at, flat = false }) => (
  <mesh material={mat("aluminium", color)} position={at} rotation={[flat ? 0 : Math.PI / 2, 0, 0]}><cylinderGeometry args={[r, r, 0.2, 24]} /></mesh>
);

export const StudyPiecesSheet11: React.FC = () => (
  <AbsoluteFill style={{ background: "#16202c" }}>
    <AbsoluteFill style={{ top: 0, height: 480 }}>
      <Stage3D shadowBox={6} vignette={0.3} width={1080} height={480}>
        <Camera3D keys={moves.hold(0, [0, 2.2, 7.5], [0, 0.7, 0], 35)} />
        <group position={[-2, 0, 0]}><FailFlip at={4} label="NO TAIL" labelAt={[0, 1.4, 0]}><Plane tail={false} /></FailFlip></group>
        <group position={[2, 0, 0]}>
          <ModularBuild base={<mesh material={mat("white", "#e8ecf2")} position={[0, 0.5, 0]} rotation={[0, 0, Math.PI / 2]}><capsuleGeometry args={[0.18, 1.4, 8, 16]} /></mesh>}
            parts={[
              { key: "wing", at: 8, label: "WING", to: [0.1, 0.5, 0], node: <mesh material={mat("aluminium", "#9aa3b0")}><boxGeometry args={[0.4, 0.04, 1.8]} /></mesh> },
              { key: "tail", at: 28, failAt: 18, label: "TAIL", to: [-0.8, 0.75, 0], node: <mesh material={mat("aluminium", "#9aa3b0")}><boxGeometry args={[0.3, 0.45, 0.04]} /></mesh> },
            ]} />
        </group>
      </Stage3D>
    </AbsoluteFill>
    <AbsoluteFill style={{ top: 480, height: 480 }}>
      <Stage3D shadowBox={6} vignette={0.3} width={1080} height={480} backdrop="void">
        <Camera3D keys={TopDownCam(0, [0, 0.3, 0], 5.5)} />
        <ClearHousing at={4} housing={<mesh material={mat("blackPlastic", "#30343c")} position={[0, 0.3, 0]}><boxGeometry args={[4.2, 0.6, 2.2]} /></mesh>}>
          <Gear flat r={0.7} color="#d9a441" at={[-0.9, 0.3, 0]} />
          <Gear flat r={0.45} color="#c7ccd4" at={[0.3, 0.3, 0]} />
          <Gear flat r={0.6} color="#d9a441" at={[1.3, 0.3, 0]} />
        </ClearHousing>
      </Stage3D>
    </AbsoluteFill>
    <AbsoluteFill style={{ top: 960, height: 480 }}>
      <Stage3D shadowBox={6} vignette={0.3} width={1080} height={480}>
        <Camera3D keys={moves.hold(0, [0, 3, 8], [0, 0.6, 0], 35)} />
        <group position={[-2.4, 0, 0]}>
          <AccentAdd at={6} hold={30} blend={20} label="SPRING" labelAt={[0.2, 1.1, 0]}
            existing={<><Gear r={0.5} color="#d9a441" at={[-0.4, 0.6, 0]} /><Gear r={0.35} color="#8fb0d9" at={[0.45, 0.6, 0]} /></>}
            added={<mesh material={mat("aluminium", "#b9bfc8")} position={[0.2, 1.1, 0]} rotation={[0, 0, Math.PI / 2]}><torusKnotGeometry args={[0.12, 0.04, 64, 8, 2, 7]} /></mesh>} />
        </group>
        <group position={[1.6, 0, -1]}>
          <RadialArray count={7} radius={1.6} start={4}>
            <mesh material={mat("aluminium", "#c7ccd4")} position={[0, 0.5, 0]}><boxGeometry args={[0.08, 1, 0.08]} /></mesh>
          </RadialArray>
          <ChainPulse start={4} from={4} points={[[-0.6, 0.2, 1.5], [-0.2, 0.6, 1.4], [0.2, 0.5, 1.2], [0, 1, 1.6]]} labels={["KEY", "LEVER"]} />
        </group>
      </Stage3D>
    </AbsoluteFill>
    <AbsoluteFill style={{ top: 1440, height: 480, background: "#0d1420" }}>
      <RenderInset at={6} card tag="HOW IT DIGS">
        <Stage3D shadowBox={6} vignette={0.1} width={900} height={220} backdrop="light">
          <Camera3D keys={moves.hold(0, [0, 2, 6], [0, 0.4, 0], 35)} />
          <mesh material={mat("clay", "#e0b44a")} position={[0, 0.4, 0]}><boxGeometry args={[2, 0.8, 1]} /></mesh>
        </Stage3D>
      </RenderInset>
    </AbsoluteFill>
  </AbsoluteFill>
);
