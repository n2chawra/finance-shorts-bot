// Turntable: the locomotive cab with the Kavach screen, cut away (no roof, no right-hand wall) so the desk, the
// driver and the onboard unit read from outside. Whole from four sides (frames 0-3), then two close-ups: the Kavach
// screen with the braking curve and the train's dot, the speed indicator, the pressure gauges and the button row;
// and the A9 brake stand in the driver's hand with the brake valve under the desk and the command cable glowing.
import React from "react";
import { useCurrentFrame } from "remotion";
import { ModelTurntable } from "../../three/daylight/turntable";
import type { V3 } from "../../three/daylight/stage";
import { KavachCab, KAVACH_SCREEN, KAVACH_SCREEN_NORMAL, KAVACH_VALVE, a9Knob } from "../../three/daylight/kavachcab";

const N = KAVACH_SCREEN_NORMAL;
const S = KAVACH_SCREEN;
const close1 = { look: [S[0] + 0.02, S[1] - 0.02, S[2] + 0.2] as V3, from: [S[0] + N[0] * 0.75 - 0.05, S[1] + N[1] * 0.75 + 0.05, S[2] + 0.55] as V3 };
const K = a9Knob(0.35);
const look2: V3 = [(K[0] + KAVACH_VALVE[0]) / 2, 0.62, (K[2] + KAVACH_VALVE[2]) / 2 + 0.05];
const close2 = { look: look2, from: [-0.55, 1.3, -1.3] as V3 };

const ModelCab: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <ModelTurntable size={[2.6, 2.35, 3.15]} at={[0.05, 0, 0]} ground="#8a877e" close={[close1, close2]}>
      <KavachCab open={1} f={f * 3} speed={0.62} handle={0.35} pulse={0.7} screen={1} curve={0.95} dot={0.45} alarm={0}
        hands={f === 4 ? "desk" : "drive"} glance={0.2} label="KAVACH" unitLabel="KAVACH" text="" warn="" />
    </ModelTurntable>
  );
};
export default ModelCab;
