/**
 * Thumbnail C: one strong scene, one short line (the channel's C pattern). Ours: the last round's side view, three
 * mountains in their countries' flags against the red rope, the tallest one breaking through it. Heights are the
 * timeline's (the round-five beat's `params.heights`, Python's numbers), drawn to one scale.
 */
import React from "react";
import { AbsoluteFill } from "remotion";
import { Words, type ThumbProps } from "../../studio/thumb";
import { FlagArt } from "../../flat/flags";

const INK = "#1d1a2b";
export default function ThumbC({ tl, w, h }: ThumbProps) {
  const pk = tl.beats.find((b) => (b.params as Record<string, unknown>)?.heights);
  const H = ((pk?.params as Record<string, unknown>)?.heights ?? {}) as Record<string, number>;
  const line = Number(H.line) || 1;
  const ground = h * 0.94, scale = h * 0.36;
  const px = (v: number) => (Number(v) / line) * scale;
  const ropeY = ground - scale;
  const hills: { x: number; v: number; rock: string; flag: string }[] = [
    { x: w * 0.62, v: H.cn ?? 0, rock: "#8a7a6a", flag: "China" },
    { x: w * 0.84, v: H.ru ?? 0, rock: "#7d7f8c", flag: "Russia" },
    { x: w * 0.42, v: H.br ?? 0, rock: "#4f7a43", flag: "Brazil" },
  ];
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "linear-gradient(#f2a94a, #ffe2a8)" }}>
      <svg width={w} height={h} style={{ position: "absolute", left: 0, top: 0 }}>
        {hills.map((m) => {
          const top = ground - px(m.v), half = Math.max(110, px(m.v) * 0.8);
          return (
            <g key={m.flag}>
              <path d={`M${m.x - half},${ground} L${m.x},${top} L${m.x + half},${ground} Z`} fill={m.rock} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
              <path d={`M${m.x - half * 0.28},${top + px(m.v) * 0.28} L${m.x},${top} L${m.x + half * 0.28},${top + px(m.v) * 0.28} L${m.x},${top + px(m.v) * 0.2} Z`} fill="#fff" stroke={INK} strokeWidth={5} />
              <line x1={m.x} y1={top} x2={m.x} y2={top - 90} stroke={INK} strokeWidth={7} />
              <FlagArt name={m.flag} x={m.x + 2} y={top - 90} w={96} h={64} />
            </g>
          );
        })}
        {/* the rope at the round's line height, level, snapped only where the tallest peak breaks through it */}
        <path d={`M0,${ropeY} L${w * 0.55},${ropeY} Q${w * 0.58},${ropeY} ${w * 0.585},${ropeY + 30}`} fill="none" stroke="#d8323c" strokeWidth={14} strokeDasharray="40 16" />
        <path d={`M${w * 0.655},${ropeY + 30} Q${w * 0.66},${ropeY} ${w * 0.69},${ropeY} L${w},${ropeY}`} fill="none" stroke="#d8323c" strokeWidth={14} strokeDasharray="40 16" />
        <rect x={0} y={ground} width={w} height={h - ground} fill="#6b8a46" stroke={INK} strokeWidth={6} />
      </svg>
      <Words text="Saved by *Everest*" x={w * 0.03} y={h * 0.04} width={w * 0.42} size={120} rot={-4} />
    </AbsoluteFill>
  );
}
