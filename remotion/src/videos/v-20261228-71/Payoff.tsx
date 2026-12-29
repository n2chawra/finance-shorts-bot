// Payoff: "फ़िल्म का आग का गोला? वो छिपाकर लगाया धमाका होता है।"  A plain cut: the same street dressed as an action-film
// location (the film look): from behind the crew, a cine camera on its dolly track, two lamps, cones and tape, the red
// hatchback parked by the wall, whole, no hole. "गोला": the clapper snaps shut in a crew member's hand. "छिपाकर": low and
// close behind the car's rear wheel: a small grey box taped on the ground under the car, out of the film camera's sight, a
// red wire running away from it. "धमाका": back to medium: the stunt fireball goes off from that box behind the car, and the
// car's sill, tank and body stay whole; the crew stand far off behind their camera.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { camPath, CK, ChargeBox, FilmCrew, Fireball, k01, ParkedCar, StreetSet, TankWorld, type V3 } from "./tankset";

const BOX: V3 = [-1.6, 0.065, -0.3];

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const gola = m.at("गोला", 6);
  const chip = Math.max(m.at("छिपाकर", 40), gola + 12);
  const dham = Math.max(m.at("धमाका", 80), chip + 12);
  const ball = k01(f, dham, 16);
  const cam = camPath(f, [
    // wide from behind the crew and their camera
    CK(0, [3.4, 2.8, 11.2], [-0.4, 0.8, 0.8], 42),
    CK(1, [2.6, 2.6, 10.4], [-0.5, 0.75, 0.6], 42, Math.max(12, chip - 4)),
    // "छिपाकर": low and close behind the rear wheel, under the car
    CK(chip, [-3.0, 0.78, 0.65], [-1.6, 0.1, -0.25], 40, 12),
    // "धमाका": back to medium as it goes off
    // (2026-12-28: from the street side, clear of the crew's reflector, which stood edge-on in the old view as a white bar)
    CK(dham - 2, [-1.8, 2.3, 6.4], [-1.6, 1.0, 0.0], 42, 16),
  ], 16, 0, m.end);
  const shake = f >= dham && f < dham + 10 ? Math.sin((f - dham) * 2.9) * 0.04 * (1 - (f - dham) / 10) : 0;
  const pose = { ...cam, pos: [cam.pos[0] + shake, cam.pos[1] + shake * 0.5, cam.pos[2]] as V3 };
  return (
    <TankWorld f={f} pose={pose} film={1} focus={f >= chip - 2 && f < dham ? BOX : null} exposure={1.28 * (1 + 0.05 * ball)}>
      <StreetSet t={f} people={false} />
      <FilmCrew f={f} clap={k01(f, gola - 3, 4)} />
      <ParkedCar f={f} hole={0} />
      <ChargeBox at={BOX} yaw={0.3} wireTo={[-0.6, 0.005, 3.6]} glow={f >= dham && f < dham + 4 ? 1 - (f - dham) / 4 : 0} />
      <Fireball at={[BOX[0] - 0.75, 0.85, BOX[2] + 0.2]} k={ball} t={f} s={1.8} seed="fb2" f={f} hit={dham + 6} />
    </TankWorld>
  );
};
export default Payoff;
