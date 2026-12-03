// "Under the new rule, the boats keep coming, day after day, until every island is full." The camera pulls back round
// Tuvalu; NEW RULE is stamped on the sea; boats sail in from every side along their routes, more and more; the sun
// rises and sets over the sea; the atolls fill with people until they overflow.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Ball, Glow, Stage, View, motion } from "../../flat/kit";
import { MapRoute } from "../../flat/map";
import { Atoll, AtollCrowd, Boat, Map, On, Stamp, TUVALU, TUV_F, mix, type LL } from "./props";

const FROM: LL[] = [[174, -3], [182, -4], [183, -12], [174, -13], [173, -7], [183, -8], [177, -13], [180, -3.5]];

const Arrive: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const un = m.at("under", 2), ru = m.at("rule", 14), bo = m.at("boats", 26), co = m.at("coming", 40), da = m.at("day", 52), ev = m.at("every", 76), fu = m.at("full", 92);
  const f = mix(mix(TUV_F, { center: [178.2, -8.2], scale: 5200 }, m.lerp([un, bo + 10], [0, 1])), { center: [178.6, -8.4], scale: 7000 }, m.lerp([ev, fu + 16], [0, 1]));
  const sun = m.lerp([da, ev], [0, 1]);
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.03 + m.wave(70, 0.008)}>
        <Map f={f} india="#f6a04d">
          {FROM.map((s, i) => {
            const to = TUVALU[i % TUVALU.length]!;
            const start = i < 4 ? bo + i * 3 : co + (i - 4) * 3;
            return <MapRoute key={i} via={[[s[0] > 180 ? s[0] - 360 : s[0], s[1]], to]} k={m.lerp([start, start + 40], [0, 1])} color="#e8f4f2" width={5} mover={(x, y, a) => <Boat x={x} y={y} s={95} angle={a} t={m.t + i * 9} />} />;
          })}
          {TUVALU.map((pt, i) => <On key={i} at={pt} draw={(x, y) => <g>
            <Atoll x={x} y={y} s={60} k={1} t={m.t} glow={m.pulse(fu + i, 12)} />
            <AtollCrowd x={x} y={y} s={60} n={22} k={m.lerp([co + i * 2, fu + 6], [0.1, 1])} t={m.t} seed={`arr${i}`} spill={m.lerp([fu, fu + 14], [0, 1])} />
          </g>} />)}
        </Map>
      </View>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <Stamp x={540} y={420} text="NEW RULE" k={m.lerp([ru, ru + 6], [0, 1])} />
        {sun > 0 && sun < 1 && <g>
          <Glow x={140 + 800 * sun} y={620 - 220 * Math.sin(sun * Math.PI)} r={110} color="#ffd36b" o={0.6} />
          <Ball x={140 + 800 * sun} y={620 - 220 * Math.sin(sun * Math.PI)} r={44} fill="#ffd36b" />
        </g>}
      </svg>
    </Stage>
  );
};
export default Arrive;
