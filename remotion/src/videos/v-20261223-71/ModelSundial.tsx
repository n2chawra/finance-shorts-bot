// Turntable: the small brass garden sundial on its stone pedestal (the "palm-sized" sundial beside the Samrat
// Yantra), whole from four sides, then close on the dial's style and hour lines, and on the carved pedestal.
import React from "react";
import { ModelTurntable } from "../../three/daylight/turntable";
import { BrassSundial } from "../../three/daylight/sundial";

const ModelSundial: React.FC = () => (
  <ModelTurntable size={[0.8, 1.15, 0.8]}
    close={[{ look: [0, 1.03, 0.02], from: [0.32, 1.32, 0.38] }, { look: [0, 0.55, 0], from: [0.55, 0.75, 0.75] }]}>
    <BrassSundial />
  </ModelTurntable>
);
export default ModelSundial;
