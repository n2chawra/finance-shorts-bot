// Lease: "तो बदले में ये पट्टी, बांग्लादेश को हमेशा के लिए पट्टे पर।" Back on the ground plan close on the strip. On
// "बदले" the deal paper's "?" peels off and two arrows swap across it; the strip glows gold on "पट्टी"; on "हमेशा" a
// "हमेशा के लिए" stamp slams on the paper and the walkers start across.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { Alive, Stamp } from "../../flat/life";
import { BD, Near, Paper, Plan, SAFFRON, STRIP, Tag } from "./props";

const Lease: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ba = m.at("l0", 22), pa = m.at("l1", 58), bd = m.at("l1b", 80), ha = m.at("l2", 102), pt = m.at("l3", 124);
  const mx = (STRIP.x0 + STRIP.x1) / 2, my = (STRIP.y0 + STRIP.y1) / 2;
  // "बदले": South Berubari (the last beat's split disc) drops off the deal paper onto India's land, on an arc
  const f = m.lerp([ba + 2, ba + 22], [0, 1]);
  const tx = mx + 170 + (mx + 270 - (mx + 170)) * f, ty = my - 440 + (my - 100 - (my - 440)) * f - 120 * Math.sin(Math.PI * f);
  const show = m.lerp([ba - 2, ba + 4], [0, 1]);
  const near = 1.45;
  return (
    <Stage p={p} bg="#cfe3a0" vignette={0.3}>
      <View zoom={1.12 + m.lerp([0, ha], [0, 0.06], (x) => x) + 0.04 * m.pulse(ha + 2, 8)} cx={mx + 10} cy={my - 140}>
        <Near s={near} cx={mx} cy={my}>
          <Plan t={m.t} tint={1} glow={Math.max(m.lerp([pa, pa + 10], [0, 1]), 0.6 * m.pulse(pt + 4, 10))} walk={m.lerp([pt, pt + 12], [0, 1])} walkS={1.6} />
        </Near>
        <Paper x={mx + 170} y={my - 480} k={1} title="सौदा" hide={1 - m.lerp([ba - 2, ba + 6], [0, 1])} w={300} hit={pt} />
        {show > 0 ? (
          <Alive x={tx} y={ty} hit={pa}>
            <g opacity={show} transform={`translate(${tx} ${ty}) scale(${0.6 + 0.4 * show}) rotate(${-25 * Math.sin(Math.PI * f)})`}>
              <ellipse cx={0} cy={96 - 60 * Math.sin(Math.PI * f)} rx={70} ry={14} fill="#1c1a17" opacity={0.25} />
              <path d="M 6 -88 A 88 88 0 0 0 6 88 Z" fill={SAFFRON} stroke="#1c1a17" strokeWidth={6} />
              <path d="M -6 -88 A 88 88 0 0 1 -6 88 Z" fill={BD} stroke="#1c1a17" strokeWidth={6} />
            </g>
            {f >= 1 ? <circle cx={tx} cy={ty} r={100 + 80 * m.lerp([ba + 22, ba + 34], [0, 1])} fill="none" stroke="#ffffff" strokeWidth={8} opacity={1 - m.lerp([ba + 22, ba + 34], [0, 1])} /> : null}
          </Alive>
        ) : null}
        <Tag x={mx + 60} y={my - 245} k={m.pop(ba + 20, 10)} text="बेरुबाड़ी" bg={SAFFRON} fg="#ffffff" size={46} />
        <Alive x={mx - 20} y={my + 190} hit={pt + 2}><Tag x={mx - 20} y={my + 190} k={m.pop(bd, 10)} text="बांग्लादेश को" bg={BD} fg="#ffffff" size={52} /></Alive>
        <Stamp x={mx + 170} y={my - 400} text="हमेशा के लिए" size={50} k={m.pop(ha, 9)} />
      </View>
    </Stage>
  );
};
export default Lease;
