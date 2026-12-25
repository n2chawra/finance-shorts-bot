// Payoff: "so every drop drives a pump, and the pumps squeeze the fire harder: {fact1} tonnes of push from {fact2}
// kilograms of engine."
// The night stand again, the Raptor now firing whole. "every": every stream runs at once (methane blue, oxygen pale,
// both hot gases into the chamber) and the long blue-white flame roars down into the pit. "squeeze" (wide, the whole
// stand): the frame strains and shakes, the thrust gauge's needle swings up. "harder": the flame lengthens, the pit
// glows. "pump": both turbopumps spin up and every stream thickens. "tonnes": the gauge's readout counts up to the thrust figure. "from" (medium on the plate): the camera comes down to it; "kilograms": its
// mass figure writes on beside the roaring bell. "push": the needle slams to the top as the flame punches longer.
// "engine": the whole engine shudders in its frame.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion, SourceLine } from "../../flat/kit";
import { Camera3D, FigLabel3D, Focus, TECH, type WordCam } from "../../three/index";
import { A, camKeys, GAUGE_AT, IllTag, k01, PLATE_AT, RaptorStage, spin } from "./props";

type Params = { fig?: { thrust?: string; mass?: string } };

/** "from" comes down to the whole firing engine with both figures high in frame (it was a tilted crop of the bell). */
const CAMS: WordCam[] = [
  { sec: 0, size: "medium", on: "engine" },
  { at: "squeeze", size: "wide", on: "stand" },
  { at: "from", size: "medium", on: "figs" },
];

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const every = m.at("every", 9);
  const pump = m.at("pump", 39);
  const squeeze = m.at("squeeze", 73);
  const harder = m.at("harder", 98);
  const tonnes = m.at("tonnes", 138);
  const push = m.at("push", 168);
  const kilograms = m.at("kilograms", 207);
  const engine = m.at("engine", 225);
  const s = spin(f + 1300, 0.9, 1.3, pump, 16);
  const full = k01(f, every - 6, 12);
  return (
    <RaptorStage f={f} hit={[every, pump, squeeze, harder, tonnes, push, engine]} overlay={<><IllTag /><SourceLine p={p} y={250} /></>}
      engine={{
        cut: 1, fuelFire: 1, oxFire: 1, fuelSpin: s, oxSpin: -s, mainFire: 0.7 + 0.3 * full,
        flow: f / 30 + 0.6 * k01(f, pump, 20), flowK: Math.min(1, 0.6 * full + 0.4 * k01(f, pump, 10)), plume: true, plumeLen: 3.4 + 1.2 * k01(f, harder, 20) + 0.6 * k01(f, push, 6), actuate: 0.5,
        seed: "v2522",
      }}
      stand={{ fire: 0.6 + 0.4 * k01(f, harder, 16), shake: k01(f, squeeze, 8) + 1.5 * Math.max(0, 1 - Math.abs(f - engine - 4) / 10), needle: 0.8 * k01(f, squeeze, 50) + 0.2 * k01(f, push, 6), dialHit: [squeeze, tonnes, push] }}>
      <Camera3D keys={camKeys(p, A, CAMS)} seed="v2522-payoff" />
      <Focus at={f < squeeze ? A.engine!.look : f < m.at("from", 158) ? A.stand!.look : A.figs!.look} range={f < squeeze ? 6 : 9} />
      {fig.thrust && <FigLabel3D fig={fig.thrust} caption="tonnes of thrust" at={GAUGE_AT} start={tonnes - 4} count={20} px={92} color={TECH.amber} />}
      {fig.mass && <FigLabel3D fig={fig.mass} caption="kg of engine" at={PLATE_AT} start={kilograms - 8} count={16} px={84} color={TECH.white} />}
    </RaptorStage>
  );
};
export default Payoff;
