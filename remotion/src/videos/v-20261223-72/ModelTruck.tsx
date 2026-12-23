// Turntable: the mining dump truck, loaded, then close-ups of its front (grille, lights, ladder, cab) and the dual rear
// wheels under the raised body.
import React from "react";
import { useCurrentFrame } from "remotion";
import { ModelTurntable } from "../../three/daylight/turntable";
import { DumpTruck } from "../../three/daylight/tehri";

const ModelTruck: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <ModelTurntable size={[11, 6, 6]} close={[{ look: [4, 2.6, 0.5], from: [10, 4.5, 5] }, { look: [0.4, 2.6, 1.2], from: [2.2, 2.2, 7.2] }]}>
      <DumpTruck tip={f === 5 ? 0.6 : 0} load={1} />
    </ModelTurntable>
  );
};
export default ModelTruck;
