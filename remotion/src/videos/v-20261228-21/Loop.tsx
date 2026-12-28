// Loop: "Let it cool, flip it on: both guards wait again."
// The tripped breaker in the hallway panel, the hall light off. "cool": the strip fades from red to grey and settles
// flat. "flip": close on the lever as a fingertip pushes it up. "guards": it clicks to ON, the flag turns red, the
// hallway light comes back, and the strip and the coil each light once inside the case. "again": the camera returns to
// the hook's framing of the cut breaker, the strip side warm, ready for the next fault (the video's first frame).
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, type V3 } from "../../three/index";
import { Hand3D } from "../../three/HomeWiring";
import { anchors, Ask, Breaker, camKeys, HallStage, IllTag, k01, mcbPoint, NoBattery, NoChip, pulse } from "./props";

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const cool = m.at("cool", 5);
  const flip = m.at("flip", 30);
  const guards = m.at("guards", 55);
  const again = m.at("again", 80);
  const A = anchors();
  const cooled = k01(f, cool, 24);
  const lever = k01(f, flip + 2, Math.max(6, guards - flip - 2), (t) => t * t);
  const on = f >= guards ? 1 : 0;
  // from "again" every part eases to the hook's frame 0: front half back at 0.8, the strip curled hot, the coil dark
  // under its "?", the dashed chip and battery outlines faint, so the last frame runs straight into the first
  const back = k01(f, again, 14);
  const bend = 0.95 * (1 - cooled) * (1 - back) + 0.82 * back;
  const tipOff = mcbPoint("leverTip", { lever: 0 }), tipOn = mcbPoint("leverTip", { lever });
  const handIn = k01(f, flip - 10, 10) * (1 - k01(f, guards + 8, 12));
  const S = 2.4;
  const hand: V3 = [tipOn[0] + 0.27 * S + 0.05, tipOn[1] - 1.28 * S - 0.06 - 2.5 * (1 - handIn), tipOn[2] + 0.05];
  return (
    <HallStage f={f} hall={{ lights: on, door: on, work: 1 }} overlay={<IllTag />}>
      <Camera3D keys={camKeys(p, A)} seed="v2821-loop" />
      <Focus at={f < flip ? A.breaker!.look : f < again ? tipOff : A.hook0!.look} range={f < again ? 1.8 : 2.2} />
      <Breaker f={f} open={1 - 0.2 * back} lever={on ? 1 : lever * 0.92} contacts={on ? 0 : 1} bend={bend} heat={0.85 * (1 - cooled) * (1 - back) + 0.8 * back}
        stripLit={Math.max(0.8 * pulse(f, guards + 4, 8), 0.2 * back)} coilLit={0.8 * pulse(f, guards + 12, 8)} coilDim={back} current={0.3 * on + 0.3 * back} hotPath={back > 0.5 ? 1 : 0} hit={[cool, guards]} />
      {back > 0.01 && <Ask at={mcbPoint("coil")} start={again} />}
      <NoChip k={0.4 * back} />
      <NoBattery k={0.4 * back} />
      {handIn > 0.01 && <Hand3D position={hand} scale={S} point={1} />}
    </HallStage>
  );
};
export default Loop;
