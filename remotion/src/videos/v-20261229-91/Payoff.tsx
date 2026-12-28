// Payoff: "Yet of the new houses owners built for themselves last year, {fact1} were framed in wood. Concrete? Just {fact2}."
// A new street seen across its lawns, slabs in a row: "houses" frames rise from the slabs one after another; "owners"
// small owners walk up to their frames; "year" the frames close in with their plywood skins; "framed" the street's
// counter board counts up the wood share; "wood" the wood houses light; "Concrete" close on the one grey concrete house
// at the end and the board's second line; "Just" it ticks in.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, Block, Display, Glow, INK, SourceLine, Stage, View, countText, motion } from "../../flat/kit";
import { Soil, Underground } from "../../flat/house";
import { FrameHouse } from "../../flat/frame";
import { Char } from "../../flat/cast";
import { cam } from "./props";

type Params = { fig?: { wood?: string; concrete?: string } };
const GY = 1250;
const SPOTS = [-560, -120, 320, 760, 1200];

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const hs = m.at("houses", 4), ow = m.at("owners", 24), yr = m.at("year", 50), fr = m.at("framed", 66), wood = m.at("wood", 80), con = m.at("concrete", 100), just = m.at("only", 112);
  const c = cam(m, [{ f: 0, z: 0.82, cx: 340, cy: 900 }, { f: fr, z: 0.95, cx: 400, cy: 880 }, { f: con, z: 1.25, cx: 1140, cy: 860 }], 24);
  return (
    <>
    <Stage p={p} bg="#a8dcf5">
      <View zoom={c.zoom} cx={c.cx} cy={c.cy}>
        <rect x={-1000} y={-400} width={3200} height={GY + 400} fill="#a8dcf5" />
        <Glow x={1500} y={40} r={220} color="#fff3b0" o={0.8} />
        {[[-400, 120], [500, 60], [1300, 180]].map(([x, y], i) => (
          <g key={`cl${i}`} transform={`translate(${x! + 0.6 * f} ${y})`}>
            <ellipse cx={0} cy={0} rx={150} ry={56} fill="#ffffff" stroke={INK} strokeWidth={5} />
            <ellipse cx={-60} cy={-30} rx={80} ry={56} fill="#ffffff" stroke={INK} strokeWidth={5} />
            <ellipse cx={60} cy={-40} rx={90} ry={64} fill="#ffffff" stroke={INK} strokeWidth={5} />
            <ellipse cx={0} cy={6} rx={146} ry={46} fill="#ffffff" />
          </g>
        ))}
        <Soil x={-1000} y={GY} w={3200} h={1000} t={f} water={GY + 560} seed="street" />
        <Underground x={-1000} y={GY} w={3200} t={f} gravel={{ depth: 40, h: 30 }} main={{ depth: 240, k: 1, flow: 0.3 }} />
        {SPOTS.map((x, i) => {
          const concrete = i === SPOTS.length - 1;
          const rise = m.lerp([hs + i * 6, hs + i * 6 + 26], [0, 1]);
          const lit = concrete ? 0 : m.lerp([wood + i * 3, wood + i * 3 + 8], [0, 1]);
          return (
            <g key={i}>
              {lit > 0 ? <Glow x={x + 190} y={GY - 220} r={260} color="#ffe27a" o={0.5 * lit} /> : null}
              {concrete ? (
                <Alive x={x + 190} y={GY} k={rise} hit={con}>
                  <Block x={x} y={GY - 300} w={380} h={300} fill="#a9a399" shadow="right" sw={6} />
                  {Array.from({ length: 6 }, (_, r) => <line key={r} x1={x} x2={x + 380} y1={GY - 50 * (r + 1)} y2={GY - 50 * (r + 1)} stroke="#8a857c" strokeWidth={4} />)}
                  <polygon points={`${x - 20},${GY - 300} ${x + 190},${GY - 430} ${x + 400},${GY - 300}`} fill="#7d7a73" stroke={INK} strokeWidth={6} />
                  {m.lerp([con, con + 8], [0, 1]) > 0 ? <rect x={x - 14} y={GY - 444} width={408} height={458} fill="none" stroke="#ffffff" strokeWidth={10} opacity={m.lerp([con, con + 8], [0, 1])} rx={16} /> : null}
                </Alive>
              ) : (
                <FrameHouse x={x} y={GY} w={380} t={f} rise={rise} skin={m.lerp([yr + i * 4, yr + i * 4 + 16], [0, 1]) * 0.999} glow={lit} seed={`st${i}`} />
              )}
              <Char x={x + 300} y={GY + 6} s={110 + (i % 2) * 14} top={["#1fa39a", "#e46a5a", "#6a5acd", "#e9a23b", "#3a8fd8"][i]} hair={i % 2 ? "bun" : "side"} face="happy"
                armR={[30 + 20 * Math.sin(f / 10 + i), 40]} />
              <g opacity={0}>{ow}</g>
            </g>
          );
        })}
        {/* the counter boards stand on posts on the street */}
        {[[-100, 440], [960, 1380]].map(([a, b], i) => (
          <g key={`post${i}`} transform={`translate(0 ${GY}) scale(1 ${Math.max(0.001, m.lerp(i ? [con - 8, con + 4] : [fr - 12, fr], [0, 1]))}) translate(0 ${-GY})`}>
            <Block x={a!} y={530} w={30} h={GY - 530} fill="#6f7b90" shadow="right" sw={5} />
            <Block x={b! - 30} y={530} w={30} h={GY - 530} fill="#6f7b90" shadow="right" sw={5} />
          </g>
        ))}
        <Display x={-160} y={330} w={600} h={210} label="BUILT IN WOOD" value={countText(fig.wood ?? "", m.lerp([fr, fr + 22], [0, 1]))} k={m.pop(fr - 4)} hit={wood} />
        <Display x={900} y={330} w={560} h={190} label="CONCRETE" value={countText(fig.concrete ?? "", m.lerp([just, just + 10], [0, 1]))} k={m.pop(con)} hit={just} color="#cfd4dc" />
      </View>
    </Stage>
    <SourceLine p={p} />
    </>
  );
};
export default Payoff;
