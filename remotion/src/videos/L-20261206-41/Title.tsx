// Title (the map table): the chapter rows light one by one on the words that name them (the fire red), then the
// title types on: West. The beat opens on a drop to silence (the drone returns under it).
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { AMBER, ANTON, DIM, INK, momentList, MONO, PText, ramp, RED, Screen } from "./ui";

const PARTS = ["THE TOWN", "THE SALT", "THE SHED", "WHO KNEW", "THE FIRE", "THE FINDINGS", "WHAT CHANGED"];

const Title: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const t = m.t;
  const ms = momentList(p, m.at, m.end);
  const a0 = ms[0] ?? 6, a1 = ms[1] ?? 30, a3 = ms[3] ?? m.end - 30;
  const rowAt = (i: number) => (i === 0 ? a0 : a1 + ((a3 - 10 - a1) * (i - 1)) / (PARTS.length - 1));
  const title = ramp(t, a3 + 4, 14);
  return (
    <Screen t={t} zoom={1.0 + 0.04 * (t / Math.max(1, m.end))} cx={960} cy={540} title="CASE FILE · WEST, TEXAS">
      <g>
        {PARTS.map((name, i) => {
          const on = ramp(t, rowAt(i), 8);
          const c = name === "THE FIRE" ? RED : AMBER;
          const y = 220 + i * 100;
          return (
            <Alive key={name} x={520} y={y - 17} hit={rowAt(i)} idle={0.2}><g transform={`translate(${-30 * (1 - on)} 0)`}>
              <rect x={170} y={y - 56} width={700} height={78} rx={6} fill="rgba(12,18,14,0.8)" stroke={on > 0.5 ? c : DIM} strokeWidth={3} opacity={0.4 + 0.6 * on} />
              <rect x={170} y={y - 56} width={18} height={78} fill={c} opacity={0.15 + 0.85 * on} />
              <text x={214} y={y} fontFamily={MONO} fontWeight={700} fontSize={44} fill={on > 0.5 ? INK : DIM} letterSpacing={4}>{name}</text>
            </g></Alive>
          );
        })}
        <g opacity={title} transform={`translate(${(1 - title) * 60} 0)`}>
          <text x={990} y={520} fontFamily={ANTON} fontSize={220} fill={INK} style={{ filter: "drop-shadow(0 6px 18px rgba(0,0,0,0.6))" }}>WEST</text>
          <PText x={996} y={610} t={t} at={a3 + 4} text="FERTILIZER EXPLOSION · CASE FILE" size={42} color={AMBER} glow={false} />
          <rect x={990} y={640} width={760} height={14} fill={RED} />
        </g>
      </g>
    </Screen>
  );
};

export default Title;
