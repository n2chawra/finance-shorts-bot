// Kneel: "Its landing gear shortens, the wheels never moving, and the whole parked jet sinks,"
// On the hook's framing (match). "landing": the camera pushes onto the right main gear pod as its skin turns
// see-through; "gear": the two legs and their six-wheel bogies inside glow amber; "shortens": each leg slides up into
// itself as the jet rides down over its wheels; "wheels": a cyan line lands under the planted tyres; "never": a TYRES
// STAY PUT tag lands on them while the pod slides down past the chocks; "whole": the camera eases back to the whole jet;
// "parked": wing, engines and tail ride down together; "sinks": the height pole's amber ring slides toward the cyan mark.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Label3D, TECH } from "../../three/index";
import { Galaxy } from "../../three/Galaxy";
import { Abrams, HeightPole } from "../../three/Convoy";
import { HOOK_KNEEL1, POLE, TANK_X1, TANK_Z } from "./Hook";
import { anchors, BED_MARK, Dawn3D, dropAt, floorAt, IllTag, k01, keys, shot, SIDE, SIDE_WIDE, Strip } from "./props";

/** The kneel the beat leaves for the floor beat. */
export const KNEEL_END = 0.99;

const Kneel: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const landing = m.at("landing", 2);
  const gear = m.at("gear", 10);
  const shortens = m.at("shortens", 18);
  const wheels = m.at("wheels", 34);
  const never = m.at("never", 44);
  const whole = m.at("whole", 60);
  const parked = m.at("parked", 70);
  const sinks = m.at("sinks", 80);
  const end = p.beat.frames;
  // held still on the pod while it sinks: almost all the travel between "shortens" and "whole" (about a wheel's height)
  const kneel = keys(f, [[0, HOOK_KNEEL1], [shortens - 2, HOOK_KNEEL1 + 0.03], [whole - 2, 0.97], [end, KNEEL_END]], (t) => t);
  const see = k01(f, landing, 14) * (1 - 0.5 * k01(f, whole, 20));
  const A = anchors(0.6);
  // from the hook's last framing, one push onto the whole gear pod (legs, bogies and the belly above them in frame), held
  // while the legs shorten; on "whole" it eases back out to the whole jet riding down.
  const POD: [number, number, number] = [0.2, 1.6, 4.2];
  // where the pod's bottom starts: a fixed amber tick beside it, so the sink reads against something that never moves
  const podBottom0 = 2.95 - 1.3 + dropAt(HOOK_KNEEL1);
  const cam = [
    shot(SIDE.look, SIDE.dir, SIDE.d, 0),
    shot(SIDE.look, SIDE.dir, SIDE.d, Math.max(0, landing - 2)),
    shot(POD, [0.45, 0.07, 1], 27, Math.max(landing + 14, 12)),
    shot(POD, [0.45, 0.07, 1], 27, whole),
    shot(SIDE_WIDE.look, SIDE_WIDE.dir, SIDE_WIDE.d, Math.min(end - 2, whole + 32)),
  ];
  return (
    <Dawn3D f={f} overlay={<IllTag top={250} />}>
      <Camera3D keys={cam} seed="v2921-kneel" />
      <Focus at={f > landing + 6 && f < whole + 10 ? POD : A.whole!.look} range={f > landing + 6 && f < whole + 10 ? 16 : 45} />
      <Galaxy f={f} kneel={kneel} visor={1} bayLit={1} gearSee={see} gearLit={k01(f, gear - 2, 8)} tyreLine={k01(f, wheels - 2, 8)} chocks hit={[gear, sinks]} />
      <HeightPole position={POLE} mark={BED_MARK} ring={floorAt(kneel)} h={4.5} lit={1} />
      <Abrams position={[TANK_X1, 0, TANK_Z]} rotation-y={Math.PI} />
      <Strip a={[-6.5, podBottom0, 5.9]} b={[7.0, podBottom0, 5.9]} k={k01(f, landing + 6, 10)} color={TECH.amber} w={0.14} />
      <Label3D at={[-3.0, 0.4, 5.6]} offset={[1.2, -1.6, 2.0]} text="TYRES STAY PUT" start={never} end={whole + 20} px={50} color="#5fe3ff" dot={0.1} />
      <Label3D at={[POLE[0], floorAt(kneel), POLE[2]]} offset={[2.4, 1.8, 1.2]} text="FLOOR" start={sinks - 4} px={50} color={TECH.amber} dot={0.12} />
    </Dawn3D>
  );
};
export default Kneel;
