// Steep: "पर छोटी ढलान खड़ी होती, और पत्थर वापस सरकता।"  The turn: why the ramp had to be so long.
// It opens on the haul climbing the long ramp, the camera beside it. "छोटी": a what-if: the ramp shortens toward the
// tower into a steep wedge, the haul riding on it at the same height, the ground tilting up under it (the camera keeps
// with the stone). "खड़ी": the elephants at the rope's head dig in and stop, the ropes stretch tight, the men lean back.
// "सरकता": close from the side (the hook's frame 0): the stone creeps backwards down the wedge, its rollers turning back,
// the two men on its side rope dragged a step.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import {
  addV, camPath, CK, eleFor, ELEPHANT_STRIDE, HaulScene, footX, gp, k01, Puff, lerp, LONG_L, MAN_STRIDE, shapeOf, SiteWorld, STEEP_L, STEEP_S, stoneAt, stoneClose, TOP,
} from "./siteset";

const Steep: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t, end = m.end;
  const cho = m.at("छोटी", 11);
  const khad = Math.max(m.at("खड़ी", 27), cho + 12);
  const sar = Math.max(m.at("सरकता", 67), khad + 14);
  // the ramp shortens on "छोटी" (a what-if; it stays short into the next beat)
  const u = k01(f, cho - 2, 18);
  const L = lerp(LONG_L, STEEP_L, u);
  const s = shapeOf(L, TOP);
  // the haul keeps its height (the same share of the top) while the ground steepens under it
  const q = STEEP_S / STEEP_L;
  const climb = 0.03 * Math.min(f, khad);
  const slip = f < sar ? 0 : 1.6 * k01(f, sar, end - sar);
  const at = q * L + climb * (1 - u) + 0.4 * k01(f, cho, 16);
  const dig = k01(f, khad - 3, 8);
  const walk = f < khad ? (q * LONG_L + 0.03 * f) / MAN_STRIDE : (q * LONG_L + 0.03 * khad) / MAN_STRIDE;
  const ewalk = f < khad ? f / (ELEPHANT_STRIDE * 22) : khad / (ELEPHANT_STRIDE * 22);
  const c = stoneAt(s, at - slip);
  const near = stoneClose(c, k01(f, sar, end - sar));
  const cam = camPath(f, [
    CK(0, addV(c, [-6, 17, 46]), addV(c, [8, 3, 0]), 44),
    CK(cho + 4, addV(c, [-4, 19, 50]), addV(c, [13, 8, 0]), 48, Math.max(14, khad - cho + 6)),
    CK(sar, near.pos, near.look, 48, 12),
  ], 12, 0, end);
  return (
    <SiteWorld f={f} pose={cam} shadowBox={f > sar ? 5 : undefined}>
      <group position={[footX(s), 0, 0]}>
        {[-2.3, 2.3].map((z, i) => <Puff key={z} at={gp(s, eleFor(s, at) + 0.9 * i, z)} f={f} hit={khad} r={1.6} seed={`sp${i}`} len={28} />)}
        <Puff at={gp(s, at - slip - 6, 0)} f={f} hit={sar} r={2.2} seed="sps" len={34} />
      </group>
      <HaulScene s={s} at={at} slip={slip} f={f} walk={walk} ewalk={ewalk} pull={0.75 + 0.25 * dig} eleX={eleFor(s, at)} />
    </SiteWorld>
  );
};
export default Steep;
