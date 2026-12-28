// Shared pieces for v-20261228-12 ("Merge every country that shares a language. Who's biggest?", device: erase and
// redraw). Each block is the countries whose first-listed official language is Spanish, Arabic or Portuguese: the
// script's `lang` table (CIA World Factbook), read from params.data; land and people come from the `area` and
// `population` tables in params.data, summed here only to size towers and pans (no figure is drawn from them).
import React from "react";
import { Glow, INK, STROKE } from "../../flat/kit";
import { WorldMap, useAt, type Fill } from "../../flat/map";
import { FlagArt } from "../../flat/flags";

export type LL = [number, number];
export type Frame = { center: LL; scale: number };
export type Table = { values?: Record<string, number | string> };
export type Data = { pop?: Table; area?: Table; lang?: Table };

export const SEA = "#3f6f8f";
export const GOLD = "#ffd84a";
export const RED = "#e5383b";
export const BLOCK_COL: Record<string, string> = { portuguese: "#3bb273", spanish: "#f39c34", arabic: "#e8c547" };
export const INDIA = "#d6336c";

/** Block members as the Factbook's first-listed official language gives them (the same list as the script's `lang`
 * table; a beat with params.data reads the table itself). */
export const PT = ["Brazil", "Angola", "Mozambique", "Portugal", "Guinea-Bissau", "Cabo Verde", "São Tomé and Principe"];
export const SP = ["Mexico", "Guatemala", "Honduras", "El Salvador", "Nicaragua", "Costa Rica", "Panama", "Cuba", "Dominican Rep.", "Colombia",
  "Venezuela", "Ecuador", "Peru", "Bolivia", "Chile", "Paraguay", "Uruguay", "Argentina", "Spain", "Eq. Guinea"];
export const AR = ["Morocco", "Algeria", "Tunisia", "Libya", "Egypt", "Sudan", "Mauritania", "Saudi Arabia", "Yemen", "Oman", "United Arab Emirates",
  "Qatar", "Bahrain", "Kuwait", "Iraq", "Syria", "Jordan", "Lebanon", "Comoros"];

export const membersOf = (d: Data | undefined, lang: string, fallback: string[]): string[] => {
  const v = d?.lang?.values;
  if (!v) return fallback;
  return Object.keys(v).filter((k) => v[k] === lang);
};
export const sumOf = (t: Table | undefined, names: string[]): number =>
  names.reduce((a, n) => a + (typeof t?.values?.[n] === "number" ? (t.values[n] as number) : 0), 0);

export const mixF = (a: Frame, b: Frame, k: number): Frame => {
  const q0 = Math.max(0, Math.min(1, k));
  const q = q0 * q0 * (3 - 2 * q0);
  return {
    center: [a.center[0] + (b.center[0] - a.center[0]) * q, a.center[1] + (b.center[1] - a.center[1]) * q],
    scale: a.scale * Math.pow(b.scale / a.scale, q),
  };
};

export const SATL: Frame = { center: [-18, -9], scale: 640 };
export const SATL_WIDE: Frame = { center: [-12, 8], scale: 400 };
export const AMERICAS: Frame = { center: [-78, 2], scale: 380 };
export const PANAMA: Frame = { center: [-79.8, 9.0], scale: 7000 };
export const GIBRALTAR: Frame = { center: [-5.4, 36.0], scale: 7000 };
export const MENA: Frame = { center: [22, 24], scale: 520 };
export const SUEZ: Frame = { center: [32.4, 30.4], scale: 4600 };
export const GULF: Frame = { center: [51.5, 25.5], scale: 2100 };
export const WORLD: Frame = { center: [4, 10], scale: 300 };
export const INDIA_F: Frame = { center: [79, 22], scale: 1100 };
export const NA: Frame = { center: [-98, 30], scale: 420 };

export const Map: React.FC<{ f: Frame; colors?: Record<string, Fill>; political?: number; children?: React.ReactNode }> = ({ f, colors = {}, political = 0.12, children }) => (
  <WorldMap w={1080} h={1920} center={f.center} scale={f.scale} kind="flat" look="vintage" political={political} sea={SEA} detail="50m" colors={colors}>
    {children}
  </WorldMap>
);

/** A block's members painted in its colour: each paints in from its frame in `at` (absent: already painted when `all`). */
export const block = (names: string[], c: string, t: number, at: Record<string, number> = {}, all = true, extra: Partial<Fill> = {}): Record<string, Fill> => {
  const out: Record<string, Fill> = {};
  for (const n of names) {
    const f0 = at[n];
    if (f0 === undefined) { if (all) out[n] = { fill: c, k: 1, ...extra }; continue; }
    const q = Math.max(0, Math.min(1, (t - f0) / 10));
    if (q > 0) out[n] = { fill: c, k: 1, paint: q, ...extra };
  }
  return out;
};

export const spread = (names: string[], a: number, b: number): Record<string, number> => {
  const out: Record<string, number> = {};
  names.forEach((n, i) => { out[n] = a + ((b - a) * i) / Math.max(1, names.length - 1); });
  return out;
};

export const On: React.FC<{ at: LL; draw: (x: number, y: number) => React.ReactNode }> = ({ at, draw }) => {
  const xy = useAt()(at);
  return xy ? <>{draw(xy[0], xy[1])}</> : null;
};

/** The crown sign: "BIGGEST COUNTRY ON EARTH" on a board with a crown and a "?" (screen space, top of frame). */
export const CrownSign: React.FC<{ t: number; k?: number; q?: number; hit?: number; y?: number }> = ({ t, k = 1, q = 1, hit, y = 330 }) => {
  if (k <= 0) return null;
  const swing = Math.sin(t / 18) * 2 + (hit !== undefined && t >= hit ? Math.sin((t - hit) / 3) * 8 * Math.exp(-(t - hit) / 12) : 0);
  return (
    <g transform={`translate(540 ${y + (1 - Math.min(1, k)) * -500}) rotate(${swing})`} opacity={Math.min(1, k * 2)}>
      <line x1={-200} y1={-230} x2={-200} y2={-80} stroke="#6b4a2a" strokeWidth={8} />
      <line x1={200} y1={-230} x2={200} y2={-80} stroke="#6b4a2a" strokeWidth={8} />
      <rect x={-330} y={-90} width={660} height={190} rx={18} fill="#8b5a2b" stroke={INK} strokeWidth={STROKE} />
      <rect x={-312} y={-72} width={624} height={154} rx={12} fill="#f4ead0" stroke={INK} strokeWidth={3} />
      <path d="M-260,-10 l20,-50 l25,30 l25,-40 l25,40 l25,-30 l20,50 z" fill={GOLD} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <text x={30} y={-6} fontFamily="Poppins" fontWeight={900} fontSize={50} textAnchor="middle" fill={INK}>BIGGEST</text>
      <text x={30} y={56} fontFamily="Poppins" fontWeight={800} fontSize={46} textAnchor="middle" fill={INK}>COUNTRY?</text>
      {q > 0 ? (
        <g opacity={Math.min(1, q)}>
          <Glow x={265} y={-10} r={70} color={GOLD} o={0.4} />
          <text x={265} y={40} fontFamily="Poppins" fontWeight={900} fontSize={130} textAnchor="middle" fill={RED} stroke={INK} strokeWidth={5}>?</text>
        </g>
      ) : null}
    </g>
  );
};

/** Tower heights shared by Stack and Payoff (one scale, so the towers carry over between the beats). */
export const TOWER_BASE = 1330;
export const towerH = (v: number, top: number) => (900 * v) / Math.max(1, top);

/** A crowd of little people standing in an area of the screen (seeded so it is the same every frame). */
export const Crowd: React.FC<{ x: number; y: number; w: number; h: number; n: number; k: number; color: string; t: number; seed?: number }> = ({ x, y, w, h, n, k, color, t, seed = 7 }) => {
  if (k <= 0) return null;
  const shown = Math.round(n * Math.min(1, k));
  const out: React.ReactNode[] = [];
  let s = seed;
  const r = () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
  for (let i = 0; i < n; i++) {
    const px = x + r() * w, py = y + r() * h, bob = Math.sin(t / 6 + i) * 2;
    if (i >= shown) continue;
    out.push(
      <g key={i}>
        <circle cx={px} cy={py - 14 + bob} r={7} fill="#f2c9a0" stroke={INK} strokeWidth={2} />
        <rect x={px - 7} y={py - 7 + bob} width={14} height={18} rx={5} fill={color} stroke={INK} strokeWidth={2} />
      </g>,
    );
  }
  return <g>{out}</g>;
};

/** A tower of stacked people: a column of height `h` (px) rising to `k`, its colour; `label` written up its side inside
 * it, `flagName` a flag on a pole at its top (`flag` true). */
export const Tower: React.FC<{ x: number; base: number; h: number; k: number; color: string; label: string; t: number; flag?: boolean; flagName?: string; segs?: { h: number; color: string; label?: string }[]; w?: number; ly?: number }> = ({
  x, base, h, k, color, label, t, flag, flagName, segs, w = 170, ly = 60,
}) => {
  const hh = h * Math.max(0, Math.min(1, k));
  const parts = segs ?? [{ h, color }];
  let acc = 0;
  return (
    <g>
      <rect x={x - w / 2 + 10} y={base - hh + 10} width={w} height={hh} fill={INK} opacity={0.25} />
      {parts.map((s, i) => {
        const sh = s.h * Math.max(0, Math.min(1, k));
        const y0 = base - acc - sh;
        acc += sh;
        const rows = Math.max(1, Math.floor(sh / 28));
        const cols = Math.max(3, Math.floor((w - 20) / 36));
        return (
          <g key={i}>
            <rect x={x - w / 2} y={y0} width={w} height={sh} fill={s.color} stroke={INK} strokeWidth={4} />
            {Array.from({ length: rows }, (_, j) => (
              <g key={j}>
                {Array.from({ length: cols }, (_, c) => <circle key={c} cx={x - ((cols - 1) * 36) / 2 + c * 36} cy={y0 + sh - 14 - j * 28 + Math.sin(t / 7 + j + c) * 1.5} r={9} fill="#f2c9a0" stroke={INK} strokeWidth={2} />)}
              </g>
            ))}
            {s.label && sh > s.label.length * 38 ? (
              <text transform={`translate(${x + 18} ${y0 + sh / 2}) rotate(-90)`} fontFamily="Poppins" fontWeight={900} fontSize={58} textAnchor="middle" fill="#ffffff" stroke={INK} strokeWidth={7} paintOrder="stroke">{s.label}</text>
            ) : null}
          </g>
        );
      })}
      {flag && hh > 0 ? (
        <g transform={`translate(${x} ${base - hh})`}>
          <line x1={0} y1={0} x2={0} y2={-110} stroke={INK} strokeWidth={6} />
          {flagName ? <g transform={`rotate(${Math.sin(t / 6) * 2} 0 -110)`}><FlagArt name={flagName} x={3} y={-110} w={96} h={64} /></g>
            : <path d={`M0,-110 l80,${20 + Math.sin(t / 5) * 4} l-80,20z`} fill={color} stroke={INK} strokeWidth={3} />}
        </g>
      ) : null}
      {label ? <text x={x} y={base + ly} fontFamily="Poppins" fontWeight={900} fontSize={44} textAnchor="middle" fill="#ffffff" stroke={INK} strokeWidth={6} paintOrder="stroke">{label}</text> : null}
    </g>
  );
};

const props = { SP, AR, PT };
export default props;
