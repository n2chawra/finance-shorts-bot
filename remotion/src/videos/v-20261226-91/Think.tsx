// Think: "So is that sewer thick with waste?"
// Under the street: the sewer main cut open, big, clean water running fast through it, the manhole shaft above.
// "sewer" a thought cloud puffs up over the main, holding the pipe people picture; "thick" that pictured pipe fills
// with brown sludge that crawls; "waste" the sludge heaves and bubbles while the real main below keeps running clear.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, Ball, Block, INK, Stage, View, motion } from "../../flat/kit";
import { Pipe, Soil } from "../../flat/house";
import { Chevrons, cam } from "./props";

const ST = 330, MY = 1180;

const Think: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const sewer = m.at("sewer", 19), thick = m.at("thick", 27), waste = m.at("waste", 38);
  const c = cam(m, [{ f: 0, z: 1.1, cx: 540, cy: 1000 }, { f: sewer - 12, z: 1.2, cx: 520, cy: 860 }], 40);
  const k = m.lerp([sewer - 10, sewer + 6], [0, 1]);
  const sludge = m.lerp([thick - 4, waste + 10], [0.15, 1]);
  const heave = m.after("waste") ? Math.sin((f - waste) / 3) * 6 : 0;
  return (
    <Stage p={p} bg="#9fd3f0">
      <View zoom={c.zoom} cx={c.cx} cy={c.cy}>
        <rect x={-400} y={-400} width={1900} height={ST + 400} fill="#9fd3f0" />
        <Soil x={-400} y={ST} w={1900} h={2400} t={f} seed="th91" grass={false} />
        {/* the street on top and its manhole */}
        <Block x={-400} y={ST - 40} w={1900} h={60} fill="#4b4f5a" shadow="bottom" sw={5} />
        {[-300, 0, 300, 600, 900, 1200].map((x) => <rect key={x} x={x} y={ST - 14} width={130} height={10} fill="#f2d24a" />)}
        <rect x={790} y={ST + 20} width={150} height={MY - ST - 190} fill="#3b3346" stroke={INK} strokeWidth={6} />
        {Array.from({ length: 6 }, (_, i) => <line key={i} x1={815} y1={ST + 80 + i * 100} x2={915} y2={ST + 80 + i * 100} stroke="#9aa3b2" strokeWidth={9} />)}
        <line x1={815} y1={ST + 30} x2={815} y2={MY - 170} stroke="#9aa3b2" strokeWidth={9} />
        <line x1={915} y1={ST + 30} x2={915} y2={MY - 170} stroke="#9aa3b2" strokeWidth={9} />
        <ellipse cx={865} cy={ST - 40} rx={95} ry={18} fill="#2c2f36" stroke={INK} strokeWidth={5} />
        {/* the real main: clean, fast */}
        <Pipe points={[[-400, MY], [1500, MY + 40]]} w={340} k={1} flow={2.6} t={f} round={0} />
        <Chevrons pts={[[-400, MY], [1500, MY + 40]]} k={1} t={f} speed={0.25} n={7} size={60} />
        {/* the thought cloud: the pipe people picture */}
        <Alive x={460} y={760} k={k} hit={waste}>
          <g transform={`translate(460 ${660 + Math.sin(f / 12) * 6})`}>
            {[[-250, 10, 130], [-110, -80, 160], [90, -75, 160], [250, 15, 130], [0, 80, 180], [-170, 100, 120], [170, 100, 120]].map(([x, y, r], i) => <Ball key={i} x={x!} y={y!} r={r!} fill="#ffffff" sw={6} />)}
            <ellipse cx={0} cy={20} rx={300} ry={130} fill="#ffffff" />
            {/* the pictured pipe, cut open, clogging */}
            <rect x={-250} y={-50} width={500} height={150} rx={20} fill="#d9dde3" stroke={INK} strokeWidth={7} />
            <rect x={-235} y={-36} width={470} height={122} rx={12} fill="#4b5466" />
            <path d={`M-235,${86 - 122 * sludge + heave} Q-120,${70 - 122 * sludge - heave} 0,${86 - 122 * sludge + heave} T235,${86 - 122 * sludge} L235,86 L-235,86 Z`} fill="#7a5426" />
            {m.after("thick") ? [0, 1, 2, 3, 4].map((i) => {
              const q = ((f - thick + i * 9) % 40) / 40;
              return <circle key={i} cx={-190 + i * 95} cy={80 - 110 * sludge * q} r={10 + 8 * q} fill="#a8783a" stroke={INK} strokeWidth={3} opacity={1 - q * 0.5} />;
            }) : null}
            <Ball x={-330} y={330} r={34} fill="#ffffff" sw={5} />
            <Ball x={-380} y={420} r={20} fill="#ffffff" sw={4} />
          </g>
        </Alive>
      </View>
    </Stage>
  );
};
export default Think;
