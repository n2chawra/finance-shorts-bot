/**
 * A test sheet for the 2026-12-26 pieces (three/Studied7.tsx), 1080×1920 over 60 frames. Top: `EngageDemo`, a
 * pinion sliding into a ring gear (start 6, contact 20) in a close shot that cuts to the whole pair at frame 40
 * (`DetailToContextCut`, cutAfter 40). Middle: a tunnel tube with a `HudCallout` (word 8), and a coil with a
 * `DashedOutline` (word 10) and `EnergyArcs` off three tips (from 24). Bottom: `SplitSection`, a surface over a
 * section, opening on frame 12, both cameras sliding together (`splitPan`). For checking the pieces in stills; not
 * part of any video. The words and the figure here are sheet samples, not a video's.
 */
import React from "react";
import { AbsoluteFill } from "remotion";
import {
  Camera3D, DashedOutline, DetailToContextCut, EnergyArcs, EngageDemo, HudCallout, mat, moves, SplitSection, splitPan, Stage3D,
} from "../three";

type P3 = [number, number, number];

const Gear: React.FC<{ r: number; teeth: number; color: string }> = ({ r, teeth, color }) => (
  <group rotation={[Math.PI / 2, 0, 0]}>
    <mesh material={mat("aluminium", color)}><cylinderGeometry args={[r, r, 0.3, 40]} /></mesh>
    {Array.from({ length: teeth }, (_, i) => {
      const a = (i / teeth) * Math.PI * 2;
      return <mesh key={i} material={mat("aluminium", color)} position={[Math.cos(a) * (r + 0.08), 0, Math.sin(a) * (r + 0.08)]} rotation={[0, -a, 0]}><boxGeometry args={[0.16, 0.3, 0.1]} /></mesh>;
    })}
  </group>
);

const pose = (pos: P3, look: P3, fov = 35) => ({ pos, look, fov });

export const StudyPiecesSheet10: React.FC = () => {
  const pan = splitPan(0, 60, 1.5, pose([0, 4, 7], [0, 0.4, 0]), pose([0, 0.4, 7], [0, 0.3, 0]));
  return (
    <AbsoluteFill style={{ background: "#16202c" }}>
      <AbsoluteFill style={{ top: 0, height: 640 }}>
        <Stage3D shadowBox={6} vignette={0.3} width={1080} height={640}>
          <Camera3D keys={DetailToContextCut(0, pose([0.6, 1.4, 2.2], [0.6, 1.2, 0], 30), pose([0.3, 5.5, 3.5], [0.3, 0.8, 0], 40), 40)} />
          <EngageDemo start={6} at={20} slide={[-0.9, 0, 0]} driverAt={[-0.2, 1.2, 0]} drivenAt={[1.6, 1.2, 0]} contact={[0.45, 1.2, 0.2]} label="PINION"
            driver={<group position={[-0.2, 1.2, 0]}><Gear r={0.45} teeth={9} color="#c9a24a" /></group>}
            driven={<group position={[1.6, 1.2, 0]}><Gear r={1.0} teeth={22} color="#8a8f99" /></group>} />
        </Stage3D>
      </AbsoluteFill>
      <AbsoluteFill style={{ top: 640, height: 640 }}>
        <Stage3D shadowBox={6} vignette={0.3} width={1080} height={640}>
          <Camera3D keys={moves.hold(0, [0, 2.4, 8], [0, 0.8, 0], 35)} />
          <mesh material={mat("clay", "#6d7480")} position={[-1.6, 0.7, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.6, 0.6, 2.4, 32, 1, true]} /></mesh>
          <HudCallout at={[-1.6, 1.3, 0]} elbow={[-1.6, 2.2, 0]} panel={[-0.4, 2.2, 0]} word={8} fig="30 m" caption="BELOW THE RIVER" />
          <mesh material={mat("clay", "#ff8fa8")} position={[1.8, 0.9, 0]}><torusGeometry args={[0.55, 0.18, 16, 48]} /></mesh>
          <DashedOutline center={[1.8, 0.9, 0]} rx={0.95} ry={0.85} at={10} label="COCHLEA" labelOffset={[-0.2, 0.9, 0]} />
          <EnergyArcs tips={[[1.4, 1.2, 0.2], [1.8, 1.5, 0.2], [2.2, 1.2, 0.2]]} start={24} len={0.35} />
        </Stage3D>
      </AbsoluteFill>
      <AbsoluteFill style={{ top: 1280, height: 640 }}>
        <SplitSection at={12} topLabel="RIVER" bottomLabel="TUNNEL"
          top={<Stage3D shadowBox={6} vignette={0.2} width={1080} height={640} backdrop={{ top: "#8fc3ea", bottom: "#dfeefa" }}><Camera3D keys={pan.top} />
            <mesh material={mat("clay", "#3d7fb8")} position={[0, 0.05, 0]}><boxGeometry args={[8, 0.1, 3]} /></mesh></Stage3D>}
          bottom={<Stage3D shadowBox={6} vignette={0.2} width={1080} height={640}><Camera3D keys={pan.bottom} />
            <mesh material={mat("clay", "#7a5a3a")} position={[0, -1.2, 0]}><boxGeometry args={[8, 2.4, 2]} /></mesh>
            <mesh material={mat("aluminium", "#c9ccd2")} position={[0, -1.4, 1.05]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.5, 0.5, 8, 32]} /></mesh></Stage3D>} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
