/**
 * A test sheet for the 2026-12-25 piece (three/Studied6.tsx), 1080×1920 over 60 frames. Top: `TactileSeat`, a blade
 * dropping onto a hub, leaving on frame 6 and seating on frame 20. Middle: a panel sliding sideways into a rail, seating
 * on frame 24. Bottom: three rivets seating one after another on frames 16, 24 and 32. For checking the piece in stills;
 * not part of any video. The words here are sheet samples, not a video's.
 */
import React from "react";
import { AbsoluteFill } from "remotion";
import { Camera3D, mat, moves, Stage3D, TactileSeat } from "../three";

const Panel: React.FC<{ top: number; children: React.ReactNode; eye?: [number, number, number] }> = ({ top, children, eye = [0, 2.2, 8] }) => (
  <AbsoluteFill style={{ top, height: 640 }}>
    <Stage3D shadowBox={6} vignette={0.3} width={1080} height={640}>
      <Camera3D keys={moves.hold(0, eye, [0, 0.6, 0], 60)} />
      {children}
    </Stage3D>
  </AbsoluteFill>
);

const rivet = <mesh material={mat("aluminium", "#c9ccd2")}><cylinderGeometry args={[0.16, 0.16, 0.3, 20]} /></mesh>;

export const StudyPiecesSheet9: React.FC = () => (
  <AbsoluteFill style={{ background: "#16202c" }}>
    <Panel top={0} eye={[3, 3, 7]}>
      <mesh material={mat("aluminium", "#555c66")} position={[0, 0.2, 0]}><cylinderGeometry args={[0.6, 0.6, 0.4, 32]} /></mesh>
      <TactileSeat parts={[{ key: "blade", start: 6, at: 20, from: [0, 3, 0], to: [0, 0.5, 0], label: "BLADE",
        node: <mesh material={mat("clay", "#d0d4da")}><boxGeometry args={[3, 0.12, 0.5]} /></mesh> }]} />
    </Panel>
    <Panel top={640}>
      <mesh material={mat("clay", "#5a6270")} position={[0.4, 0.2, 0]}><boxGeometry args={[3.4, 0.12, 1.2]} /></mesh>
      <TactileSeat parts={[{ key: "panel", start: 8, at: 24, from: [-4, 0.5, 0], to: [0.4, 0.5, 0], label: "PANEL",
        node: <mesh material={mat("clay", "#2f7a4a")}><boxGeometry args={[3, 0.5, 1]} /></mesh> }]} />
    </Panel>
    <Panel top={1280} eye={[2.5, 3.5, 6]}>
      <mesh material={mat("aluminium", "#8a8f99")} position={[0, 0, 0]}><boxGeometry args={[3.6, 0.2, 1.4]} /></mesh>
      <TactileSeat parts={[-1.2, 0, 1.2].map((x, i) => ({ key: `r${i}`, start: 8 + i * 8, at: 16 + i * 8, from: [x, 2.2, 0] as [number, number, number],
        to: [x, 0.25, 0] as [number, number, number], node: rivet }))} />
    </Panel>
  </AbsoluteFill>
);
