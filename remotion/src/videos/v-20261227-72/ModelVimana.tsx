// Turntable: the Brihadeeswarar temple's vimana at Thanjavur, finished (built 1), on its paved court, from four sides
// (frames 0-3; its porch faces the first view), then two close-ups: the top (the octagonal capstone with its great
// kudu windows, the gilt kalasha, the Nandi pairs on the platform corners, the parapets of miniature shrines on the
// last storeys); and the foot of the south-east corner (the moulded base with its inscription band and yali frieze,
// the two-storey wall's bays, niches with deities and pilasters, the porch with its door guardians and steps).
import React from "react";
import { useCurrentFrame } from "remotion";
import { ModelTurntable } from "../../three/daylight/turntable";
import type { V3 } from "../../three/daylight/stage";
import { Vimana, VimanaScale, VIMANA_SIZE, vs } from "../../three/daylight/vimana";

const close1 = { look: vs([0, 56.8, 1.5]), from: vs([17, 61.5, 24]) };
const close2 = { look: vs([10, 5.5, 16]), from: vs([27, 8, 36]) };

const ModelVimana: React.FC = () => {
  useCurrentFrame();
  return (
    <ModelTurntable size={vs(VIMANA_SIZE)} ground="#8e8676" close={[close1, close2]}>
      <VimanaScale>
        <Vimana built={1} />
      </VimanaScale>
    </ModelTurntable>
  );
};
export default ModelVimana;
