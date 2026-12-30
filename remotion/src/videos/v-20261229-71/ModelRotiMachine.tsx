// Turntable: the langar's automatic chapati line running, two of the oven's three doors lifted so the tiers, the blue
// burner rows and the flips show (the first stays shut to show its window and ribs), rotis ballooning in the puffing zone.
// Close-ups: the sheeter (rollers, gear train, chain, motor, the floury sheet, the cutter's dies, the lattice lifting onto the
// return belt), then inside the oven's far end where a roti tips round the flip guide over the burners on their LPG header.
import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { ModelTurntable } from "../../three/daylight/turntable";
import { RotiLine, RL } from "../../three/daylight/rotiline";

const ModelRotiMachine: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <ModelTurntable size={RL.size} at={RL.centre}
      close={[{ look: [-2.75, 1.08, 0.3], from: [-1.9, 1.5, 2.45] }, { look: [2.02, 1.08, 0.0], from: [1.42, 1.22, 1.38] }]}>
      <RotiLine t={2 + f / fps} cut={1} doors={[0, 1, 1]} puff={1} />
    </ModelTurntable>
  );
};
export default ModelRotiMachine;
