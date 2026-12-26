// The Berlin Wall falls: the inner German border stands as a row of grey concrete slabs from frame 0; on "Wall" they
// rise to full height, on "fell" cracks run through them and they topple one after another from north to south, each
// with a puff of dust, until the line is gone; a blank application paper blows away north-east on "without", and on
// "applying" East Germany floods blue out of Berlin into one Germany. A West German cheers the fall.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion, INK } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { Char } from "../../flat/cast";
import { useAt } from "../../flat/map";
import { EraScene, On } from "./Atlas";
import { LOOKS, Paper, type LL } from "./props";

type M = ReturnType<typeof motion>;

const Slabs: React.FC<{ line: LL[]; m: M }> = ({ line, m }) => {
  const at = useAt();
  const P = line.map((q) => at(q)).filter(Boolean) as [number, number][];
  if (P.length < 2) return null;
  const w0 = m.at("wall", 20), fe = m.at("fell", 32);
  // evenly spaced slabs along the line
  const seg = P.slice(1).map((q, i) => Math.hypot(q[0] - P[i]![0], q[1] - P[i]![1]));
  const total = seg.reduce((a, b) => a + b, 0);
  const n = Math.max(8, Math.round(total / 44));
  const slabs: { x: number; y: number; a: number }[] = [];
  for (let j = 0; j < n; j++) {
    let left = (total * (j + 0.5)) / n;
    for (let i = 0; i < seg.length; i++) {
      if (left <= seg[i]! || i === seg.length - 1) {
        const u = Math.min(1, left / (seg[i]! || 1));
        const [ax, ay] = P[i]!, [bx, by] = P[i + 1]!;
        slabs.push({ x: ax + (bx - ax) * u, y: ay + (by - ay) * u, a: Math.atan2(by - ay, bx - ax) });
        break;
      }
      left -= seg[i]!;
    }
  }
  const rise = m.lerp([w0, w0 + 10], [0.55, 1]);
  return (
    <g>
      {slabs.map((sl, j) => {
        const fall = m.lerp([fe + 6 + j * 1.2, fe + 18 + j * 1.2], [0, 1]);
        const crack = m.t >= fe + j * 0.6 ? 1 : 0;
        const hh = 66 * rise;
        const tip = fall * 88;                         // topples over eastwards
        const drop = fall * fall * 16;
        const o = 1 - m.lerp([fe + 22 + j * 1.2, fe + 34 + j * 1.2], [0, 1]);
        if (o <= 0) return null;
        const dust = fall > 0.7 ? (fall - 0.7) / 0.3 : 0;
        return (
          <g key={j} opacity={o}>
            {dust > 0 ? [0, 1, 2].map((q) => (
              <circle key={q} cx={sl.x + (q - 1) * 16 * (1 + dust)} cy={sl.y + 6 - dust * 14} r={8 + dust * 14} fill="#e9e1cf" stroke={INK} strokeWidth={2} opacity={0.8 * (1 - m.lerp([fe + 24 + j * 1.2, fe + 34 + j * 1.2], [0, 1]))} />
            )) : null}
            <g transform={`translate(${sl.x} ${sl.y + drop}) rotate(${tip} 0 0)`}>
              <rect x={-21} y={-hh} width={42} height={hh} fill="#b9b6ae" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
              <rect x={-21} y={-hh} width={42} height={10} fill="#d8d5cc" stroke={INK} strokeWidth={3} />
              {crack ? <path d={`M${-4 + (j % 3) * 4},${-hh + 6} l6,${hh * 0.3} l-8,${hh * 0.25} l5,${hh * 0.3}`} fill="none" stroke={INK} strokeWidth={3} /> : null}
            </g>
          </g>
        );
      })}
    </g>
  );
};

const Wall: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fe = m.at("fell", 32), wo = m.at("without", 60);
  const geo = (p.beat.params as Record<string, unknown>).geo as Record<string, LL[]>;
  // the blank application paper: lands near Leipzig, then a gust takes it, tumbling north-east and away
  const gust = m.lerp([wo, wo + 34], [0, 1], (x) => x * x);
  const paper = m.t >= wo - 8 ? (
    <On ll={[12.6, 51.1]} draw={(x, y) => {
      const k = m.pop(wo - 8);
      return (
        <g opacity={1 - m.lerp([wo + 24, wo + 34], [0, 1])} transform={`translate(${gust * 420} ${-gust * 300 + Math.sin(gust * 9) * 30}) rotate(${gust * 300} ${x} ${y - 60})`}>
          <Paper x={x} y={y} s={1.2 * k} t={m.t} />
        </g>
      );
    }} />
  ) : null;
  // a West German on the near side of the wall, arms up as it falls
  const who = (
    <On ll={[8.9, 50.5]} draw={(x, y) => (
      <Alive x={x} y={y} k={m.pop(0, 6)} hit={fe} seed="wall" shadow={50}>
        <Char x={x} y={y + m.wave(64, 3)} s={115} outfit="shirt" face={m.t >= fe ? "grin" : "neutral"} look={[1, 0]}
          armR={[160 * m.lerp([fe - 2, fe + 10], [0.3, 1]), 150]} armL={[160 * m.lerp([fe, fe + 12], [0.1, 1]), 150]} />
      </Alive>
    )} />
  );
  return <EraScene p={p} look={LOOKS.west} extra={<g>{geo?.wall ? <Slabs line={geo.wall} m={m} /> : null}{paper}{who}</g>} />;
};
export default Wall;
