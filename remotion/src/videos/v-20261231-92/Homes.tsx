// Homes: "About one American home in {fact1} flushes into a tank like this,"
// A country road at dusk, seen from above the wires: "American" a row of five farmhouses with big front yards, a pickup
// passing; "home" one of the five lights its windows; "flushes" its mailbox by the road carries the figure; "tank" the
// camera comes in on that yard and the sod over its tank's lid is lifted aside: the green lid in the lawn.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, Block, INK, SourceLine, Stage, Txt, View, motion, shade } from "../../flat/kit";
import { specks } from "../../flat/house";
import { SepticLid } from "../../flat/home/septic";
import { Glow } from "../../flat/kit";
import { Grade, LAMP, mix } from "../../flat/home/light";
import { cam } from "./props";

type Params = { fig?: { homes?: string } };
const BASE = 860, ROAD = { y0: 1180, y1: 1330 };
const HOUSES = [120, 330, 540, 750, 960];
const COLS = ["#e8d6b8", "#cfdbe6", "#f1e7d4", "#d9c9c0", "#e3e8d2"];
const Homes: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const homes = (p.beat.params as Params).fig?.homes ?? "";
  const am = m.at("american", 23), ho = m.at("home", 38), fl = m.at("flushes", 64), ta = m.at("tank", 83);
  const lit = m.lerp([ho - 2, ho + 6], [0, 1]);
  const box = m.pop(fl - 2);
  const uncover = m.lerp([ta - 2, ta + 14], [0, 1]);
  const car = -300 + ((f * 9) % 1800);
  const c = cam(m, [{ f: 0, z: 1.0, cx: 520, cy: 930 }, { f: ho - 6, z: 1.16, cx: 540, cy: 900 }, { f: ta - 6, z: 1.3, cx: 480, cy: 980 }], 30);
  // "flushes": the line of greener grass over the sewer pipe runs from the lit house out to its tank's lid
  const stripe = m.lerp([fl - 4, fl + 18], [0, 1]);
  return (
    <>
    <Stage p={p} bg="#3a4260">
      <View zoom={c.zoom} cx={c.cx} cy={c.cy}>
        <g transform="translate(540 1000) scale(1.35) translate(-540 -1000)">
        {/* dusk sky, fields running to the hills */}
        <rect x={-300} y={-300} width={1680} height={BASE + 100} fill={mix("#f0b07a", "#6a6fa0", 0.45)} />
        <path d={`M-300,520 Q200,430 600,500 T1400,470 L1400,${BASE} L-300,${BASE} Z`} fill="#4f7a4a" stroke={INK} strokeWidth={4} />
        {Array.from({ length: 6 }, (_, i) => <path key={i} d={`M-300,${560 + i * 50} Q540,${540 + i * 50} 1400,${565 + i * 50}`} fill="none" stroke="#3f6a3c" strokeWidth={6} opacity={0.6} />)}
        {/* the front yards */}
        <rect x={-300} y={BASE} width={1680} height={ROAD.y0 - BASE} fill="#5f9f4b" stroke={INK} strokeWidth={5} />
        <path d={specks("hlawn", 160, -280, BASE + 10, 1640, ROAD.y0 - BASE - 20)} fill="none" stroke="#4a8a3c" strokeWidth={6} strokeLinecap="round" opacity={0.6} />
        {/* five farmhouses */}
        {HOUSES.map((x, i) => {
          const me = i === 2, glow = me ? lit : 0.15;
          return (
            <g key={x}>
              <rect x={x - 22} y={BASE - 2} width={44} height={ROAD.y0 - BASE + 2} fill="#b9b2a2" />
              <Block x={x - 90} y={BASE - 150} w={180} h={150} fill={COLS[i]!} sw={5} />
              <path d={`M${x - 104},${BASE - 150} L${x},${BASE - 230} L${x + 104},${BASE - 150} Z`} fill={shade("#7a4a3a", i * 0.06)} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
              {[-50, 50].map((dx) => <rect key={dx} x={x + dx - 22} y={BASE - 118} width={44} height={44} fill={mix("#55637a", LAMP, glow)} stroke={INK} strokeWidth={4} />)}
              <rect x={x - 16} y={BASE - 64} width={32} height={64} fill="#6a4a3a" stroke={INK} strokeWidth={4} />
              {me && lit > 0.01 ? <Glow x={x} y={BASE - 100} r={200} color={LAMP} o={0.5 * lit} /> : null}
            </g>
          );
        })}
        {/* chimney smoke drifting off every roof */}
        {HOUSES.map((x, i) => Array.from({ length: 4 }, (_, j) => { const u = ((f / 60) + j / 4 + i * 0.13) % 1; return <circle key={`${x}-${j}`} cx={x + 50 + 50 * u + 6 * Math.sin(f / 9 + j)} cy={BASE - 240 - 120 * u} r={10 + 18 * u} fill="#d8d8de" opacity={0.45 * (1 - u)} data-probe="skip" />; }))}
        {HOUSES.map((x) => <rect key={`ch${x}`} x={x + 40} y={BASE - 232} width={22} height={50} fill="#7a4a3a" stroke={INK} strokeWidth={4} />)}
        {/* the greener stripe of lawn over the pipe from the lit house to the lid */}
        {stripe > 0.01 ? <path d={`M${540 - 30},${BASE + 4} Q${500},${BASE + 70} ${540 - 30 + (440 - 510) * stripe},${BASE + 4 + (1010 - BASE - 4) * stripe}`} fill="none" stroke="#86d06a" strokeWidth={22} strokeLinecap="round" opacity={0.85} /> : null}
        {/* that yard's tank lid, the sod over it lifted aside on "tank" */}
        <Alive x={440} y={1010} hit={ta}>
          <SepticLid x={440} y={1010} r={44} t={f} rock={0.3 * uncover} well={0.4 * uncover} />
          <g transform={`translate(${-60 * uncover} ${-20 * uncover}) rotate(${-30 * uncover} 440 1010)`} opacity={1 - uncover}>
            <ellipse cx={440} cy={1010} rx={56} ry={24} fill="#5f9f4b" stroke={INK} strokeWidth={3} opacity={0.98} />
          </g>
        </Alive>
        {/* the road, a pickup passing */}
        <rect x={-300} y={ROAD.y0} width={1680} height={ROAD.y1 - ROAD.y0} fill="#4a4d56" stroke={INK} strokeWidth={5} />
        {Array.from({ length: 12 }, (_, i) => <rect key={i} x={-300 + i * 150} y={(ROAD.y0 + ROAD.y1) / 2 - 5} width={80} height={10} fill="#f2d24a" />)}
        <g transform={`translate(${car} ${ROAD.y0 + 30})`}>
          <rect x={0} y={0} width={190} height={60} rx={14} fill="#3f6fb0" stroke={INK} strokeWidth={5} />
          <rect x={20} y={-34} width={80} height={40} rx={8} fill="#3f6fb0" stroke={INK} strokeWidth={5} />
          <rect x={30} y={-26} width={60} height={26} fill="#9fd3ef" />
          {[40, 150].map((wx) => <circle key={wx} cx={wx} cy={62} r={22} fill="#25262c" stroke={INK} strokeWidth={4} />)}
          <Glow x={196} y={30} r={60} color="#fff3c0" o={0.6} />
        </g>
        <rect x={-300} y={ROAD.y1} width={1680} height={900} fill="#4f8a44" stroke={INK} strokeWidth={5} />
        <Grade color="#4a4f80" k={0.35} />
        {/* the lit house's mailbox at the road, the figure on its side */}
        <Alive x={640} y={1120} k={box} hit={fl}>
          <rect x={630} y={1080} width={20} height={110} fill="#6a4a3a" stroke={INK} strokeWidth={4} />
          <path d={`M520,1080 L520,1010 Q520,980 560,980 L720,980 Q760,980 760,1010 L760,1080 Z`} fill="#d7dde4" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
          <rect x={760} y={990} width={12} height={50} fill="#d23a2e" stroke={INK} strokeWidth={3} />
          <Txt x={640} y={1034} size={46} fill={INK}>{homes}</Txt>
        </Alive>
        {lit > 0.01 ? <rect x={540 - 72} y={BASE - 118} width={44} height={44} fill={LAMP} opacity={0.85 * lit} /> : null}
        {lit > 0.01 ? <rect x={540 + 28} y={BASE - 118} width={44} height={44} fill={LAMP} opacity={0.85 * lit} /> : null}
        </g>
      </View>
    </Stage>
    <SourceLine p={p} />
    </>
  );
};
export default Homes;
