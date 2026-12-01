// Board (the chalkboard): the closing scorecard, four links of the chain chalked on the board, each stamped on its word,
// the flaw red; the bridge sketch behind them.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Board, CHALK, MONO, moments, ramp, RED, Stamp, YEL } from "./ui";

const ROWS: [string, string, string][] = [["second", "NO SECOND PATH FOR THE LOAD", "FACTOR"], ["flaw", "A FLAW WHERE NO ONE COULD LOOK", "CAUSE"],
  ["loads", "FORTY YEARS OF LOADS", "FACTOR"], ["evening", "ONE EVENING'S TRAFFIC", "FACTOR"]];

const ScoreBoard: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const t = m.t;
  const ev = moments(p, m.at, m.end);
  const e = (n: string) => ev[n] ?? 1e9;
  const z = 1.02 + 0.06 * ramp(t, e("evening"), 20);
  return (
    <Board t={t} zoom={z} cy={500} title="SILVER BRIDGE · FOUR LINKS">
      {ROWS.map(([w, text, verdict], i) => {
        const k = ramp(t, e(w), 10);
        const y = 330 + i * 150;
        const col = verdict === "CAUSE" ? RED : YEL;
        return (
          <g key={w}>
            <rect x={200} y={y - 70} width={1500} height={110} rx={10} fill={`rgba(236,234,228,${0.05 + 0.07 * k})`} stroke={k > 0.5 ? col : CHALK} strokeOpacity={0.4 + 0.6 * k} strokeWidth={5} />
            <circle cx={260} cy={y - 15} r={26} fill="none" stroke={CHALK} strokeWidth={5} opacity={0.6} />
            {i < 3 && <line x1={260} y1={y + 11} x2={260} y2={y + 109} stroke={CHALK} strokeWidth={5} opacity={0.6} />}
            <text x={320} y={y} fontFamily={MONO} fontWeight={700} fontSize={46} fill={CHALK} opacity={0.35 + 0.65 * k} letterSpacing={3}>{text}</text>
            <Stamp x={1520} y={y - 15} t={t} at={e(w) + 8} text={verdict} color={col} size={52} />
          </g>
        );
      })}
    </Board>
  );
};

export default ScoreBoard;
