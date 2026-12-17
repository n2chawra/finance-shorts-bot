// WhatIf: "आम जेट इंजन से पंखा निकालो, तो उसकी आग वहीं बुझ जाती है।"
// The air-force hangar, a jet engine roaring on its yellow test stand: its front fan a spinning disc, a long flame out of
// the back, heat shimmer and exhaust smoke rolling toward the open door. "जेट": the flame flares. "पंखा": the camera
// swings to the front, the fan big and spinning. "निकालो": a crane hook lifts the fan up and out of the casing, it winds
// down as it swings. "बुझ": the camera eases back to the whole engine as the flame at the back shrinks and dies and a
// puff of dark smoke coughs out.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { JetFlame, Plume, TurboJet } from "../../three/daylight/brahmos";
import { aim, follow, HangarWorld, k01 } from "./props";

const WhatIf: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const jet = m.at("जेट", 15);
  const fan = m.at("पंखा", 34);
  const pull = m.at("निकालो", 43);
  const out = m.at("बुझ", 92);
  // one continuous move: a three-quarter view of the whole engine and its flame, round to the fan, back out
  const pose = follow(f, [
    { at: 0, pose: aim([-1.0, 1.9, 0], 9.6, [0.8, 0.6, 0.38], 42) },
    { at: fan - 6, pose: aim([2.2, 2.6, 0], 6.2, [0.88, 0.22, 0.42], 40) },
    { at: out - 8, pose: aim([-1.6, 2.0, 0], 8.8, [0.66, 0.58, 0.5], 42) },
  ], 30);
  const pk = k01(f, pull, 30);
  // the fan spins at speed until it is lifted out, then winds down
  const spin = f < pull ? f * 0.55 : pull * 0.55 + (1 - Math.exp(-(f - pull) / 18)) * 18 * 0.55;
  const flame = (0.9 + 0.35 * k01(f, jet, 6) * (1 - k01(f, jet + 14, 12))) * (1 - k01(f, out, 14));
  const exhaust = (g: number) => (g < out + 10 ? [-2.4, 1.95, 0] as [number, number, number] : null);
  return (
    <HangarWorld f={f} pose={pose} focus={f >= fan - 6 && f < out - 8 ? [2.2, 2.6, 0] : null}>
      <group position={[0, 1.95, 0]}>
        <TurboJet t={f} spin={spin} pull={pk} flame={flame} cut={0} hit={f < pull ? jet : out} />
      </group>
      <Plume f={f} k={0.55} emit={exhaust} n={26} life={70} r0={0.35} grow={0.05} drift={[-0.07, 0.012, 0.0]} color="#d9d6d0" seed="wfx" o={0.5} />
      {/* the fire itself: an orange sheath round the engine's own blue flame, dying on its word */}
      <group position={[-1.95, 1.95, 0]}><JetFlame f={f} k={flame * 1.15} r={0.38} len={3.0} seed="wfj" /></group>
      <Plume f={f} k={1} emit={(g) => (g >= out + 2 && g < out + 30 ? [-2.2, 1.95, 0] : null)} n={24} life={60} r0={0.45} grow={0.06} drift={[-0.03, 0.02, 0.012]} color="#5f5b56" seed="wfo" o={0.9} />
    </HangarWorld>
  );
};
export default WhatIf;
