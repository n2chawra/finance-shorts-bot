// Film: "फ़िल्मों में उल्टा होता है, पहले धाँय, फिर निशाना बजता है।"
// The same range the film way. "फ़िल्मों": black bars slide in and a clapperboard snaps in front of the lens;
// "उल्टा": the picture warms like old film as the camera slips behind the plate to look up the lane; "धाँय": far up the
// range a red flash, and the bang's red curtain races down the lane far too fast; "निशाना": only as it reaches the
// plate does the plate ring and swing ("बजता"). The rangefinder strip shows the film's order: the blue arcs reach the
// plate first, the gold dot lagging behind them.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Clapper } from "../../three/daylight/baraat";
import { SoundDome, Streak } from "../../three/daylight/range";
import { camAt, FilmLook, k01, MUZZLE, PLATE, RaceMap, World } from "./props";

const Film: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const film = m.at("फ़िल्मों", 12);
  const flip = m.at("उल्टा", 24);
  const bang = m.at("धाँय", 56);
  const target = m.at("निशाना", 70);
  // the film's order: the bang's ring reaches the plate on "निशाना"
  const v = (PLATE - MUZZLE[0]) / Math.max(8, target - bang);
  const R = Math.max(0, f - bang) * v;
  const pose = camAt(f, [
    { at: 0, pos: [PLATE + 8, 2.0, 1.1], look: [PLATE - 40, 0.3, 0.4], fov: 40 },
    { at: flip, pos: [PLATE + 6, 1.1, -0.9], look: [PLATE - 40, 0.7, -0.2], fov: 38 },
    { at: target, pos: [PLATE + 4.8, 1.2, -0.75], look: [PLATE - 40, 0.8, -0.2], fov: 36 },
  ], 24);
  const look = k01(f, flip, 14);
  // the clapper drops in on "फ़िल्मों", snaps, and is lifted away as the camera moves
  const clapIn = k01(f, film - 6, 6);
  const clapOut = k01(f, flip + 4, 8);
  return (
    <World f={f} pose={pose} S={bang} hit={f - target} overlay={<>
        <FilmLook k={Math.max(k01(f, film, 10) * 0.6, look)} />
        <RaceMap k={k01(f, bang - 8, 10)} top={300} bullet={f >= bang ? 0.55 * Math.min(1, R / (PLATE - MUZZLE[0])) : 0} sound={Math.min(1, R / (PLATE - MUZZLE[0]))} hit={k01(f, target, 10)} />
      </>}>
      {f >= bang && f < bang + 16 && <Streak at={[MUZZLE[0], 3, 0]} len={0} s={26 * Math.exp(-(f - bang) / 6)} far />}
      <SoundDome at={MUZZLE} r={R} red={1} wall={26} wallW={30} t={f} o={1 - Math.max(0, (f - target - 4) / 16)} />
      {f >= film - 6 && f < flip + 14 && (
        <Clapper at={[PLATE + 5.3, 1.75 + 0.6 * (1 - clapIn) + 1.2 * clapOut, 1.0]} clap={k01(f, film, 5)} yaw={Math.PI / 2 - 0.1} />
      )}
    </World>
  );
};
export default Film;
