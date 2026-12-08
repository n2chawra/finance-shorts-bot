// Title (the drafting sheet): the chapter rows draw on one by one on the words that name them (the collapse red), then
// the title types on: Schoharie. The beat opens on a drop to silence (the drone returns under it).
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { ANTON, LINE, momentList, MONO, PINK, PText, ramp, RED, Screen } from "./ui";

const PARTS = ["THE BRIDGE", "THE ARMOUR", "THE STONES", "THE FLOODS", "THE WARNINGS", "THE LAST MORNING", "THE COLLAPSE", "THE FINDINGS"];

const Title: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const t = m.t;
  const ms = momentList(p, m.at, m.end);
  const a0 = ms[0] ?? 6, a1 = ms[1] ?? 30, a3 = ms[3] ?? m.end - 30;
  const rowAt = (i: number) => (i === 0 ? a0 : a1 + ((a3 - 10 - a1) * (i - 1)) / (PARTS.length - 1));
  const title = ramp(t, a3 + 4, 14);
  return (
    <Screen t={t} zoom={1.0 + 0.04 * (t / Math.max(1, m.end))} cx={960} cy={540} title="CASE FILE · SCHOHARIE CREEK">
      <g>
        {PARTS.map((name, i) => {
          const on = ramp(t, rowAt(i), 8);
          const c = name === "THE COLLAPSE" ? RED : LINE;
          const y = 220 + i * 92;
          return (
            <Alive key={name} x={520} y={y - 17} hit={rowAt(i)} idle={0.2}><g transform={`translate(${-30 * (1 - on)} 0)`}>
              <rect x={170} y={y - 52} width={700} height={72} rx={4} fill="#ffffff" stroke={on > 0.5 ? c : "#b8c0c8"} strokeWidth={3} opacity={0.4 + 0.6 * on} />
              <rect x={170} y={y - 52} width={16} height={72} fill={c} opacity={0.15 + 0.85 * on} />
              <text x={212} y={y} fontFamily={MONO} fontWeight={700} fontSize={42} fill={on > 0.5 ? PINK : "#8a929a"} letterSpacing={4}>{name}</text>
            </g></Alive>
          );
        })}
        <g opacity={title} transform={`translate(${(1 - title) * 60} 0)`}>
          <text x={960} y={520} fontFamily={ANTON} fontSize={180} fill={PINK}>SCHOHARIE</text>
          <PText x={966} y={610} t={t} at={a3 + 4} text="CREEK BRIDGE COLLAPSE · CASE FILE" size={40} color={LINE} glow={false} />
          <rect x={960} y={640} width={820} height={14} fill={RED} />
        </g>
      </g>
    </Screen>
  );
};

export default Title;
