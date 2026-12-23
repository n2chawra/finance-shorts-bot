// Turntable: the Narendra Modi Stadium, the whole bowl with its spoked-wheel cable roof, from four sides (frames 0-3),
// then two close-ups: a sector cut away to show the section (stands, back wall, V column, outer compression ring, the
// radial cables reaching 30 m out to the inner tension ring with nothing under it), and the inner edge seen from the
// field (inner ring, LED row, cables, membrane, upper tier).
import React from "react";
import { useCurrentFrame } from "remotion";
import { ModelTurntable } from "../../three/daylight/turntable";
import type { V3 } from "../../three/daylight/stage";
import { MoteraScale, MoteraStadium, MOT, motAt, ms, tAtAngle } from "../../three/daylight/motera";

const CUT = 1.0, CUT_AT = 1.25;
const A1 = CUT_AT - CUT / 2;
/** the section face at polar angle A1: its middle, and a camera out in the cut-away sector looking square at it */
const faceMid: V3 = [108 * Math.cos(A1), 27, 108 * Math.sin(A1)];
const into: V3 = [-Math.sin(A1), 0, Math.cos(A1)];
/** three-quarter on, from out in the cut-away sector and a little outside the bowl, so the V columns show both arms */
const close1 = { look: ms(faceMid), from: ms([faceMid[0] + into[0] * 95 + 80 * Math.cos(A1), 46, faceMid[2] + into[2] * 95 + 80 * Math.sin(A1)]) };
/** under the inner edge on the pavilion side, from the field */
const T2 = tAtAngle(-Math.PI / 2 + 0.35, 30);
const close2 = { look: ms(motAt(T2, 30, 40)), from: ms(motAt(T2 - 0.12, -48, 12)) };

const ModelStadium: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <ModelTurntable size={ms([2 * (MOT.A + MOT.podiumOut), 52, 2 * (MOT.B + MOT.podiumOut)])} ground="#a39a84" close={[close1, close2]}>
      <MoteraScale>
        <MoteraStadium cut={f === 4 ? CUT : 0} cutAt={CUT_AT} />
      </MoteraScale>
    </ModelTurntable>
  );
};
export default ModelStadium;
