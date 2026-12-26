// Turntable: the Kedarnath temple on its platform with the courtyard paving and the Nandi, drawn at a quarter scale
// (the daylight stage's range). Whole from four sides (frames 0-3), then two close-ups: the entrance (the open canopy
// on its four pillars with the copper roof, bells and the big bell, the carved door in its brass frame with marigold
// garlands, the triangular stone gable with its figure niches and round window, the steps, the trident and the Nandi);
// and the sanctum's near side wall opened up (`see`) to show the next leaf of large slabs in courses, one slab lit,
// under the tiered shikhara. Light snow traces on the ledges.
import React from "react";
import { useCurrentFrame } from "remotion";
import { ModelTurntable } from "../../three/daylight/turntable";
import type { V3 } from "../../three/daylight/stage";
import { KedarnathTemple, KT } from "../../three/daylight/kedarnath";

const S = 0.25;
const X0 = KT.platform.x0, X1 = KT.nandiX + 2;
const CX = (X0 + X1) / 2;
const w = (p: V3): V3 => [(p[0] - CX) * S, p[1] * S, p[2] * S];

const close1 = { look: w([KT.doorX + 1.5, 5.2, 0]), from: w([KT.doorX + 19, 9.5, 13]) };
const wallMid: V3 = [(KT.sanctum.x0 + KT.sanctum.x1) / 2, 6.2, KT.sanctum.z];
const close2 = { look: w(wallMid), from: w([wallMid[0] + 11, 10.5, wallMid[2] + 24]) };

const ModelTemple: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <ModelTurntable size={[(X1 - X0) * S, KT.height * S, 2 * KT.platform.z * S]} ground="#7d7a74" close={[close1, close2]}>
      <group scale={S} position={[-CX * S, 0, 0]}>
        <KedarnathTemple see={f === 5 ? 1 : 0} lit={f === 5 ? 1 : 0} snow={0.14} />
      </group>
    </ModelTurntable>
  );
};
export default ModelTemple;
