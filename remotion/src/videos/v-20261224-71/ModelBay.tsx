// Turntable: one sector of the Motera spoked-wheel roof (outer compression ring on its leaning V columns, the radial
// upper and lower cables with their struts, the inner tension ring over the front of the upper tier, membrane, the
// concrete tier), whole from four sides, then close-ups of the inner ring's clamp node with its sockets and
// floodlights, and the outer ring's gussets where the cable sockets pin in. One kit unit = 4 m.
// The sector is turned so the side and front 3/4 views look at the outside of the ring (the Vs) a little off square.
import React from "react";
import { ModelTurntable } from "../../three/daylight/turntable";
import type { V3 } from "../../three/daylight/stage";
import { RoofSectorScaled, SECTOR_S } from "../../three/daylight/moterabay";

const TURN = 1.36;
const MID: V3 = [4.2, 0, 0];
/** a point on the sector in metres → where it stands on the turntable */
const W = (p: V3): V3 => {
  const x = p[0] * SECTOR_S - MID[0], y = p[1] * SECTOR_S, z = p[2] * SECTOR_S;
  const c = Math.cos(TURN), s = Math.sin(TURN);
  return [x * c + z * s, y, -x * s + z * c];
};

const ModelBay: React.FC = () => (
  <ModelTurntable size={[10, 10.4, 10]} at={[0, 0, 0]}
    close={[{ look: W([32.6, 36.6, 0]), from: W([25.6, 32.8, 8.8]) }, { look: W([2.9, 39.4, 0]), from: W([9.2, 37.2, 4.2]) }]}>
    <group rotation-y={TURN}>
      <RoofSectorScaled at={[-MID[0], 0, 0]} tension={1} neighbours={2} membrane={0.85} />
    </group>
  </ModelTurntable>
);
export default ModelBay;
