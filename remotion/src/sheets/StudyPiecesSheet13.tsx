/**
 * A test sheet for the 2026-12-27 Body Opened Up pieces (three/Studied10.tsx), 1080×1920 over 60 frames. Row 1:
 * `FluidPath` (particles along a curved tube from 0) beside `XrayReveal` (a skin capsule fades off a bone from 8).
 * Row 2: `SketchShift` (to line art on 20) with a `DayCounter` (on 4). Row 3: `SplitCompare` (arrow on 10). Row 4:
 * `VignetteBlackout` (closes from 6, wakes on 44). For checking the pieces in stills; not part of any video. The
 * words here are sheet samples.
 */
import React from "react";
import { AbsoluteFill } from "remotion";
import { Camera3D, DayCounter, FluidPath, mat, moves, SketchShift, SplitCompare, Stage3D, VignetteBlackout, XrayReveal } from "../three";

const Organ: React.FC<{ w: number; h: number; color?: string }> = ({ w, h, color = "#c8566a" }) => (
  <Stage3D shadowBox={6} vignette={0.3} width={w} height={h}>
    <Camera3D keys={moves.hold(0, [0, 1.4, 6], [0, 0.8, 0], 35)} />
    <mesh material={mat("clay", color)} position={[-0.7, 0.9, 0]} scale={[1, 1.4, 0.8]}><sphereGeometry args={[0.6, 32, 24]} /></mesh>
    <mesh material={mat("clay", "#e8c9a0")} position={[0.9, 0.7, 0]}><torusGeometry args={[0.45, 0.16, 16, 40]} /></mesh>
  </Stage3D>
);

export const StudyPiecesSheet13: React.FC = () => (
  <AbsoluteFill style={{ background: "#16202c" }}>
    <AbsoluteFill style={{ top: 0, height: 480 }}>
      <Stage3D shadowBox={6} vignette={0.3} width={1080} height={480}>
        <Camera3D keys={moves.hold(0, [0, 1.6, 7.5], [0, 0.9, 0], 35)} />
        <group position={[-1.8, 0, 0]}>
          <FluidPath start={0} path={[[-0.8, 1.8, 0], [-0.2, 1.2, 0.2], [0.4, 1.0, 0], [0.2, 0.4, 0.1], [0.6, 0.1, 0]]} />
        </group>
        <group position={[1.8, 0, 0]}>
          <XrayReveal at={8}
            skin={<mesh material={mat("clay", "#e6b08f")} position={[0, 0.9, 0]}><capsuleGeometry args={[0.35, 1.0, 8, 24]} /></mesh>}
            inner={<mesh material={mat("ceramic", "#f2efe6")} position={[0, 0.9, 0]}><capsuleGeometry args={[0.12, 0.9, 8, 16]} /></mesh>} />
        </group>
      </Stage3D>
    </AbsoluteFill>
    <AbsoluteFill style={{ top: 480, height: 480 }}>
      <SketchShift at={20} id="sheet13"><Organ w={1080} h={480} /></SketchShift>
      <DayCounter text="DAY 3" at={4} px={120} y="10%" />
    </AbsoluteFill>
    <AbsoluteFill style={{ top: 960, height: 480 }}>
      <SplitCompare at={10} beforeLabel="RESTED" afterLabel="AWAKE"
        before={<Organ w={540} h={480} />} after={<Organ w={540} h={480} color="#6a4a52" />} />
    </AbsoluteFill>
    <AbsoluteFill style={{ top: 1440, height: 480 }}>
      <VignetteBlackout at={6} wake={44}><Organ w={1080} h={480} /></VignetteBlackout>
    </AbsoluteFill>
  </AbsoluteFill>
);
