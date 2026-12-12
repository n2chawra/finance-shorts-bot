// "और बड़ा अंदाज़ा, {fact1}, यानी आज के भारत का पूरा {hic_ratio}!" The higher estimate's bar shoots up on "और", its board
// slams on with the figure on "बड़ा", it overtakes India's by half again on "अंदाज़ा", a second India outline drops
// half onto the first on "यानी", the two outlines glow on "भारत", the ratio sign slams and counts up on "पूरा".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, countText, motion } from "../../flat/kit";
import { Alive, ImpactRing } from "../../flat/life";
import { Bar, GOLD, GROUND, MiniEmpire, MiniIndia, OCHRE, SAFF, Sign, barH } from "./props";
import { Plain } from "./Low";

type Params = { fig?: { high?: string; ratio?: string }; bars?: { low?: number; india?: number; high?: number } };

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const pr = p.beat.params as Params;
  const au = m.at("aur", 0), ba = m.at("bada", 6), an = m.at("andaza", 14), ya = m.at("yani", 50), bh = m.at("bharat", 62), po = m.at("poora", 72);
  const max = pr.bars?.high ?? 1;
  const hh = barH(max, max), hi = barH(pr.bars?.india ?? 0, max);
  const xh = 330, xi = 690;
  const glow = m.pulse(bh + 4, 16) > 0.3;
  // the camera, on words: a slow push toward the empire's bar as it overtakes ("अंदाज़ा"), a pull-back to wide to see
  // both stacks whole ("यानी"), medium on "भारत", then a close on "पूरा" onto the two bar tops where they meet, both whole
  const hov = m.lerp([60, 72], [0, 1]), click = m.at("guna", Math.round(m.fps * 5.5));
  const zoom = 1.0 + m.wave(80, 0.01) + m.lerp([an, an + 24], [0, 0.05]) - m.lerp([ya - 4, ya + 18], [0, 0.12]) + m.lerp([bh - 2, bh + 14], [0, 0.07]) + m.lerp([po, po + 18], [0, 0.17]);
  const cx = 540 - m.lerp([an, an + 24], [0, 40]) + m.lerp([ya - 4, ya + 18], [0, 40]) - m.lerp([po, po + 18], [0, 30]);
  const cy = 960 - m.lerp([an, an + 24], [0, 60]) + m.lerp([ya - 4, ya + 18], [0, 60]) - m.lerp([po, po + 18], [0, 130]);
  const r0 = 1 / Math.max(1, parseFloat((pr.fig?.ratio ?? "1").replace(/[^\d.]/g, "")) || 1);
  const gone = m.lerp([po - 2, po + 6], [0, 1]);
  return (
    <Stage p={p} bg="#25465f" vignette={0.25}>
      <View zoom={zoom} cx={cx} cy={cy}>
        <Plain t={m.t} />
        <Alive x={xh} y={GROUND} hit={an + 4}><Bar x={xh} h={hh} k={m.lerp([au - 2, an + 10], [0.55, 1])} fill={OCHRE} label="मौर्य" /></Alive>
        <Bar x={xi} h={hi} k={1} fill={SAFF} label="आज का भारत" />
        <MiniEmpire x={xh} y={GROUND - hh * m.lerp([au - 2, an + 10], [0.55, 1]) / 2 - 20} size={250} k={1} />
        {/* the second India: half of it stacks onto the first, matching the empire's top */}
        <g opacity={m.lerp([ya, ya + 6], [0, 1])} transform={`translate(0 ${-10 * m.pulse(click + 3, 4)})`}>
          <Bar x={xi} h={hh} k={m.lerp([ya, ya + 14], [hi / hh, 1])} fill={glow ? GOLD : "#f7b26a"} label="" />
          <Bar x={xi} h={hi} k={1} fill={glow ? GOLD : SAFF} label="आज का भारत" />
        </g>
        <line data-probe="skip" x1={xh - 150} x2={xi + 150} y1={GROUND - hh} y2={GROUND - hh} stroke="#ffffff" strokeWidth={5} strokeDasharray="16 10" opacity={m.lerp([ya + 10, ya + 18], [0, 0.9])} />
        <MiniIndia x={xi} y={GROUND - hi / 2 - 30} size={220} k={1} fill="#f3ead6" />
        <MiniIndia x={xi} y={GROUND - hh + 90} size={150} k={m.pop(ya + 6, 10)} fill="#f3ead6" />
        {/* 2.0 s: a second India outline glides in from the right and hovers, bobbing, ready to stack; it drops on "यानी" */}
        {m.t < ya + 8 && hov > 0 ? (
          <g opacity={1 - m.lerp([ya + 2, ya + 8], [0, 1])} transform={`translate(${(1 - hov) * 520 + Math.sin(m.t / 6) * 6 * hov} ${-60 + Math.sin(m.t / 7) * 10 + m.lerp([ya - 2, ya + 6], [0, 60], (x) => x * x)}) rotate(${(1 - hov) * 12 + Math.sin(m.t / 9) * 3})`}>
            <MiniIndia x={xi} y={GROUND - hh + 40} size={170} k={1} fill="#fff7e0" />
          </g>
        ) : null}
        {m.t >= click ? <ImpactRing x={(xh + xi) / 2} y={GROUND - hh} r={140} p={m.lerp([click, click + 16], [0, 1])} color="#ffffff" flat={0.35} width={7} /> : null}
      </View>
      {gone < 1 ? (
        <g transform={`translate(0 ${-gone * 260})`} opacity={1 - gone}>
          <Alive x={540} y={270} hit={ba + 6}><Sign x={540} y={270} k={m.pop(ba, 10)} top="बड़ा अंदाज़ा" value={pr.fig?.high ?? ""} fill={OCHRE} w={760} /></Alive>
        </g>
      ) : null}
      <Alive x={540} y={270} hit={po + 14}><Sign x={540} y={270} k={m.pop(po + 2, 12)} top="आज के भारत का" value={countText(pr.fig?.ratio ?? "", m.lerp([po + 2, po + 22], [r0, 1]))} fill={SAFF} /></Alive>
    </Stage>
  );
};

export default Payoff;
