// "The eruption went on for years, and Surtsey grew to {fact3} square kilometres of black rock and ash." Lava glows on
// the island; a calendar flips on the sign; the coast pushes out as lava spreads; the area sign counts up to the figure;
// grey ash dunes ripple across the island.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, countText, motion } from "../../flat/kit";
import { Isle, Map, On, SURTSEY, Sign, Waves, mix, type Frame } from "./props";
import { Scenery } from "./props";

type Params = { fig?: { area?: string } };
const A: Frame = { center: [-20.45, 63.37], scale: 52000 };
const B: Frame = { center: [-20.45, 63.38], scale: 46000 };

const Grew: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const area = (p.beat.params as Params).fig?.area ?? "";
  const er = m.at("eruption", 4), ye = m.at("years", 20), gr = m.at("grew", 34), sq = m.at("square", 46), as = m.at("ash", 70);
  const f = mix(A, B, m.lerp([gr - 4, gr + 16], [0, 1]));
  const r = 70 + m.lerp([gr, sq + 20], [0, 60]);
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.03 + m.wave(70, 0.008)}>
        <Map f={f}>
          <Scenery t={m.t} />
          <On at={SURTSEY} draw={(x, y) => (
            <g>
              <Waves x={x} y={y + 330} t={m.t} n={6} />
              <Isle x={x} y={y} r={r} t={m.t} steam={0.6} lava={m.lerp([er, er + 10], [0, 1])} />
              {m.t >= gr ? [0, 1, 2, 3, 4, 5].map((i) => {
                const a = i * 1.05, k = m.lerp([gr + i * 3, gr + i * 3 + 14], [0, 1]);
                return <path key={i} d={`M${x + Math.cos(a) * r * 0.35},${y + Math.sin(a) * r * 0.3} L${x + Math.cos(a) * r * (0.35 + 0.6 * k)},${y + Math.sin(a) * r * (0.3 + 0.55 * k)}`} stroke="#ff7a2a" strokeWidth={14} strokeLinecap="round" opacity={0.85} />;
              }) : null}
              {m.t >= as ? [0, 1, 2].map((i) => <path key={`d${i}`} d={`M${x - r * 0.6},${y + r * (0.1 + i * 0.18)} q${r * 0.2},${-20 - 6 * Math.sin(m.t / 6 + i)} ${r * 0.4},0 t${r * 0.4},0 t${r * 0.4},0`} fill="none" stroke="#9a929e" strokeWidth={8} opacity={m.lerp([as + i * 3, as + i * 3 + 8], [0, 1])} strokeLinecap="round" />) : null}
            </g>
          )} />
        </Map>
      </View>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <Sign x={560} y={440} label="SQUARE KM" value={countText(area, m.lerp([sq - 4, sq + 8], [0.4, 1]))} k={m.pop(sq - 6, 12)} w={420} />
      </svg>
    </Stage>
  );
};
export default Grew;
