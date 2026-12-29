// Vapour: "और ऊपर उसकी भाप, छत तक ठसाठस भरी है।"  On the same cut tank, from the liquid's close. "ऊपर": the camera rises
// over the liquid's surface into the space above it. "भाप": petrol vapour swirls up off the surface as a pale amber haze.
// "ठसाठस": close: the haze thickens and fills the whole top of the tank right up to its roof.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { camPath, CK, k01, LiftedTank, TankWorld, TANK_AT, TV, Vapour as Haze, vapourBox, type V3 } from "./tankset";

/** the vapour space's front slice, just behind the cut: haze drawn deeper is hidden by the roof from a camera looking down */
const VB = vapourBox(0.6);

const FRONT: [V3, V3] = [[VB[0][0], VB[0][1], VB[1][2] - 0.05], [VB[1][0], VB[1][1], VB[1][2] - 0.004]];

const Vapour: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const upar = m.at("ऊपर", 6);
  const bhap = Math.max(m.at("भाप", 26), upar + 8);
  const thas = Math.max(m.at("ठसाठस", 62), bhap + 12);
  const rise = k01(f, bhap - 2, 22);
  const fill = k01(f, thas - 2, 16);
  const cam = camPath(f, [
    CK(0, TV.liquid.pos, TV.liquid.look, 36),
    // "ऊपर" to "भाप": one eased rise and pull back over the surface, so the whole vapour space is in frame as the haze climbs
    CK(upar, [-0.84, 0.6, 2.8], [-0.86, 0.16, 1.7], 38, Math.max(20, thas - upar - 4)),
    // "ठसाठस": a gentle push onto the roof, the haze packed under it
    CK(thas, [-0.8, 0.5, 2.45], [-0.83, 0.18, 1.7], 36, 18),
  ], 16, 0, m.end);
  return (
    <TankWorld f={f} pose={cam} focus={[TANK_AT[0], 0.18, TANK_AT[2] - 0.05]} shadowBox={1.4}>
      <LiftedTank f={f} vapour={0.25 + 0.75 * Math.max(rise * 0.7, fill)}>
        <Haze box={FRONT} k={0.45 * rise + 0.55 * fill} rise={0.35 + 0.65 * Math.max(rise * 0.6, fill)} t={f} n={60} seed="vp1" f={f} hit={thas} tint="#946c1f" o={0.75} puff />
      </LiftedTank>
    </TankWorld>
  );
};
export default Vapour;
