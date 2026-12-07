// Carry: "एक विशाल क्रेन उसे उठाकर, पुल के सिरे तक लाती है।"
// Frame 0 (wide): the straddle carrier stands over the span; "क्रेन": its hooks drop onto the lugs; "उठाकर" (medium):
// the cables wind and the whole span lifts off the bed; "सिरे": it drives off on its big tyres, the span hanging under it;
// "लाती" (wide): it lowers the span onto the transporter waiting at the foot of the viaduct.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Mould, StraddleCarrier, TRANS_TOP, Transporter, VIA } from "../../three/daylight/viaduct";
import { Cam, camAt, drift, k01, Yard } from "./props";

const PARK = 72;

const Carry: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const crane = m.at("क्रेन", 16);
  const lift = m.at("उठाकर", 36);
  const end = m.at("सिरे", 64);
  const bring = m.at("लाती", 86);
  const bedLug = 0.2 + VIA.depth + 0.3;
  const truckLug = TRANS_TOP + VIA.depth + 0.3;
  const hooked = f >= crane + 12;
  const down = k01(f, crane - 4, 16);
  const up = k01(f, lift - 2, 20);
  const go = k01(f, lift + 16, bring - lift - 4);
  const set = k01(f, bring - 2, 16);
  const onTruck = set >= 1;
  const hook = !hooked ? 12 - (12 - bedLug) * down
    : onTruck ? truckLug + 4 * k01(f, bring + 16, 14)
    : bedLug + 8 * up - (bedLug + 8 - truckLug) * set;
  const cx = PARK * go;
  const pose = drift(camAt(f, [
    { at: 0, pos: [44, 28, 62], look: [8, 6, 0], fov: 44 },
    { at: lift, pos: [-8, 9, 32], look: [2, 7, 0], fov: 44 },
    { at: end, pos: [40, 14, 46], look: [cx + 14, 8, 0], fov: 44 },
    { at: bring, pos: [104, 26, 66], look: [PARK - 4, 5, 0], fov: 46 },
  ], 18), f);
  return (
    <Yard f={f}>
      <Cam pose={pose} />
      <Mould at={[0, 0, 0]} cast={hooked ? 0 : 1} open={1} girder={!hooked} />
      <StraddleCarrier x={cx} hook={hook} roll={cx} girder={hooked && !onTruck} />
      <Transporter x={PARK} y={0} roll={0} load={onTruck} />
    </Yard>
  );
};
export default Carry;
