// Loop: "This wheel never lifts. It just keeps turning, so"
// Back in the pit on the wheel. "wheel": it turns into the earth, the bucket at the bottom biting, soil kicking up.
// "lifts": a full bucket rises up the front, lit. "turning": the camera closes on the top of the wheel as a bucket
// starts to tip its soil out: the hook's first frame (same framing, the wheel at the same angle), so the video loops.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, type CamAnchor } from "../../three/index";
import { Bagger, SoilBurst } from "../../three/Bagger";
import { BITE_AT, bucketAt, camKeys, HOOK_W0, k01, MineStage, OMEGA, pulse, sinceBucket, W } from "./props";
import { HOOK_A, HOOK_C } from "./Hook";

const A: Record<string, CamAnchor> = { wheel: { ...HOOK_A.wheel!, d: 8.5 }, tip: HOOK_A.tip! };

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const end = p.beat.frames;
  const wheelW = m.at("wheel", 4);
  const lifts = m.at("lifts", 20);
  const turning = m.at("turning", 40);
  // the wheel lands on the hook's frame-0 angle on the last frame
  const w0 = HOOK_W0 - end * OMEGA;
  const wheel = w0 + f * OMEGA;
  const rising = bucketAt(0.5, w0 + lifts * OMEGA);
  const since = sinceBucket(f, w0);
  return (
    <MineStage f={f} c={HOOK_C} shadow={f < turning ? 6 : 4}
      world={<>
        <Camera3D keys={camKeys(p, A)} seed="v3121-loop" drift={0.004} />
        <Focus at={f < turning ? W([80, 12, 4.6], HOOK_C) : W([73, 18.5, 2.6], HOOK_C)} range={f < turning ? 3 : 0.8} />
      </>}>
      <Bagger hit={[wheelW, turning]} f={f} wheel={wheel} t={f} stream={1} streamSize={0.9} streamN={60} travel={f * 0.17} lit={f >= lifts && f < turning + 6 ? rising : -1} litK={k01(f, lifts, 8) * (1 - k01(f, turning, 10))} teeth={0.7 * pulse(f, wheelW, 10)} />
      {f >= wheelW && <SoilBurst at={BITE_AT} t={f - wheelW} n={30} size={0.6} dir={[-0.7, 1.5, 0.3]} seed={61} />}
      <SoilBurst at={BITE_AT} t={since} n={14} size={0.45} dir={[-0.6, 1.2, 0.3]} seed={62} />
    </MineStage>
  );
};
export default Loop;
