// Payoff: "अब {fact3} मीटर लंबी ट्रेन, हर वैगन पर दोगुने कंटेनर लेकर दौड़ती है।"
// High over the fields, the train (one box on each wagon) running toward the camera: "लंबी": the camera pulls up and back and the train's
// length unrolls across the plain into the haze; "वैगन": it skims down and rides beside the wagons, one box on each,
// a lineside board with the train's length sliding by; "दोगुने": wagon after wagon, from the front back, the second
// box drops on with a bump; "दौड़ती": the camera lifts away as the train speeds on under the high wire.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Punch } from "../../three/daylight/howrah";
import { motion } from "../../flat/kit";
import { ContainerTrain } from "../../three/daylight/freight";
import { SiteBoard } from "../../three/daylight/viaduct";
import { Cam, camAt, HIGH_WIRE, k01, wagonX, World } from "./props";

type Params = { fig?: { len?: string } };

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const len = (p.beat.params as Params).fig?.len ?? "";
  const lambi = m.at("लंबी", 54);
  const wagon = m.at("वैगन", 85);
  const dogune = m.at("दोगुने", 113);
  const daudti = m.at("दौड़ती", 149);
  const headAt = (t: number) => 120 + t * 0.22 + Math.max(0, t - daudti) * 0.12;
  const head = headAt(f);
  const bx = headAt(wagon) - 30;
  const pose = camAt(f, [
    { at: 0, pos: [head + 28, 30, 46], look: [head - 60, 2, 0], fov: 50 },
    { at: lambi, pos: [head + 30, 26, 40], look: [head - 70, 1, 0], fov: 48 },
    { at: wagon - 4, pos: [head - 14, 11.5, 15], look: [head - 46, 3.8, 0], fov: 50 },
    { at: daudti, pos: [head + 12, 12, 24], look: [head - 26, 3.5, 0], fov: 48 },
  ], 22);
  const n = 22;
  const drop = (i: number) => k01(f, dogune - 6 + i * 3, 9);
  return (
    <World f={f + 1000} look={pose.look} wire={HIGH_WIRE} shadowBox={90} thick={0.12} every={45}>
      <Cam pose={pose} />
      <Punch f={f} hit={dogune + 4} at={[head - 40, 3, 0]} amt={0.01}>
        <ContainerTrain head={head} roll={head} n={n} wire={HIGH_WIRE} up={1} long power={0.6} drop={drop} />
      </Punch>
      {/* the board's centre sits 1 m above its own half-height: the whole face clear of the ground */}
      <SiteBoard at={[bx, 6.5 * 0.625 / 2 + 1.0, 7.5]} label="TRAIN LENGTH" text={`${len} m`} k={k01(f, wagon - 8, 12)} yaw={0.9} w={6.5} />
      {/* the far end of the train, beyond the frame's fog */}
      <ContainerTrain head={wagonX(head, n) + 20.6 + 1.1} from={n} n={14} roll={head} wire={HIGH_WIRE} up={0} drop={drop} />
    </World>
  );
};
export default Payoff;
