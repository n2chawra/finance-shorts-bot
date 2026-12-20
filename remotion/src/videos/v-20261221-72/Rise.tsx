// Rise: "हर बार, फ़ॉस्फ़ोरस ऊपर आकर ढीली ज़ंग को कसकर जोड़ देता है।"
// The whole slice, the pillar model behind it: "हर": a wet-then-dry flash passes over its top; "फ़ॉस्फ़ोरस": the big
// green specks start drifting up; "ऊपर": one push in as they gather under the skin among loose rust grains; "कसकर":
// the grains snap together into one thin dark layer with a flash, and the camera holds.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { DenseLayer, IronSlice, WaterOnTop } from "../../three/daylight/pillar";
import { Punch } from "../../three/daylight/howrah";
import { Placed, camAt, k01 } from "./props";

const W = 1.5, D = 0.9, H = 1.6;

const Rise: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const har = m.at("हर", 2);
  const phos = m.at("फ़ॉस्फ़ोरस", 20);
  const upar = m.at("ऊपर", 45);
  const kaskar = m.at("कसकर", 85);
  const flash = Math.max(0, 1 - Math.abs(f - har - 8) / 9);
  const pose = camAt(f, [
    { at: 0, pos: [0.3, 2.1, 5.8], look: [0, 1.45, 0], fov: 40 },
    { at: upar - 4, pos: [0.2, 2.15, 4.3], look: [0, 1.6, 0], fov: 40 },
  ], 36);
  return (
    <Placed where="mid" f={f} pose={pose}>
      <IronSlice w={W} h={H} d={D} specks={46} speck={1.7} rise={k01(f, phos, Math.max(20, upar - phos + 10))} lit={0.6} t={f} seed="pillar" slag={22} />
      <WaterOnTop at={[0, H, 0]} w={W} d={D} t={f} k={flash} />
      <Punch f={f} hit={kaskar} at={[0, H, 0]} amt={0.1}>
        <DenseLayer at={[0, H, 0]} w={W} d={D} k={0.25 + 0.75 * k01(f, kaskar - 4, 12)} thick={0.09} glowK={k01(f, kaskar, 6) * (1 - k01(f, kaskar + 14, 12))} />
      </Punch>
    </Placed>
  );
};
export default Rise;
