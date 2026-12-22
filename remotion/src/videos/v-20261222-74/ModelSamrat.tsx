// Turntable: the Samrat Yantra of Jantar Mantar, Jaipur (frames 0-3), then close on a quadrant's engraved scale
// (hour, quarter and minute lines on the marble) and on the chhatri at the top of the stairs.
import React from "react";
import { ModelTurntable } from "../../three/daylight/turntable";
import { SamratYantra, scaleAt, SY, edgeAt } from "../../three/daylight/samrat";

const s = scaleAt(1, 0.9, SY.R);
const t = edgeAt(SY.H);

const ModelSamrat: React.FC = () => (
  <ModelTurntable size={[2 * SY.R + 12, SY.H + 6, 56]} at={[0, 0, -2]}
    close={[{ look: s, from: [s[0] - 3.5, s[1] + 3.2, s[2] + 3.5] }, { look: [0, SY.H + 2.5, t[2] - 1.1], from: [7, SY.H + 4.5, t[2] + 6] }]}>
    <SamratYantra />
  </ModelTurntable>
);
export default ModelSamrat;
