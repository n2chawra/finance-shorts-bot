// Turntable: the Samrat Yantra of Jantar Mantar, Jaipur, whole from four sides (frames 0-3), then two close-ups: the
// chhatri and the top of the staircase on the gnomon's edge, and the west quadrant's cut hour and minute marks.
import React from "react";
import { ModelTurntable } from "../../three/daylight/turntable";
import { SamratYantra, SY, L, edgeAt } from "../../three/daylight/samrat";
import { scaleView, thOf, HA0 } from "../../three/daylight/jaipur";

const top = edgeAt(SY.H);
const sv = scaleView(thOf(HA0), 3.2, 0.8, 0.4, 38);

const ModelSamrat: React.FC = () => (
  <ModelTurntable size={[2 * SY.R + 12, SY.H + 3, L + 12]} at={[0, -0.4, -2]}
    close={[{ look: [top[0], top[1] - 1, top[2] + 2], from: [7.5, top[1] + 2.5, top[2] + 9] }, { look: sv.look, from: sv.pos }]}>
    <SamratYantra />
  </ModelTurntable>
);
export default ModelSamrat;
