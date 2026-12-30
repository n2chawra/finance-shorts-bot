// Carry: "The hook stretches the loop wider and wider, swinging it round the case,"
// Back under the plate, the camera low beside the case (the hook's frame 0 is this beat's middle). "stretches": the
// hook's point pulls the red loop longer. "wider": the camera moves to the loop's side (same size) as it swells big
// enough to pass over the whole case. "swinging": the hook swings the loop under the bottom of the case. "round": the
// camera pulls out as the loop sweeps up the far side. "case": it climbs toward the top of the case, where the "?"
// still hangs over the finger's shadow.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, GlowLine, type CamAnchor } from "../../three/index";
import { A_UNDER, Ask, camKeys, CaseRing, FINGER, HC, keys, linear, loopPath, Machine, poseAtLoop, pulse, TableStage } from "./props";

const A: Record<string, CamAnchor> = { hook: A_UNDER.hook!, loop: A_UNDER.loop!, orbit: A_UNDER.orbit! };

const Carry: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const stretches = m.at("stretches", 24);
  const swinging = m.at("swinging", 70);
  const wider = m.at("wider", 44);
  const l = keys(f, [[0, 0.24], [p.beat.frames, 0.8]], linear);
  // "wider and wider": the loop's glow swells on each "wider" (the second about 0.6 s after the first)
  const swell = Math.max(pulse(f, wider + 2, 9), pulse(f, wider + 20, 9));
  return (
    <TableStage f={f}>
      <Camera3D keys={camKeys(p, A, 30, 40)} seed="v3022-carry" drift={0.004} />
      <Focus at={HC} range={0.35} />
      <Machine pose={poseAtLoop(l)} hook={{ finger: 0, bobbinGlow: 0.45 }} f={f} hit={[stretches, swinging]} />
      <GlowLine points={loopPath(l, HC, 2)} color="#ff3b30" width={20 + 16 * swell} opacity={0.85 + 0.15 * swell} />
      <CaseRing k={0.35} />
      <Ask at={[FINGER[0] - 0.02, FINGER[1] + 0.05, FINGER[2] + 0.01]} start={-30} px={110} />
    </TableStage>
  );
};
export default Carry;
