// The turntable every new model is approved on before it is used in a beat (owner, 2026-12-22; generator/models.py):
// the model alone in this kit's own daylight, whole from four sides (frames 0-3), then two close-ups (4-5) where a
// plain box can't hide.
import React from "react";
import { useCurrentFrame } from "remotion";
import { DayStage, ShotCamera, type Shot, type V3 } from "./stage";

/** directions the whole model is seen from: front 3/4, side, rear 3/4, from above */
const FROM: V3[] = [[0.75, 0.38, 0.8], [0, 0.12, 1], [-0.75, 0.38, 0.8], [0.35, 1.1, 0.6]];
const FOV = 32;

/** `size`: the model's length (x), height (y) and depth (z), standing on y = 0 around `at`.
 * `close`: two close-ups, each a point on the model and where the camera stands. */
export const ModelTurntable: React.FC<{ size: V3; at?: V3; close: [{ look: V3; from: V3 }, { look: V3; from: V3 }]; ground?: string; children: React.ReactNode }> = ({
  size, at = [0, 0, 0], close, ground = "#8d8a80", children,
}) => {
  const f = useCurrentFrame();
  const r = Math.hypot(...size) / 2;
  const mid: V3 = [at[0], at[1] + size[1] / 2, at[2]];
  const dir = FROM[f];
  let pos: V3, look: V3;
  if (dir) {
    const d = (r * 1.08) / Math.sin((FOV * Math.PI) / 360) / Math.hypot(...dir);
    pos = [mid[0] + dir[0] * d, mid[1] + dir[1] * d, mid[2] + dir[2] * d];
    look = mid;
  } else {
    const c = close[f - FROM.length] ?? close[0];
    pos = c.from;
    look = c.look;
  }
  const shot: Shot = { from: 0, to: 1000, pos: [pos, pos], look: [look, look], fov: [FOV, FOV] };
  return (
    <DayStage shadowBox={r * 1.3} shadowAt={at} fog={{ near: r * 14, far: r * 40 }}>
      <ShotCamera shots={[shot]} />
      <mesh rotation-x={-Math.PI / 2} position={[at[0], at[1] - 0.002 * r, at[2]]} receiveShadow>
        <circleGeometry args={[r * 12, 64]} />
        <meshStandardMaterial color={ground} roughness={0.95} />
      </mesh>
      {children}
    </DayStage>
  );
};

export default {};
