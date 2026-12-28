// Long: "माना जाता है, ढलान बहुत लंबी और हल्की बनी,"  The answer (story.json first_ten.answered_at).
// High above the Thanjavur plain. It opens over the tower's top on the short steep wedge of the what-if, the haul stuck
// half way up it. "ढलान": the camera rises over the ramp against the tower. "लंबी": the wedge stretches out far across
// the plain, past the camp and the palms, into a long gentle ramp that runs off toward the haze, the haul carried out
// with it at the same height, and the camera pulls back high to see it all. "हल्की": closer on the haul on the gentle
// slope: the men and the elephants walk it easily, the stone rolling steadily on its rollers.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import {
  camPath, CK, eleFor, ELEPHANT_STRIDE, footX, HaulScene, k01, Puff, lerp, LONG_L, MAN_STRIDE, shapeOf, SiteWorld, STEEP_L, STEEP_S, TOP,
} from "./siteset";

const Long: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t, end = m.end;
  const dh = m.at("ढलान", 33);
  const lam = Math.max(m.at("लंबी", 49), dh + 8);
  const hal = Math.max(m.at("हल्की", 65), lam + 10);
  const u = k01(f, lam - 2, 20);
  const L = lerp(STEEP_L, LONG_L, u);
  const s = shapeOf(L, TOP);
  const q = STEEP_S / STEEP_L;
  // stuck on the wedge (it crept back a little), then carried out at its height and walking on, easily
  const go = Math.max(0, f - hal + 6);
  const at = q * L - 1.6 * (1 - u) + 0.05 * go;
  const walk = (q * LONG_L + 0.05 * go) / MAN_STRIDE;
  const ewalk = (0.05 * go) / ELEPHANT_STRIDE;
  const far = footX(shapeOf(LONG_L, TOP)) + q * LONG_L;
  const cam = camPath(f, [
    CK(0, [42, 96, 64], [-32, 34, 0], 42),
    CK(dh, [36, 132, 76], [-62, 30, 0], 42, 16),
    CK(lam, [90, 236, 136], [-330, 8, 0], 44, 22),
    CK(hal - 2, [far + 34, 41, 32], [far + 10, 32, 0], 42, 16),
  ], 16, 0, end);
  return (
    <SiteWorld f={f} pose={cam}>
      <group position={[footX(s), 0, 0]}>
        {/* "लंबी": earth dust rolling off the ramp's sides as it runs out across the plain */}
        {[0.3, 0.55, 0.8].map((q2, i) => <Puff key={i} at={[s.length * q2, 0, 18 + 6 * i]} f={f} hit={lam + 4 + i * 5} r={12} seed={`lp${i}`} len={30} />)}
      </group>
      <HaulScene s={s} at={at} f={f} walk={walk} ewalk={ewalk} pull={0.55 + 0.35 * (1 - u)} eleX={eleFor(s, at)} rows={9} anchors={false} />
    </SiteWorld>
  );
};
export default Long;
