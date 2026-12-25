// Payoff: "यानी हर वर्ग किलोमीटर पर, जापान से {crowd_pct} ज़्यादा लोग, यहीं भारत में।" India (left) and Japan (right) on the map,
// each above its own pan of the crowd scale. On "यानी" a square plot of land, one square kilometre, is cut out of each
// country and flies down onto its pan; on "किलोमीटर" the camera closes on the pans and people pour onto both plots, India's
// filling faster and fuller (its count from the per cent); on "जापान" Japan's pan starts to lift; on "ज़्यादा" the scale
// slams down on India's side, a flash, and the per cent lands on a sign; on "यहीं" India's pan sinks lower still, and on
// "भारत" India's outline glows gold and a 'ज़्यादा भीड़' stamp lands on it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, Ring, Stage, Stamp, View, motion } from "../../flat/kit";
import { Sign } from "../../flat/life";
import { Crowd, GOLD, Hypo, JPN, Map, Moved, OnMap, SAFF, SC, Scale, paramsOf, valueOf } from "./props";

const FRAME = { center: [107, 4] as [number, number], scale: 760 };
const IN: [number, number] = [79, 22], JP: [number, number] = [138.5, 36.5];
const PAN_L: [number, number] = [SC.x - 300 * SC.s, SC.y + SC.s * (-520 + 180)], PAN_R: [number, number] = [SC.x + 300 * SC.s, SC.y + SC.s * (-520 + 180)];

/** a square plot of land seen a little from above: grass on top, earth on its edge */
const Plot: React.FC<{ x: number; y: number; w?: number; tone?: string }> = ({ x, y, w = 190, tone = "#7cc16b" }) => (
  <g>
    <path d={`M${x - w / 2} ${y - 18} L${x + w / 2} ${y - 18} L${x + w / 2 - 14} ${y - 44} L${x - w / 2 + 14} ${y - 44} Z`} fill={tone} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    <rect x={x - w / 2} y={y - 18} width={w} height={18} fill="#9a6b3f" stroke={INK} strokeWidth={4} />
  </g>
);

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const { fig, labels } = paramsOf(p);
  const ya = m.at("yani", 3), vg = m.at("varg", 19), km = m.at("km", 26), jp = m.at("japan", 55), zy = m.at("zyada", 101), yh = m.at("yahin", 126), bh = m.at("bharat", 134);
  const pct = valueOf(fig.pct ?? "", 0);
  const nJ = 20, nI = Math.round(nJ * (1 + pct / 100));
  const fly = m.lerp([ya, vg + 12], [0, 1]);
  const close = m.lerp([km - 2, km + 16], [0, 1]) * (1 - m.lerp([zy - 34, zy + 4], [0, 1]));
  const tip = -0.15 * m.lerp([jp, jp + 12], [0, 1]) - 0.6 * m.lerp([zy, zy + 6], [0, 1], (x) => x * x) - 0.25 * m.lerp([yh, yh + 10], [0, 1]);
  const bounce = m.t > zy + 6 ? 0.06 * Math.exp(-(m.t - zy - 6) / 8) * Math.sin((m.t - zy - 6) / 2) : 0;
  const landed = fly >= 1;
  // the plot flying from a country down to its pan (screen points)
  const flying = (from: [number, number] | null, to: [number, number], tone: string) => {
    if (!from || landed || fly <= 0) return null;
    const e = fly, x = from[0] + (to[0] - from[0]) * e, y = from[1] + (to[1] - from[1]) * e - Math.sin(Math.PI * e) * 140;
    return <g transform={`translate(${x} ${y}) scale(${0.6 + 0.4 * e}) translate(${-x} ${-y})`}><Plot x={x} y={y} tone={tone} w={210} /></g>;
  };
  return (
    <Stage p={p} bg="#2f6f9f" vignette={0.3}>
      <View zoom={1 + 0.16 * close} cy={960 + 35 * close}>
        <View zoom={1.02 + m.wave(90, 0.008)}>
          <Map frame={FRAME} home={0} colors={{ Japan: { fill: JPN, flag: "Japan", k: 1 } }}>
            <Moved k={0} fill={SAFF} />
            <Moved k={0} o={m.lerp([bh, bh + 6], [0, 1])} fill={GOLD} edge={m.pulse(bh + 4, 16)} lift={0.4 * m.pulse(bh + 2, 16)} />
            <OnMap at={IN}>{(x, y) => (
              <g>
                {fly > 0 ? <rect x={x - 30} y={y - 30} width={60} height={60} fill="#ffffff" fillOpacity={0.25} stroke="#ffffff" strokeWidth={6} strokeDasharray="12 7" opacity={0.95} data-probe="skip" /> : null}
                {flying([x, y], PAN_L, "#7cc16b")}
              </g>
            )}</OnMap>
            <OnMap at={JP}>{(x, y) => (
              <g>
                {fly > 0 ? <rect x={x - 30} y={y - 30} width={60} height={60} fill="#ffffff" fillOpacity={0.25} stroke="#ffffff" strokeWidth={6} strokeDasharray="12 7" opacity={0.95} data-probe="skip" /> : null}
                {flying([x, y], PAN_R, "#8fd17e")}
              </g>
            )}</OnMap>
            <OnMap at={IN}>{(x, y) => <Stamp x={Math.max(x + 60, 300)} y={y - 230} text={labels.more ?? ""} size={60} k={m.pop(bh + 4, 8)} hit={bh + 4} color="#b3261e" />}</OnMap>
          </Map>
        </View>
        <Scale x={SC.x} y={SC.y} tip={tip + bounce} t={m.t} k={1} s={SC.s} left={labels.india ?? ""} right={labels.japan ?? ""} qk={0}
          leftIn={(x, y) => landed ? <g><Plot x={x} y={y} tone="#7cc16b" /><Crowd x={x} y={y - 44} n={nI} k={m.lerp([km, zy - 4], [0, 1], (q) => q)} t={m.t} w={180} seed={5} size={2.2} /></g> : null}
          rightIn={(x, y) => landed ? <g><Plot x={x} y={y} tone="#8fd17e" /><Crowd x={x} y={y - 44} n={nJ} k={m.lerp([km + 4, zy - 4], [0, 1], (q) => q)} t={m.t} w={180} seed={2} size={2.2} /></g> : null} />
        <Ring x={PAN_L[0]} y={PAN_L[1] + 60} r={170} k={m.lerp([zy + 2, zy + 14], [0, 1])} hit={zy + 2} out={bh + 20} color={GOLD} width={10} />
        <Sign x={540} y={370 + 90} pole={90} text={fig.pct ?? ""} h={180} k={m.pop(zy - 4, 10)} hit={zy} color={GOLD} />
      </View>
            <Hypo t={m.t} y={125} s={0.7} />
    </Stage>
  );
};
export default Payoff;
