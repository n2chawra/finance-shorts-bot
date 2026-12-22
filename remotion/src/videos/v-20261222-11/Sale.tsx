// "The seller? A fur company, the Hudson's Bay Company, and in {fact4} the north became Canada's."
// Over the bay: the OWNER: ? sign spins on "seller"; on "fur" a trading fort on the shore runs the company's red flag
// up its pole, beaver pelts stacked by the gate; HUDSON'S BAY CO. drops over the gate on "Company"; on "north" the
// knob slides on to the sale year and a deed with a red seal slides from the fort south to the small Canada; on
// "Canada's" the whole north floods with red from the bay outward and the camera pulls back over the new giant.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, INK, Sign, Stage, View, motion } from "../../flat/kit";
import { BAY, Charter, FORT, GrowMap, SEA, Track, U, camMix, At } from "./props";

type Params = { fig?: { year?: string } };

const Fort: React.FC<{ x: number; y: number; flag: number; pelts: number; k: number; hit?: number }> = ({ x, y, flag, pelts, k, hit }) => (
  <Alive x={x} y={y} k={k} hit={hit} idle={0.2} seed="fort" shadow={90}>
    <g transform={`translate(${x} ${y}) scale(1.9)`}>
      {[-90, -54, -18, 18, 54].map((dx) => <path key={dx} d={`M${dx},0 L${dx},-90 L${dx + 18},-110 L${dx + 36},-90 L${dx + 36},0 Z`} fill="#a8703f" stroke={INK} strokeWidth={5} />)}
      <rect x={-30} y={-60} width={60} height={60} fill="#4a3020" stroke={INK} strokeWidth={5} />
      <line x1={110} y1={0} x2={110} y2={-240} stroke={INK} strokeWidth={8} strokeLinecap="round" />
      <g transform={`translate(110 ${-240 + 110 * (1 - flag)}) skewY(${4 * Math.sin(x / 50 + flag * 9)})`}>
        <rect x={0} y={0} width={130} height={80} fill="#c8102e" stroke={INK} strokeWidth={5} />
        <text x={65} y={56} fontFamily="Poppins" fontWeight={900} fontSize={34} textAnchor="middle" fill="#ffffff">HBC</text>
      </g>
      {[0, 1, 2].map((i) => { const u = Math.max(0, Math.min(1, pelts - i)); return u > 0 ? <ellipse key={i} cx={-140 + i * 14} cy={-14 - i * 22 - 120 * (1 - u)} rx={42} ry={16} fill="#6b4226" stroke={INK} strokeWidth={4} opacity={Math.min(1, u * 3)} /> : null; })}
    </g>
  </Alive>
);

const Sale: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const year = (p.beat.params as Params).fig?.year ?? "";
  const se = m.at("seller", 2), fu = m.at("fur", 18), co = m.at("company", 28), ba = m.at("bay", 40), c2 = m.at("company2", 80), sk = Math.round(3.4 * m.fps), no = m.at("north", 62), be = m.at("became", 72), cn = m.at("canadas", 80);
  const open = m.lerp([0, 16], [0, 1]);
  const cam = camMix(camMix({ center: [-98, 57], scale: 1100 }, { center: [-90, 57], scale: 2000 }, open), { center: [-97, 63], scale: 1150 }, m.lerp([no + 2, m.end], [0, 1]));
  const flood = m.lerp([be - 2, cn + 20], [0, 1]);
  const deed = m.lerp([no + 2, no + 18], [0, 1]);
  const deedUp = m.pop(c2);
  return (
    <Stage p={p} bg={SEA} vignette={0.25}>
      <View zoom={1.14 - 0.1 * open + m.wave(90, 0.006)}>
        <GrowMap w={p.tl.width} h={p.tl.height} cam={cam} held={{ rupert: flood }} glow={{ rupert: flood > 0 && flood < 1 ? 1 : m.pulse(cn + 20, 10) }}>
          <At at={FORT}>{(x, y) => <Fort x={x} y={y} flag={m.lerp([fu - 2, fu + 14], [0, 1])} pelts={m.lerp([co, co + 10], [0, 3])} k={m.pop(fu - 6)} hit={ba} />}</At>
          <At at={FORT}>{(x, y) => <Sign x={x} y={y - 140} text="HUDSON'S BAY CO." h={100} pole={0} k={m.pop(ba)} hit={no} color="#f4e9cf" seed="hbc" />}</At>
          <At at={[-101, 54.5]}>{(x, y) => (
            <g transform={`rotate(${-80 * m.lerp([fu - 4, fu + 10], [0, 1], (u) => u * u)} ${x} ${y})`} opacity={1 - m.lerp([fu + 6, fu + 14], [0, 1])}>
              <Sign x={x} y={y} text="OWNER: ?" h={110} pole={170} k={1} hit={se} tilt={-5 + 6 * m.pulse(se + 4, 6) * Math.sin(m.t)} color="#ffd84a" seed="owner" />
            </g>
          )}</At>
          <At at={FORT}>{(x0, y0) => <At at={[-77, 47.5]}>{(x1, y1) => deedUp > 0.01 && m.t < cn + 20 ? <Charter x={x0 + (x1 - x0) * deed} y={y0 + (y1 - y0) * deed - 80 * Math.sin(deed * Math.PI) - 60 * deedUp} w={200} open={0.6} rot={-6} /> : null}</At>}</At>
        </GrowMap>
      </View>
      <Track u={m.lerp([sk, no + 10], [U.conf, U.sale])} steps={[{ at: no, value: year }]} hit={no + 10} />
    </Stage>
  );
};
export default Sale;
