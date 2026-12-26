// Turntable: the Mixshield slurry TBM with two back-up gantries, drawn at a fifth of its size (the daylight stage's
// range). Whole from four sides (frames 0-3; the side and top views cut open along its length with the chambers full
// of slurry and the erector placing the fourth segment of a ring), then two close-ups: the cutterhead's face (spokes,
// back-loaded disc cutters in their saddles, scrapers along the slots, gauge cutters and bucket lips on the rim, the
// hard-faced wear plates) and the cut-open front (excavation chamber with the stone crusher and the suction intake,
// the submerged wall, the air cushion with its slurry level and gauge, the pressure bulkhead and the man-lock).
import React from "react";
import { useCurrentFrame } from "remotion";
import { ModelTurntable } from "../../three/daylight/turntable";
import type { V3 } from "../../three/daylight/stage";
import { Mixshield, MIXSHIELD, MIXSHIELD_SIZE, mixshieldBack } from "../../three/daylight/mixshield";

const S = 0.2;
const G = 2;
const X1 = 0.6, X0 = mixshieldBack(G);
const CX = (X0 + X1) / 2;
const A = MIXSHIELD.axis;
const w = (p: V3): V3 => [(p[0] - CX) * S, p[1] * S, p[2] * S];
const size = MIXSHIELD_SIZE(G).map((v) => v * S) as V3;

const close1 = { look: w([0.2, A + 2.6, 2.6]), from: w([10.5, A + 6.5, 14.5]) };
const close2 = { look: w([-5.6, A - 0.6, -1.2]), from: w([-5.0, A + 0.6, 28]) };

const ModelMixshield: React.FC = () => {
  const f = useCurrentFrame();
  const open = f === 1 || f === 3 || f === 5;
  return (
    <ModelTurntable size={size} ground="#837f76" close={[close1, close2]}>
      <group scale={S} position={[-CX * S, 0, 0]}>
        <Mixshield spin={0.12} cut={open ? 1 : 0} slurry={open ? 1 : 0} push={0.55} ringsBuilt={7} erector={0.55} reach={0.5} holding={1} crush={0.4} gantries={G} t={1.2} />
      </group>
    </ModelTurntable>
  );
};
export default ModelMixshield;
