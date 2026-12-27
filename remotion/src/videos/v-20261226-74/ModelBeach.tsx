// Turntable: the Alang ship-breaking beach on the Gulf of Khambhat. The brown mud flat at a half-falling tide (the
// sea's edge with foam part way down the flat), the yard wall with its gates and plot boards, sheds, plate stacks and a
// mobile crane behind; a row of beached ships at different stages of breaking (one whole, the rest cut back from the
// bow to show frames and holds), shore winches with wire ropes, cut pieces on the mud, workers cutting with gas
// torches; the coast and more ships running into the haze. The hero ship's plot (x = 0) is shown with a stand-in hull.
// Two close-ups: the hero plot's winch hauling a cut block up the beach on its wire; a gang cutting a beached ship's
// side with torches, hoses and cylinders.
import React from "react";
import { useCurrentFrame } from "remotion";
import { ModelTurntable } from "../../three/daylight/turntable";
import { AlangBeach, BEACH_SPOTS, BeachLight, BeachScale, ab } from "../../three/daylight/alangbeach";
import type { V3 } from "../../three/daylight/stage";

const K = BEACH_SPOTS.sideCut, N = BEACH_SPOTS.sideNormal;
const close1 = { look: ab([-16, 2.2, -182]), from: ab([7, 7.5, -176]) };
const close2 = { look: ab([K[0], K[1] + 0.3, K[2] - 1.5]), from: ab([K[0] + N[0] * 11, K[1] + 2.6, K[2] + N[2] * 11 + 8.5]) as V3 };

const ModelBeach: React.FC = () => {
  const f = useCurrentFrame();
  const t = 60 + f * 7;
  return (
    <ModelTurntable size={ab([380, 40, 290])} at={ab([0, -9, -95])} ground="#5e5244" close={[close1, close2]}>
      <BeachLight density={0.0022} />
      <BeachScale>
        <AlangBeach t={t} tide={0.42} cutting={1} pull={0.85} heroShip />
      </BeachScale>
    </ModelTurntable>
  );
};
export default ModelBeach;
