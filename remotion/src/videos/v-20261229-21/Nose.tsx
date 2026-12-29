// Nose: "The Galaxy opens at both ends. Its whole nose swings up, over the cockpit, like a visor."
// In front of the kneeling Galaxy on the apron at sunrise, the nose shut. "galaxy": the real jet is back, seen from the
// front right; "opens": light leaks round the nose seam; "both": far back the rear door seams light too; "ends": a line
// of light runs along the belly from one seam to the other; "nose": the whole nose, radome and all, starts to lift;
// "swings": it swings up on its hinge, the bay's lit mouth opening under it; "cockpit": it clears the windscreen and
// rises over it; "visor": close on the hinge as it locks high, and the front ramp unfolds to the ground.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Label3D, TECH } from "../../three/index";
import { Galaxy, galaxyPoint } from "../../three/Galaxy";
import { Abrams } from "../../three/Convoy";
import { TANK_X1 } from "./Hook";
import { anchors, Dawn3D, HERO, IllTag, k01, keys, shot } from "./props";

const Nose: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const opens = m.at("opens", 8);
  const both = m.at("both", 18);
  const ends = m.at("ends", 24);
  const nose = m.at("nose", 34);
  const swings = m.at("swings", 42);
  const cockpit = m.at("cockpit", 56);
  const visorW = m.at("visor", 72);
  const end = p.beat.frames;
  const visor = keys(f, [[nose - 2, 0], [swings, 0.25], [cockpit, 0.7], [visorW + 6, 1]]);
  const ramp = k01(f, visorW + 4, Math.max(10, end - visorW - 8));
  const A = anchors(1);
  // the whole kneeling jet while both ends light (seams at nose and tail in one frame); on "nose" one glide round to the
  // side of the front section, the visor's whole swing up over the cockpit in profile; a small push in on "visor".
  const SIDE: [number, number, number] = [28.5, 9.5, 0];
  const cam = [
    shot(HERO.look, HERO.dir, HERO.d + 6, 0),
    shot(HERO.look, HERO.dir, HERO.d, nose - 4),
    shot(SIDE, [0.42, 0.1, 1], 56, nose + 30),
    shot(SIDE, [0.38, 0.1, 1], 52, visorW),
    shot([29.5, 9.8, 0], [0.36, 0.12, 1], 45, Math.min(end - 2, visorW + 26)),
  ];
  return (
    <Dawn3D f={f} overlay={<IllTag top={250} />}>
      <Camera3D keys={cam} seed="v2921-nose" />
      <Focus at={f < nose ? A.whole!.look : SIDE} range={f < nose ? 50 : 24} />
      <Galaxy f={f} kneel={1} visor={visor} ramp={ramp} seam={k01(f, opens - 2, 8) * (1 - k01(f, swings + 10, 20))} aftSeam={k01(f, both - 2, 8)}
        belly={k01(f, ends - 2, 14) * (1 - k01(f, nose + 6, 14))} bayLit={k01(f, swings, 14)} hit={[nose, visorW]} />
      <Abrams position={[TANK_X1 + 4, 0, -4]} rotation-y={Math.PI} />
      <Label3D at={galaxyPoint("hinge", 1)} offset={[-1.6, 3.0, 2.6]} text="HINGE" start={visorW} px={52} color={TECH.amber} dot={0.18} />
      <Label3D at={[29.2, 9.0 - 1.25, 1.6]} offset={[-2.4, -1.6, 3.2]} text="COCKPIT" start={cockpit + 2} px={50} color={TECH.white} dot={0.14} />
    </Dawn3D>
  );
};
export default Nose;
