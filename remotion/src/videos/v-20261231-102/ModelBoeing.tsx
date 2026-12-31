// Turntable: Air Canada's Boeing 767-200 C-GAUN, the "Gimli Glider", in its 1983 paint, gear down on the ramp, the ram air
// turbine swung down and turning slowly, the fans still. Close-ups: the nose and the six cockpit panes, then the belly
// under the right wing root with the main gear bogie and the ram air turbine out of its hatch.
import React from "react";
import { useCurrentFrame } from "remotion";
import { ModelTurntable } from "../../three/daylight/turntable";
import { B767, Boeing767 } from "../../three/daylight/b767";

const ModelBoeing: React.FC = () => {
  const f = useCurrentFrame();
  const [cx, cy] = B767.cockpit;
  const [rx, ry, rz] = B767.ratAt;
  return (
    <ModelTurntable size={[B767.len, B767.height, B767.span]} ground="#8f8c84"
      close={[
        { look: [cx - 0.6, cy - 0.5, 0], from: [cx + 9.5, cy + 1.2, 7.5] },
        { look: [rx - 0.8, ry + 0.4, rz + 0.6], from: [rx - 9.5, 0.9, rz + 7.5] },
      ]}>
      <Boeing767 f={f} gear={1} noseGear={1} rat={1} ratSpin={f * 0.9} flaps={0} spin={0} see={0} />
    </ModelTurntable>
  );
};
export default ModelBoeing;
