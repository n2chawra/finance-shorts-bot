// Turntable: the WAP-7 electric locomotive with its Kavach equipment, standing on a short length of broad-gauge track
// with the No. 2 end's pantograph raised. Whole from four sides (frames 0-3), then two close-ups: the No. 1 end low
// down (the leading bogie with its wheels, axle boxes, coil springs, brake blocks clamped and the traction motor, the
// Kavach RFID reader under the underframe, the pilot, buffers, coupler and hoses); and the No. 1 cab from above (the
// Kavach UHF antenna on the cab roof, the horns, the twin headlight, the framed windscreens and wipers, the pantograph).
import React from "react";
import { useCurrentFrame } from "remotion";
import { ModelTurntable } from "../../three/daylight/turntable";
import type { V3 } from "../../three/daylight/stage";
import { Rails } from "../../three/daylight/vandebharat";
import { KL, READER_AT, ROOF_ANTENNA_AT, Wap7 } from "../../three/daylight/kavachloco";

const close1 = { look: [READER_AT[0] - 1.3, 0.72, 0] as V3, from: [READER_AT[0] + 2.7, 0.5, 6.3] as V3 };
const close2 = { look: [ROOF_ANTENNA_AT[0] + 0.4, 3.95, 0.2] as V3, from: [ROOF_ANTENNA_AT[0] + 5.6, 6.6, 5.6] as V3 };

const ModelLoco: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <ModelTurntable size={[2 * KL.coupler, KL.wire, KL.width]} close={[close1, close2]}>
      <Rails z={0} x0={-14} x1={14} />
      <Wap7 x={0} roll={f * 0.37} brake={f === 4 ? 1 : 0} sparks={0} glowReader={f === 4 ? 0.7 : 0} headlight={1} panto={[0, 1]} />
    </ModelTurntable>
  );
};
export default ModelLoco;
