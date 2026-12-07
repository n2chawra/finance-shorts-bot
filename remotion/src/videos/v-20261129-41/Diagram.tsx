// The ground-software diagram shared by the Lockheed and Units beats (one stage, matched between them):
// Lockheed Martin's ground computer at the top, a data line running down to NASA JPL's navigation computer,
// a number card that travels along it carrying a push arrow and its unit.
import React from "react";
import { Photo } from "../../studio/photo";
import { AMBER, ANTON, CREAM, INK, MONO, PAPER, RED, TEAL } from "./World";

export const TOP_Y = 200, BOT_Y = 1010, LINE_X = 540;
/** the card's y along the line: 0 just under Lockheed's computer, 1 just above NASA's */
export const cardAt = (u: number) => 725 + 45 * u;

/** A ground computer of the late 1990s: a beige monitor on a tower, its screen lit, a name plate. */
export const Computer: React.FC<{ x: number; y: number; name: string; sub?: string; k?: number; screen?: React.ReactNode; glowK?: number; logo?: string; logoS?: number; logoX?: number }> = ({ x, y, name, sub, k = 1, screen, glowK = 0.5, logo, logoS = 110, logoX = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(1.2)`} opacity={k}>
    <rect x={-300} y={0} width={600} height={300} rx={8} fill="none" stroke={CREAM} strokeWidth={6} opacity={0.25} />
    {/* tower */}
    <rect x={-270} y={40} width={110} height={230} rx={8} fill="#cbbf9f" stroke={INK} strokeWidth={5} />
    <rect x={-255} y={70} width={80} height={14} fill="#8d8268" />
    <rect x={-255} y={95} width={80} height={14} fill="#8d8268" />
    <circle cx={-215} cy={240} r={9} fill={TEAL} opacity={0.4 + 0.6 * glowK} />
    {/* monitor */}
    <rect x={-130} y={20} width={330} height={230} rx={14} fill="#d6c9a6" stroke={INK} strokeWidth={5} />
    <rect x={-108} y={40} width={286} height={180} rx={8} fill="#0d1a17" />
    <rect x={-108} y={40} width={286} height={180} rx={8} fill={TEAL} opacity={0.12 + 0.12 * glowK} />
    <g transform="translate(35 130)">{screen}</g>
    <rect x={-10} y={250} width={90} height={22} fill="#b9ad8c" stroke={INK} strokeWidth={4} />
    {/* name plate */}
    {logo ? <g transform={`translate(${logoX} -14)`}><rect x={-(logoS * 1.35)} y={-logoS - 12} width={logoS * 2.7} height={logoS + 22} rx={10} fill="#f4efe4" /><Photo name={logo} s={logoS} /></g> : null}
    {name ? <text x={logo ? logoX + logoS * 1.45 : 0} y={logo ? -logoS / 2 : -24} textAnchor={logo ? "start" : "middle"} fontFamily={MONO} fontWeight={700} fontSize={50} letterSpacing={3} fill={CREAM}>{name}</text> : null}
    {sub ? <text x={0} y={345} textAnchor="middle" fontFamily={MONO} fontWeight={700} fontSize={44} letterSpacing={3} fill={AMBER}>{sub}</text> : null}
  </g>
);

/** A small orbiter icon for a screen. */
export const OrbiterIcon: React.FC<{ s?: number; c?: string }> = ({ s = 1, c = "#9fe0d4" }) => (
  <g transform={`scale(${s})`} fill="none" stroke={c} strokeWidth={4}>
    <rect x={-22} y={-20} width={44} height={40} />
    <rect x={22} y={-8} width={90} height={16} />
    <line x1={50} y1={-8} x2={50} y2={8} /><line x1={80} y1={-8} x2={80} y2={8} />
    <path d="M -28,-24 Q -10,-52 14,-30" />
  </g>
);

/** The number card: a paper slip with a push arrow (`len` 0..1 of full) and its unit underneath. */
export const Card: React.FC<{ x: number; y: number; len: number; unit: string; unitColor?: string; s?: number; label?: string }> = ({ x, y, len, unit, unitColor = INK, s = 1, label = "ONE PUSH" }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-230} y={-90} width={460} height={190} rx={10} fill={PAPER} stroke={INK} strokeWidth={5} />
    <text x={-205} y={-46} fontFamily={MONO} fontWeight={700} fontSize={44} letterSpacing={3} fill={INK}>{label}</text>
    <line x1={-200} y1={0} x2={-200 + 380 * len} y2={0} stroke={AMBER} strokeWidth={22} strokeLinecap="round" />
    <path d={`M ${-200 + 380 * len + 6},-26 L ${-200 + 380 * len + 46},0 L ${-200 + 380 * len + 6},26 Z`} fill={AMBER} />
    <text x={0} y={78} textAnchor="middle" fontFamily={MONO} fontWeight={700} fontSize={44} letterSpacing={2} fill={unitColor}>{unit}</text>
  </g>
);

/** The data line between the two computers, with a dash flowing along it (`flow` frames). */
export const DataLine: React.FC<{ k: number; flow: number }> = ({ k, flow }) => (
  <g>
    <line x1={LINE_X} y1={TOP_Y + 440} x2={LINE_X} y2={TOP_Y + 440 + (BOT_Y - TOP_Y - 590) * k} stroke={CREAM} strokeWidth={8} strokeDasharray="26 18" strokeDashoffset={-flow * 2} opacity={0.75} />
  </g>
);

export const StampText: React.FC<{ x: number; y: number; text: string; k: number; color?: string }> = ({ x, y, text, k, color = RED }) =>
  k <= 0 ? null : (
    <g transform={`translate(${x} ${y}) rotate(-6) scale(${1.5 - 0.5 * Math.min(1, k)})`} opacity={Math.min(1, k * 1.5)}>
      <text x={0} y={0} textAnchor="middle" fontFamily={ANTON} fontSize={62} fill={color} stroke="#1a140c" strokeWidth={2}>{text}</text>
    </g>
  );

export default Computer;
