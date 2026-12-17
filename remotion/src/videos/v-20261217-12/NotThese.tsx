// Promise: "And it isn't India or China." Held on South Asia (the hook's last framing): the dark country under the
// question mark pulses, its people jostling; on "India" the camera leans west as India traces round in its flag and a
// red NOT IT stamp slams onto it; on "China" the camera leans north as China traces round in its flag and is stamped
// too; the dark country between them stays lit, still unnamed.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, Stamp, View, motion } from "../../flat/kit";
import { CountryDots } from "../../flat/people";
import { BD, DMap, NEAR, NT_END, On, QMark, SEA, bdDark, camMix, dataOf } from "./props";

const NotThese: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const d = dataOf(p);
  const it = m.at("it", 12), ind = m.at("india", 27), ch = m.at("china", 47);
  // one eased lean west onto India, then north-east onto China (no size change: the same medium shot)
  const c1 = camMix(NEAR, { center: [84.5, 25.6], scale: 1500 }, m.lerp([ind - 6, ind + 18], [0, 1]));
  const cam = camMix(c1, NT_END, m.lerp([ch - 6, ch + 18], [0, 1]));
  const flagged: Record<string, object> = bdDark({ lift: 0.2 + 0.2 * m.pulse(it, 12) + 0.15 * m.pulse(ch + 18, 6) });
  if (m.t >= ind) flagged.India = { flag: "India", trace: m.lerp([ind, ind + 14], [0, 1]), k: m.lerp([ind, ind + 8], [0.4, 1]) - 0.45 * m.lerp([ind + 22, ind + 34], [0, 1]), lift: 0.15 * (1 - m.lerp([ind + 22, ind + 34], [0, 1])) };
  if (m.t >= ch) flagged.China = { flag: "China", trace: m.lerp([ch, ch + 14], [0, 1]), k: m.lerp([ch, ch + 8], [0.4, 1]) - 0.45 * m.lerp([ch + 16, ch + 26], [0, 1]), lift: 0.15 * (1 - m.lerp([ch + 16, ch + 26], [0, 1])) };
  return (
    <Stage p={p} bg={SEA} vignette={0.3}>
      <View zoom={1.04 + m.wave(90, 0.006)}>
        <DMap w={p.tl.width} h={p.tl.height} cam={cam} data={d} flagged={flagged}>
          <CountryDots name="Bangladesh" n={70} k={1} r={6 + 1.5 * m.pulse(it, 12)} t={m.t * 2} />
          <CountryDots name="Bangladesh" n={60} k={1} r={5 + 1.5 * m.pulse(it + 2, 12)} t={m.t * 2} seed="b" />
          <On at={BD} draw={(x, y) => <QMark x={x + 10} y={y - 180} size={180} k={1} hit={m.t >= ch + 16 ? ch + 18 : it} t={m.t} />} />
          <On at={[78.5, 21]} draw={(x, y) => <Stamp x={x} y={y + 60} text="NOT IT" size={84} rot={-10} k={m.pop(ind + 9, 9, 220)} hit={ch} />} />
          <On at={[98, 38.5]} draw={(x, y) => <Stamp x={Math.min(x, 800)} y={Math.max(y, 380)} text="NOT IT" size={84} rot={8} k={m.pop(ch + 9, 9, 220)} />} />
        </DMap>
      </View>
    </Stage>
  );
};
export default NotThese;
