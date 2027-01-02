// Spent: "It leaves at just {fact10} pounds, steam most engines would cool back into water. So where does it go?"
// The aft cylinder cut open from outboard: "leaves": thin pale steam drops into the fat exhaust pipe; "pound": the low
// pressure writes on beside it; "cool": the pipe lights pale; "water" (one glide up and aft over the engines): both
// exhaust pipes run to the steel bulkhead; "go": a glowing "?" lights on the bulkhead.
import React from "react";
import { Easing, Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, FigLabel3D, Focus, TECH, TITANIC, tripleCyl } from "../../three/index";
import { A, crankAt, IllTag, k01, poseAt, Room } from "./props";

type Params = { fig?: { exhaust?: string } };

const Spent: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const leaves = m.at("leave", 6);
  const pounds = m.at("pound", 30);
  const enginesW = m.at("engines", 70);
  const cool = m.at("cool", 60);
  const water = m.at("water", 90);
  const go = m.at("go", 130);
  const d = tripleCyl(3);
  return (
    <Freeze frame={f}>
      <Room f={f} hit={[leaves, enginesW, cool, go]} crank={crankAt(f, 0.08)} fire={0.35} exhaust={0.15 + 0.85 * k01(f, leaves, 30)} ask={k01(f, go, 8)}
        starboard={{ see: 1, steam: [0.35, 0.8, 0.6, 0.35 * (1 - 0.5 * k01(f, leaves, 20))], exhaust: 0.7 * k01(f, cool, 10), hit: [leaves, go] }}
        port={{ exhaust: 0.7 * k01(f, enginesW, 10) }}
        overlay={<IllTag />}>
        <Camera3D keys={[
          { f: 0, ...poseAt(A.lpOut, 1), fov: 40 },
          { f: Math.max(2, water - 4), ...poseAt(A.lpOut, 0.9), fov: 40, ease: Easing.inOut(Easing.sin) },
          { f: Math.min(m.end - 2, water + 32), ...poseAt(A.pipeWall, 1), fov: 40, ease: Easing.inOut(Easing.sin) },
        ]} seed="v0221-spent" />
        <Focus at={f < water ? A.lpOut.look : A.pipeWall.look} range={18} />
        {fig.exhaust && <FigLabel3D fig={fig.exhaust} caption="POUNDS LEFT" at={[d.x - 2.4, d.y0 + 1.4, TITANIC.engineZ + 0.6]} start={pounds} end={water + 10} count={12} px={90} color="#cfe6ff" />}
      </Room>
    </Freeze>
  );
};
export default Spent;
