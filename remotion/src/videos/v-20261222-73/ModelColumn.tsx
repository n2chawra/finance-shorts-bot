// Turntable: the Jamnagar crude distillation column, closed (frames 0-3), then two close-ups: the cut-open trays with
// their bubble caps and liquid, and a side draw nozzle with its platform, ladder and manway.
import React from "react";
import { useCurrentFrame } from "remotion";
import { ModelTurntable } from "../../three/daylight/turntable";
import { CrudeColumn, COL } from "../../three/daylight/refinery";

const ModelColumn: React.FC = () => {
  const f = useCurrentFrame();
  const open = f === 4 ? 1 : 0.45;
  return (
    <ModelTurntable size={[12, COL.top + 6, 12]} close={[{ look: [0, 30.5, 0], from: [3.5, 33.5, 10.5] }, { look: [4.4, 43.2, 0], from: [9.5, 44.5, 7.5] }]}>
      <CrudeColumn t={40} cut={open} heat={0.7} pool={1} level={() => 1} bubble={() => 1} flows={f >= 4 ? { naphtha: 1, kero: 1, diesel: 1 } : {}} />
    </ModelTurntable>
  );
};
export default ModelColumn;
