// Face3DDemo (2026-11-29, owner note on v-20261129-22: "The face animation is very bad"): the sculpted head
// (Bust3D) blinking in a dark room, infrared dots landing on its real face (bustDots + Dots3D, coloured by
// depth from frame 70), then the face's depth map drawing on (FaceMap3D) while the camera orbits.
import React, { useMemo } from "react";
import { useCurrentFrame } from "remotion";
import { bustDots, Bust3D, Camera3D, Dots3D, FaceMap3D, moves, Stage3D, TECH, type CamKey } from "../index";
import { cue, lerp } from "../core";

export const FACE3D_DEMO = { fps: 30, durationInFrames: 180, width: 1080, height: 1920 } as const;

const near = [0xff, 0xb2, 0x3e], far = [0x8b, 0x5c, 0xff];
const mix = (d: number) => "#" + near.map((c, i) => Math.round(lerp(c, far[i]!, d)).toString(16).padStart(2, "0")).join("");

export const Face3DDemo: React.FC = () => {
  const f = useCurrentFrame();
  const dots = useMemo(() => bustDots(0.045, "demo"), []);
  const depthCols = useMemo(() => dots.map((d) => mix(d.depth)), [dots]);
  const cam: CamKey[] = [
    ...moves.pushIn(0, 60, [0, 0.05, 0], [0.45, 0.12, 0.88], 3.6, 3.0, 34),
    ...moves.orbit(60, 180, [0, 0.05, 0], 3.0, 0.4, 0.45, 1.25, 34),
  ];
  const show = cue(f, 20, 30);
  const depth = cue(f, 70, 12);
  return (
    <Stage3D backdrop="void" floor={false} shadowBox={4} vignette={0.45}>
      <Camera3D keys={cam} />
      <Bust3D position={[0, 0, 0]} look={[0.12 * Math.sin(f * 0.03), 0]} lit={0.3 * show} blink="demo">
        <Dots3D points={dots.map((d) => d.p)} color="#ff3b4e" colors={depth > 0.5 ? depthCols : undefined} show={show} size={0.028} />
        <FaceMap3D k={cue(f, 110, 40)} color={TECH.cyan} />
      </Bust3D>
    </Stage3D>
  );
};
