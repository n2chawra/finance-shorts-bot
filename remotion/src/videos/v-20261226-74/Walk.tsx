// Walk: "अब मज़दूर पैदल उस तक पहुँचते हैं, जहाँ कुछ घंटे पहले गहरा पानी था।"
// Low tide, afternoon, on the mud along the beached ship's port side (the sea gone far out). Frame 0, medium: a gang of
// five in hard hats is already walking across the bare mud toward the towering hull, gas cylinders on their
// shoulders, their wet boot prints trailing back up the beach. "मज़दूर": they stride on, the leader in front.
// "पैदल": the camera drops to the leader's boots and walks beside them: boots pressing into the mud by the hull, the
// prints filling with water behind. "घंटे": the camera turns up the beach to the yard clock over the plot's gate: its
// hands race round a few hours. "पानी": pulling back high and wide over the ship's side, a ghost of the high tide that
// stood here flickers in over the mud, over the men's heads, glinting, and fades; the men reach the hull and stoop to
// stand their cylinders on the mud. "पहुँचते": the leader steps out of the sun into the ship's shadow on the mud (the hull
// casts it a few metres out under this video's walk sun), the gang following him in, their colours dropping into shade.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import type { V3 } from "../../three/daylight/stage";
import { AlangBeach } from "../../three/daylight/alangbeach";
import { AlangWorld, BK, camPath, heroPose, HeroShip, HIGH, LOW, RUN, st, TideGauge, TideBoat } from "./beachset";
import { Footprints, Gang, gangFor, GhostTide, manAt, smooth, WALK_END, WALK_SUN, YardClock } from "./cutset";

const TIDE = 0.04;
type Pose = { pos: V3; look: V3; fov: number };
const mix = (a: Pose, b: Pose, k: number): Pose => ({
  pos: [a.pos[0] + (b.pos[0] - a.pos[0]) * k, a.pos[1] + (b.pos[1] - a.pos[1]) * k, a.pos[2] + (b.pos[2] - a.pos[2]) * k],
  look: [a.look[0] + (b.look[0] - a.look[0]) * k, a.look[1] + (b.look[1] - a.look[1]) * k, a.look[2] + (b.look[2] - a.look[2]) * k],
  fov: a.fov + (b.fov - a.fov) * k,
});

const Walk: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const end = p.beat.frames;
  const at = (w: string, frac: number) => m.at(w, Math.round(frac * end));
  const mazdoor = at("मज़दूर", 0.08);
  const paidal = Math.max(at("पैदल", 0.17), mazdoor + 6);
  const ghante = Math.max(at("घंटे", 0.6), paidal + 20);
  const paani = Math.max(at("पानी", 0.84), ghante + 12);
  // "पहुँचते": the leader walks out of the sun into the ship's shadow on the mud (WALK_SUN casts the hull's shadow to
  // SHADOW_X), the gang following him in
  const pahunch = Math.min(Math.max(at("पहुँचते", 0.42), paidal + 6), ghante - 4);
  const men = gangFor(paani, pahunch);
  const lead = manAt(men[0]!, f);

  // the camera: medium on the gang, then the leader's boots (tracking him), the clock over the gate, then wide
  const base = camPath(f, [
    BK(0, [37, 4.6, -40], [21.5, 2.9, -60], 40),
    BK(mazdoor, [35, 4.2, -43], [21, 2.7, -60], 38, 40),
    // "घंटे": down low among the men, looking up past them at the towering hull, where the high tide's surface flickers
    // in over their heads on "पानी"
    // "घंटे": up and back to the high view over the men at the hull (the Cut beat's first framing), where the high tide's
    // surface flickers in over their heads on "पानी"
    BK(ghante - 4, WALK_END.pos, WALK_END.look, WALK_END.fov, Math.max(16, paani - ghante + 4)),
  ], 22, 0.03, end);
  const lf = lead.feet;
  // knees-down on the leader from low on his seaward side, looking past him toward the hull and the gang behind: his
  // gumboots squelching into the wet mud in the foreground, the rusty plating filling the top of the frame
  const boots: Pose = {
    pos: st([lf[0] + 2.3 + Math.sin(f * 0.25) * 0.02, lf[1] + 0.62, lf[2] + 2.9]),
    look: st([lf[0] - 1.3, lf[1] + 0.62, lf[2] - 1.7]),
    fov: 38,
  };
  const wBoots = smooth(paidal - 3, paidal + 11, f) * (1 - smooth(ghante - 6, ghante + 6, f));
  const pose = mix(base, boots, wBoots);
  const focus: V3 | null = wBoots > 0.5 ? st([lf[0], lf[1] + 0.35, lf[2]]) : null;

  // the clock's hands race forward a few hours as it is looked at
  const hours = 11.3 + 6.2 * smooth(ghante - 2, ghante + 26, f) + f / 1800;
  // the ghost of the high tide: flickers in on "पानी", glints, fades before the cut
  const on = smooth(ghante + 4, paani + 2, f);
  const flick = f < paani + 10 ? 0.65 + 0.35 * Math.abs(Math.sin((f - paani) * 0.9)) : 1;
  const off = 1 - smooth(Math.max(paani + 10, end - 12), Math.max(paani + 18, end - 1), f);
  const ghost = on * flick * off;
  const ship = heroPose(RUN.beached, LOW);

  // "पानी": a flash back to a few hours ago: the same view with the high tide standing deep over this mud (and nobody on
  // it), a white flash in and out; then back to the men at the hull
  const fb0 = paani - 3, fb1 = Math.max(paani + 14, end - 5);
  const back = f >= fb0 && f < fb1;
  const flash = f >= fb0 && f < fb0 + 3 ? 1 - (f - fb0) / 3 : f >= fb1 && f < fb1 + 3 ? 1 - (f - fb1) / 3 : 0;
  return (
    <AlangWorld f={f} pose={pose} sun={WALK_SUN} focus={focus} bokeh={wBoots > 0.5 ? 4 : 3} exposure={1.32 * (1 + 0.7 * flash)}>
      <AlangBeach t={f + 900} tide={TIDE} />
      <HeroShip pose={ship} rust={0.55} />
      <TideGauge t={f} lit={0.08} query={0.4} />
      <YardClock hours={hours} t={f} hit={ghante} />
      {!back && <Footprints men={men} f={f} />}
      {!back && <Gang men={men} f={f} />}
      <GhostTide level={HIGH + 0.4} k={back ? 1 : ghost * 0.3} t={f} x0={-140} x1={150} z0={-150} z1={110} />
      {/* a Koli boat lying tilted on the bare mud behind the men; in the flash back it floats upright on the high water */}
      <TideBoat x={31} z={-84} level={back ? HIGH + 0.6 : LOW} t={f + 900} yaw={1.35} seed="tw1" />
      <TideBoat x={-34} z={-70} level={back ? HIGH + 0.6 : LOW} t={f + 900} yaw={1.7} seed="tw2" hull="#b8442e" />
    </AlangWorld>
  );
};
export default Walk;
