// Turntable: the new Pamban rail bridge's vertical lift section over the Palk Strait, the 72.5 m span part-raised
// (45% of its 17 m rise) so both towers, the ropes and the gap over the sea read. Close-ups: a tower top from the
// south-east (machine room cabin with its windows, AC units and red aviation lights, the grooved sheaves in their side
// plates with the four-rope bundles running over them, the ladder cage); then from inside the raised span looking along its
// track at the Rameswaram tower (steel sleepers, rails and guard rails, walkways, the end portal and sway bracing,
// gussets and bolts, the lifting girders and the rope bundles rising to the sheaves, the fixed track on the pier below).
import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { ModelTurntable } from "../../three/daylight/turntable";
import { PambanLift, PB } from "../../three/daylight/pamban";

const ModelLiftSpan: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <ModelTurntable size={PB.size} at={PB.centre} ground="#174b58"
      close={[{ look: [37.6, 35.6, 4.2], from: [21, 42.5, 25] }, { look: [36.2, 18.5, 3.2], from: [24.5, 27, 15.5] }]}>
      <PambanLift lift={0.45} t={2 + f / fps} />
    </ModelTurntable>
  );
};
export default ModelLiftSpan;
