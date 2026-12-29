// Hook: "पेट्रोल टैंक में गोली लगी, फिर भी कार फटी क्यों नहीं?"
// Frame 0 (story.json first_ten.frame0, from the leak beat): close on the red hatchback's rear quarter from behind and to
// the side, petrol already jetting in an arc out of the bullet hole in the sill onto the dusty street, the wet patch
// spreading, no flame anywhere; the camera already creeping in. To the end of "पेट्रोल": cut to the hook's own shot, the
// side street at noon, the car parked whole by the wall, and the camera slides along it to the fuel flap on the rear
// quarter. "गोली": close: a bullet hole punches into the sill below the rear door, paint chips flying (acts). "कार":
// petrol starts dripping from it onto the road. "फटी": the camera pulls back: the car just stands there, whole, the drip
// growing and the wet patch spreading under it (first_ten.on_screen, still unexplained).
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { BulletHole, camPath, CK, Drips, HOLE, HOOK0, HOOK0_IN, HOOK0_JET_W, JET_LAND, k01, ParkedCar, PetrolJet, Puddle, SKIN_JET, Spark, StreetSet, TankWorld, Tracer } from "./tankset";

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const pet = m.at("पेट्रोल", 6);
  const cut = Math.max(pet + 10, 16);
  const gol = Math.max(m.at("गोली", 40), cut + 8);
  const kar = Math.max(m.at("कार", 70), gol + 10);
  const fat = Math.max(m.at("फटी", 92), kar + 8);

  if (f < cut) {
    // frame 0: the loop's state (as the share beat ends): the jet running, the patch under it, the camera creeping in
    // pulled back so it reads in half a second: the red car's rear half, its wheel, the hole with its stream, the puddle
    const cam = camPath(f, [CK(0, HOOK0.pos, HOOK0.look, HOOK0.fov), CK(1, HOOK0_IN.pos, HOOK0_IN.look, HOOK0_IN.fov, Math.max(8, cut - 1))], 12, 0, cut);
    return (
      <TankWorld f={f} pose={cam} focus={HOLE.skin} shadowBox={3.2}>
        <StreetSet t={f} />
        <ParkedCar f={f} hole={0.55} />
        <PetrolJet from={SKIN_JET.from} dir={SKIN_JET.dir} v={SKIN_JET.v} k={1} t={f + 40} w={HOOK0_JET_W} />
        <Puddle at={JET_LAND} r={0.26 + 0.004 * f} t={f} seed="hk0" stretch={[1.3, 1]} />
      </TankWorld>
    );
  }

  // the hook's own shot: the car whole, then the shot, the drip
  const holeK = f < gol ? 0 : f < kar ? 0.04 : 0.04 + 0.28 * k01(f, kar, Math.max(20, m.end - kar));
  const cam = camPath(f, [
    // the car parked whole by the wall, framed on its rear quarter and the sill, a slow creep toward the sill for "गोली"
    CK(cut, [-2.9, 1.5, 3.3], [-0.85, 0.45, 0.8], 41),
    // (2026-12-28: not so close: the car's rear quarter, wheel and sill stay readable while the drip starts)
    CK(cut + 1, [-2.6, 1.3, 2.95], [-0.85, 0.4, 0.85], 40, Math.max(14, gol - cut + 6)),
    // "फटी": eased back out: the car stands whole, the drip falling
    CK(fat, [-3.5, 1.95, 3.6], [-0.8, 0.45, 0.7], 42, Math.max(16, m.end - fat - 2)),
  ], 18, 0, m.end);
  const flash = f < cut + 4 ? 1 - (f - cut) / 4 : 0;
  const shake = f >= gol && f < gol + 6 ? Math.sin((f - gol) * 3.1) * 0.012 * (1 - (f - gol) / 6) : 0;
  const pose = { ...cam, pos: [cam.pos[0] + shake, cam.pos[1] + shake * 0.6, cam.pos[2]] as typeof cam.pos };
  return (
    <TankWorld f={f} pose={pose} exposure={1.28 * (1 + 0.4 * flash)} focus={f >= gol - 2 ? HOLE.skin : null}>
      <StreetSet t={f} />
      <ParkedCar f={f} hole={holeK} />
      {/* "गोली": the round streaks in from the street and strikes the sill with a spark */}
      <Tracer a={[1.8, 0.62, 6.2]} b={[HOLE.skin[0], HOLE.skin[1], HOLE.skin[2] + 0.02]} k={(f - (gol - 5)) / 5} />
      <Spark at={[HOLE.skin[0], HOLE.skin[1], HOLE.skin[2] + 0.02]} f={f} hit={gol} len={9} s={1.6} seed="hksp" />
      <BulletHole at={[HOLE.skin[0], HOLE.skin[1], HOLE.skin[2] + 0.004]} n={[0, 0, 1]} r={0.011} f={f} hit={gol} ring="#d4d6d8" chips="#b3261e" seed="hkb" />
      {f >= kar - 2 && <Drips from={[HOLE.skin[0], HOLE.skin[1] - 0.012, HOLE.skin[2] + 0.012]} t={f - kar} rate={2.2 + 2.5 * k01(f, kar, 50)} k={0.6 * k01(f, fat, 30)} />}
      {f >= kar && <Puddle at={[HOLE.skin[0], 0, HOLE.skin[2] + 0.03]} r={0.03 + 0.2 * k01(f, kar, Math.max(30, m.end - kar))} t={f} seed="hk1" />}
    </TankWorld>
  );
};
export default Hook;
