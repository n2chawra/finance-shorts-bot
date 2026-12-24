// Cut: "पीछे के तार काट दो, तो कोई भी आधा {fact1} मीटर नीचे जा गिरे।"
// Cut to high over the east side, looking back west along the whole west half to its stay cables, the steel tower on
// its cliff and the anchors behind; "पीछे": the camera eases in on them. "तार": the stays glow taut, a bead of light running from
// the arm up over the tower to the anchors. "काट": what-if: every cable snaps at its middle with a flash and both ends
// whip back slack. "आधा": a red ghost of the arm starts to tip forward off its foundation, a yellow depth line runs from
// the tip down to the river and a sign drops on the tip platform with the drop (from params.fig). "नीचे": the ghost
// swings down faster. "गिरे": wide, the ghost hits the river in a splash; the real arm is still there, its cables back.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { CamNow, camPath, ChenabWorld, GhostArm, k01, KC, Measure, motion, SnapCables, Spray, StayGlow, Tag, kickAt } from "./props";
import { faceCam, Gorge, ropeFor, type View } from "./shots";
import type { V3 } from "../../three/daylight/stage";

type Params = { fig?: { h?: string } };

/** high over the east side, looking back west along the bridge: the whole west half from its tip to its stay tower and
 * the back-stays running down to the anchors in its own bank */
const TIP_BACK: View = { pos: [241, 585, 163], look: [-206, 310, 0], fov: 46 };
/** further back and higher: the same half and the river 359 m under its tip, for the fall */
const CUT_WIDE: View = { pos: [330, 660, 260], look: [-160, 220, 0], fov: 46 };

const Cut: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const peeche = m.at("पीछे", 9);
  const taar = Math.max(m.at("तार", 25), peeche + 6);
  const kaat = Math.max(m.at("काट", 33), taar + 6);
  const aadha = Math.max(m.at("आधा", 73), kaat + 14);
  const neeche = Math.max(m.at("नीचे", 110), aadha + 14);
  const gire = Math.max(m.at("गिरे", 129), neeche + 8);
  const pose = camPath(f, [
    // a cut from the hook's low view: straight onto the west half from high over the east side, easing in
    KC(0, [TIP_BACK.pos[0] + 30, TIP_BACK.pos[1] + 20, TIP_BACK.pos[2] + 30], TIP_BACK.look, TIP_BACK.fov),
    KC(1, TIP_BACK.pos, TIP_BACK.look, TIP_BACK.fov, Math.max(20, kaat + 6)),
    KC(aadha - 2, CUT_WIDE.pos, CUT_WIDE.look, CUT_WIDE.fov, Math.max(20, gire - aadha)),
  ], 22, 0.02, p.beat.frames);
  // the model's stays: on, gone when they snap, back (one by one) once the ghost has fallen
  const snapped = f >= kaat && f < gire + 2;
  const stays = snapped ? 0 : f >= gire ? k01(f, gire + 2, 12) : 1;
  // the ghost tips off its springing, faster and faster, and drops into the river on "गिरे"
  const u = Math.min(1, Math.max(0, (f - aadha) / Math.max(8, gire - aadha)));
  const tilt = 1.18 * u * u;
  const fall = 26 * Math.max(0, (u - 0.7) / 0.3) ** 2;
  const ghostK = k01(f, aadha - 3, 6) * (1 - k01(f, gire + 14, 12));
  // the drop's sign hangs on the yellow tape halfway down, turned to the camera
  const tagAt: V3 = [-4, 190, 8];
  const near = pose.pos[2] < 6;
  return (
    <ChenabWorld f={f} look={pose.look} shadowBox={near ? 8 : 22}>
      <CamNow pose={pose} />
      <Gorge f={f} bridge={{ grow: 1, close: 0.1, stays, deck: 0, jack: 0 }} crane={{ x: 0, rope: ropeFor(pose.pos) }}>
        <StayGlow h={-1} k={k01(f, taar - 2, 6) * (1 - k01(f, kaat - 1, 3))} f={f} hit={taar} r={1.8} />
        <StayGlow h={-1} k={kickAt(f, gire + 4, 22)} f={f} hit={gire + 4} color="#9fe3ff" r={1.6} />
        <SnapCables h={-1} f={f} hit={kaat} out={aadha + 24} r={1.4} />
        <SnapCables h={1} f={f} hit={kaat + 1} out={aadha + 24} r={1.4} />
        <GhostArm h={-1} tilt={tilt} fall={fall} k={ghostK} f={f} thick={2.4} alpha={0.8} color="#ff4a30" />
        {/* the drop: a yellow tape from the tip straight down to the river, and its figure on a sign at the tip */}
        <Measure a={[-4, 341, 8]} b={[-4, 2, 8]} k={k01(f, aadha - 2, 16) * (1 - k01(f, gire + 20, 10))} r={2.4} stop={6} f={f} hit={aadha + 14} />
        <Tag at={tagAt} w={72} ry={faceCam(tagAt, pose.pos)} text={`${fig.h ?? ""} मीटर`} bg="#c4561a" f={f} hit={aadha + 8} out={gire + 10} />
        <Spray f={f} at={[-6, 2, 0]} hit={gire} s={9} len={40} />
      </Gorge>
    </ChenabWorld>
  );
};
export default Cut;
