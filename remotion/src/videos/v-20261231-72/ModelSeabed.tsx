// Turntable: the Mumbai High platform's foundation and wells, cut open below the Arabian Sea, its topsides' lower decks
// above the water. The water in section
// (darker with depth, light rays), the platform's eight battered jacket legs (offshore.tsx) on their mud mats, the front row cut, with the piles through them and deep
// into the layered seabed, the bottom bays' braces, anodes, the export riser and pipeline on the seabed, and the wells
// going down from the front conductors and bending away through the folded, faulted layers into the limestone reservoir under its shale cap, flowing oil, gas and water; well E
// still being drilled (the bit in its bend). Close-ups: the front-left leg base (grout collar, mud mat, the pile into the
// cut seabed); well A's bend into the reservoir with its perforations, the pore fluid and the beads rising.
import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { ModelTurntable } from "../../three/daylight/turntable";
import { MHB, MumbaiHighBed, mb } from "../../three/daylight/offshorebed";

const close1 = { look: mb([-25.5, -77.5, -1]), from: mb([-12, -69.5, 19]) };
const close2 = { look: mb([-80, -186, -1]), from: mb([-60, -174, 30]) };

const ModelSeabed: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <ModelTurntable size={MHB.size} at={MHB.centre} ground="#5f5a52" close={[close1, close2]}>
      <MumbaiHighBed t={4 + f / fps + f * 0.9} flow={1} drill={0.9} pile={1} />
    </ModelTurntable>
  );
};
export default ModelSeabed;
