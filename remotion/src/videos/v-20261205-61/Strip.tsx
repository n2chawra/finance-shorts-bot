// "और चिली? औसतन सिर्फ़ {fact2} किलोमीटर चौड़ा। भारत के आगे बस एक पतली पट्टी।" Chile lights in its flag on "चिली", a tiny width
// bracket snaps across it on "औसतन", its width board drops on "सिर्फ़" and the bracket flashes on "चौड़ा", the camera eases
// back on "भारत", one Chile-wide strip drops onto India's width ruler at Kutch on "आगे" (true scale: the sourced widths'
// share of the ruler), bounces on "पतली", and the rest of the ruler flashes across India on "पट्टी".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { StateUnion } from "../../flat/india";
import { Alive } from "../../flat/life";
import { ARUNACHAL, Board, CL_RED, Chile, F, IndiaView, KUTCH, ON, OnMap, Ruler, SAFFRON, STATES, Strips, lerpFrame } from "./props";

type Params = { fig?: { width?: string; india?: string } };
const num = (s: string) => parseFloat(s.replace(/[^\d.]/g, "")) || 0;

const Strip: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fig = (p.beat.params as Params).fig ?? {};
  const width = fig.width ?? "", india = fig.india ?? "";
  const frac = num(india) > 0 ? num(width) / num(india) : 0;
  const ch = m.at("chile", 6), au = m.at("ausatan", 18), si = m.at("sirf", 28), cd = m.at("chauda", 50), bh = m.at("bharat", 60), aa = m.at("aage", 70), pa = m.at("patli", 80), pt = m.at("patti", 90);
  const frame = lerpFrame(F.waist, F.tall, m.lerp([bh, bh + 20], [0, 0.6]));
  const lit = m.lerp([ch, ch + 10], [0, 1]);
  const z = 0.1 * m.lerp([au, au + 12], [0, 1]) - 0.1 * m.lerp([bh, bh + 16], [0, 1]);
  return (
    <Stage p={p} bg="#3a2614" vignette={0.3}>
      <View zoom={1.04 + m.wave(80, 0.01) + z} cy={960 - 60 * m.lerp([au, au + 12], [0, 1]) + 60 * m.lerp([bh, bh + 16], [0, 1])}>
        <IndiaView frame={frame} dim={0.5} t={m.t}>
          <StateUnion names={STATES} fill={SAFFRON} lift={0.25} />
          <Ruler a={KUTCH} b={ARUNACHAL} k={1} ticks={12} glow={m.pulse(pt + 4, 14)} />
          <g opacity={(0.35 + 0.65 * lit) * (1 - 0.5 * m.lerp([aa, aa + 10], [0, 1]))}><Chile k={1} flagK={lit} fill={lit > 0.5 ? CL_RED : "#e9dcc1"} hit={ch} /></g>
          <OnMap at={[ON[0] - 0.85, ON[1]]}>{(x0, y) => (
            <OnMap at={[ON[0] + 0.85, ON[1]]}>{(x1) => (
              <Alive x={(x0 + x1) / 2} y={y} k={m.pop(au, 8)} hit={cd} ring="#ffd84a">
                <g data-probe="skip">
                  <line x1={x0} y1={y - 60} x2={x0} y2={y + 60} stroke="#ffd84a" strokeWidth={8} />
                  <line x1={x1} y1={y - 60} x2={x1} y2={y + 60} stroke="#ffd84a" strokeWidth={8} />
                  <line x1={x0} y1={y} x2={x1} y2={y} stroke="#ffd84a" strokeWidth={8} />
                </g>
              </Alive>
            )}</OnMap>
          )}</OnMap>
          <OnMap at={KUTCH}>{(x, y) => (
            <Alive x={x} y={y} hit={pa}>
              <Strips a={KUTCH} b={ARUNACHAL} frac={frac} count={1} k={m.lerp([aa, aa + 10], [0, 1])} />
            </Alive>
          )}</OnMap>
        </IndiaView>
      </View>
      <Board x={560} y={330} w={520} k={m.pop(si, 10)} label="चिली की चौड़ाई · किमी" value={width} bg={CL_RED} hit={cd} />
    </Stage>
  );
};

export default Strip;
