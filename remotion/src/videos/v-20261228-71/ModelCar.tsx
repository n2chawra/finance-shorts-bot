// Turntable: the red Indian-street hatchback (hatchback.tsx) on a dusty street. Frames 0-3: whole, from four sides
// (front 3/4 with the bullet hole low on the right sill and petrol dripping into a puddle; side; rear 3/4 cut open so
// the tank under the rear seat shows; from above). Close-up 1: the cut-open rear: the steel tank on its straps under
// the rear seat, the filler pipe from the flap down to it, the hole in its side, the stream and the puddle, the rear
// wheel, spring, shock and twist beam. Close-up 2: the front corner: headlamp, grille, bumper, fog lamp, mirror, the
// 5-spoke alloy with its disc and caliper, the tyre's tread.
import React from "react";
import { useCurrentFrame } from "remotion";
import { ModelTurntable } from "../../three/daylight/turntable";
import { Hatchback, HATCH_SIZE } from "../../three/daylight/hatchback";

const close1 = { look: [-0.98, 0.33, 0.1] as [number, number, number], from: [-0.6, 0.98, 2.5] as [number, number, number] };
const close2 = { look: [1.42, 0.58, 0.62] as [number, number, number], from: [3.15, 1.0, 2.05] as [number, number, number] };

const ModelCar: React.FC = () => {
  const f = useCurrentFrame();
  const cut = f === 2 || f === 4 ? 1 : 0;
  return (
    <ModelTurntable size={HATCH_SIZE} ground="#a3947c" close={[close1, close2]}>
      <Hatchback cut={cut} hole={0.6} frame={f * 7} />
    </ModelTurntable>
  );
};
export default ModelCar;
