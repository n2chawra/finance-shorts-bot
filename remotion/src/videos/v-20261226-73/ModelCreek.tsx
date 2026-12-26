// Turntable: Thane creek cut open. The creek between its mangrove banks (mud flats, tide pools, flamingos, a jetty,
// three Koli fishing boats, the towers and pylons behind) with the front cut away: water, silt, marine clay, weathered
// rock and basalt, and the bored bullet-train tunnel in half section under the bed, its rings stopping short of the
// face where the Mixshield goes (left empty here). Two close-ups: the big boat on the water with its net out and the
// mangrove bank behind; the section near the face with the clay and rock layers and the rings.
import React from "react";
import { useCurrentFrame } from "remotion";
import { ModelTurntable } from "../../three/daylight/turntable";
import { CREEK, CreekScale, ThaneCreek, ck } from "../../three/daylight/thanecreek";

const close1 = { look: ck([-64, 1.6, -18]), from: ck([-38, 7.5, 10]) };
const close2 = { look: ck([CREEK.faceX - 16, CREEK.axis + 9, -4]), from: ck([CREEK.faceX - 52, CREEK.axis + 26, 58]) };

const ModelCreek: React.FC = () => {
  const f = useCurrentFrame();
  const t = 40 + f * 7;
  return (
    <ModelTurntable size={ck([340, 206, 240])} at={ck([0, CREEK.bottom, -120])} ground="#7b776c" close={[close1, close2]}>
      <CreekScale>
        <ThaneCreek t={t} seep={f === 5 ? 0.85 : 0} />
      </CreekScale>
    </ModelTurntable>
  );
};
export default ModelCreek;
