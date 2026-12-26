// Turntable: the wayside station with the Kavach room and the lattice UHF tower (kavachstation.tsx). Whole from four
// sides (frames 0-3), then two close-ups: the Kavach room with its near wall turned see-through, the racks of station
// Kavach units lit (modules, glass doors, LEDs), the battery bank, the UPS, the cable ladder and the cable entry; and
// the tower top (the two fibreglass UHF antennas on their arms, the mast, finial and aviation light, the railed top
// platform, the caged ladder) with radio rings leaving the antennas.
import React from "react";
import { useCurrentFrame } from "remotion";
import { ModelTurntable } from "../../three/daylight/turntable";
import type { V3 } from "../../three/daylight/stage";
import { ANTENNA_TOP, KavachStation, KS, RACKS_AT } from "../../three/daylight/kavachstation";

const X0 = KS.px0, X1 = KS.fx1, Z0 = KS.backZ, Z1 = KS.trackZ + 1.8;
const SIZE: V3 = [X1 - X0, KS.mastTop + 1.4, Z1 - Z0];
const AT: V3 = [(X0 + X1) / 2, 0, (Z0 + Z1) / 2];
const close1 = { look: RACKS_AT, from: [RACKS_AT[0] + 3.0, RACKS_AT[1] + 1.2, KS.rz1 + 5.2] as V3 };
const look2: V3 = [ANTENNA_TOP[0], ANTENNA_TOP[1] - 1.6, ANTENNA_TOP[2]];
const close2 = { look: look2, from: [look2[0] + 5.5, look2[1] + 1.2, look2[2] + 8] as V3 };

const ModelStation: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <ModelTurntable size={SIZE} at={AT} close={[close1, close2]}>
      <KavachStation name="स्टेशन" roomOpen={f === 4 ? 1 : 0} racks={f === 4 ? 1 : 0} waves={f === 5 ? 0.7 : 0} t={f * 9} />
    </ModelTurntable>
  );
};
export default ModelStation;
