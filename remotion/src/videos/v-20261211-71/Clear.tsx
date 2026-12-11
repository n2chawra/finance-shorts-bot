// Clear: "गैस खुद बेरंग है, और इसकी अपनी गंध लगभग नहीं।"
// "गैस": the yellow specks fade out and the leak becomes a faint shimmer; "बेरंग": an x-ray tint washes over the
// room and the gas shows as a blue stream from the regulator; "गंध": smell rings rise off it and die at once;
// "नहीं।": the tint drops, the kitchen looks normal while the leak goes on unseen.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Punch } from "../../three/daylight/howrah";
import { motion } from "../../flat/kit";
import { Leak, SmellRings } from "../../three/daylight/lpg";
import { Cam, camAt, k01, LEAK, REG_CLOSE, REG_MED, Room } from "./props";

const Clear: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const gas = m.at("गैस", 2);
  const colour = m.at("बेरंग", 20);
  const smell = m.at("गंध", 50);
  const none = m.at("नहीं।", 80);
  const xr = k01(f, colour, 10) * (1 - k01(f, none, 10));
  const pose = camAt(f, [
    { at: 0, ...REG_CLOSE },
    { at: colour, ...REG_MED },
    { at: smell, pos: [0.35, 1.05, 0.55], look: [-0.3, 0.72, -0.8], fov: 44 },
    { at: none, pos: [0.55, 1.2, 0.9], look: [-0.35, 0.7, -0.85], fov: 46 },
  ], 18);
  return (
    <Room f={f} look={pose.look} tint={xr}>
      <Cam pose={pose} />
      <Punch f={f} hit={colour} at={LEAK} amt={0.06}><Leak from={LEAK} t={f + 120} dir={[1, 0.1, 0.7]} fall={0.45} wisp={0.7 * (1 - k01(f, gas, 12)) + 0.15} xray={xr} specks={1 - k01(f, gas, 12)} /></Punch>
      <SmellRings at={[LEAK[0] + 0.25, LEAK[1] + 0.02, LEAK[2] + 0.2]} t={f - smell} k={k01(f, smell, 6) * (1 - k01(f, none, 8))} color="#9fc4ff" reach={0.2} />
    </Room>
  );
};
export default Clear;
