// Board (the cause scorecard on the drafting sheet): the five links stamped in turn on their words, the deleted repair red.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { ANTON, LINE, momentList, MONO, PINK, ramp, RED, Screen, sm } from "./ui";

const LINKS = ["A SLAB ON SOIL", "STONES WASHED AWAY", "NOBODY LOOKED BELOW", "A REPAIR DELETED", "NO BACKUP IN THE DESIGN"];

const Board: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const t = m.t;
  const ms = momentList(p, m.at, m.end);
  const at = (i: number) => ms[i] ?? 1e9;
  const zoom = 1 + 0.05 * ramp(t, at(4), 30);
  return (
    <Screen t={t} zoom={zoom} cx={960} cy={560} title="SCHOHARIE · CAUSE SCORECARD" tag="as reported">
      <g>
        {LINKS.map((l, i) => {
          const k = ramp(t, at(i) - 6, 10);
          const sk = sm((t - at(i) - 4) / 6);
          const red = i === 3;
          const y = 200 + i * 140;
          return (
            <g key={l} opacity={0.25 + 0.75 * k} transform={`translate(${(1 - k) * -40} 0)`}>
              <rect x={240} y={y} width={1440} height={112} rx={8} fill="#ffffff" stroke={k > 0.5 ? (red ? RED : LINE) : "#b8c0c8"} strokeWidth={5} />
              <rect x={240} y={y} width={16} height={112} fill={red ? RED : LINE} opacity={k} />
              <text x={290} y={y + 72} fontFamily={MONO} fontWeight={700} fontSize={50} fill={PINK}>{l}</text>
              {i < LINKS.length - 1 && <line x1={300} y1={y + 112} x2={300} y2={y + 140} stroke="#8a929a" strokeWidth={6} />}
              {sk > 0 && (
                <Alive x={1520} y={y + 56} hit={at(i) + 4} ring={red ? RED : LINE} ringR={90}><g transform={`translate(1520 ${y + 56}) rotate(-7) scale(${1.7 - 0.7 * sk})`} opacity={sk}>
                  <rect x={-130} y={-42} width={260} height={84} rx={8} fill="#ffffff" stroke={red ? RED : LINE} strokeWidth={6} />
                  <text x={0} y={22} textAnchor="middle" fontFamily={ANTON} fontSize={56} letterSpacing={4} fill={red ? RED : LINE}>{red ? "FATAL" : "LINK"}</text>
                </g></Alive>
              )}
            </g>
          );
        })}
      </g>
    </Screen>
  );
};

export default Board;
