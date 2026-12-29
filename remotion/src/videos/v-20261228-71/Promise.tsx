// Promise: "तो असली टैंक को काटकर देखते हैं, जिसका ख़तरा गोली के बाद शुरू होता है।"
// It opens on the film beat's last view: the fireball hanging frozen over the car. "असली": the what-if runs back in plain
// sight: the fireball shrinks back into the car's rear and is gone, the film look fades, and the real car stands there
// whole, the drip still falling from its sill. "काटकर": close: a glowing cut line runs round the lower rear door and sill,
// where the tank sits behind the skin. "बाद": the camera tips down to the wet patch on the road, which keeps spreading
// under the car (the danger after the bullet, still unexplained).
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { camPath, CK, CutLine, Drips, FILM_BALL, Fireball, HOLE, k01, ParkedCar, PetrolJet, Puddle, SKIN_JET, StreetSet, TankWorld, type V3 } from "./tankset";

const Promise: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const asl = m.at("असली", 8);
  const kat = Math.max(m.at("काटकर", 40), asl + 14);
  const baad = Math.max(m.at("बाद", 88), kat + 14);
  // the what-if running back: the frozen ball shrinks into the car over 14 frames from "असली"
  const back = k01(f, asl, 14);
  const ballK = 1 - back;
  const film = 1 - k01(f, asl, 16);
  const flow = 0.32 + 0.3 * k01(f, baad - 6, Math.max(20, m.end - baad + 6));
  const cam = camPath(f, [
    // the film beat's last view
    CK(0, [-7.2, 3.3, 7.0], [-0.6, 1.15, 0.2], 44),
    // "असली": in to the real car
    CK(asl, [-4.2, 2.2, 3.8], [-0.8, 0.52, 0.55], 42, 18),
    // "काटकर": close on the lower rear door and sill
    CK(kat, [-1.8, 1.05, 2.4], [-0.75, 0.4, 0.84], 40, 12),
    // "बाद": tipped down to the wet patch on the road
    // (2026-12-28: not so far down that the road fills the frame: the sill, the stream and the patch together)
    CK(baad, [-2.0, 1.15, 3.1], [-0.85, 0.3, 0.9], 42, 16),
  ], 16, 0, m.end);
  const lineA: V3 = [-1.08, 0.17, 0.875], lineB: V3 = [-0.46, 0.62, 0.875];
  return (
    <TankWorld f={f} pose={cam} film={film} focus={f >= kat - 4 ? [-0.78, 0.36, 0.84] : null}>
      <StreetSet t={f} />
      <ParkedCar f={f} hole={flow} />
      <Drips from={[HOLE.skin[0], HOLE.skin[1] - 0.012, HOLE.skin[2] + 0.012]} t={f + 90} rate={4 + 3 * k01(f, baad, 30)} k={0.6 + 0.3 * k01(f, baad, 30)} />
      <Puddle at={[HOLE.skin[0], 0, HOLE.skin[2] + 0.03]} r={0.23 + 0.22 * k01(f, baad - 6, Math.max(20, m.end - baad + 6))} t={f} seed="hk1" hit={baad} />
      {/* "बाद": the danger after the bullet: the drip opens into a stream of petrol arcing onto the road */}
      <PetrolJet from={SKIN_JET.from} dir={SKIN_JET.dir} v={SKIN_JET.v} k={k01(f, baad - 4, 16)} t={f} hit={baad + 8} w={0.016} seed="prj" />
      <Fireball at={FILM_BALL.at} k={ballK} t={FILM_BALL.frozen} s={FILM_BALL.s} seed="fb1" />
      {f >= kat - 1 && <CutLine a={lineA} b={lineB} k={k01(f, kat, 22)} t={f} plane="xy" />}
    </TankWorld>
  );
};
export default Promise;
