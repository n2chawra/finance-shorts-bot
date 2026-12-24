// Turntable: the Chenab Rail Bridge finished in its gorge (arch closed, stays off, deck on), from four sides (frames
// 0-3), then two close-ups of the build: the crown during closure (both arms tied back, the jacks out, the crown piece
// coming down on its slings between the working platforms), and the west springing with its skewback, the concrete
// end pier, the stay tower and the stay cables fanning out to the half-arch and back to their anchors.
import React from "react";
import { useCurrentFrame } from "remotion";
import { ModelTurntable } from "../../three/daylight/turntable";
import type { V3 } from "../../three/daylight/stage";
import { CH, ChenabBridge, ChenabGorge, ChenabScale, CHENAB, cs } from "../../three/daylight/chenab";

/** the crown from the downstream side, a little above, close enough to read the jacks */
const close1 = { look: cs([0, CHENAB.crown[1] + 2, 3]), from: cs([24, CHENAB.crown[1] + 3, 46]) };
/** the west springing, end pier, stay tower and the back-stays to their anchor blocks, from downstream */
const close2 = { look: cs([-CH.endPier - 80, 330, 0]), from: cs([-215, 300, 560]) };

const ModelChenab: React.FC = () => {
  const f = useCurrentFrame();
  const state = f === 4 ? { grow: 1, close: 0.5, stays: 1, deck: 0, jack: 1 }
    : f === 5 ? { grow: 1, close: 0, stays: 1, deck: 0, jack: 0 }
      : { grow: 1, close: 1, stays: 0, deck: 1, jack: 0 };
  const size: V3 = cs([760, 420, 260]);
  return (
    <ModelTurntable size={size} ground="#8a8577" close={[close1, close2]}>
      <ChenabScale>
        <ChenabGorge />
        <ChenabBridge {...state} />
      </ChenabScale>
    </ModelTurntable>
  );
};
export default ModelChenab;
