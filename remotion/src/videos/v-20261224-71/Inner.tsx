// Inner: "अंदर वाले किनारे पर, तारों का एक छल्ला है, पहिये के धुरे जैसा।"
// From the last beat's height the camera comes down over the field ("अंदर"); "किनारे": it glides to the roof's inner
// edge over the field, the bare cables converging on it; "छल्ला": a ring of thick cables lights up orange at the hero
// spoke and the light runs both ways along the whole inner edge until it closes; "धुरे": seen from straight above, the
// lit ring sits in the middle of the cables like a wheel's hub, the light wheel's hub glowing on it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { CamNow, camPath, HERO, KB, k01, LightWheel, MOT, MoteraWorld, motion, RingGlow, RingSweep } from "./props";
import { Bowl } from "./shots";

const Inner: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const kinare = m.at("किनारे", 22);
  const chhalla = m.at("छल्ला", 68);
  const dhure = m.at("धुरे", 102);
  // from the cables' top view down to high over the middle of the field, looking at the hero inner edge with the bare
  // cables fanning out from it ("किनारे"); "छल्ला": the ring lights at the hero spoke and the light runs both ways round
  // the whole inner edge, the camera easing a little closer; "धुरे": back up to straight above, the lit ring in the
  // middle of the cables, the light wheel coming back round it: the ring is the wheel's hub
  const pose = camPath(f, [
    KB(0, [0, 420, 170], [0, 0, 10], 54),
    KB(2, [-34, 34, 34], [0, 44, 89], 50, Math.max(24, kinare + 10)),
    KB(chhalla - 4, [-26, 35, 44], [4, 44, 89], 48, 30),
    KB(dhure, [0, 520, 40], [0, 0, 0], 56, 30),
  ], 22, 0.02, p.beat.frames);
  const lit = k01(f, chhalla - 2, 10);
  const run = k01(f, chhalla, 30);
  // stage units (a fifth of a metre): the skin fades as the camera climbs above the roof, so it never reads as haze
  const top = pose.pos[1] > 52;
  const skin = 0.7 - 0.65 * Math.min(1, Math.max(0, (pose.pos[1] - 10) / 16));
  return (
    <MoteraWorld f={f} look={pose.look} shadowBox={pose.pos[1] > 28 ? 40 : 18}>
      <CamNow pose={pose} />
      <Bowl membrane={skin} cables={0.55} innerRing={lit} crowd={top ? { wave: HERO + f * 0.03, waveK: Math.min(1, (pose.pos[1] - 52) / 20) } : {}} />
      <group scale={0.2}>
        <RingGlow d={MOT.inner} y={(MOT.innerTop + MOT.innerBot) / 2} k={0.8 * k01(f, kinare - 2, 10) * (1 - lit)} r={1.4} color="#7fe0ff" f={f} hit={kinare + 2} />
        <RingSweep d={MOT.inner} y={(MOT.innerTop + MOT.innerBot) / 2} u={run} k={lit} r={2.6} f={f} hit={chhalla + 28} />
        <LightWheel k={k01(f, dhure + 2, 14)} align={1} y={54} thick={6} f={f} hit={dhure + 18} />
      </group>
    </MoteraWorld>
  );
};
export default Inner;
