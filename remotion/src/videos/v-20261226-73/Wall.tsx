// Wall: "कटर के पीछे स्टील की दीवार, बीच का खाना घोल से भरा,"
// Inside the machine at the face, the creek's section around it; opens on Crack's last framing (medium on the cutter
// and the face, the shield whole in its half bore, the dark chamber behind under the '?' with one silver glint).
// "स्टील": the cut-away opens the shield lengthwise toward us: cutterhead, chamber, submerged wall, bulkhead in section.
// "दीवार": the camera pushes in on the steel submerged wall behind the cutter; a light runs down its cut edge as it passes.
// "खाना": the empty chamber between the cutterhead and the wall is traced in a warm line.
// "घोल": thick grey-brown slurry jets from the feed line's nozzle at the chamber's crown and fills it (and the gap to
// the clay face), the level rising and rippling under the pour; the camera eases back to medium.
import React from "react";
import { TermPin } from "../../three/daylight/termpin";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import {
  Bulge, ChamberWorld, chamberCam, chamberLevel, GapSlurry, Glint, k01, Level, Outline, Pour, Query, Shade, T0, VIEW, WallSweep,
} from "./chamber";

const Wall: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const steel = Math.max(m.at("स्टील", 27), 4);
  const deewar = Math.max(m.at("दीवार", 45), steel + 10);
  const khana = Math.max(m.at("खाना", 75), deewar + 12);
  const ghol = Math.max(m.at("घोल", 86), khana + 8);
  const pose = chamberCam(f, [
    { at: 0, ...VIEW.wallStart },
    // no close: the medium eases square on to the wall and the chamber, far enough that the cutterhead's rim stays a
    // thin edge on the right and the chamber between them is whole while it fills
    { at: deewar, look: [-2.6, 0.6, -0.5], dir: [0.05, 0.08, 1], d: 23, glide: 26 },
    { at: ghol, ...VIEW.wallEnd, glide: 26 },
  ]);
  const cut = k01(f, steel, 20);
  // the fill: the jet grows out of the nozzle on "घोल", the chamber is full (slurry 0.8) about a second later
  const pour = k01(f, khana + 4, 7);
  const slurry = 0.8 * k01(f, khana + 6, Math.max(16, ghol + 8 - khana - 6));
  const level = chamberLevel(slurry);
  const dark = k01(f, steel + 8, 14);
  return (
    <ChamberWorld f={f} pose={pose} t0={T0.wall} cut={cut} slurry={slurry}>
      {/* the face still bulging a little toward the cutter (Press), trembling */}
      <Bulge b={0.24} f={f} shake={1} />
      <WallSweep f={f} at={deewar} len={24} />
      <Outline f={f} k={k01(f, khana, 14)} hit={khana + 14} out={1 - k01(f, ghol + 18, 14)} />
      <Pour f={f} k={pour} level={level} />
      <GapSlurry level={level} />
      <Level level={level} t={f / 30} k={pour} />
      {/* behind the wall: still dark, a silver glint under the '?' (the hook's question, not answered yet) */}
      {/* the two parts the line names, pinned on their word */}
      <TermPin at={[-3.0, 2.6, 0.4]} term="स्टील की दीवार" start={deewar} f={f} offset={[-1.6, 2.4, 0]} px={52} badge={0.45} />
      <TermPin at={[-2.2, -2.6, 0.4]} term="घोल" start={ghol} f={f} offset={[-2.4, -1.8, 0]} px={56} badge={0.45} color="#c8822e" />
      <Shade k={dark} />
      <Glint f={f} at={[-3.85, 4.3, 0.6]} k={dark} s={0.8} />
      <Query at={[-3.85, 6.0, 0.8]} k={dark} s={1.9} t={f} />
    </ChamberWorld>
  );
};
export default Wall;
