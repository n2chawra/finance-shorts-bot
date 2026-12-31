// Push: "इसलिए ज़रा-सा डूबते ही, ये अपने वज़न जितना पानी हटा देता है,"
// From the hollow beat's view the camera comes in close on the cut-open drum at the water's face. "डूबते": the drum
// settles a little deeper and the river climbs its side. "वज़न": medium, a big beam balance standing in the river beside
// the drum: a block of steel as heavy as the drum (its weight from params.fig) drops onto the left pan and that pan goes
// down. "पानी": a block of brown river water rises out of the river under the right pan, from where the hull pushed it
// aside, much bigger than the steel. "हटा": wide, the water block lands on the right pan and the beam swings level: the
// same weight.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Balance, balancePanTop, CamNow, camPath, k01, KP, motion, SangamWorld, WaterBlock } from "./props";
import { BAL_AT, BAL_H, BAL_YAW, cubes, drumWeight, mix, PUSH_DEPTH, PUSH_MED, Sangam, storyT, type View } from "./shots";
import type { V3 } from "../../three/daylight/stage";

const FROM: View = { pos: [63.5, 3.0, 6.5], look: [54.2, 0.2, -0.4], fov: 44 };
/** low at the cut face: the drum's black side and the brown water climbing it */
const SINK: View = { pos: [62.4, 2.0, 7.4], look: [54.2, 0.0, 0.6], fov: 44 };
const MED = PUSH_MED;
/** a little in on the balance as the water lands */
const LAND: View = { pos: [56.4, 3.4, 21.6], look: [53.5, 1.6, 8.7], fov: 46 };
const Push: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const t = storyT(p, f);
  const doobte = m.at("डूबते", 17);
  const wazan = Math.max(m.at("वज़न", 49), doobte + 12);
  const paani = Math.max(m.at("पानी", 65), wazan + 8);
  const hata = Math.max(m.at("हटा", 73), paani + 6);
  const pose = camPath(f, [
    KP(0, FROM.pos, FROM.look, FROM.fov),
    KP(2, SINK.pos, SINK.look, SINK.fov, Math.max(16, wazan - 22)),
    KP(wazan - 18, MED.pos, MED.look, MED.fov, 26),
    KP(hata - 2, LAND.pos, LAND.look, LAND.fov, Math.max(20, p.beat.frames - hata)),
  ], 22, 0.02, p.beat.frames);
  const { steel, water } = cubes(drumWeight(p));
  const extra = 0.55 * k01(f, doobte - 4, 18);
  /** the drum and its span settling bodily deeper, enough to read on a phone (Lift pushes it back up from here) */
  const heave = -PUSH_DEPTH * k01(f, doobte - 4, 18);
  // the steel lands just after "वज़न" and tips the beam; the water lands on "हटा" and levels it
  const steelK = k01(f, wazan - 4, 12);
  const tilt = 0.2 * k01(f, wazan + 7, 12) * (1 - k01(f, hata + 2, 14));
  const lift = Math.max(2.5, water * 1.6);
  // the water block: out of the river under the right pan on "पानी", then up and onto the pan on "हटा"
  const rise = k01(f, paani - 2, 10);
  const move = k01(f, hata - 8, 10);
  const pan = balancePanTop(BAL_AT, BAL_YAW, tilt, BAL_H, 1, water);
  const river: V3 = [pan[0], water / 2 + 0.02, pan[2]];
  const above: V3 = pan;
  const onPan = f >= hata + 2;
  return (
    <SangamWorld f={f} look={pose.look} shadowBox={pose.pos[2] > 15 ? 9 : 6}>
      <CamNow pose={pose} />
      <Sangam t={t} mode="section" load={0.9} cut={0.8} extra={extra} heave={heave} hit={doobte} f={f}>
        <Balance at={BAL_AT} yaw={BAL_YAW} H={BAL_H} tilt={tilt} steelS={steel} waterS={water} steelK={steelK} waterK={onPan ? 1 : 0} lift={lift}
          f={f} hit={f < hata ? wazan + 7 : hata + 2} t={t} />
        {!onPan && <WaterBlock at={mix(river, above, move)} s={water} k={rise} wob={0.04 * Math.sin(f * 0.5) * (1 - move)} />}
      </Sangam>
    </SangamWorld>
  );
};
export default Push;
