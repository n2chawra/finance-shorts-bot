// Turntable: INS Kalvari (Scorpene class), single hull, at 0.3 scale. Frames 0 and 2 show the whole outside (bow
// three-quarter with the bow planes, the casing, sail and masts; stern three-quarter with the cruciform fins, the
// seven-blade propeller, the draft marks). Frames 1 and 3 show the near half cut away along the length: the thick
// pressure hull in section with its ring frames and the dry, lit crew decks (bunks, control room, mess, batteries,
// diesels, motor), the dished end bulkheads and the four end ballast tanks; in frame 1 the tanks are being blown
// (air beads in the pipes from the HP bottles, bubbles out of the flood openings, trim water forward), in frame 3 they
// flood with the vents open and spraying. Close-ups: the sail (bridge windows, masts, limber holes), and the cut
// bow from low down (the cut stops at x 27, the tank divider): flood openings under the intact tank, the opened tank's water against
// the dished bulkhead, its vent pipe and open vent, the bunks inside.
import React from "react";
import { useCurrentFrame } from "remotion";
import { ModelTurntable } from "../../three/daylight/turntable";
import type { V3 } from "../../three/daylight/stage";
import { Scorpene, SC_SCALE, SC_SIZE, type ScorpeneProps } from "../../three/daylight/scorpene";

const S = SC_SCALE;
const w = (p: V3): V3 => [p[0] * S, p[1] * S, p[2] * S];

const close1 = { look: w([10.8, 9.4, 0]), from: w([23, 12.6, 13.5]) };
// low, looking slightly up at the cut bow: the flood-opening rows under the intact forward tank, the aft bow tank
// opened with its water and surface line against the dished bulkhead, its vent pipe, and the bunks inside
const close2 = { look: w([24.6, 3.0, 0]), from: w([31.2, 0.8, 18.5]) };

const PROPS: ScorpeneProps[] = [
  { masts: 0.4, prop: 0.3 },
  { cut: 1, ballast: 0.4, blow: 1, trim: 0.6, masts: 0.2, t: 1.3 },
  { masts: 0.4, prop: 0.9, planes: 0.15 },
  { cut: 1, ballast: 0.7, vents: 1, masts: 0.2, t: 0.7 },
  { masts: 0.55 },
  { cut: 0.728, ballast: 0.55, vents: 1, trim: -0.3, t: 2.1 },
];

const ModelSub: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <ModelTurntable size={[SC_SIZE[0] * S, SC_SIZE[1] * S, SC_SIZE[2] * S]} ground="#7d8288" close={[close1, close2]}>
      <group scale={S}>
        <Scorpene {...(PROPS[f] ?? PROPS[0]!)} />
      </group>
    </ModelTurntable>
  );
};
export default ModelSub;
