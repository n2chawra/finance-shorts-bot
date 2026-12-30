// Turntable (framed on the jumbo itself, so the rock block is cropped): the three-boom drilling jumbo at a hard-rock face in a NATM tunnel, the tunnel cut along its centreline so the
// jumbo shows inside; two thirds of the round drilled, the sprayed concrete coming forward over the mesh and bolts.
// Close-ups: the booms at the face (feeds, drifters, spinning rods, stingers, the drill pattern and its paint marks), then
// the support zone (bolt plates on the mesh, the shotcrete's front edge and the nozzle spraying it).
import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { ModelTurntable } from "../../three/daylight/turntable";
import { DrillJumbo } from "../../three/daylight/jumbo";

const ModelDrillJumbo: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <ModelTurntable size={[13.5, 4.6, 4.2]} at={[-10.6, 0, 0]}
      close={[{ look: [-2.4, 3.3, 0.0], from: [-8.2, 4.1, 3.6] }, { look: [-5.8, 4.6, -3.9], from: [-3.2, 4.2, -0.7] }]}>
      <DrillJumbo t={3 + f / fps} drill={0.66} spray={0.92} />
    </ModelTurntable>
  );
};
export default ModelDrillJumbo;
