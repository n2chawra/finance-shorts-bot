// Turntable: the Thunderbirds F-16C alone, gear down, canopy closed, a seated pilot in the ejection seat inside.
// Close-ups: the gold canopy over the cockpit (seat, head box, glare shield), then the chin intake and the long radome.
import React from "react";
import { useCurrentFrame } from "remotion";
import { ModelTurntable } from "../../three/daylight/turntable";
import { F16, F16Jet } from "../../three/daylight/f16";
import { EjectSeat } from "../../three/daylight/ejection";

const ModelFalcon: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <ModelTurntable size={[F16.len, F16.height, F16.span]} ground="#8f8c84"
      close={[{ look: [2.6, 2.7, 0], from: [5.6, 4.1, 3.4] }, { look: [3.9, 1.2, 0], from: [7.6, 0.9, 3.0] }]}>
      <F16Jet f={f} gear={1}>
        <group position={[F16.cockpit, F16.hip, 0]}><EjectSeat f={f} detail /></group>
      </F16Jet>
    </ModelTurntable>
  );
};
export default ModelFalcon;
