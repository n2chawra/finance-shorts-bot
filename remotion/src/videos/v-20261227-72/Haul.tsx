// Haul: "और उसी ढलान पर, बेलनों पर रखा पत्थर हाथी और लोग खींचते।"
// On the long ramp, half way up, the tower's open top far ahead. Medium beside the haul: the capstone roped on its
// sledge, two rows of men on the ropes ahead of it. "बेलनों": close on the wooden rollers turning under the sledge (a
// chalk mark on each shows the turn), the runners riding over them. "पत्थर": the camera tilts up the stone as the sledge
// inches forward in a heave. "हाथी": wide from behind and above: two tuskers at the rope's head lean into their harness,
// dust at their feet. "खींचते": the rows of men heave, the haul moves up the ramp, and two men carry a freed roller from
// behind the sledge along its side to the front.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import {
  addV, camPath, CK, DONE, ELEPHANT_STRIDE, gp, HaulTeam, k01, LONG_L, MAN_STRIDE, Plain, Puff, rw, shapeOf, SiteRamp, SiteWorld, TOP, Vimana,
} from "./siteset";

const S = shapeOf(LONG_L, TOP);
/** where the sledge is when the beat opens (local metres up the ramp) */
export const HAUL_S = 450;

const Haul: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t, end = m.end;
  const bel = m.at("बेलनों", 35);
  const pat = Math.max(m.at("पत्थर", 59), bel + 10);
  const hat = Math.max(m.at("हाथी", 67), pat + 6);
  const khi = Math.max(m.at("खींचते", 91), hat + 10);
  const sx = HAUL_S + 0.014 * f + 0.7 * k01(f, pat, 18) + 0.9 * k01(f, khi, 14);
  const pull = 0.65 + 0.3 * k01(f, hat, 10);
  const walk = sx / MAN_STRIDE;
  const ewalk = sx / ELEPHANT_STRIDE;
  const g = (x: number, y: number, z: number) => rw(S, addV(gp(S, HAUL_S + x), [0, y, z]));
  const cam = camPath(f, [
    CK(0, g(-9, 8.5, 21), g(4.5, 2.2, 0), 40),
    CK(bel, g(-2.2, 1.7, 13.5), g(0.6, 0.9, 3), 40, 16),
    CK(pat, g(-1.2, 4.2, 15.5), g(0.6, 2.4, 0), 40, 14),
    CK(hat, g(-23, 13, 15), g(16, 1.6, 0), 42, 20),
  ], 18, 0, end);
  return (
    <SiteWorld f={f} pose={cam}>
      <Plain huts />
      <Vimana built={DONE} court={false} />
      <SiteRamp s={S}>
        {[-2.3, 2.3].map((z, i) => <Puff key={z} at={gp(S, sx + 26 + 0.9 * i, z)} f={f} hit={hat} r={1.8} seed={`hp${i}`} len={30} />)}
        <HaulTeam s={S} at={sx} f={f} walk={walk} ewalk={ewalk} pull={pull} rows={9} carry={f < khi - 2 ? null : k01(f, khi - 2, end - khi)} />
      </SiteRamp>
    </SiteWorld>
  );
};
export default Haul;
