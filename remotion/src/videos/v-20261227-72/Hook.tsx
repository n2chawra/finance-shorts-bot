// Hook: "बृहदीश्वर मंदिर, चोटी पर {fact2} का पत्थर, और नीचे कोई क्रेन नहीं।"
// Frame 0 (story.json first_ten.frame0, from the steep beat): close from the side on the capstone on its sledge high on a
// steep slope, creeping backwards, the side rope taut in the two men's hands as they are dragged a step, the plain far
// below; the slope's length kept out of the crop. To the end of "बृहदीश्वर": cut to the hook's own shot, the bare site at
// Thanjavur a thousand years ago, and the camera rushes up the tall stepped tower (acts) to its open top course on
// "चोटी". "पत्थर": down at the foot, close behind the giant stone resting on its sledge on the bare ground, men small
// beside it, a painted board leaning on the sledge with its weight (params.fig.weight). "क्रेन": the camera pulls back
// and tilts up the tower: nothing stands beside it, no frame, no crane, only ropes coiled on the sledge.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion, SourceLine } from "../../flat/kit";
import { Plate } from "../../three/daylight/kailasaset";
import type { V3 } from "../../three/daylight/stage";
import {
  addV, camPath, CK, DONE, HaulScene, k01, Labourer, Plain, restHands, SiteWorld, SL, STEEP, STEEP_S, stoneAt, stoneClose,
  StoneSledge, STONE_REST, TREAD_TOP, Vimana,
} from "./siteset";

type Params = { fig?: { weight?: string } };

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const weight = (p.beat.params as Params).fig?.weight ?? "";
  const brh = m.at("बृहदीश्वर", 12);
  const choti = Math.max(m.at("चोटी", 32), brh + 12);
  const pat = Math.max(m.at("पत्थर", 81), choti + 14);
  const crane = Math.max(m.at("क्रेन", 120), pat + 12);
  const cut = Math.max(brh + 9, 16);

  if (f < cut) {
    // frame 0: the stone creeping back down the steep wedge (moving from the first frame), the men dragged with it
    const slip = 0.25 + 0.05 * f + 0.002 * f * f;
    const c = stoneAt(STEEP, STEEP_S - slip);
    const a = stoneClose(c, 0), b = stoneClose(c, 1);
    const cam = camPath(f, [CK(0, a.pos, a.look, 48), CK(1, b.pos, b.look, 46, Math.max(8, cut - 1))], 12, 0, cut);
    return (
      <SiteWorld f={f} pose={cam} shadowBox={4}>
        <HaulScene s={STEEP} at={STEEP_S} slip={slip} f={f} walk={0.3} pull={1} />
      </SiteWorld>
    );
  }

  // the hook's own shot: the site as it is, the tower built to its top course, the stone waiting at its foot
  const rest = STONE_REST;
  const cam = camPath(f, [
    // wide on the whole tower from the south-west, low; then the rush up its storeys to the open top course
    CK(cut, [-64, 9, 78], [0, 24, 0], 42),
    CK(cut + 1, [-30, 74, 44], [0, 51, 0], 40, Math.max(12, choti + 8 - cut)),
    // "पत्थर": down at the foot, close behind the stone (the tower beyond it)
    CK(pat, [-99, 6.2, 5], [-66, 3.6, 0], 40, 18),
    // "क्रेन": back and up: the tower with nothing beside it
    CK(crane, [-114, 14, 20], [-20, 33, 0], 42, 22),
  ], 20, 0, m.end);
  const flash = f < cut + 4 ? 1 - (f - cut) / 4 : 0;
  // the men by the stone: one pats its flank on "पत्थर", one looks up the tower on "क्रेन"
  const look = k01(f, crane, 14);
  const men: { at: V3; yaw: number; t: string; up: number }[] = [
    { at: addV(rest, [-7.4, 0, 3.4]), yaw: 0.15, t: "#f2ede0", up: 0.2 * look },
    { at: addV(rest, [3.6, 0, 5.4]), yaw: 2.6, t: "#d9832b", up: 0 },
    { at: addV(rest, [1.2, 0, -5.5]), yaw: -0.3, t: "#b8362b", up: 0.55 * look },
  ];
  return (
    <SiteWorld f={f} pose={cam} exposure={1.3 * (1 + 0.5 * flash)} overlay={<SourceLine p={p} />}>
      <Plain />
      <Vimana built={DONE} court={false} />
      <group position={addV(rest, [0, TREAD_TOP, 0])}>
        <StoneSledge d={0} coils />
      </group>
      {/* the painted board leaning on the sledge's back: the stone's weight */}
      <Plate at={addV(rest, [-SL.half - 0.5, 1.9, -1.6])} ry={-Math.PI / 2} rx={-0.12} w={3.4} text={weight} f={f} hit={pat - 4} punch={pat + 6} bg="#efe3c4" />
      {men.map((mn, i) => (
        <Labourer key={i} feet={mn.at} yaw={mn.yaw} hands={i === 0 ? (f >= pat - 2 && f < crane ? [addV(mn.at, [0.55, 1.35 + 0.04 * Math.sin(f * 0.3), -0.25]), restHands(mn.at, mn.yaw)[1]] : restHands(mn.at, mn.yaw, mn.up)) : i === 1 ? [addV(mn.at, [-0.45, 1.25 + 0.05 * Math.sin(f * 0.2), -0.6]), addV(mn.at, [-0.3, 0.9, 0.25])] : restHands(mn.at, mn.yaw, mn.up)}
          lean={0.06 + 0.03 * Math.sin(f * 0.07 + i)} turban={mn.t} />
      ))}
    </SiteWorld>
  );
};
export default Hook;
