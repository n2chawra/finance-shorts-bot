// Hole: "पर एक पीपे में छेद हो, तो वो पानी पीकर बैठ जाए।"
// The river turns cut open on the dip's view (a match: the same water, now with its face showing). "पीपे": the camera
// swings round to the far end's last row, side-on to its near drum: the black hull riding on the cut face of the brown
// river, mostly above the water, the span and its crowd on top. "छेद": what-if: the near half of the shell slides away
// and a hole in its far side lets the river in, a jet of brown water across the dry inside. "पानी": the downstream
// compartment fills, the water inside climbing. "बैठ": back to medium, that end of the drum sinks and the corner of the deck over it
// tips toward the river. (The next beat runs it back.)
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { CamNow, camPath, k01, KP, motion, SangamWorld } from "./props";
import { FLASH, SEC_MED, Sangam, storyT, type View } from "./shots";

/** the dip's last view */
const FROM: View = { pos: [51.5, 2.9, 11.2], look: [47.0, 0.4, 3.6], fov: 44 };

const Hole: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const t = storyT(p, f);
  const peepe = m.at("पीपे", 19);
  const chhed = Math.max(m.at("छेद", 35), peepe + 10);
  const paani = Math.max(m.at("पानी", 67), chhed + 14);
  const baith = Math.max(m.at("बैठ", 83), paani + 8);
  const pose = camPath(f, [
    KP(0, FROM.pos, FROM.look, FROM.fov),
    KP(Math.max(1, peepe - 6), SEC_MED.pos, SEC_MED.look, SEC_MED.fov, 26),
    KP(chhed, FLASH.pos, FLASH.look, FLASH.fov, 20),
    KP(paani + 2, SEC_MED.pos, SEC_MED.look, SEC_MED.fov, Math.max(22, p.beat.frames - paani - 4)),
  ], 22, 0.02, p.beat.frames);
  const cut = 0.8 * k01(f, chhed - 3, 9);
  // the jet from "छेद"; the compartment fills on "पानी"; on "बैठ" it is full and the drum settles
  const flood = 0.42 * k01(f, chhed + 2, Math.max(14, paani - chhed)) + 0.33 * k01(f, paani, Math.max(10, baith - paani)) + 0.25 * k01(f, baith, 14);
  const load = 0.97 - 0.07 * k01(f, 0, 30);
  return (
    <SangamWorld f={f} look={pose.look} shadowBox={8}>
      <CamNow pose={pose} />
      <Sangam t={t} mode="section" load={load} cut={cut} flood={flood} hit={baith} f={f} />
    </SangamWorld>
  );
};
export default Hole;
