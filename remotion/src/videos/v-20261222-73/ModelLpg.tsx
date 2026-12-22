// Turntable: the red Indian domestic LPG cylinder the top gas ends up in (heights beat), then close on its collar
// (hand-hole, stay plate, brass valve) and on its stencil and foot ring.
import React from "react";
import { ModelTurntable } from "../../three/daylight/turntable";
import { LpgCyl } from "../../three/daylight/lpgcyl";

const ModelLpg: React.FC = () => (
  <ModelTurntable size={[0.34, 0.72, 0.34]} close={[{ look: [0, 0.645, 0.03], from: [0.13, 0.86, 0.2] }, { look: [0, 0.3, 0.14], from: [0.07, 0.36, 0.55] }]}>
    <LpgCyl />
  </ModelTurntable>
);
export default ModelLpg;
