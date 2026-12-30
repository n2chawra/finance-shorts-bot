// Loop: "Back on the ramp, the skin cooled, and the first drop fell again."
// The dawn ramp again: on "ramp" the jet rolls to a stop, heat shimmer over its skin; on "cooled" the shimmer fades and
// the skin goes black; on "drop" the camera is close as a single drop swells at a belly seam; on "fell" it falls into the
// new puddle and the camera eases to the hook's own framing, so the video runs straight back into its first frame.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import type { WordCam } from "../../three/index";
import { BBR } from "../../three/daylight/blackbirdramp";
import { motion } from "../../flat/kit";
import { Camera3D, Focus } from "../../three/index";
import { camKeys, Jet, k01, lerp, onRamp, RAMP, RampStage, slow } from "./props";

/** the animator's camera (round 6): wide as it rolls in, close under the belly for the drop, then the hook's own framing */
const CAMS: WordCam[] = [{ sec: 0, size: "wide", on: "ramp" }, { at: "drop", size: "close", on: "belly2" }, { at: "fell", size: "medium", on: "ramp" }];

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const ramp = m.at("ramp", 6);
  const cooled = m.at("cooled", 24);
  const drop = m.at("drop", 44);
  const roll = k01(f, 0, Math.max(10, ramp + 20), (x) => 1 - (1 - x) * (1 - x));
  return (
    <RampStage f={f}>
      <Camera3D keys={slow(camKeys(p, RAMP, CAMS), 30)} seed="v101-loop" />
      <Focus at={onRamp([BBR.seams[0]![0], -0.6, BBR.seams[0]![2]])} range={14} />
      <Jet f={f} at={[lerp(-14, 0, roll), onRamp([0, 0, 0])[1], 0]} gear heat={0.35 * (1 - k01(f, cooled, 22))} heatGlow={0.7} rate={2.2}
        drips={k01(f, drop, 6) * 0.3} puddle={0.05 + 0.4 * k01(f, drop, 60)} hit={[drop]} />
    </RampStage>
  );
};
export default Loop;
