// Path: "ये पत्थर का रास्ता किनारे से {fact2} मीटर दूर, चट्टान तक जाता है।"
// The causeway's shore end: "पत्थर": close on the paving as pilgrims' feet cross it; "किनारे": wide from the sea wall, the
// entrance board paints the distance and a measuring line draws from the shore to the islet; "चट्टान": the camera flies
// out to the rock under the dargah; "जाता": the pilgrims at the far end reach the gate.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { DimensionCallout } from "../../three/Studied3";
import { EntranceBoard, PATH_Y, Pilgrims, pilgrims } from "../../three/daylight/hajiali";
import { HA, SeaSet, camFlow, k01 } from "./props";

type Params = { fig?: { dist?: string } };
const NEAR = pilgrims(14, 4, 60, "pn");
const FAR = pilgrims(10, 440, 476, "pf");

const Path: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const dist = (p.beat.params as Params).fig?.dist ?? "";
  const stone = m.at("पत्थर", 8);
  const shore = m.at("किनारे", 40);
  const rock = m.at("चट्टान", 84);
  const goes = m.at("जाता", 104);
  const text = `${dist} मीटर`;
  // close on the stones, back to the shore on "किनारे" (the board and the measured line out to the islet), then a plain
  // cut on "चट्टान" to the rock under the dargah, the camera easing in while the far pilgrims reach the gate
  const pose = camFlow(f, [
    { at: 0, pos: [-4, 7, 20], look: [10, 1.5, 0], fov: 44 },
    { at: stone, pos: [7, 2.1, 4.2], look: [12.5, 0.7, 0], fov: 40 },
    { at: shore, pos: [-30, 10, 1], look: [120, 2.5, 3.5], fov: 44, glide: 30 },
    { at: rock, pos: [456, 10, 58], look: [516, 9, -2], fov: 48, glide: 0 },
    { at: rock + 1, pos: [462, 9, 48], look: [518, 9, -2], fov: 46, glide: 40 },
  ], 24, 0.12);
  return (
    <SeaSet f={f} pose={pose} level={HA.mid + 0.1} at={f < rock ? [40, 0, 0] : [500, 0, 0]} hit={rock}>
      <Pilgrims crowd={NEAR} f={f} />
      <Pilgrims crowd={FAR} f={f} hit={goes} />
      <group position={[-4, 3.05, 4.6]} scale={0.85}>
        <EntranceBoard at={[0, 0, 0]} yaw={-1.81} label="हाजी अली दरगाह" text={text} k={k01(f, shore + 6, 14)} hit={shore + 6} f={f} />
      </group>
      <DimensionCallout a={[2, PATH_Y + 2.5, -4]} b={[HA.pathEnd, PATH_Y + 2.5, -4]} at={shore + 4} text={text} offset={[0, 9, 0]} px={64} f={f} />
    </SeaSet>
  );
};
export default Path;
