// "फिर लैटिन अमेरिका, मेक्सिको से अर्जेंटीना तक: भारत के {la_pct}।" The camera swings west across the Atlantic on "फिर", Latin
// America traces and paints green on "लैटिन", a pin and tag pop on Mexico on "मेक्सिको" and on Argentina on "अर्जेंटीना", its
// people fly into the right pan on top of the EU's and the beam rises toward level on "तक", the share sign drops after the line.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Ring, Stage, View, motion } from "../../flat/kit";
import { Balance, panAt } from "../../flat/balance";
import { Lock, BAL, BG, EUB, F, Flight, LAC_MID, LAG, OnMap, Sign, Tag, World, dots, figOf, lerpF, camSecs, secPan, strain } from "./props";

const MEX: [number, number] = [-102, 23.5], ARG: [number, number] = [-65, -36];

const Pin: React.FC<{ x: number; y: number; k: number }> = ({ x, y, k }) => (k <= 0 ? null : (
  <g transform={`translate(${x} ${y + (1 - Math.min(1, k)) * -100})`} opacity={Math.min(1, k * 2)}>
    <path d="M 0 0 C -9 -20 -24 -30 -24 -47 A 24 24 0 1 1 24 -47 C 24 -30 9 -20 0 0 Z" fill="#e8453c" stroke="#1b1b24" strokeWidth={5} />
    <circle cx={0} cy={-47} r={9} fill="#ffffff" stroke="#1b1b24" strokeWidth={4} />
  </g>
));

const Latin: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fig = figOf(p.beat.params), nIn = dots(fig.india), nEu = dots(fig.eu), nLa = dots(fig.la), pct = fig.pct ?? "";
  const ph = m.at("phir", 2), la = m.at("latin", 10), mx = m.at("mexico", 24), ar = m.at("argentina", 36), tk = m.at("tak", 50);
  const fly = m.lerp([mx, tk + 10], [0, 1]);
  const tilt = strain(m.t, tk + 4, 5);   // locked level until the payoff: it only shudders against the lock
  const [rx, ry] = panAt(BAL.x, BAL.y, BAL.w, tilt, 1);
  const frame = lerpF(F.europe, F.latin, m.lerp([ph, ph + 24], [0, 1]));
  return (
    <Stage p={p} bg={BG} vignette={0.3}>
      <View cx={540 + secPan(m, camSecs(p.beat.params, 30))}>
      <World frame={frame} eu={1} la={m.lerp([la, la + 20], [0.1, 1])} laTrace={m.lerp([la, la + 24], [0, 1])}>
        <OnMap at={LAC_MID}>{(x, y) => <Flight from={[x, y]} tx={rx} ty={ry - 60} n={26} k={fly} color={LAG} />}</OnMap>
        <OnMap at={MEX}>{(x, y) => <><Pin x={x} y={y} k={m.pop(mx, 10)} /><Tag x={x + 40} y={y - 110} k={m.pop(mx + 2, 10)} text="मेक्सिको" /></>}</OnMap>
        <OnMap at={ARG}>{(x, y) => <><Pin x={x} y={y} k={m.pop(ar, 10)} /><Tag x={x + 150} y={y - 50} k={m.pop(ar + 2, 10)} text="अर्जेंटीना" /></>}</OnMap>
      </World>
      <Balance x={BAL.x} y={BAL.y} w={BAL.w} tilt={tilt} t={m.t} left={nIn} right={nEu + nLa} kl={1} kr={(nEu + nLa * m.lerp([mx + 8, tk + 14], [0, 1])) / Math.max(1, nEu + nLa)}
        rightColors={[{ n: nEu, color: EUB }, { n: nLa, color: LAG }]} labelL="भारत" labelR="EU + लैटिन" hit={m.pulse(tk + 2, 16)} />
      <g transform={`rotate(${tilt * 1.4} ${BAL.x} ${BAL.y + 40})`}><Lock x={BAL.x} y={BAL.y} k={1} /></g>
      <Ring x={rx} y={ry - 70} r={175} ry={85} k={m.lerp([tk + 2, tk + 16], [0, 1])} color="#8be0b4" width={9} hit={tk + 30} seed="lar" />
      <Sign x={720} y={300} w={420} k={m.pop(tk + 6, 12)} label="भारत के मुकाबले" value={pct} bg={LAG} pulse={m.pulse(tk + 30, 10)} />
      </View>
    </Stage>
  );
};

export default Latin;
