// Rush: "हरी से {fact2}, और मोटी नारंगी से {fact3}।"
// "हरी": the green line opens, a thicker stream fills its jar faster and its tag shows its figure; "नारंगी": the orange
// line opens and gushes, its level shooting up past the others, its tag shows its figure.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Punch } from "../../three/daylight/howrah";
import { RACE, RaceRig } from "../../three/daylight/cannula";
import { Bay, Cam, camAt, k01, RIG } from "./props";

type Params = { fig?: { blue?: string; green?: string; orange?: string } };

const Rush: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const green = m.at("हरी", 2);
  const thick = m.at("मोटी", 22);
  const orange = m.at("नारंगी", 30);
  const g = k01(f, green, 8);
  const o = Math.max(0.35 * k01(f, thick, 6), k01(f, orange, 8));
  const span = Math.max(1, m.end);
  // levels grow at the rate each tube lets through (drawn, from the same order as the tags)
  const lb = 0.3 + 0.1 * (f / span);
  const lg = 0.05 + 0.5 * k01(f, green, span - green);
  const lo = 0.05 + 0.9 * k01(f, thick, span - thick);
  const pose = camAt(f, [
    { at: 0, pos: [RIG[0] + 0.05, 1.2, RIG[2] + 2.2], look: [RIG[0] + RACE.xs[1]!, 0.8, RIG[2]], fov: 46 },
    { at: thick, pos: [RIG[0] + 0.08, 1.3, RIG[2] + 2.45], look: [RIG[0] + 0.05, 0.88, RIG[2]], fov: 48 },
    { at: orange, pos: [RIG[0] + 0.1, 1.35, RIG[2] + 2.6], look: [RIG[0] + 0.05, 0.9, RIG[2]], fov: 48 },
  ], 16);
  return (
    <Bay f={f} look={pose.look}>
      <Cam pose={pose} />
      <Punch f={f} hit={orange} at={[RIG[0] + RACE.xs[2]!, 0.7, RIG[2]]} amt={0.04}>
        <RaceRig at={RIG} t={f + 60} open={[1, g, o]} levels={[lb, lg, lo]} tags={[fig.blue ?? "", fig.green ?? "", fig.orange ?? ""]} tagK={[1, k01(f, green + 6, 10), k01(f, Math.round(3.1 * 30), 8)]} sweep={0.25 + 0.5 * (f / span)} timerK={1} />
      </Punch>
    </Bay>
  );
};
export default Rush;
