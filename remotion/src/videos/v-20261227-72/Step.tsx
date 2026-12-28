// Step: "इतनी, कि हर कदम पर पत्थर ज़रा-सा ही उठता, और हाथी उसे थाम लेते।"
// On the long ramp near its top, the tower's open top course ahead. Close, low beside the near tusker's front foot as it
// swings forward and, on "कदम", presses into the packed earth (a puff of dust, the tread timbers under it). "ज़रा-सा":
// the camera swings round behind the foot to look back along the ropes: the stone moves one step forward and the
// ground under it is only a little higher. "उठता": up and back, medium: step by step the stone climbs, the tower top
// coming nearer up the ramp. "थाम": wide: the haul stops, the ropes go still and taut, the elephants hold the stone
// easily on the gentle slope; nothing slips.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import {
  addV, camPath, CK, DONE, ELEPHANT_STRIDE, gp, HaulTeam, k01, LONG_L, MAN_STRIDE, Plain, Puff, rw, shapeOf, SiteRamp, SiteWorld, smooth, TOP, Vimana,
} from "./siteset";

const S = shapeOf(LONG_L, TOP);
const S0 = LONG_L - 120;

const Step: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t, end = m.end;
  const kad = m.at("कदम", 25);
  const zra = Math.max(m.at("ज़रा-सा", 49), kad + 10);
  const uth = Math.max(m.at("उठता", 65), zra + 8);
  const tham = Math.max(m.at("थाम", 97), uth + 12);
  // the haul moves a stride at a time (each step a surge, then a breath), and stops on "थाम"
  const strideF = 22;
  const going = Math.min(f, tham);
  const steps = going / strideF;
  const surge = Math.floor(steps) + smooth(0, 0.7, steps - Math.floor(steps));
  const sx = S0 + surge * ELEPHANT_STRIDE;
  // the near tusker's front foot lands on "कदम": its stride phase is set so the plant falls on that frame
  const atKad = S0 + (Math.floor(kad / strideF) + smooth(0, 0.7, kad / strideF - Math.floor(kad / strideF))) * ELEPHANT_STRIDE;
  const phase0 = 0.88 - (atKad - S0) / ELEPHANT_STRIDE;
  const ewalk = (sx - S0) / ELEPHANT_STRIDE + phase0;
  const walk = sx / MAN_STRIDE;
  const hold = k01(f, tham, 10);
  const pull = 0.8 - 0.15 * hold;
  // the near (z +) tusker stands at sx + 26.9 (here: where it is on "कदम"); its front foot lands 1.5 m ahead of its middle
  const ex = atKad + 26.9;
  const g = (x: number, y: number, z: number) => rw(S, addV(gp(S, x), [0, y, z]));
  const cam = camPath(f, [
    CK(0, g(ex + 2.6, 1.5, 10), g(ex + 1.2, 0.9, 2.7), 40),
    CK(zra, g(ex - 3, 3.4, 9.5), g(S0 + 3, 2.4, 0.8), 40, 14),
    CK(uth, g(S0 - 7, 7.5, 14), g(S0 + 20, 3.5, 0), 40, 18),
    CK(tham, g(S0 - 16, 12.5, 23), g(S0 + 24, 3, 0), 42, 20),
  ], 16, 0, end);
  const footAt = gp(S, ex + 1.53, 2.72);
  return (
    <SiteWorld f={f} pose={cam}>
      <Plain huts />
      <Vimana built={DONE} court={false} />
      <SiteRamp s={S}>
        <HaulTeam s={S} at={sx} f={f} walk={walk} ewalk={ewalk} pull={pull} rows={9} slack={0} />
        {/* the foot's dust as it presses in on "कदम" */}
        <Puff at={footAt} f={f} hit={kad} r={0.9} seed="stp" len={26} />
      </SiteRamp>
    </SiteWorld>
  );
};
export default Step;
