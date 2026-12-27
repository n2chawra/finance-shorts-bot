// Turntable: the Darjeeling Himalayan Railway B-class engine with two coaches on a straight piece of 2 ft track.
// Whole from four sides (frames 0-3, a small chimney puff), then two close-ups: the front (smokebox door with hinge
// straps and dart, chimney, headlamp, sandboxes, buffer beam with the central buffer-coupler, outside cylinder with
// valve chest and cover bolts), and the running gear from low on the side (spoked wheels with counterweights, coupling
// and connecting rods, crosshead on slide bars, valve gear, brake blocks, the cab side with its number plate).
import React from "react";
import { useCurrentFrame } from "remotion";
import { ModelTurntable } from "../../three/daylight/turntable";
import type { V3 } from "../../three/daylight/stage";
import { ToyTrack, ToyTrain, TT, toyTrainSpan } from "../../three/daylight/toytrain";

const SPAN = toyTrainSpan(2);
const LIFT = 0.3; // the ballast's depth below the rail top
const w = (p: V3): V3 => [p[0] - SPAN.mid, p[1] + LIFT, p[2]];

const close1 = { look: w([1.3, 1.35, 0.25]), from: w([6.3, 2.3, 4.1]) };
const close2 = { look: w([-0.1, 0.52, 0.5]), from: w([0.7, 0.85, 6.0]) };

const ModelToyTrain: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <ModelTurntable size={[SPAN.len, TT.chimTop + LIFT, TT.half * 2]} ground="#857d70" close={[close1, close2]}>
      <group position={[-SPAN.mid, LIFT, 0]}>
        <ToyTrack x0={SPAN.x0 - 1.2} x1={SPAN.x1 + 1.2} />
        <ToyTrain roll={0.42} puff={f < 4 ? 0.3 : 0} coaches={2} />
      </group>
    </ModelTurntable>
  );
};
export default ModelToyTrain;
