// Jacks: "तो सिरों पर लगे जैक, दोनों आधों को ज़रा पीछे धकेल देते हैं,"
// Close at the crown, from the jammed piece. "सिरों": the crown piece lifts clear and the camera eases back side-on to
// the two tips, the open gap and the hydraulic jacks on their faces, one on every chord, a yellow gauge across the gap. "जैक": their chrome rams push out. "पीछे": medium, both
// arms ease back on their cables (red push arrows on each tip) and a yellow gauge across the gap grows wider.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { CamNow, camPath, CH, ChenabWorld, depth, DropArrow, JackGlow, k01, KC, Measure, motion, yB, zc } from "./props";
import { closeFor, FLASH, Gorge, JAM, ropeFor, type View } from "./shots";

/** side-on to the crown from downstream, a little above: both tips whole, the open gap and the jacks on their faces */
const SIDE: View = { pos: [12, 356, 54], look: [0, 345, 3], fov: 40 };
/** the jacks working, a touch closer, the camera easing along the gap */
const JACK: View = { pos: [-6, 352, 44], look: [0, 345, 3], fov: 40 };
/** back to medium: both arms easing back on their cables, the arrows and the gauge */
const MED: View = { pos: [30, 372, 120], look: [0, 347, 0], fov: 42 };

const Jacks: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const siron = m.at("सिरों", 11);
  const jaik = Math.max(m.at("जैक", 35), siron + 8);
  const peeche = Math.max(m.at("पीछे", 75), jaik + 12);
  const pose = camPath(f, [
    KC(0, FLASH.pos, FLASH.look, FLASH.fov),
    KC(Math.max(1, siron - 6), SIDE.pos, SIDE.look, SIDE.fov, 24),
    KC(jaik, JACK.pos, JACK.look, JACK.fov, Math.max(20, peeche - jaik)),
    KC(peeche, MED.pos, MED.look, MED.fov, 26),
  ], 22, 0.02, p.beat.frames);
  // the piece lifts clear of the edges and waits 12 m up; the jacks push the arms 0.4 m apart each
  const dy = JAM + (12 - JAM) * k01(f, siron - 4, 16);
  const jack = k01(f, jaik - 2, Math.max(12, peeche - jaik + 6));
  const dx = 0.4 * jack;
  const top = yB(0) + depth(0) + 1.8;
  const push = k01(f, peeche + 8, 10);
  return (
    <ChenabWorld f={f} look={pose.look} shadowBox={pose.pos[2] < 1.5 ? 1.5 : 4}>
      <CamNow pose={pose} />
      <Gorge f={f} bridge={{ grow: 1, close: closeFor(dy), stays: 1, deck: 0, jack }} crane={{ x: 0, rope: ropeFor(pose.pos) }}>
        {/* "जैक": the oil pushing, rings running along every ram toward the east tip */}
        <JackGlow dx={dx} k={k01(f, jaik - 3, 5) * (1 - k01(f, peeche + 16, 10))} f={f} hit={jaik} />
        {/* the gap's width on a yellow gauge from tip to tip, growing as the jacks push */}
        <Measure a={[-(CH.gap + dx), top - 1, zc(0) + CH.truss + 3]} b={[CH.gap + dx, top - 1, zc(0) + CH.truss + 3]} k={k01(f, jaik, 10)} r={0.22} stop={6} f={f} hit={peeche + 6} />
        {[-1, 1].map((e) => (
          <DropArrow key={e} a={[e * (CH.gap + dx + 1.5), top + 3, 7]} b={[e * (CH.gap + dx + 16), top + 3, 7]} k={push} r={0.9} f={f} />
        ))}
      </Gorge>
    </ChenabWorld>
  );
};
export default Jacks;
