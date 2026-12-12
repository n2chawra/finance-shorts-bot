// "छोटा अंदाज़ा, {fact2}, भी आज के भारत से {loc_pct} बड़ा।" On a plain of paper the lower estimate's ochre bar rises on
// "छोटा", its board lights with the figure on "अंदाज़ा", it stops just above on "भी", today's India's bar rises beside it
// on "आज" and India's official outline stamps onto it on "भारत", the percentage tag slams onto the gap on "बड़ा".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, SourceLine, Stage, View, motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { Bar, Empire, F, GROUND, Map, MiniEmpire, MiniIndia, OCHRE, SAFF, Sign, Tag, barH, dirs } from "./props";

type Params = { fig?: { low?: string; pct?: string }; bars?: { low?: number; india?: number; high?: number } };

export const Plain: React.FC<{ t: number }> = ({ t }) => (
  <g>
    {/* the old empire's map, faded, behind the bars: what is being measured */}
    <Map frame={F.india}><Empire reach={dirs(1, 1, 1, 1)} /></Map>
    <rect x={-300} y={-300} width={1680} height={2520} fill="#25465f" opacity={0.5} />
    <defs>
      <pattern id="plainHatch" width={34} height={34} patternUnits="userSpaceOnUse" patternTransform="rotate(40)">
        <line x1={0} y1={0} x2={0} y2={34} stroke="#ffffff" strokeWidth={6} opacity={0.12} />
      </pattern>
      <pattern id="groundHatch" width={30} height={30} patternUnits="userSpaceOnUse" patternTransform="rotate(-30)">
        <line x1={0} y1={0} x2={0} y2={30} stroke={INK} strokeWidth={6} opacity={0.16} />
      </pattern>
    </defs>
    <rect data-probe="skip" x={-300} y={-300} width={1680} height={2520} fill="url(#plainHatch)" />
    {Array.from({ length: 9 }, (_, i) => <line key={i} data-probe="skip" x1={-200} x2={1280} y1={GROUND - i * 100} y2={GROUND - i * 100} stroke="#ffffff" strokeWidth={2} opacity={0.12} />)}
    <rect x={-300} y={GROUND} width={1680} height={900} fill="#c8b07a" />
    <rect data-probe="skip" x={-300} y={GROUND} width={1680} height={900} fill="url(#groundHatch)" />
    <path data-probe="skip" d={`M -300 ${GROUND} L 1380 ${GROUND}`} stroke={INK} strokeWidth={6} />
    <circle cx={900 + Math.sin(t / 60) * 6} cy={230} r={70} fill="#ffe7a3" opacity={0.85} />
  </g>
);

const Low: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const pr = p.beat.params as Params;
  const ch = m.at("chhota", 0), an = m.at("andaza", 8), bh = m.at("bhi", 40), aa = m.at("aaj", 48), bt = m.at("bharat", 56), ba = m.at("bada", 74);
  const max = pr.bars?.high ?? 1;
  const hl = barH(pr.bars?.low ?? 0, max), hi = barH(pr.bars?.india ?? 0, max);
  const xl = 330, xi = 690;
  return (
    <>
    <Stage p={p} bg="#25465f" vignette={0.25}>
      {/* camera: 1.7 s it leans in on the ochre bar as the empire's outline stamps onto it; 2.6 s it eases across to the
          empty ground where today's India will rise; "बड़ा" a close on the two bar tops (feet kept clear of the captions) */}
      <View zoom={1.0 + m.wave(80, 0.01) + m.lerp([51, 63], [0, 0.05]) - m.lerp([78, 92], [0, 0.05]) + m.lerp([ba, ba + 14], [0, 0.18])} cx={540 + m.lerp([51, 63], [0, -60]) + m.lerp([78, 92], [0, 90])} cy={m.lerp([ba, ba + 14], [960, Math.max(850, GROUND - hl + 120)])}>
        <Plain t={m.t} />
        <Alive x={xl} y={GROUND} hit={bh + 2}><Bar x={xl} h={hl} k={m.lerp([ch, an + 30], [0, 1])} fill={OCHRE} label="मौर्य" /></Alive>
        {/* 1.7 s: the empire's own outline stamps onto its bar, so the bar reads as the empire */}
        <Alive x={xl} y={GROUND - hl / 2} hit={bh + 2} idle={0.6}><MiniEmpire x={xl} y={GROUND - hl / 2 - 20} size={250} k={m.pop(51, 9)} rot={-4 * (1 - m.lerp([51, 60], [0, 1]))} /></Alive>
        <Alive x={xi} y={GROUND} hit={bt + 4}><Bar x={xi} h={hi} k={m.lerp([aa - 2, aa + 16], [0, 1])} fill={SAFF} label="आज का भारत" /></Alive>
        <MiniIndia x={xi} y={GROUND - hi - 120} size={200} k={m.lerp([bt, bt + 8], [0, 1])} fill="#f3ead6" />
        <line data-probe="skip" x1={xl - 130} x2={xi + 130} y1={GROUND - hi} y2={GROUND - hi} stroke="#ffffff" strokeWidth={4} strokeDasharray="14 10" opacity={m.lerp([ba - 4, ba + 4], [0, 0.9])} />
        <Alive x={xl} y={GROUND - hl - 60} hit={ba + 4}><Tag x={xl} y={GROUND - hl - 70} k={m.pop(ba, 9)} text={`+${pr.fig?.pct ?? ""}`} bg="#ffd84a" size={60} /></Alive>
      </View>
      <Alive x={540} y={395} hit={an + 6}><Sign x={540} y={395} k={m.pop(an, 10)} top="छोटा अंदाज़ा" value={pr.fig?.low ?? ""} fill={OCHRE} w={760} /></Alive>
    </Stage>
    <SourceLine p={p} y={120} />
    </>
  );
};

export default Low;
