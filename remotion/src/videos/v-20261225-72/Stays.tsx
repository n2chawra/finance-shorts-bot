// Stays: "तब तक हर आधे को, उसका अपना पहाड़ तारों से पीछे खींचे रखता है।"
// Earlier in the build (cut): the west half grown out to node 13 over the gorge. Close at its tip, a new panel coming
// down on the crane's slings; "आधे": it settles on the tip and a red arrow shows its weight pulling the tip down.
// "पहाड़": the camera runs back along the cables over the stay tower on the end pier to the anchor blocks in the rock of
// its own bank. "तारों": the cables tighten, a bead of light running along each from the arm over the tower to its
// anchor. "खींचे": wide, the ghost lifts back up to the arm's line and goes: the mountain holds its half.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { anchorBase, CamNow, camPath, CH, ChenabWorld, DropArrow, k01, KC, motion, nodeAt, nodeX, StayGlow } from "./props";
import { Gorge, ropeFor, type View } from "./shots";

const BUILT = 13;
const TIP = nodeAt(-1, BUILT);
/** the tip once the new panel is on */
const TIP2 = nodeAt(-1, BUILT + 1);
const CLOSE: View = { pos: [TIP[0] + 44, TIP[1] + 16, 66], look: [TIP[0] - 2, TIP[1] + 2, 0], fov: 42 };
const MED: View = { pos: [-190, 500, 320], look: [-345, 385, 0], fov: 46 };
const WIDE: View = { pos: [-120, 360, 950], look: [-170, 300, 0], fov: 46 };

const Stays: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const aadhe = m.at("आधे", 25);
  const pahad = Math.max(m.at("पहाड़", 57), aadhe + 12);
  const taaron = Math.max(m.at("तारों", 65), pahad + 4);
  const kheenche = Math.max(m.at("खींचे", 89), taaron + 10);
  const pose = camPath(f, [
    KC(0, CLOSE.pos, CLOSE.look, CLOSE.fov),
    KC(aadhe + 6, [CLOSE.pos[0] - 6, CLOSE.pos[1] + 2, CLOSE.pos[2] - 4], CLOSE.look, CLOSE.fov, 18),
    KC(pahad, MED.pos, MED.look, MED.fov, 28),
    KC(kheenche - 4, WIDE.pos, WIDE.look, WIDE.fov, 24),
  ], 22, 0.02, p.beat.frames);
  // the panel comes down on its slings from the first frame and settles on the tip on "आधे"
  const grow = (BUILT + k01(f, 0, Math.max(8, aadhe + 2))) / 20;
  const near = pose.pos[2] < 4;
  return (
    <ChenabWorld f={f} look={pose.look} shadowBox={near ? 4 : 18}>
      <CamNow pose={pose} />
      <Gorge f={f} bridge={{ grow, close: 0, stays: 1, deck: 0, jack: 0 }} crane={{ x: -nodeX(BUILT + 0.5), rope: ropeFor(pose.pos, [-100, 450, 0]) }}>
        {/* "आधे": the new panel's weight, a red arrow pulling the tip down and out over the gorge */}
        <DropArrow a={[TIP2[0] + 4, TIP2[1] + 6, 10]} b={[TIP2[0] + 4, TIP2[1] - 26, 10]} k={k01(f, aadhe - 2, 10) * (1 - k01(f, kheenche + 6, 10))} r={1.1} f={f} />
        <StayGlow h={-1} built={BUILT + 1} k={k01(f, taaron - 2, 8)} f={f} hit={taaron} />
        {/* "खींचे": the pull, down the back-stays into the anchors in the rock of its own bank */}
        {[-1, 1].map((r) => (
          <DropArrow key={r} a={[-(CH.endPier + 40), anchorBase(-1) + 52, r * 16]} b={[-(CH.endPier + 132), anchorBase(-1) + 12, r * 18]} k={k01(f, kheenche - 2, 12)} r={3.2} color="#ff8a2a" f={f} />
        ))}
      </Gorge>
    </ChenabWorld>
  );
};
export default Stays;
