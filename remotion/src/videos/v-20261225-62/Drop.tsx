// Drop: "तो पीछे खाली जगह में जापान बस एक पतली सी लकीर, पर भीड़ के तराज़ू पर ये हल्की नहीं।" From India sitting in Japan's place the
// camera travels back west on "तो पीछे" to India's home, now empty sea inside a dashed ghost that glows on "खाली". On
// "जापान" Japan (pushed out of its place) is carried over and dropped into the ghost at true size with a bounce. On
// "पतली" its edge lights gold and on "लकीर," the camera closes and a gold measuring line runs along its thin length, the
// empty sea all round it. On "तराज़ू" the camera eases back and the crowd scale drops into the band under the map, Japan's
// pan (right) loaded with its crowd, India's pan empty; on "हल्की" Japan's pan sinks further.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { DropOn } from "../../flat/momentsMore";
import { Crowd, GOLD, Hypo, JPN, Map, Moved, OnMap, SC, Scale, lerpFrame, paramsOf, smooth } from "./props";

const FROM = { center: [139, 28] as [number, number], scale: 1150 };   // where the flight ended
const HOME = { center: [84, 9] as [number, number], scale: 1200 };
const CLOSE = { center: [81, 15] as [number, number], scale: 1750 };
const WIDE = { center: [82, 6] as [number, number], scale: 1200 };      // where the rule begins
const AT: [number, number] = [80, 23];

const Drop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const { labels } = paramsOf(p);
  const kh = m.at("khali", 24), ja = m.at("japan", 61), pt = m.at("patli", 94), la = m.at("lakeer", 109), ta = m.at("taraazu", 150), hl = m.at("halki", 184);
  const frame = lerpFrame(lerpFrame(lerpFrame(FROM, HOME, m.lerp([0, kh + 8], [0, 1], smooth)), CLOSE, m.lerp([pt, la + 10], [0, 1], smooth)), WIDE, m.lerp([ta - 8, ta + 14], [0, 1], smooth));
  // Japan leaves its place on "खाली" and lands in the ghost on "जापान"
  const drop = m.lerp([kh, ja + 2], [0, 0.88], smooth) + m.lerp([ja + 2, ja + 24], [0, 0.12], (x) => x);
  const tip = 0.5 * m.lerp([ta, ta + 14], [0, 1]) + 0.3 * m.lerp([hl, hl + 10], [0, 1]);
  const sdrop = 1;
  return (
    <Stage p={p} bg="#2f6f9f" vignette={0.3}>
      <View zoom={1.02 + m.wave(90, 0.008)}>
        <Map frame={frame} home={0}>
          <Moved k={1} ghost={0.7 + 0.3 * m.lerp([kh, kh + 10], [0, 1]) + 0.3 * m.pulse(kh + 4, 18)} o={1} />
          <Moved k={0} o={0.22 * m.pulse(kh + 6, 22)} fill="#ffffff" />
          <DropOn name="Japan" to={AT} k={drop} fill={JPN} t={m.t} hit={ja + 4} detail="110m" height={120} ghost={false} label={labels.japan} labelSize={52} />
          <OnMap at={AT}>{(x, y) => {
            const g = m.lerp([pt, pt + 12], [0, 1]);
            const k = m.lerp([la - 2, la + 16], [0, 1]);
            // the measuring line along Japan's length, with end ticks
            const a: [number, number] = [x + 120, y - 300], b: [number, number] = [x - 160, y + 250];
            const ex = a[0] + (b[0] - a[0]) * k, ey = a[1] + (b[1] - a[1]) * k;
            return (
              <g data-probe="skip" opacity={1 - m.lerp([ta, ta + 14], [0, 1])}>
                {g > 0 ? <circle cx={x} cy={y} r={40 + 300 * g} fill="none" stroke={GOLD} strokeWidth={8} opacity={0.6 * (1 - g)} /> : null}
                {k > 0 ? (
                  <g>
                    <line x1={a[0]} y1={a[1]} x2={ex} y2={ey} stroke="#1d1a2b" strokeWidth={18} strokeLinecap="round" opacity={0.4} />
                    <line x1={a[0]} y1={a[1]} x2={ex} y2={ey} stroke={GOLD} strokeWidth={10} strokeLinecap="round" strokeDasharray="26 14" />
                    <line x1={a[0] - 30} y1={a[1] + 16} x2={a[0] + 30} y2={a[1] - 16} stroke={GOLD} strokeWidth={10} strokeLinecap="round" />
                    {k >= 1 ? <line x1={b[0] - 30} y1={b[1] + 16} x2={b[0] + 30} y2={b[1] - 16} stroke={GOLD} strokeWidth={10} strokeLinecap="round" /> : null}
                    <circle cx={ex} cy={ey} r={14} fill={GOLD} stroke="#1d1a2b" strokeWidth={4} />
                  </g>
                ) : null}
              </g>
            );
          }}</OnMap>
        </Map>
      </View>
      {sdrop > 0 ? (
        <g transform={`translate(0 ${-700 * (1 - Math.min(1, sdrop))})`}>
          <Scale x={SC.x} y={SC.y} tip={tip} t={m.t} k={1} s={SC.s} left={labels.india ?? ""} right={labels.japan ?? ""} qk={1}
            rightIn={(x, y) => <Crowd x={x} y={y} n={24} k={m.lerp([ta - 2, ta + 16], [0, 1], (q) => q)} t={m.t} seed={2} size={1.9} />} />
        </g>
      ) : null}
      <Hypo t={m.t} y={200} />
    </Stage>
  );
};
export default Drop;
