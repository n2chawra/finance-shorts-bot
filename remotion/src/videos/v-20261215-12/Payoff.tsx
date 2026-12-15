// "The empire it ran was {x_ratio} its size." The whole world again. "empire": the red empire flashes bright; "ran": the
// camera eases back to the world and the little United Kingdom cut-out, lifted off its home at true scale, slides out into the
// Atlantic with a ring round it; from "roll": the camera eases in on Africa, India and Australia and bright yellow true-scale copies of the UK drop one by one onto the red lands as the
// ratio on the stamp rolls up (the copies show the comparison; the figure is the code's); "size": the stamp slams.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, Flash, Glow, Ring, Stage, Stamp, View, countText, motion } from "../../flat/kit";
import { Lift } from "../../flat/map";
import { ATLANTIC, EMap, Empire, On, SEA, UK, WORLD, camMix } from "./props";

type Params = { fig?: { ratio?: string } };
// where copies of the UK outline land on the empire as the ratio counts up (the things it counts)
const COPIES: [number, number][] = [[8, 9], [78, 22], [30, -15], [133, -25], [35, 0], [75, 15], [25, -25], [120, -24], [30, 15], [85, 25], [44, 33], [145, -30]];
const WIDE = { center: WORLD.center, scale: WORLD.scale * 1.12 };

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ratio = (p.beat.params as Params).fig?.ratio ?? "";
  const em = m.at("empire", 14), ra = m.at("ran", 26), ro = m.at("roll", 50), si = m.at("size", 97);
  const roll = m.lerp([ro, si], [0.05, 1]);
  const close = { center: [45, 2] as [number, number], scale: 400 };
  const cam = m.t < ro - 6 ? camMix(ATLANTIC, WIDE, m.lerp([0, ra + 20], [0.6, 1])) : camMix(WIDE, close, m.lerp([ro - 6, ro + 30], [0, 1]));
  const step = (si - ro) / COPIES.length;
  return (
    <Stage p={p} bg={SEA} vignette={0.35}>
      <View zoom={1.03 + 0.03 * m.pulse(si + 2, 8) + m.lerp([ra, m.end], [0, 0.03])}>
        <EMap cam={cam} colors={{ [UK]: { fill: "#2d4f9e", k: 1, flag: "United Kingdom" } }}>
          <Empire k={1} except={[UK]} hit={em} />
          <Lift name={UK} to={[-15, 40]} k={m.lerp([ra, ra + 20], [0, 1])} fill="#2d4f9e" flag="United Kingdom" />
          <On at={[-15, 40]} draw={(x, y) => <Ring x={x} y={y} r={58} k={m.lerp([ra + 18, ra + 30], [0, 1])} hit={si} />} />
          {COPIES.map((pt, i) => {
            const f = Math.round(ro + i * step);
            return <On key={i} at={pt} draw={(x, y) => (
              <Alive x={x} y={y} k={m.pop(f)} hit={si + (i % 4)} ring="#ffd84a" ringR={30}>
                <Glow x={x} y={y} r={46} color="#ffd84a" o={0.55} />
                <Lift name={UK} to={pt} k={1} fill="#ffd84a" />
              </Alive>
            )} />;
          })}
          <On at={[58, -31]} draw={(x, y) => <Stamp x={x} y={y} text={m.t < si ? countText(ratio, roll) : ratio} size={84} color="#c63b3b" k={m.pop(ro)} hit={si} />} />
        </EMap>
        <Flash k={m.pulse(em + 2, 5) * 0.25} />
      </View>
    </Stage>
  );
};
export default Payoff;
