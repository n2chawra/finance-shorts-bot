// Loop: "हर हिस्से की अपनी गर्मी है। तो अब समझे, कि"
// Back in the snowy valley: "हर": the train comes on down the line; "हिस्से": its skin goes see-through and the
// windscreen, tank and brake heaters glow warm inside; "गर्मी": the glow fades, white and blue again; "समझे": the
// camera pulls back as it runs through the snow; "कि": it settles on the first frame's view.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Punch } from "../../three/daylight/howrah";
import { motion } from "../../flat/kit";
import { AXLE_Y, VandeBharat, vbCoachX, VBX } from "../../three/daylight/vandebharat";
import type { V3 } from "../../three/daylight/stage";
import { SnowSpray, WarmGlow } from "../../three/daylight/kashmir";
import { Cam, FIRST, HOOK_X, k01, ride, V, World } from "./props";

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const each = m.at("हिस्से", 14);
  const warmth = m.at("गर्मी", 34);
  const got = m.at("समझे", 50);
  const that = m.at("कि", 66);
  // the train's head reaches the hook's start on "कि", so the last frame is the first one
  const head = HOOK_X + V * (f - that);
  const z = VBX.vbZ;
  const pose = ride(f, [
    { at: 0, pos: [-14, 5.5, 13], look: [-14, 2.2, z], fov: 42 },
    { at: each, pos: [-12, 6.5, 15], look: [-14, 2.0, z], fov: 42 },
    { at: got, pos: [24, 4.8, 11], look: [-6, 2.6, z], fov: 42 },
    { ...FIRST, at: that },
  ], head, 18);
  const see = k01(f, each, 10) * (1 - k01(f, warmth + 6, 14));
  const pts: V3[] = [
    [head - VBX.noseLen + 3.4, 3.8, z],
    ...[0, 1, 2].map((i): V3 => [vbCoachX(head, i) + 1, 0.62, z]),
    ...[0, 1, 2].map((i): V3 => [vbCoachX(head, i) + VBX.bogieAt - VBX.axleAt, AXLE_Y, z + 1]),
  ];
  return (
    <World f={f} look={pose.look} cam={pose.pos}>
      <Cam pose={pose} />
      <Punch f={f} hit={each} at={[head, 0, z]} amt={0.02}><VandeBharat head={head} roll={head} n={6} t={f} see={0.45 * see} /></Punch>
      <WarmGlow pts={pts} k={see} r={0.55} />
      <SnowSpray from={[head - 0.2, 0.5, z]} dir={[1.2, 0.8, 0.9]} t={f} on={[0, 400]} spread={0.5} speed={0.22} size={0.06} seed="nose2" />
    </World>
  );
};
export default Loop;
