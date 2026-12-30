// Turntable: Dudhsagar Falls with the Braganza Ghat line across its lower part, framed on the falls and the bridge
// (the Ghats run on to the horizon all round, so no edge of the set shows), whole from four sides (frames 0-3), then
// two close-ups: the track on the viaduct (ballast, sleepers, rails, guard rails, parapets) with the viewing ledge to
// the west and the falls and its spray cloud behind; and the tunnel mouth east of the bridge with the line running
// into it past the retaining wall.
import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { ModelTurntable } from "../../three/daylight/turntable";
import type { V3 } from "../../three/daylight/stage";
import { DudhsagarScale, DudhsagarSet, ds, trackPoint } from "../../three/daylight/dudhsagar";

/** from over the valley, south-west: the viewing ledge with its railing and visitors in front, the track running out
 * along the bridge's deck between its parapets, the lowest tier, its pool and the spray behind */
const close1 = { look: ds([-47.4, 102.4, 51.1]), from: ds(trackPoint(-170, -110, 55)) };
/** the tunnel portal from the line's valley side, west of it */
const close2 = { look: ds(trackPoint(100, 0, 4)), from: ds(trackPoint(64, -16, 13)) };
/** framed on the bridge and the lower tiers (the lip runs out of the top); the stage's ground sits under the hills */
const SIZE: V3 = ds([160, 220, 160]);
const AT: V3 = ds([0, -10, 40]);

const ModelFalls: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <ModelTurntable size={SIZE} at={AT} ground="#3f5a2c" close={[close1, close2]}>
      <DudhsagarScale>
        <DudhsagarSet t={2.4 + f / fps} mist={1} />
      </DudhsagarScale>
    </ModelTurntable>
  );
};
export default ModelFalls;
