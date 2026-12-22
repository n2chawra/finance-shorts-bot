// Turntable: a small brass garden sundial on a carved stone pedestal (frames 0-3), then close on its dial (style,
// hour lines, ring, compass rose) and on the pedestal's carving.
import React from "react";
import { ModelTurntable } from "../../three/daylight/turntable";
import { BrassSundial as GardenSundial } from "../../three/daylight/sundial";

const ModelSundial: React.FC = () => (
  <ModelTurntable size={[0.65, 1.1, 0.65]} close={[{ look: [0, 1.02, 0], from: [0.25, 1.35, 0.3] }, { look: [0, 0.85, 0.15], from: [0.25, 0.95, 0.7] }]}>
    <GardenSundial />
  </ModelTurntable>
);
export default ModelSundial;
