// Hook: "बिना सुई-गियर, जंतर मंतर सेकंड गिनता है।"
// Frame 0 (the loop's last frame): the giant curved scale running up into the sky, the gnomon's straight shadow edge
// lying across its marks and sliding. On "बिना" a ghost clock face appears in the sky over the stone, hands spinning, and
// is slashed out ("सुई"); a ghost gear turns and is slashed out ("गियर"); "जंतर": the camera cranes back to the whole
// instrument in its courtyard, visitors at its foot, the edge a bright line on the scale; "सेकंड": back close on the
// edge as the marks it uncovers flash one after another; "गिनता": a ? over the next gap.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { ShadeOverlay, Punch, bandPose, Cam, camAt, edgeTh, EdgeTicks, FaceQ, GhostClock, GhostCog, k01, motion, Person, SamratYantra, scaleAt, ScaleGlow, SY, World } from "./props";

type V = [number, number, number];
export const HOOK_HA0 = -0.9;
/** the hook's edge creeps at this hour-angle rate (a time-lapse) */
const RATE = 0.0016;

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const bina = m.at("बिना", 13);
  const jantar = m.at("जंतर", 47);
  const sec = m.at("सेकंड", 77);
  const ginta = m.at("गिनता", 88);
  const sui = bina + 9;
  const gear = bina + 18;
  const ha = HOOK_HA0 + RATE * f;
  const e = edgeTh(ha);
  const e0 = edgeTh(HOOK_HA0);
  const eS = edgeTh(HOOK_HA0 + RATE * sec);
  const long = bandPose(e0, "long", 0);
  const pose = camAt(f, [
    long,
    { at: jantar, pos: [30, 30, 50], look: [-4, 8, -8], fov: 42 },
    { at: jantar + 20, pos: [-5, 21, -1], look: scaleAt(-1, eS, SY.R, 0), fov: 46 },
    { ...bandPose(eS, "long"), at: jantar + 36 },
  ], 16);
  // the ghosts sit in the sky part of the opening shot: along the view, raised
  const dir = [long.look[0] - long.pos[0], long.look[1] - long.pos[1], long.look[2] - long.pos[2]];
  const dl = Math.hypot(dir[0]!, dir[1]!, dir[2]!);
  const ghost = (dist: number, up: number, side: number): V => [long.pos[0] + (dir[0]! / dl) * dist + side, long.pos[1] + (dir[1]! / dl) * dist + up, long.pos[2] + (dir[2]! / dl) * dist];
  const wide = pose.pos[1] > 18;
  const clockK = k01(f, bina - 3, 6) * (1 - k01(f, gear - 2, 6));
  const cogK = k01(f, gear - 2, 5) * (1 - k01(f, jantar + 2, 8));
  return (
    <World f={f} look={pose.look} ha={ha} shadowBox={wide ? 40 : 8} contrast={wide ? 0 : 0.3}>
      <Cam pose={pose} />
      <Punch f={f} hit={sec} at={pose.look} amt={0.002}><SamratYantra /></Punch>
      <ShadeOverlay edge={edgeTh(ha)} k={0.9} />
      <GhostClock at={ghost(7, 2.4, 0.6)} k={clockK} t={f * 4} s={1.7 + 0.15 * k01(f, bina - 3, 8)} no={k01(f, sui, 6)} />
      <GhostCog at={ghost(6.5, 0.9, -1.0)} k={cogK} t={f * 3} s={1.5} no={k01(f, gear + 8, 5)} />
      {/* in the wide, the edge is a bright line across the scale so the eye finds it */}
      <ScaleGlow th={e} k={k01(f, jantar + 6, 10) * (1 - k01(f, sec - 6, 8))} w={0.1} col="#ffe08a" />
      <EdgeTicks edge={e} k={k01(f, sec - 4, 6)} />
      <FaceQ at={scaleAt(-1, eS + 0.012, SY.R - 0.45, 0.1)} k={k01(f, ginta, 8)} s={0.38} t={f} />
      <Person feet={[6, 0.1, 22]} yaw={0.6} hands={[[5.8, 0.95, 22.2], [6.2, 0.95, 22.1]]} shirt="#c0532f" look={[-6, 8, -6]} />
      <Person feet={[7.4, 0.1, 23]} yaw={0.9} hands={[[7.3, 0.95, 23.2], [7.6, 0.95, 23.1]]} shirt="#e2b43a" look={[-6, 8, -6]} />
    </World>
  );
};
export default Hook;
