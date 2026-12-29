// FilmShot: "फ़िल्म में तो यही एक गोली, पूरी कार को आग का गोला बना देती है।"  Beat 2 (first_ten.beat2: sharpen), a what-if
// on the hook's own car. It opens on the hook's last view (the car whole, the drip falling). "फ़िल्म": the street turns to
// the action-film look (warmer, punchier light) and the camera drops low to the tank's place under the rear seat, the hole
// in the sill in front of it. "गोली": a film tracer streaks in across the road and strikes the sill, a flash. "आग": the
// what-if: the car's rear swells into an orange fireball, the camera thrown back wide (harm); the fireball hangs there,
// frozen, and the next beat runs it back into the real car.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { camPath, CK, Drips, FILM_BALL, Fireball, HOLE, k01, ParkedCar, Puddle, Spark, StreetSet, TankWorld, Tracer, type V3 } from "./tankset";

const FilmShot: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fil = m.at("फ़िल्म", 4);
  const gol = Math.max(m.at("गोली", 40), fil + 10);
  const aag = Math.max(m.at("आग", 78), gol + 12);
  const film = k01(f, fil - 2, 10);
  // the fireball grows over 14 frames from "आग", then freezes (its churn stops) and hangs
  const ballK = k01(f, aag, 14);
  const ballT = FILM_BALL.frozen + Math.min(0, f - aag - 16);
  const cam = camPath(f, [
    // the hook's last view
    CK(0, [-3.7, 2.05, 3.4], [-0.75, 0.42, 0.6], 42),
    // "फ़िल्म": low to the tank's place behind the sill
    CK(fil, [-2.0, 0.95, 2.45], [-0.8, 0.3, 0.6], 40, 16),
    // "गोली": in close on the sill as the tracer strikes
    CK(gol - 4, [-1.5, 0.78, 1.85], [-0.8, 0.3, 0.84], 38, 10),
    // "आग": thrown back wide by the blast
    CK(aag, [-7.2, 3.3, 7.0], [-0.6, 1.15, 0.2], 44, 12),
  ], 16, 0, m.end);
  const shake = f >= aag && f < aag + 12 ? Math.sin((f - aag) * 2.7) * 0.05 * (1 - (f - aag) / 12) : 0;
  const pose = { ...cam, pos: [cam.pos[0] + shake, cam.pos[1] + shake * 0.5, cam.pos[2]] as V3 };
  const tracerK = (f - (gol - 5)) / 5;
  return (
    <TankWorld f={f} pose={pose} film={film} focus={f < aag ? HOLE.skin : null} exposure={1.28 * (1 + 0.06 * ballK)}>
      <StreetSet t={f} />
      <ParkedCar f={f} hole={0.32} />
      <Drips from={[HOLE.skin[0], HOLE.skin[1] - 0.012, HOLE.skin[2] + 0.012]} t={f + 60} rate={4} k={0.6} />
      <Puddle at={[HOLE.skin[0], 0, HOLE.skin[2] + 0.03]} r={0.23} t={f} seed="hk1" />
      <Tracer a={[3.2, 0.55, 7.5]} b={[HOLE.skin[0], HOLE.skin[1], HOLE.skin[2] + 0.02]} k={tracerK} />
      <Spark at={[HOLE.skin[0], HOLE.skin[1], HOLE.skin[2] + 0.02]} f={f} hit={gol} s={2.2} seed="fsp" />
      <Fireball at={FILM_BALL.at} k={ballK} t={ballT} s={FILM_BALL.s} seed="fb1" />
    </TankWorld>
  );
};
export default FilmShot;
