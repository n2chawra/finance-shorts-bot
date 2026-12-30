// Loop: "Because every time the needle comes down,"
// Back to the cut-open machine on the wooden table. "because": the camera glides in from a wide view of the table to
// the machine. "needle": the needle lifts to the top of its stroke with the red thread. "down": it plunges into the
// blue cloth, the space under the plate lit, and the camera lands on the hook's after-flash framing, so the video
// loops into the hook (which cuts in close under the plate on its first frame and back to this framing on "Singer").
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, type CamAnchor } from "../../three/index";
import { stitchPose } from "../../three/Sewing";
import { A_MACHINE, camKeys, keys, Machine, TableStage } from "./props";

/** the wide opens near enough that the machine fills the frame, then glides to the hook's after-flash framing */
const A: Record<string, CamAnchor> = { machine: { look: A_MACHINE.look, dir: [0.4, 0.34, 1], d: 6.6 }, needle: A_MACHINE, plate: A_MACHINE };

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const needle = m.at("needle", 34);
  const down = m.at("down", 49);
  // the needle rises to the top on "needle" and comes down into the cloth on "down", ending where the hook's sewing starts
  const s = keys(f, [[0, 0.72], [needle, 1.0], [down, 1.46], [p.beat.frames, 1.6]]);
  return (
    <TableStage f={f} under={0.6}>
      <Camera3D keys={camKeys(p, A, 30, 34)} seed="v3022-loop" drift={0.02} />
      <Focus at={[-0.9, 1.0, 0.3]} range={4} />
      <Machine pose={stitchPose(s)} hook={{ finger: 0, bobbinGlow: 0.25 }} f={f} hit={[down]} />
    </TableStage>
  );
};
export default Loop;
