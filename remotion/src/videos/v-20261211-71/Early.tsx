// Early: "मात्रा इतनी, कि खतरे की हद के पाँचवें हिस्से पर ही नाक पकड़ ले।"
// "मात्रा": back in the kitchen, a thin blue layer with yellow specks starts to pool by the wall gauge; "खतरे": the
// gauge's red danger band lights high up the scale, its figure on its plate; "पाँचवें": a green smell mark lights
// far below it, a fifth of the way to the band, and the needle reaches it; "नाक": the yellow specks lift off the
// thin layer up into the room while the needle is still far below the red.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Punch } from "../../three/daylight/howrah";
import { motion } from "../../flat/kit";
import { GasPool, K, WallMeter } from "../../three/daylight/lpg";
import { Cam, camAt, k01, Room } from "./props";

type Params = { fig?: { low?: string } };

const BAND = 0.55;

const Early: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const low = (p.beat.params as Params).fig?.low ?? "";
  const amount = m.at("मात्रा", 4);
  const danger = m.at("खतरे", 26);
  const fifth = m.at("पाँचवें", 52);
  const nose = m.at("नाक", 76);
  const mark = BAND / 5;
  const level = 0.02 + (mark - 0.02) * k01(f, fifth, 16);
  const mx = K.meter[0];
  const pose = camAt(f, [
    { at: 0, pos: [mx - 0.5, 0.8, 1.35], look: [mx - 0.2, 0.45, K.back], fov: 50 },
    { at: danger, pos: [mx - 0.25, 0.85, 0.85], look: [mx - 0.2, 0.7, K.back], fov: 46 },
    { at: fifth, pos: [mx - 0.25, 0.5, 0.8], look: [mx - 0.2, 0.35, K.back], fov: 46 },
    { at: nose, pos: [mx - 0.6, 0.9, 1.45], look: [mx - 0.2, 0.6, K.back], fov: 50 },
  ], 18);
  return (
    <Room f={f} look={pose.look} tint={0.6}>
      <Cam pose={pose} />
      <GasPool at={[mx - 0.2, 0, K.back + 0.45]} r={0.15 + 0.6 * k01(f, amount, 30)} h={0.03} t={f} specks={k01(f, amount, 12)} rise={k01(f, nose, 20)} />
      <Punch f={f} hit={fifth} at={K.meter} amt={0.04}><WallMeter label={low} level={level} band={BAND} mark={mark} markK={k01(f, fifth, 10)} k={0.35 + 0.65 * k01(f, danger, 10)} pulse={0.4 * k01(f, danger, 10)} /></Punch>
    </Room>
  );
};
export default Early;
