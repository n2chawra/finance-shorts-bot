// Turntable: one lift tower of the new Pamban rail bridge, cut open, the lift span half raised (lift 0.5, the
// counterweights half way down). Close-ups: the near sheave with its eight ropes, gear ring and pinion, and the machine
// room behind it with its roof off (motors, brake, reducer, drive shaft); then the near counterweight stack in its
// guide rails, seen through the column's cut-away front face.
import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { ModelTurntable } from "../../three/daylight/turntable";
import { PambanTower, PT } from "../../three/daylight/pambantower";

const ModelTowerInside: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lift = 0.5;
  const cw = PT.counterweight(lift);
  return (
    <ModelTurntable size={PT.size} at={PT.centre} ground="#2b5d68"
      close={[
        { look: [-0.8, 35.4, 4.6], from: [10.5, 42.5, 17.5] },
        { look: [cw[0], cw[1], cw[2]], from: [5.5, cw[1] + 2.5, cw[2] + 13] },
      ]}>
      <PambanTower lift={lift} lock={0} brake={1} t={1.5 + f / fps} />
    </ModelTurntable>
  );
};
export default ModelTowerInside;
