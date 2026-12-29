// Loop: "Then the doors shut, the gear stands tall, and at the next base,"
// The whole kneeling Galaxy on the apron, open at both ends. "doors": the rear doors swing shut, the ramps fold up and
// the visor swings down; "gear": the legs push the fuselage back up off its knees; "tall": it stands at full height, the
// height pole's ring climbing; "base": a cut low beside the right main gear pod at the next base, the nose already up
// and the jet starting to sink, the tank waiting: the hook's frame 0 (its camera, kneel and tank).
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus } from "../../three/index";
import { Galaxy } from "../../three/Galaxy";
import { Abrams, HeightPole } from "../../three/Convoy";
import { HOOK_KNEEL0, HOOK_VISOR0, POLE, TANK_X0, TANK_X1, TANK_Z } from "./Hook";
import { anchors, BED_MARK, Dawn3D, floorAt, HERO, IllTag, k01, keys, OPEN, shot } from "./props";

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const doors = m.at("doors", 4);
  const gear = m.at("gear", 20);
  const tall = m.at("tall", 32);
  const base = m.at("base", 52);
  const after = f >= base;
  const shut = k01(f, doors - 2, 22);
  const kneel = after ? keys(f, [[base, 0], [p.beat.frames - 1, HOOK_KNEEL0]], (t) => t) : 1 - k01(f, gear - 2, Math.max(12, tall + 8 - gear));
  const A = anchors(after ? 0.1 : kneel);
  // the whole jet closing up and standing tall, a slow push; on "base" a cut to the hook's frame 0 (OPEN), held to the end.
  const cam = [
    shot(HERO.look, HERO.dir, HERO.d + 12, 0),
    shot(HERO.look, HERO.dir, HERO.d, base - 1),
    shot(OPEN.look, OPEN.dir, OPEN.d + 3, base, { cut: true }),
    shot(OPEN.look, OPEN.dir, OPEN.d, p.beat.frames),
  ];
  return (
    <Dawn3D f={f} overlay={<IllTag top={250} />} line={after ? 16 : 22}>
      <Camera3D keys={cam} seed="v2921-loop" />
      <Focus at={after ? OPEN.look : A.whole!.look} range={after ? 30 : 50} />
      {after ? (
        <Galaxy f={f} kneel={kneel} visor={keys(f, [[base, 0.55], [p.beat.frames - 1, HOOK_VISOR0]], (t) => t)} chocks />
      ) : (
        <Galaxy f={f} kneel={kneel} visor={1 - shut} ramp={1 - k01(f, doors - 4, 14)} aft={1 - shut} aftRamp={1 - k01(f, doors - 4, 14)} bayLit={1 - shut} hit={[gear, tall]} />
      )}
      <HeightPole position={POLE} mark={BED_MARK} ring={floorAt(kneel)} h={4.5} lit={after ? 0 : 1} />
      <Abrams position={[after ? TANK_X0 : TANK_X1 + 6, 0, TANK_Z]} rotation-y={Math.PI} />
    </Dawn3D>
  );
};
export default Loop;
