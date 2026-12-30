// Turntable: the BRO rotary snow cutter at work on a cleared road beside a snow wall taller than the truck, its augers
// turning, the chute throwing snow high over the wall. Close-ups: the cutter's mouth (the two rows of spiral augers with
// their teeth, the impeller in its drum, the striped side plates, skids and chain case), then the chute's slewing ring and
// deflector over the cab's beacons, mirror and wipers.
import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { ModelTurntable } from "../../three/daylight/turntable";
import { SnowCutter, SC } from "../../three/daylight/snowcutter";

const ModelSnowCutter: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <ModelTurntable size={SC.size} at={SC.centre} ground="#e6ebf0"
      close={[{ look: [2.9, 1.05, 0.0], from: [6.3, 1.3, 0.85] }, { look: [2.6, 3.3, -0.4], from: [5.3, 4.4, 2.7] }]}>
      <SnowCutter t={2 + f / fps} wall="side" />
    </ModelTurntable>
  );
};
export default ModelSnowCutter;
