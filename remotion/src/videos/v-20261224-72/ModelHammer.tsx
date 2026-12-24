// Turntable: the DTH hammer and button bit at the bottom of the hole, cut away, in its rock column (stage scale 10 =
// 1 unit per 10 cm), the string lifted 45 mm off the bottom (flushing) and the hammer opened by a window; a spare
// button bit lies on the ground in front, face out, on a timber block. Whole from four sides, then close-ups of the
// spare bit's face (carbide buttons, flushing holes, grooves, flutes) and of the lower hammer through the window
// (drive sub and its thread, bit splines, retaining ring, foot valve, guide bush, the piston's stepped stem and land).
import React from "react";
import { ModelTurntable } from "../../three/daylight/turntable";
import { SpareBit, DthBottom, DTH, DTH_SCALE } from "../../three/daylight/dthhammer";

const S = DTH_SCALE;
const LIFT = -DTH.rockBottom * S; // the rock column stands on the ground
const SPARE = { x: 0.24, z: 0.5 }; // the spare bit's face centre on the ground (metres)

const ModelHammer: React.FC = () => (
  <ModelTurntable size={[0.64 * S, (DTH.pipeTop - DTH.rockBottom) * S, 0.82 * S]} at={[0.02 * S, 0, 0.1 * S]}
    close={[
      { look: [SPARE.x * S, DTH.headR * S, SPARE.z * S], from: [SPARE.x * S + 1.25, DTH.headR * S + 1.45, SPARE.z * S + 2.6] },
      { look: [0, LIFT + 0.445 * S, 0], from: [4.0, LIFT + 5.6, 7.4] },
    ]}>
    <group position={[0, LIFT, 0]}>
      <DthBottom cut={0.62} rockCut={1} piston={0.6} spin={0.3} air={1} chips={0.9} wet={0.85} t={0.7} lift={0.045} />
    </group>
    <group scale={S}><SpareBit at={[SPARE.x, SPARE.z]} spin={0.5} /></group>
  </ModelTurntable>
);
export default ModelHammer;
