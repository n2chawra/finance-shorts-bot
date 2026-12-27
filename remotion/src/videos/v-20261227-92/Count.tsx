// Count: "Yet in an EPA count of city sewer blockages, roots alone caused {fact1}."
// Under a city street cut open: "EPA" a counter board on a post by the manhole lights; "count" blocked pipe sections,
// seen end on, rain down into a grid under the street one after another; "city" the street and buildings above firm up;
// "sewer" the big main under the street fills and runs; "blockages" pull back: every section gets its clog, a grey
// lump; "roots" the share of them that is roots turns into hairy root clogs, ringed bright; "alone" those few pulse;
// "caused" push to the board as it rolls to the percent.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, Block, Display, INK, Stage, View, countText, motion, rng } from "../../flat/kit";
import { Soil, StreetCut } from "../../flat/house";
import { cam } from "./props";

type Params = { fig?: { share?: string } };

const Count: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const share = (p.beat.params as Params).fig?.share ?? "";
  const epa = m.at("epa", 21), count = m.at("count", 38), city = m.at("city", 52), sewer = m.at("sewer", 60), blockages = m.at("blockages", 70), roots = m.at("roots", 95), alone = m.at("alone", 104), caused = m.at("caused", 118);
  const c = cam(m, [{ f: 0, z: 1.2, cx: 540, cy: 760 }, { f: blockages - 6, z: 1.0, cx: 540, cy: 960 }, { f: caused, z: 1.12, cx: 540, cy: 820 }], 34);
  const COLS = 10, ROWS = 5, N = COLS * ROWS;
  const nRoot = Math.round(((parseFloat(share) || 0) / 100) * N);
  const R = rng("count92");
  const order = Array.from({ length: N }, (_, i) => ({ i, r: R() })).sort((a, b) => a.r - b.r).map((o) => o.i);
  const isRootCell = new Set(order.slice(0, nRoot));
  const GY = 700, MY = 870;
  const dim = m.lerp([alone, alone + 10], [0, 1]);
  const flowK = m.lerp([sewer, sewer + 12], [0, 1]);
  return (
    <Stage p={p} bg="#c9def0">
      <View zoom={c.zoom} cx={c.cx} cy={c.cy}>
        <rect x={-400} y={-400} width={1900} height={GY + 400} fill="#c9def0" />
        <g opacity={m.lerp([city, city + 10], [0.55, 1])}>
          {[[-160, 300], [90, 220], [330, 380], [640, 260], [880, 340], [1120, 240]].map(([x, h], i) => (
            <g key={i}>
              <Block x={x!} y={GY - 40 - h!} w={220} h={h!} fill={i % 2 ? "#b7c4d6" : "#a6b3c6"} shadow="right" sw={5} />
              {Array.from({ length: Math.floor(h! / 70) }, (_, j) => <rect key={j} x={x! + 30} y={GY - h! + j * 70} width={160} height={30} rx={4} fill={(i + j) % 3 ? "#e8eef6" : "#ffe9a8"} stroke={INK} strokeWidth={3} />)}
            </g>
          ))}
        </g>
        <Soil x={-400} y={GY} w={1900} h={1500} t={f} seed="city92" grass={false} roots={false} water={1640} />
        <StreetCut x={-400} y={GY} w={1900} mx={540} />
        {/* the sewer main under the street */}
        <rect x={-400} y={MY - 80} width={1900} height={160} fill="#6f7b90" stroke={INK} strokeWidth={8} />
        <rect x={-400} y={MY - 56} width={1900} height={112} fill="#2f3646" />
        <rect x={-400} y={MY + 56 - 50 * flowK} width={1900} height={50 * flowK} fill="#7f9a5a" />
        {flowK > 0 ? Array.from({ length: 8 }, (_, i) => { const x = ((i * 260 + f * 7) % 2000) - 420; return <line key={i} x1={x} y1={MY + 30} x2={x + 80} y2={MY + 30} stroke="#ffffff" strokeWidth={7} strokeLinecap="round" opacity={0.6 * flowK} />; }) : null}
        {/* the manhole shaft from the street down to the main */}
        <rect x={500} y={GY + 6} width={80} height={MY - 80 - GY - 6} fill="#4a4f5c" stroke={INK} strokeWidth={5} />
        {Array.from({ length: 3 }, (_, i) => <line key={i} x1={510} y1={GY + 30 + i * 30} x2={570} y2={GY + 30 + i * 30} stroke="#c9c4bb" strokeWidth={5} />)}
        {/* the grid of blocked sections, end on */}
        {Array.from({ length: N }, (_, i) => {
          const col = i % COLS, row = Math.floor(i / COLS);
          const x = 72 + col * 104, y = 1060 + row * 104;
          const drop = m.lerp([count + i * 0.5, count + i * 0.5 + 10], [0, 1]);
          const clog = m.lerp([blockages + i * 0.3, blockages + i * 0.3 + 8], [0, 1]);
          const root = isRootCell.has(i) ? m.lerp([roots + order.indexOf(i) * 0.8, roots + order.indexOf(i) * 0.8 + 8], [0, 1]) : 0;
          const pulse = isRootCell.has(i) ? m.pulse(alone + 4, 10) : 0;
          return (
            <g key={i} transform={`translate(0 ${-260 * (1 - drop)})`} opacity={drop * (isRootCell.has(i) ? 1 : 1 - 0.55 * dim)}>
              {root > 0 ? <circle cx={x} cy={y} r={50 + 8 * pulse} fill="#ffe27a" stroke="#1d1a2b" strokeWidth={4} opacity={root} /> : null}
              <circle cx={x} cy={y} r={42} fill="#c9825a" stroke={INK} strokeWidth={5} />
              <circle cx={x} cy={y} r={28} fill={root > 0.5 ? "#c9a878" : "#2f2a26"} />
              {clog > 0 && root < 1 ? <circle cx={x + 2} cy={y + 3} r={24 * clog * (1 - root)} fill="#8f9488" stroke={INK} strokeWidth={3} /> : null}
              {root > 0 ? Array.from({ length: 9 }, (_, j) => {
                const a = (j / 9) * Math.PI * 2 + 0.3, l = 24 * root;
                return <path key={j} d={`M${x},${y} q${Math.cos(a + 0.6) * l * 0.6},${Math.sin(a + 0.6) * l * 0.6} ${Math.cos(a) * l},${Math.sin(a) * l}`} fill="none" stroke="#f3e4c4" strokeWidth={5} strokeLinecap="round" />;
              }) : null}
            </g>
          );
        })}
        {/* the counter board on its post by the manhole */}
        <Block x={612} y={360} w={18} h={GY - 400} fill="#5a6070" shadow={false} sw={4} />
        <Alive x={620} y={300} hit={caused}>
          <Display x={380} y={170} w={480} h={200} label="ROOTS ALONE" value={countText(share, m.lerp([caused, caused + 20], [0, 1]))} k={m.pop(epa)} />
        </Alive>
      </View>
    </Stage>
  );
};
export default Count;
