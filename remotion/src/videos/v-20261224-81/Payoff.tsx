// Payoff: "and hiccups started in {fact1} of the healthy people tested. Just a stretch, no food."
// Ten small glass figures in two rows on deep blue, a tiny balloon glowing in each throat, a lab board above them.
// "hiccups": the first one's diaphragm kicks and it jolts; "started": three more jolt one after another, throats flashing
// gold; "healthy" (medium on the board): the board counts up to the share; "people": the four glow warm red, the six stay
// calm blue; "tested": the four keep jolting; "stretch": the balloons pulse, the stomachs empty.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { SourceLine } from "../../flat/kit";
import { Camera3D, Diaphragm, FigLabel3D, Focus, FoodPipe, glow, GlassBody, type CamAnchor, type V3 } from "../../three/index";
import { BlueStage, camKeys, k01, kickAt, pulse, q } from "./props";

type Params = { fig?: { share?: string } };
const S = 0.5;
const SPOTS: V3[] = [-0.48, -0.24, 0, 0.24, 0.48].flatMap((x) => [[x, 0, 0] as V3, [x, 1.0, -0.05] as V3]);
const HIC = [0, 3, 6, 9];
const ANCH: Record<string, CamAnchor> = {
  all: { look: [0, 1.05, 0], dir: [0.15, 0.06, 1], d: 1.75 },
  board: { look: [0, 1.7, 0], dir: [0.1, 0.02, 1], d: 1.4 },
};

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const share = (p.beat.params as Params).fig?.share ?? "";
  const hic = m.at("hiccups", 4), started = m.at("started", 18), healthy = m.at("healthy", 40), people = m.at("people", 52);
  const inn = m.at("in", 30), just = m.at("just", 76), tested = m.at("tested", 64), stretch = m.at("stretch", 84);
  const startOf = (j: number) => (j === 0 ? hic : started + (j - 1) * 6);
  return (
    <BlueStage f={f} motes={[0, 1, 0]} spread={2} overlay={<SourceLine p={p} y={1290} />}>
      <Camera3D keys={camKeys(p, ANCH)} seed="payoff" drift={0.004} />
      <Focus at={[0, 1.0, 0]} range={1.5} />
      {SPOTS.map((at, i) => {
        const j = HIC.indexOf(i);
        const on = j >= 0 && f >= startOf(j);
        const period = 26 + 5 * j;
        const kick = on ? kickAt(f, startOf(j) + Math.floor((f - startOf(j)) / period) * period) : 0;
        const warm = j >= 0 ? k01(f, people, 10) : 0;
        return (
          <group key={i} position={at} scale={S}>
            <GlassBody f={f + i * 7} jolt={kick} color={warm > 0.5 ? "#ffb0a0" : "#9fd4ff"} k={0.9} />
            <Diaphragm hit={on ? startOf(j) : undefined} kick={kick} lit={on ? 0.6 * pulse(f, startOf(j) + 2, 10) + 0.4 * warm : 0} f={f + i * 7} beat={false} />
            <FoodPipe stomach={j >= 0 ? 0.3 * (1 - k01(f, stretch, 16)) : 0.3} balloon={0.8 + 0.2 * (j >= 0 ? pulse(f, stretch + 4, 10) : 0)} f={f} />
            {f >= just && <mesh position={[0, 1.43, 0.0]} material={glow("#ffe08a", q(0.9 * k01(f, just, 6), 20))} userData={{ noClip: true }}><sphereGeometry args={[0.025, 12, 10]} /></mesh>}
            {on && <mesh position={[0, 1.475, 0.04]} material={glow("#ffd36b", q(0.3 + 0.7 * kick, 20))} userData={{ noClip: true }}><sphereGeometry args={[0.02, 12, 10]} /></mesh>}
          </group>
        );
      })}
      {f >= inn && <FigLabel3D fig={share} caption="got hiccups" at={[0, 2.02, 0]} start={inn} count={Math.max(12, healthy + 16 - inn)} px={150} />}
    </BlueStage>
  );
};
export default Payoff;
