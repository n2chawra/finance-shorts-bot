// Straw: "Once the bend is full, water falling down the far side drags the rest after it, like a straw."
// Close on the crest: "full" the bend glows solid over its crest, a ring pulses there and the ? pops away;
// "falling" yellow chevrons and a fat arrow race down the far side to the floor; "drags" the camera eases back as the
// bowl's level is pulled down fast, a white arrow drawing it up into the near side; "rest" the bowl runs low;
// "straw" a glass with a bent straw beside the toilet: juice climbs up and over and runs out the same way.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { FlowArrow, Ring, Stage, View, motion } from "../../flat/kit";
import { ToiletCut } from "../../flat/house";
import { Bathroom, Chevrons, RimJets, Swirl, Query, StrawGlass, TS, TX, TY, bigToilet, cam } from "./props";

const Straw: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const full = m.at("full", 37), falling = m.at("falling", 65), drags = m.at("drags", 110), rest = m.at("rest", 127), straw = m.at("straw", 159);
  const c = cam(m, [{ f: 0, z: 1.3, cx: 470, cy: 960 }, { f: drags - 20, z: 1.02, cx: 550, cy: 880 }], 40);
  const bowl = 0.66 - 0.12 * m.lerp([falling, drags], [0, 1]) - 0.46 * m.lerp([drags, rest + 20], [0, 1]);
  const [kx, ky] = bigToilet.crest;
  const [sx, sy] = bigToilet.sump;
  const K = bigToilet.crestK;
  const fall = m.lerp([falling - 4, falling + 8], [0, 1]);
  return (
    <Stage p={p} bg="#cfe3f2">
      <View zoom={c.zoom} cx={c.cx} cy={c.cy}>
        <Bathroom deco t={f} />
        <ToiletCut x={TX} y={TY} s={TS} t={f} tank={0.12} flap={0.7} bowl={bowl} trap={1} flow={1.2 + 1.5 * fall} glowBend={0.4 + 0.6 * m.lerp([full - 4, full + 6], [0, 1])} />
        <RimJets bowl={bowl} k={0.35} t={f} />
        <Swirl bowl={bowl} k={1} t={f} />
        <Chevrons pts={bigToilet.trap} k0={0} k={K} t={f} speed={0.5 + 0.6 * m.lerp([drags, drags + 8], [0, 1])} n={4} size={44} />
        <Chevrons pts={bigToilet.trap} k0={K} k={1} t={f} speed={0.4 + 0.9 * fall} n={4} size={44 + 10 * fall} color={fall > 0.5 ? "#ffd84a" : "#ffffff"} />
        <Ring x={kx + 10} y={ky + 10} r={110} ry={90} k={m.lerp([full, full + 12], [0, 1])} hit={falling} out={drags} color="#ffd84a" />
        <FlowArrow from={[230, ky + 20]} to={[230, TY - 60]} k={m.lerp([falling - 2, falling + 12], [0, 1])} width={50} color="#ffd84a" hit={drags} out={straw - 14} />
        <FlowArrow from={[sx + 150, TY - 380]} to={[sx + 30, sy + 10]} k={m.lerp([drags - 2, drags + 12], [0, 1])} width={40} color="#ffffff" hit={rest} />
        <Query x={205} y={900} k={1 - m.lerp([full, full + 8], [0, 1])} t={f} size={130} />
        <g transform={`translate(${-420 * (1 - m.lerp([straw - 14, straw], [0, 1]))} 0)`}>
          <StrawGlass x={170} y={TY - 10} s={0.85} k={m.lerp([straw - 6, m.end], [0, 1])} t={f} />
        </g>
      </View>
    </Stage>
  );
};
export default Straw;
