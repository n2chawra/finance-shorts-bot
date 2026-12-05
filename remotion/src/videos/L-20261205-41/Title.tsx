// Title (the rain-streaked case board): the chapter rows light one by one on the words that name them (the storm red),
// then the title types on: Carmont. The beat opens on a drop to silence (the drone returns under it).
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { AMBER, ANTON, DIM, INK, moments, MONO, PText, ramp, RED, Screen } from "./ui";

const PARTS: [string, string][] = [["Now", "THE LINE"], ["", "THE DRAWING"], ["water", "THE BANK"], ["", "THE STORM"], ["field", "THE RETURN"], ["", "THE FINDINGS"], ["rules", "WHAT CHANGED"]];

const Title: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const t = m.t;
  const ev = moments(p, m.at, m.end);
  const e = (n: string) => ev[n] ?? 1e9;
  const between = (i: number) => {
    const prev = PARTS.slice(0, i).reverse().find(([k]) => k)?.[0], next = PARTS.slice(i + 1).find(([k]) => k)?.[0];
    const a = prev ? e(prev) : 0, b = next ? e(next) : m.end;
    const n = PARTS.slice(0, i).reverse().findIndex(([k]) => k) + 1;
    const span = PARTS.slice(i + 1).findIndex(([k]) => k) + n + 1;
    return a + ((b - a) * n) / Math.max(2, span);
  };
  const title = ramp(t, e("rules") + 6, 14);
  return (
    <Screen t={t} zoom={1.0 + 0.04 * (t / Math.max(1, m.end))} cx={960} cy={540} title="CASE FILE · CARMONT">
      <g>
        {PARTS.map(([k, name], i) => {
          const on = ramp(t, k ? e(k) : between(i), 8);
          const c = name === "THE RETURN" ? RED : AMBER;
          const y = 220 + i * 100;
          return (
            <Alive key={name} x={520} y={y - 17} hit={k ? e(k) : undefined} idle={0.2}><g transform={`translate(${-30 * (1 - on)} 0)`}>
              <rect x={170} y={y - 56} width={700} height={78} rx={6} fill="rgba(20,26,32,0.8)" stroke={on > 0.5 ? c : DIM} strokeWidth={3} opacity={0.4 + 0.6 * on} />
              <rect x={170} y={y - 56} width={18} height={78} fill={c} opacity={0.15 + 0.85 * on} />
              <text x={214} y={y} fontFamily={MONO} fontWeight={700} fontSize={44} fill={on > 0.5 ? INK : DIM} letterSpacing={4}>{name}</text>
            </g></Alive>
          );
        })}
        <g opacity={title} transform={`translate(${(1 - title) * 60} 0)`}>
          <text x={990} y={520} fontFamily={ANTON} fontSize={200} fill={INK} style={{ filter: "drop-shadow(0 6px 18px rgba(0,0,0,0.6))" }}>CARMONT</text>
          <PText x={996} y={610} t={t} at={e("rules") + 6} text="DERAILMENT · CASE FILE" size={44} color={AMBER} glow={false} />
          <rect x={990} y={640} width={760} height={14} fill={RED} />
        </g>
      </g>
    </Screen>
  );
};

export default Title;
