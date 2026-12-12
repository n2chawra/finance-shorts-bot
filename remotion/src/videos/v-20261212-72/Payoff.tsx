// Payoff: "नियम है, ऐसा तार कम से कम {fact1} किलो का ज़ोर झेले।"
// The line crew's test stand: "नियम": the rule book's page turns and a stamp lands; "तार": the clamps pull and the wire
// straightens; "ज़ोर": the needle climbs round toward the red break mark; "झेले।": it holds there and the minimum
// strength paints on the dial.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Punch } from "../../three/daylight/howrah";
import { STAND, TestStand } from "../../three/daylight/powerline";
import { DayStage } from "../../three/daylight/stage";
import { Cam, camAt, k01 } from "./props";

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
  const k = 0.15 * k01(f, wire, 10) + 0.3 * k01(f, least, Math.max(8, kilo - least)) + 0.45 * k01(f, kilo, Math.max(12, bear - kilo));
  const pose = camAt(f, [
    { at: 0, pos: [-0.4, 1.55, 1.3], look: [-0.45, 0.95, 0.25], fov: 40 },
    { at: wire, pos: [0.0, 1.5, 1.9], look: [-0.1, 1.05, 0], fov: 42 },
    { at: bear, pos: [0.62, 1.4, 0.95], look: STAND.dial, fov: 36 },
  ], 14);
  return (
    <Freeze frame={f}>
      <DayStage sun={[-10, 8, 10]} fog={{ near: 10, far: 40 }} fogColor="#e6d6c0" shadowBox={2.5} shadowAt={[0, 0.8, 0]} focus={f > bear ? STAND.dial : null}>
        <Cam pose={pose} />
        <Punch f={f} hit={kilo} at={STAND.dial} amt={0.05}>
          <TestStand k={k} band={0.9} fig={fig} figK={k01(f, bear, 10)} flash={f > force + 10 && f < bear + 6 ? 1 : 0} page={k01(f, rule, 10)} stamp={k01(f, rule + 10, 4)} />
        </Punch>
      </DayStage>
    </Freeze>
  );
};
export default Payoff;
