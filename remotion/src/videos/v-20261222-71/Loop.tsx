// Loop: "और ऊपर, वो तार बस एक हाथ दूर।"
// Riding beside the top box: "ऊपर": the camera rises up its side to the roof line, looking back along the roofs; "तार": the live wire slides past just
// above, a blue glint running along it; "हाथ": a yellow bar measures the hand's-width gap, and the camera eases back
// to the hook's first view (the engine coming, the stacks under the wire), which the video opens on.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Punch } from "../../three/daylight/howrah";
import { ContainerTrain, GapBar } from "../../three/daylight/freight";
import { Cam, HIGH_WIRE, HOOK_END, HOOK_HEAD, HOOK_V, k01, LOOP_START, OPEN, ride, STACK_TOP, wagonX, World } from "./props";

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const end = p.beat.frames;
  const upar = m.at("ऊपर", 18);
  const taar = m.at("तार", 32);
  const haath = m.at("हाथ", 47);
  // the train's head reaches the hook's frame-0 place on the last frame
  const head = HOOK_HEAD - HOOK_V * (end - f);
  const pose = ride(f, [
    LOOP_START,
    { ...HOOK_END, at: upar },
    { at: haath, pos: OPEN.pos, look: OPEN.look, fov: OPEN.fov },
  ], head, 20);
  const front0 = wagonX(head, 0) + 6.1;
  return (
    <World f={f + 1400} look={pose.look} wire={HIGH_WIRE} thick={0.075} every={45}
      glint={k01(f, taar - 4, 6) * (1 - k01(f, haath + 6, 10))} glintX={front0 + 6 - (f - taar) * 0.9}>
      <Cam pose={pose} />
      <ContainerTrain head={head} roll={head} n={9} wire={HIGH_WIRE} up={1} long power={0.4}
        topEdge={(i) => (i === 0 ? k01(f, upar, 8) * (1 - k01(f, end - 12, 10)) : 0)} />
      <Punch f={f} hit={haath + 4} at={[front0 - 1.5, STACK_TOP, 0]} amt={0.08}>
      <GapBar x={front0 - 1.5} z={0} y0={STACK_TOP + 0.03} y1={HIGH_WIRE - 0.03} k={k01(f, haath, 8) * (1 - k01(f, end - 10, 9))} w={0.26} />
      </Punch>
    </World>
  );
};
export default Loop;
