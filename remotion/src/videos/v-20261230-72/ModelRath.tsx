// Turntable: Nandighosha, the Puri Rath Yatra chariot, rolling a little with its brake log half lowered on its chains.
// Close-ups, from the front and low: the sal-wood brake log with its tread-cut rubber strips, iron straps, the four chains over their sheaves and the winch
// drum and the crew at its crank, by the front wheel; then the rear wheels down one side (spokes, felloe, iron tyre and nails, hub bands, axle bearings).
import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { ModelTurntable } from "../../three/daylight/turntable";
import { Rath, RATH } from "../../three/daylight/rath";

const ModelRath: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <ModelTurntable size={RATH.size} at={RATH.centre} ground="#b8a58a"
      close={[{ look: [4.3, 1.05, 5.1], from: [8.3, 0.35, 9.9] }, { look: [4.45, 1.25, -2.6], from: [8.9, 1.5, -5.6] }]}>
      <Rath t={1.5 + f / fps} roll={0.6 + f * 0.05} brake={0.55} />
    </ModelTurntable>
  );
};
export default ModelRath;
