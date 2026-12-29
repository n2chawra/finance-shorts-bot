/**
 * What is at stake, shown on a real thing in the scene (owner, 2026-12-29: no floating gauges): an outdoor
 * `Thermometer` on a post or a wall whose red column sinks through the night, a `WallClock` whose hands run (or run
 * back), a `DialGauge` screwed into a pipe fitting. A figure on any of them comes from `params.fig`.
 */
import React from "react";
import { INK, Txt, shade } from "../kit";

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

/** A wall clock; `hours` (0..12, fractions run the minute hand) sets its hands. Ticks only, no numerals. */
export const WallClock: React.FC<{ x: number; y: number; r: number; hours: number; face?: string; rim?: string }> = ({ x, y, r, hours, face = "#fbf7ee", rim = "#3b3f52" }) => {
  const ha = (hours / 12) * 360, ma = (((hours % 1) + 1) % 1) * 360;
  return (
    <g>
      <circle cx={x + r * 0.08} cy={y + r * 0.12} r={r * 1.02} fill="#000" opacity={0.22} />
      <circle cx={x} cy={y} r={r} fill={rim} stroke={INK} strokeWidth={Math.max(4, r * 0.07)} />
      <circle cx={x} cy={y} r={r * 0.84} fill={face} stroke={INK} strokeWidth={Math.max(3, r * 0.04)} />
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i / 12) * Math.PI * 2, big = i % 3 === 0;
        return <line key={i} x1={x + Math.sin(a) * r * 0.7} y1={y - Math.cos(a) * r * 0.7} x2={x + Math.sin(a) * r * (big ? 0.56 : 0.62)} y2={y - Math.cos(a) * r * (big ? 0.56 : 0.62)} stroke={INK} strokeWidth={big ? r * 0.07 : r * 0.035} strokeLinecap="round" />;
      })}
      <line x1={x} y1={y} x2={x + Math.sin((ha * Math.PI) / 180) * r * 0.4} y2={y - Math.cos((ha * Math.PI) / 180) * r * 0.4} stroke={INK} strokeWidth={r * 0.1} strokeLinecap="round" />
      <line x1={x} y1={y} x2={x + Math.sin((ma * Math.PI) / 180) * r * 0.62} y2={y - Math.cos((ma * Math.PI) / 180) * r * 0.62} stroke={INK} strokeWidth={r * 0.065} strokeLinecap="round" />
      <circle cx={x} cy={y} r={r * 0.07} fill="#e0352b" />
    </g>
  );
};

/**
 * An outdoor thermometer on its backboard, top-left at (`x`, `y`), `h` tall: a glass tube with a red column at `k`
 * (1 warm, 0 bottomed out), tick marks, a blue band low down (freezing and under), snow capping the board (`snow`),
 * frost feathering up from the bulb as it sinks. Screw it to a porch post or a wall.
 */
export const Thermometer: React.FC<{ x: number; y: number; h: number; k: number; snow?: number; t?: number }> = ({ x, y, h, k, snow = 1, t = 0 }) => {
  const w = h * 0.24, q = clamp01(k), tubeW = w * 0.2, cx = x + w / 2;
  const top = y + h * 0.1, bot = y + h * 0.78, lvl = bot - (bot - top) * q, bulb = w * 0.24;
  const freeze = bot - (bot - top) * 0.34, col = q < 0.34 ? "#4d8dff" : "#e0352b";
  const sw = Math.max(3, h * 0.012);
  return (
    <g>
      <rect x={x + w * 0.1} y={y + h * 0.03} width={w} height={h} rx={w * 0.16} fill="#000" opacity={0.25} />
      <rect x={x} y={y} width={w} height={h} rx={w * 0.16} fill="#f3ead6" stroke={INK} strokeWidth={sw * 1.3} />
      <rect x={x + w * 0.08} y={freeze} width={w * 0.84} height={bot - freeze + bulb * 1.8} rx={w * 0.08} fill="#cfe4ff" />
      {Array.from({ length: 13 }, (_, i) => {
        const yy = top + ((bot - top) * i) / 12, big = i % 3 === 0;
        return <line key={i} x1={cx + tubeW} y1={yy} x2={cx + tubeW + w * (big ? 0.26 : 0.15)} y2={yy} stroke={INK} strokeWidth={sw * (big ? 1 : 0.7)} strokeLinecap="round" />;
      })}
      <line x1={x + w * 0.08} y1={freeze} x2={x + w * 0.92} y2={freeze} stroke="#2d6fe0" strokeWidth={sw} strokeDasharray={`${w * 0.08} ${w * 0.05}`} />
      <rect x={cx - tubeW / 2} y={top - h * 0.03} width={tubeW} height={bot - top + h * 0.05} rx={tubeW / 2} fill="#ffffff" stroke={INK} strokeWidth={sw} />
      <rect x={cx - tubeW * 0.28} y={lvl} width={tubeW * 0.56} height={bot - lvl + 6} fill={col} />
      <circle cx={cx} cy={bot + bulb * 0.75} r={bulb} fill={col} stroke={INK} strokeWidth={sw} />
      <circle cx={cx - bulb * 0.3} cy={bot + bulb * 0.5} r={bulb * 0.25} fill="#ffffff" opacity={0.7} />
      <circle cx={cx} cy={y + h * 0.045} r={w * 0.05} fill="#8a8f99" stroke={INK} strokeWidth={sw * 0.6} />
      {/* frost feathering up the board as the column sinks under the mark */}
      {q < 0.5 ? Array.from({ length: 9 }, (_, i) => {
        const g = clamp01((0.5 - q) / 0.4), px = x + w * (0.08 + 0.105 * i), l = h * (0.05 + 0.06 * ((i * 7) % 5) / 5) * g;
        return <path key={i} d={`M${px},${y + h - 4} l${(i % 2 ? 1 : -1) * l * 0.2},${-l} m0,${l * 0.5} l${l * 0.25},${-l * 0.2} m${-l * 0.25},${l * 0.2} l${-l * 0.25},${-l * 0.2}`} stroke="#ffffff" strokeWidth={sw} strokeLinecap="round" fill="none" opacity={0.95} />;
      }) : null}
      {snow > 0 ? <path d={`M${x - 6},${y + 8} Q${x + w * 0.2},${y - h * 0.05 * snow - 6 + 2 * Math.sin(t / 30)} ${cx},${y - h * 0.04 * snow} Q${x + w * 0.8},${y - h * 0.06 * snow} ${x + w + 6},${y + 8} Q${cx},${y + 16} ${x - 6},${y + 8} Z`} fill="#f4f8ff" stroke={INK} strokeWidth={sw} strokeLinejoin="round" /> : null}
    </g>
  );
};

/**
 * A round pressure dial as plumbers fit them: a brass stem (`stem`, down from the case, for screwing into a tee; false
 * when the beat draws the fitting), a glass face with ticks and a red arc from `limit` to the end, a needle at `k`
 * (0..1 round a 270° sweep), the figure it reads on a plate in the face (`text` from params.fig; `size` px, at least
 * the frame's minimum when a viewer must read it). `hot` 0..1 flushes the face red.
 */
export const DialGauge: React.FC<{ x: number; y: number; r: number; k: number; text?: string; limit?: number; hot?: number; stem?: boolean; size?: number; label?: string }> = ({ x, y, r, k, text, limit = 0.7, hot = 0, stem = true, size, label }) => {
  const a = (u: number) => ((-225 + 270 * clamp01(u)) * Math.PI) / 180;
  const pt = (u: number, rad: number): [number, number] => [x + Math.cos(a(u)) * rad, y + Math.sin(a(u)) * rad];
  const sw = Math.max(3, r * 0.07);
  const arc = (u0: number, u1: number, rad: number) => { const [x0, y0] = pt(u0, rad), [x1, y1] = pt(u1, rad); return `M${x0},${y0} A${rad},${rad} 0 ${(u1 - u0) * 270 > 180 ? 1 : 0} 1 ${x1},${y1}`; };
  const [nx, ny] = pt(k, r * 0.66);
  const face = hot > 0 ? shade("#ff5a4d", 0.75 - 0.6 * clamp01(hot)) : "#fbf7ee";
  return (
    <g>
      {stem ? <g><rect x={x - r * 0.16} y={y + r * 0.9} width={r * 0.32} height={r * 0.6} fill="#c9a24a" stroke={INK} strokeWidth={sw * 0.8} /><rect x={x - r * 0.3} y={y + r * 1.3} width={r * 0.6} height={r * 0.3} rx={r * 0.05} fill="#b08a34" stroke={INK} strokeWidth={sw * 0.8} /></g> : null}
      <circle cx={x + r * 0.06} cy={y + r * 0.1} r={r * 1.04} fill="#000" opacity={0.25} />
      <circle cx={x} cy={y} r={r} fill="#4a5060" stroke={INK} strokeWidth={sw} />
      <circle cx={x} cy={y} r={r * 0.86} fill={face} stroke={INK} strokeWidth={sw * 0.7} />
      <path d={arc(limit, 1, r * 0.72)} fill="none" stroke="#e0352b" strokeWidth={r * 0.13} />
      {Array.from({ length: 11 }, (_, i) => { const [x0, y0] = pt(i / 10, r * 0.78), [x1, y1] = pt(i / 10, r * (i % 5 === 0 ? 0.58 : 0.66)); return <line key={i} x1={x0} y1={y0} x2={x1} y2={y1} stroke={INK} strokeWidth={sw * (i % 5 === 0 ? 0.8 : 0.5)} strokeLinecap="round" />; })}
      {text ? (
        <g>
          <rect x={x - r * 0.52} y={y + r * 0.2} width={r * 1.04} height={r * 0.44} rx={r * 0.08} fill={hot > 0.5 ? "#e0352b" : "#ffffff"} stroke={INK} strokeWidth={sw * 0.6} />
          <Txt x={x} y={y + r * 0.43} size={size ?? r * 0.34} fill={hot > 0.5 ? "#ffffff" : INK} deco={(size ?? r * 0.34) < 44}>{text}</Txt>
        </g>
      ) : null}
      {label ? <Txt x={x} y={y - r * 0.32} size={r * 0.17} fill="#6b6880" weight={700} deco>{label}</Txt> : null}
      <line x1={x} y1={y} x2={nx} y2={ny} stroke="#e0352b" strokeWidth={sw * 0.9} strokeLinecap="round" />
      <line x1={x} y1={y} x2={nx} y2={ny} stroke={INK} strokeWidth={sw * 0.25} strokeLinecap="round" opacity={0.5} />
      <circle cx={x} cy={y} r={r * 0.1} fill={INK} />
      <path d={arc(0.18, 0.42, r * 0.93)} fill="none" stroke="#ffffff" strokeWidth={sw * 0.6} opacity={0.7} strokeLinecap="round" />
    </g>
  );
};
