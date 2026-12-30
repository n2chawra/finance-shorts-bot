// Circle: "until it meets the only thing holding the case still: one small finger, poking into a notch."
// Close on the top of the case. "meets": the red loop reaches the top of the case, against the shadow. "only": the
// shadow lifts: light comes up on the grip and the "?" goes. "still": the ring on the case's rim lights while the
// hook turns round it and the case sits still. "finger": close on a small steel finger, fixed to the machine, reaching
// down; its name writes on. "notch": the camera moves to its tip, poking into a notch in the case's rim.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Label3D, TECH, type CamAnchor } from "../../three/index";
import { A_UNDER, Ask, camKeys, CaseRing, FINGER, HC, k01, keys, linear, Machine, NOTCH, poseAtLoop, pulse, TableStage } from "./props";

const A: Record<string, CamAnchor> = { case: A_UNDER.case!, finger: A_UNDER.finger!, notch: A_UNDER.notch! };

const Circle: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const meets = m.at("meets", 16);
  const only = m.at("only", 32);
  const still = m.at("still", 70);
  const finger = m.at("finger", 93);
  const notch = m.at("notch", 124);
  const l = keys(f, [[0, 0.8], [meets, 0.822], [p.beat.frames, 0.838]], linear);
  const lit = k01(f, only, 18);
  return (
    <TableStage f={f}>
      <Camera3D keys={camKeys(p, A)} seed="v3022-circle" drift={0.003} />
      <Focus at={f < finger ? HC : FINGER} range={0.25} />
      <Machine pose={poseAtLoop(l)} hook={{ finger: lit, stop: 0.6 * k01(f, finger, 10) + 0.4 * pulse(f, notch, 10), bobbinGlow: 0.4 }} f={f} hit={[meets]} />
      <CaseRing k={k01(f, still - 2, 8) * (1 - k01(f, finger, 10)) * (0.8 + 0.2 * Math.sin(f / 5))} />
      <Ask at={[FINGER[0] - 0.02, FINGER[1] + 0.05, FINGER[2] + 0.01]} start={-30} end={only + 6} px={110} />
      <Label3D at={FINGER} offset={[-0.05, 0.09, 0.05]} text="POSITIONING FINGER" start={finger + 2} end={notch} px={50} color={TECH.amber} dot={0.004} />
      <Label3D at={NOTCH} offset={[-0.04, -0.07, 0.04]} text="NOTCH" start={notch + 2} px={54} color={TECH.white} dot={0.004} />
    </TableStage>
  );
};
export default Circle;
