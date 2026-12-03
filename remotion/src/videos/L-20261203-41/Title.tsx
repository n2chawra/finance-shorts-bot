// Title (the mission control console boots): chapter rows light one by one on the words that name them (the last
// seconds red), then the title types on: Ariane 5. The beat opens on a drop to silence (the drone returns under it).
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { AMBER, ANTON, DIM, INK, moments, MONO, PHOS, PText, ramp, RED, Screen } from "./ui";

const PARTS: [string, string][] = [["number", "THE ROCKET"], ["", "HOW IT STEERS"], ["link", "THE INHERITANCE"], ["", "THE BOX"],
  ["drawing", "A FASTER CLIMB"], ["", "THE LAST SECONDS"], ["", "THE MISSED TESTS"], ["rule", "WHAT CHANGED"]];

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
  const title = ramp(t, e("rule") + 6, 14);
  return (
    <Screen t={t} zoom={1.0 + 0.04 * (t / Math.max(1, m.end))} cx={960} cy={540} title="MISSION CONTROL · CASE FILE">
      <g>
        {PARTS.map(([k, name], i) => {
          const on = ramp(t, k ? e(k) : between(i), 8);
          const c = name === "THE LAST SECONDS" ? RED : PHOS;
          const y = 230 + i * 86;
          return (
            <g key={name} transform={`translate(${-30 * (1 - on)} 0)`}>
              <rect x={170} y={y - 52} width={700} height={70} rx={6} fill="rgba(57,255,154,0.05)" stroke={on > 0.5 ? c : DIM} strokeWidth={3} opacity={0.4 + 0.6 * on} />
              <rect x={170} y={y - 52} width={18} height={70} fill={name === "THE LAST SECONDS" ? RED : AMBER} opacity={0.15 + 0.85 * on} />
              <text x={214} y={y} fontFamily={MONO} fontWeight={700} fontSize={40} fill={on > 0.5 ? INK : DIM} letterSpacing={4}>{name}</text>
            </g>
          );
        })}
        <g opacity={title} transform={`translate(${(1 - title) * 60} 0)`}>
          <text x={1000} y={500} fontFamily={ANTON} fontSize={190} fill={INK} style={{ filter: `drop-shadow(0 0 12px ${PHOS})` }}>ARIANE 5</text>
          <PText x={1006} y={590} t={t} at={e("rule") + 6} text="MAIDEN FLIGHT · CASE FILE" size={40} color={AMBER} />
          <rect x={1000} y={620} width={620} height={14} fill={RED} />
        </g>
      </g>
    </Screen>
  );
};

export default Title;
