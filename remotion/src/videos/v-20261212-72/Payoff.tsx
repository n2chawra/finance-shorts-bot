// Payoff: "नियम है, ऐसा तार कम से कम {fact1} किलो का ज़ोर झेले।"
// The line crew's test stand: "नियम": the rule book's page turns and a stamp lands; "तार": the clamps pull and the wire
// straightens as the camera eases over to the dial; the needle climbs as the figure is said, which paints on the
// dial, the whole dial in frame; "झेले।": the needle reaches the end of the green band and trembles there, holding.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Punch } from "../../three/daylight/howrah";
import { STAND, TestStand } from "../../three/daylight/powerline";
import { DayStage } from "../../three/daylight/stage";
import { Cam, camFlow, k01 } from "./props";

type Params = { fig?: { strength?: string } };

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig?.strength ?? "";
  const rule = m.at("नियम", 2);
  const wire = m.at("तार", 16);
  const least = m.at("कम", 26);
  const kilo = m.at("किलो", 34);
  const force = m.at("ज़ोर", 40);
  const bear = m.at("झेले।", 56);
  const num = Math.max(least + 8, kilo - 20); // the figure is being said
  const tremble = f > bear ? 0.006 * Math.sin((f - bear) * 0.9) * Math.exp(-(f - bear) / 18) : 0;
  const k = 0.12 * k01(f, wire, 12) + 0.5 * k01(f, least, Math.max(10, num - least)) + 0.28 * k01(f, num, Math.max(12, bear - num)) + tremble;
  const pose = camFlow(f, [
    { at: 0, pos: [-0.25, 1.45, 1.75], look: [-0.38, 0.92, 0.15], fov: 40 },
    { at: wire, pos: [0.2, 1.35, 1.95], look: [-0.05, 0.98, 0.05], fov: 40 },
    { at: num, pos: [0.62, 1.42, 2.0], look: [0.52, 1.3, 0.12], fov: 36 },
  ], 30, 0.08);
  return (
    <Freeze frame={f}>
      <DayStage sun={[-10, 8, 10]} fog={{ near: 10, far: 40 }} fogColor="#e6d6c0" shadowBox={2.5} shadowAt={[0, 0.8, 0]} focus={f > num + 20 ? STAND.dial : null}>
        <Cam pose={pose} />
        <Punch f={f} hit={kilo} at={STAND.dial} amt={0.05}>
          <TestStand k={k} band={0.9} fig={fig} figK={k01(f, num, 12)} flash={f > force + 10 && f < bear + 6 ? 1 : 0} page={k01(f, rule, 10)} stamp={k01(f, rule + 10, 4)} />
        </Punch>
      </DayStage>
    </Freeze>
  );
};
export default Payoff;
