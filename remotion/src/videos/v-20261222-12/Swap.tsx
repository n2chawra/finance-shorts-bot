// "Not a neighbour. Which continent?"
// The hook's flipped flag still on its pole over Dublin with its "?": on "Not" the camera starts pulling back and
// Britain, France and Spain light one after another, each slammed with a red cross that lands with a ring; on
// "neighbour" Europe is wide in frame; on "which" the flag tugs free of its pole (a dip, then a lift), the pole drops
// away and Europe greys under it; on "continent" the camera pulls back to the world and big ? bubbles pop on Africa,
// the Americas and Asia, one after another, while the flag tilts and starts its dive south, a dashed trail behind it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { ImpactRing, INK, Stage, View, motion } from "../../flat/kit";
import { FlagArt } from "../../flat/flags";
import { At, Cross, DUB, IE, INKC, NightMap, Q, SEA, camMix } from "./props";

const NEAR: { name: string; at: [number, number] }[] = [{ name: "United Kingdom", at: [-1.8, 52.8] }, { name: "France", at: [2.4, 46.6] }, { name: "Spain", at: [-3.7, 40.2] }];
const FAR: [number, number][] = [[20, 4], [-14, 16], [36, 50], [44, 26]];

const Swap: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const no = m.at("not", 1), ne = m.at("neighbour", 4), wh = m.at("which", 30), co = m.at("continent", 40);
  const cam = camMix(camMix(DUB, { center: [-1, 47], scale: 1700 }, m.lerp([no, ne + 8], [0, 1])), { center: [8, 28], scale: 780 }, m.lerp([co - 4, co + 14], [0, 1]));
  // the flag: on its pole until "which", where it dips (anticipation), tugs free and lifts; on "continent" it dives
  const dip = m.pulse(wh, 4) * 30;
  const lift = m.lerp([wh + 2, wh + 12], [0, 1]);
  const dive = m.lerp([co + 6, m.end + 10], [0, 1], (x) => x * x);
  const W = 570, H = 285;
  // the flag flinches at each cross that lands (a little hop and shake): it is being turned away
  const flinch = [0, 1, 2].reduce((a, i) => a + m.pulse(no + 6 + i * 7, 3), 0);
  const fx = 95 + 140 * lift - 60 * dive + 6 * flinch * Math.sin(m.t * 2.2), fy = 165 + dip + 60 * lift + 1300 * dive - 18 * flinch;
  const tilt = -2 * lift + 14 * dive + 3 * Math.sin(m.t / 6);
  const grey = m.lerp([wh, wh + 12], [0, 0.5]);
  const poleDrop = m.lerp([wh + 2, wh + 16], [0, 1], (x) => x * x);
  return (
    <Stage p={p} bg={SEA} vignette={0.3}>
      <View zoom={1.04 + m.wave(80, 0.006)}>
        <NightMap w={p.tl.width} h={p.tl.height} cam={cam} colors={Object.fromEntries(NEAR.map((n, i) => [n.name, { fill: m.t > no + 12 + i * 7 ? "#b9756d" : "#e0a49b", k: m.lerp([no + i * 7, no + i * 7 + 6], [0, 1]) }]))}>
          {NEAR.map((n, i) => {
            const c0 = no + 3 + i * 7;
            const ck = m.pop(c0, 9, 200);
            return (
              <At key={n.name} at={n.at}>{(x, y) => (
                <g>
                  <ImpactRing x={x} y={y} r={60} p={m.lerp([c0 + 3, c0 + 15], [0, 1])} color="#ff6a5c" />
                  <g transform={`translate(${x} ${y}) scale(${1 + 0.8 * Math.max(0, 1 - ck)}) translate(${-x} ${-y})`}>
                    <Cross x={x} y={y} r={54} k={m.lerp([c0, c0 + 5], [0, 1])} />
                  </g>
                </g>
              )}</At>
            );
          })}
          <rect x={-200} y={-200} width={1500} height={2400} fill="#0b1224" opacity={grey} />
          {FAR.map((ll, i) => (
            <At key={i} at={ll}>{(x, y) => <g><ImpactRing x={x} y={y} r={70} p={m.lerp([co + 4 + i * 4, co + 16 + i * 4], [0, 1])} color="#ffd84a" /><Q x={x} y={y} s={170} k={m.pop(co + 2 + i * 4)} spin={10 * Math.sin(m.t / 5 + i)} /></g>}</At>
          ))}
        </NightMap>
      </View>
      {poleDrop < 1 ? (
        <g transform={`translate(0 ${900 * poleDrop})`} opacity={1 - poleDrop}>
          <line x1={95} y1={150 + dip} x2={95} y2={1040} stroke={INK} strokeWidth={12} strokeLinecap="round" />
          <circle cx={95} cy={130 + dip} r={14} fill="#ffd84a" stroke={INK} strokeWidth={5} />
        </g>
      ) : null}
      <g>
        <line x1={fx + W / 2} y1={fy - 420} x2={fx + W / 2} y2={fy} stroke="#ffd84a" strokeWidth={8} strokeDasharray="18 16" opacity={dive > 0.02 ? 0.8 : 0} />
        <g transform={`translate(${fx + W / 2} ${fy + H / 2}) rotate(${tilt}) translate(${-W / 2} ${-H / 2})`}>
          <rect x={-5} y={-5} width={W + 10} height={H + 10} fill={INKC} />
          <g transform={`translate(${W} 0) scale(-1 1)`}><FlagArt name={IE} x={0} y={0} w={W} h={H} /></g>
        </g>
        <Q x={fx + W / 2} y={fy + H / 2} s={200} spin={6 * Math.sin(m.t / 5) + 20 * m.pulse(wh + 4, 6)} hit={wh} />
      </g>
    </Stage>
  );
};

export default Swap;
