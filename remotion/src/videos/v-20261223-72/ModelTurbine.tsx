// Turntable: the Francis turbine unit without its cavern, whole from four sides, then close-ups of the runner and
// wicket gates through the opened casing, and the generator's ribs and top bracket.
import React from "react";
import { useCurrentFrame } from "remotion";
import { ModelTurntable } from "../../three/daylight/turntable";
import { FrancisUnit } from "../../three/daylight/tehri";

const ModelTurbine: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <ModelTurntable size={[30, 34, 34]} at={[0, -15, -4]}
      close={[{ look: [13, 10.4, -12], from: [17.5, 13.2, -5.5] }, { look: [0, 9, -10], from: [10, 14, 10] }]}>
      <FrancisUnit spin={0.4} open={0.7} cut={1} cavern />
    </ModelTurntable>
  );
};
export default ModelTurbine;
