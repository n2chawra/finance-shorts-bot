/**
 * A test sheet for the 2026-12-30 How Tech piece (three/Studied12.tsx), 1080×1920 over 120 frames: `FailThenFix` with
 * typebars jamming on one spot from frame 6 (asked to fix on 30, held back to 81), then a guide slot grows in and the
 * working typebars strike in turn. For checking the piece in stills; not part of any video. The words are sheet samples.
 */
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Camera3D, FailThenFix, mat, moves, Stage3D } from "../three";

const Bars: React.FC<{ jam: boolean }> = ({ jam }) => {
  const f = useCurrentFrame();
  return (
    <group>
      {[-0.6, -0.2, 0.2, 0.6].map((x, i) => {
        const swing = jam ? 0.9 + 0.15 * Math.sin(f * 0.6 + i) : (Math.floor(f / 8) % 4 === i ? 0.9 : 0.1);
        return (
          <group key={i} position={[x, 0.2, 0]} rotation={[0, 0, (jam ? -x : 0) * swing]}>
            <mesh material={mat("aluminium", "#c7ccd4")} position={[0, 0.5, 0]}><boxGeometry args={[0.06, 1, 0.06]} /></mesh>
          </group>
        );
      })}
    </group>
  );
};

export const StudyPiecesSheet15: React.FC = () => (
  <AbsoluteFill style={{ background: "#16202c" }}>
    <Stage3D shadowBox={6} vignette={0.3} width={1080} height={1920}>
      <Camera3D keys={moves.hold(0, [0, 1.6, 5], [0, 0.8, 0], 35)} />
      <FailThenFix failAt={6} fixAt={30} failLabel="JAMMED" fixLabel="GUIDE" fixTo={[0, 1.25, 0]} labelAt={[0.6, 1.6, 0]}
        broken={<Bars jam />} working={<Bars jam={false} />}
        fix={<mesh material={mat("aluminium", "#d9a441")}><boxGeometry args={[0.5, 0.08, 0.3]} /></mesh>} />
    </Stage3D>
  </AbsoluteFill>
);
