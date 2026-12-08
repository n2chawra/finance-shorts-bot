// Payoff: "And that is the point: more than {fact2} of the MAX Ten's design is the same as the MAX models before it."
// The jet climbing out over the desert at sunset, gear stowed (wide): "more": a ghost outline of the shorter MAX
// slides over it; "design" (medium): they line up; "same": the jet glows cyan where they match; "MAX": only the
// stretch glows amber; "before" (close): the figure lands on a stamp by the body.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, DesertRidge, direct, FigLabel3D, JET, MaxJet, Stage3D } from "../../three/index";
import { FOG, k01, Over, SKY } from "./props";

type Params = { fig?: { same?: string } };

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const point = m.at("point", 4);
  const more = m.at("more", 30);
  const design = m.at("design", 50);
  const same = m.at("same", 70);
  const max = m.at("max", 80);
  const before = m.at("before", 100);
  const y = 4 + f * 0.01;
  const ghostIn = k01(f, more, 18);
  const keys = direct({}, [
    { at: 0, move: "push", look: [0, y + 0.8, 0], dir: [0.7, -0.12, 0.7], from: 10, to: 9.5, dur: 20, fov: 40 },
    { at: design, move: "push", look: [0.5, y + 0.9, 0], dir: [0.6, -0.05, 0.8], from: 9.5, to: 8, dur: 18 },
    { at: before, move: "push", look: [1.6, y + 1.6, 0.6], dir: [0.55, 0.0, 0.84], from: 8, to: 5.5, dur: 18 },
  ]);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={SKY} floor={false} bloom={1} dof={0} blur={1} shadowBox={14} fog={{ ...FOG, color: "#3a3550", far: 110 }} overlay={<Over p={p} />}>
        <Camera3D keys={keys} seed="v0821-payoff" />
        <DesertRidge position={[0, -3, 0]} />
        <group position={[0, y, 0]}>
          <MaxJet pitch={0.1} extend={1} shrink={1} retract={1} bodyLit={k01(f, same, 8) * (1 - k01(f, max, 8)) * 0.8} stretchLit={Math.max(k01(f, max, 6), k01(f, design, 8) * 0.8)} f={f} hit={[m.at("is", 60), m.at("it", 110), m.at("fig", 40), point, m.at("that", 8), m.at("than", 36), m.at("tens", 44), design, same, max]} />
          {ghostIn > 0.05 && (
            <MaxJet len={JET.short} position={[(JET.long - JET.short) / 2, 1.6 * (1 - ghostIn) + 0.004, 0.02]} pitch={0.1} extend={1} shrink={1} retract={1} ghost={1} />
          )}
        </group>
        {fig.same && <FigLabel3D fig={fig.same} caption="same design" at={[1.6, y + 1.9, 0.6]} start={m.at("fig", 60)} count={14} px={84 + 10 * Math.max(0, 1 - Math.abs(f - before) / 6)} color={JET.cyan} />}
      </Stage3D>
    </Freeze>
  );
};
export default Payoff;
