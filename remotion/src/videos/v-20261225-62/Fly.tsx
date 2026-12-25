// Fly (beat 2, act): "अगर भारत उड़कर जापान की जगह जा बैठे, दिल्ली ठीक टोक्यो की लाइन पर," On the hook's map, the 'काल्पनिक' tag
// stamps and India's official outline lifts with its shadow on "अगर", flies north-east over the sea on "उड़कर" (its home
// left as a dashed ghost), Delhi's pin glows on the flying outline on "दिल्ली", and Tokyo's latitude line draws across the
// map and Delhi locks onto it on "टोक्यो", India landing in Japan's place.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Ring, Stage, View, motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { DropOn } from "../../flat/momentsMore";
import { useMap } from "../../flat/map";
import { Crowd, DELHI, HOOK_END, GOLD, Hypo, JPN, LatLine, Map, Moved, OnMap, SC, Scale, TOKYO, Tag, lerpFrame, moved, paramsOf, smooth } from "./props";


const WIDE = { center: [110, 12] as [number, number], scale: 720 };
const LAND = { center: [139, 28] as [number, number], scale: 1150 };

/** The flight's trail: Delhi's path from home to where India is now, a dashed gold line that fades behind. */
const Trail: React.FC<{ k: number; o: number }> = ({ k, o }) => {
  const { proj } = useMap();
  if (k <= 0.01 || o <= 0) return null;
  const pts = Array.from({ length: 24 }, (_, i) => proj(moved(DELHI, (k * i) / 23))).filter((q): q is [number, number] => !!q);
  if (pts.length < 2) return null;
  const d = `M${pts.map((q) => `${q[0]} ${q[1]}`).join(" L")}`;
  return (
    <g data-probe="skip" opacity={o}>
      <path d={d} fill="none" stroke="#1d1a2b" strokeWidth={16} strokeLinecap="round" opacity={0.35} />
      <path d={d} fill="none" stroke={GOLD} strokeWidth={9} strokeLinecap="round" strokeDasharray="22 14" />
    </g>
  );
};

const Fly: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const { labels } = paramsOf(p);
  const ag = m.at("agar", 2), ud = m.at("udkar", 16), de = m.at("delhi", 50), to = m.at("tokyo", 70);
  const bh = m.at("bharat", 8), jg = m.at("jagah", 34);
  const k = m.lerp([ud - 4, to + 10], [0, 1], smooth);
  const frame = lerpFrame(lerpFrame(HOOK_END, WIDE, m.lerp([ud - 2, ud + 22], [0, 1], smooth)), LAND, m.lerp([de - 10, to + 16], [0, 1], smooth));
  // Japan, still lying in India from the hook, lifts out and flies home first
  const back = 1 - m.lerp([0, ud + 6], [0, 1], (x) => x);
  const home = m.lerp([ud, ud + 10], [0, 1]);
  const out = 0;
  return (
    <Stage p={p} bg="#2f6f9f" vignette={0.3}>
      <View zoom={1.02 + m.wave(90, 0.008)}>
        <Map frame={frame} home={0} colors={{ Japan: { fill: JPN, flag: "Japan", k: home, trace: m.lerp([jg, jg + 18], [0, 1]), traceColor: GOLD, lift: 0.4 * m.pulse(jg + 2, 16) } }}>
          <Trail k={k} o={1 - m.lerp([to + 10, to + 26], [0, 0.6])} />
          <LatLine lat={TOKYO[1]} k={m.lerp([to - 4, to + 16], [0, 1])} color={GOLD} />
          <Moved k={k} lift={(0.6 * m.lerp([ag, ag + 10], [0, 1]) + 0.4 * m.lerp([bh, bh + 10], [0, 1])) * (1 - m.lerp([to + 6, to + 16], [0, 1]))} ghost={m.lerp([ud, ud + 14], [0, 1])} edge={m.pulse(to + 10, 16)} />
          {back > 0.02 ? <DropOn name="Japan" to={[80, 22]} k={back} fill={JPN} t={m.t} detail="110m" height={130} label={labels.japan} labelSize={52} /> : null}
          <OnMap at={moved(DELHI, k)}>{(x, y) => (
            <Alive x={x} y={y} k={m.pop(de, 8)} hit={to + 8} idle={0.5}>
              <circle cx={x} cy={y} r={22} fill="#e8453c" stroke="#1d1a2b" strokeWidth={6} />
              <Tag x={x} y={y - 90} k={1} text={labels.delhi ?? ""} bg="#ffffff" size={54} />
            </Alive>
          )}</OnMap>
          <OnMap at={TOKYO}>{(x, y) => <Ring x={x} y={y} r={230} k={m.lerp([to + 8, to + 20], [0, 1])} hit={to + 10} out={to + 26} color={GOLD} width={10} />}</OnMap>
          <OnMap at={TOKYO}>{(x, y) => <Tag x={x + 40} y={y + 110} k={m.pop(to, 9)} text={labels.tokyo ?? ""} bg={GOLD} size={54} />}</OnMap>
        </Map>
      </View>
      {out < 1 ? (
        <g transform={`translate(0 ${260 * out})`} opacity={1 - out}>
          <Scale x={SC.x} y={SC.y} tip={0.25 * Math.sin(m.t / 6) * (1 - out)} t={m.t} k={1} s={SC.s} left={labels.india ?? ""} right={labels.japan ?? ""} qk={1}
            leftIn={(x, y) => <Crowd x={x} y={y} n={24} k={1} t={m.t} seed={5} size={1.9} />}
            rightIn={(x, y) => <Crowd x={x} y={y} n={24} k={1} t={m.t} seed={2} size={1.9} />} />
        </g>
      ) : null}
      <Alive x={560} y={250} hit={ag}><Hypo t={m.t} y={250} /></Alive>
    </Stage>
  );
};
export default Fly;
