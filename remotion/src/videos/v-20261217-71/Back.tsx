// Back: "फिर नापकर उतनी ही मलाई वापस, जितनी पैकेट पर लिखी है।"
// The standardising line, stacked top to bottom in one frame: the cream tank, its pipe and red valve wheel, the glass tee
// where it meets the skim line (bluish skim beads running through it) and a dial meter on the line. "फिर": the red wheel
// spins open; "नापकर": the meter's needle starts to climb; "मलाई": yellow cream beads run down the glass pipe; "वापस": close
// on the tee, the cream threads into the skim and everything after it turns creamy; "पैकेट": the camera pulls back to the
// big printed pouch on the wall behind the line, which lights; "लिखी": the needle meets its mark, which turns green, and
// the wheel snaps shut.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { CreamDose, PouchPoster, SmallTank } from "../../three/daylight/dairy";
import { camAt, HallWorld, k01, POUCH_WORD } from "./props";

const Back: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const then = m.at("फिर", 9);
  const measure = m.at("नापकर", 14);
  const cream = m.at("मलाई", 37);
  const back = m.at("वापस", 43);
  const pack = m.at("पैकेट", 66);
  const mark = m.at("लिखी", 78);
  const pose = camAt(f, [
    { at: 0, pos: [0.7, 2.55, 5.6], look: [0.45, 2.45, 0], fov: 44 },
    { at: then, pos: [0.6, 2.5, 5.0], look: [0.4, 2.4, 0], fov: 44 },
    { at: back, pos: [0.3, 1.4, 1.75], look: [0.05, 1.2, 0], fov: 38 },
    { at: pack, pos: [1.0, 2.25, 5.9], look: [0.85, 2.05, -0.6], fov: 44 },
  ], 18);
  const open = k01(f, then, 12) * (1 - k01(f, mark, 6));
  const needle = 0.72 * k01(f, measure, Math.max(20, mark - measure));
  return (
    <HallWorld f={f} pose={pose} focus={f < pack ? [0.1, 1.3, 0] : [0.8, 1.9, -0.5]}>
      <SmallTank at={[0, 2.75, -0.2]} word="मलाई" level={0.7 - 0.25 * k01(f, cream, 50)} color="#f2c94c" r={0.5} h={1.1} />
      <CreamDose f={f} open={open} mix={k01(f, back, 8)} needle={needle} mark={0.72} hit={mark} meterAt={[0.55, 1.85, 0.15]} flow />
      <PouchPoster at={[1.9, 2.0, -3.85]} word={POUCH_WORD} k={0.35 + 0.65 * k01(f, pack, 10)} w={1.3} />
    </HallWorld>
  );
};
export default Back;
