// Hook: "One big country is packed tighter than almost anywhere on Earth." Frame 0: close on the mouth of the Ganges,
// coloured by crowding, a darker-than-anything country between India and China, its border lit under a big question
// mark. On "big" a ring draws round it; on "packed" a stream of people arcs in from India and fills it; on "tighter" a
// second stream squeezes in between them and the country swells and glows; from "anywhere" the camera eases back to
// South Asia while the colours sweep out from it across the neighbours, the dark country still glowing at the middle.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { FlowArrow, Ring, Stage, View, motion } from "../../flat/kit";
import { CountryDots } from "../../flat/people";
import { BD, DMap, NEAR, On, QMark, SEA, bdDark, camMix, dataOf, Himalaya } from "./props";

const CLOSE = { center: [90.0, 24.6] as [number, number], scale: 3300 };

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const d = dataOf(p);
  const bi = m.at("big", 21), pa = m.at("packed", 45), ti = m.at("tighter", 57), an = m.at("anywhere", 95), ea = m.at("earth", 117);
  const back = m.lerp([an - 4, ea + 10], [0, 1]);
  const cam = camMix(CLOSE, NEAR, back);
  const swell = m.pulse(ti + 8, 14);
  return (
    <Stage p={p} bg={SEA} vignette={0.3}>
      <View zoom={1.04 + 0.02 * m.lerp([0, an], [0, 1]) + m.wave(90, 0.006)}>
        <DMap w={p.tl.width} h={p.tl.height} cam={cam} data={d} fill={m.lerp([an - 6, ea + 14], [0.55, 1])} sweep={BD} hit={bi}
          flagged={bdDark({ lift: 0.2 + 0.25 * swell + 0.1 * m.pulse(bi, 12) })}>
          <Himalaya t={m.t} s={0.6 * cam.scale / 3300} />
          <CountryDots name="Bangladesh" n={70} k={m.lerp([pa, pa + 20], [0, 1])} from={[80, 26]} r={9 - 3 * back} t={m.t * 2} />
          <CountryDots name="Bangladesh" n={60} k={m.lerp([ti, ti + 16], [0, 1])} from={[96, 30]} r={8 - 3 * back} t={m.t * 2} seed="b" />
          <On at={BD} draw={(x, y) => <Ring x={x} y={y + 30} r={250 * (1 - 0.5 * back)} ry={330 * (1 - 0.5 * back)} k={m.lerp([bi, bi + 14], [0, 1])} hit={ti} out={ea + 4} seed="hookring" />} />
          <On at={BD} draw={(x, y) => (
            <g>
              {([[-1, 0], [1, 0], [0, 1]] as const).map(([dx, dy], i) => {
                const R = 330, r0 = 175;
                return <FlowArrow key={i} from={[x + dx * R, y + 30 + dy * R * 1.05]} to={[x + dx * r0, y + 30 + dy * r0 * 1.2]} k={m.lerp([ti - 2 + i * 2, ti + 10 + i * 2], [0, 1])} hit={ti + 12} out={an - 2} width={46} color="#ffffff" seed={`sq${i}`} />;
              })}
            </g>
          )} />
          <On at={BD} draw={(x, y) => <QMark x={x + 10} y={y - 330 * (1 - 0.45 * back)} size={230 - 50 * back} k={1} hit={bi} t={m.t} />} />
        </DMap>
      </View>
    </Stage>
  );
};
export default Hook;
