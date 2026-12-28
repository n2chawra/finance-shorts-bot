// Shared pieces for v-20261228-11 ("France touches Brazil. Do four colours still fill the world?", device: simulate).
// The whole world's land-border map coloured in code (flat/colouring.ts `colourMapDsatur`, Natural Earth 50m, disputed
// areas left plain): a country's detached pieces are one name, so French Guiana wears France's colour, Kaliningrad
// Russia's and Alaska the United States'. `FULL` is the code's four-colouring with France pinned to blue; `THREE` is the
// code's answer for three colours (null: none exists). Nothing here types a result.
import React from "react";
import { Glow, INK, STROKE } from "../../flat/kit";
import { WorldMap, countriesIn, useAt, type Fill } from "../../flat/map";
import { Alive } from "../../flat/life";
import { FlagArt } from "../../flat/flags";
import { colourMapDsatur, landCountries, landNeighbours } from "../../flat/colouring";

export type LL = [number, number];
export type Frame = { center: LL; scale: number };

export const SEA = "#5f9fae";
export const GOLD = "#ffd84a";
export const RED = "#e5383b";
export const BLANK = "#fbf3df";
/** The four crayons: France's blue first. */
export const COLS = ["#2e86de", "#e4572e", "#3bb273", "#f6c90e"];

export const SKIP = ["W. Sahara", "Kosovo", "N. Cyprus", "Somaliland", "Siachen Glacier"];
export const WORLD = landCountries(SKIP);
export const ADJ = landNeighbours(WORLD);
export const FULL: Record<string, number> = colourMapDsatur(WORLD, 4, { France: 0 }) ?? {};
export const THREE = colourMapDsatur(WORLD, 3);
/** Lithuania's neighbours and how many different colours they hold in the code's colouring. */
export const LITH_NB = ADJ["Lithuania"] ?? [];
export const LITH_HELD = new Set(LITH_NB.map((n) => FULL[n])).size;
export const BRAZIL_NB = ADJ["Brazil"] ?? [];
/** Each country's rough longitude (the middle of the 15° band its centre lies in), for sweeps across the world. */
export const LON: Record<string, number> = (() => {
  const out: Record<string, number> = {};
  for (let lo = -180; lo < 180; lo += 15) for (const n of countriesIn([lo, lo + 15], [-90, 90], "50m")) out[n] = lo + 7.5;
  return out;
})();
export const col = (n: string): string => COLS[FULL[n] ?? 0]!;

export const mixF = (a: Frame, b: Frame, k: number): Frame => {
  const q0 = Math.max(0, Math.min(1, k));
  const q = q0 * q0 * (3 - 2 * q0);
  return {
    center: [a.center[0] + (b.center[0] - a.center[0]) * q, a.center[1] + (b.center[1] - a.center[1]) * q],
    scale: a.scale * Math.pow(b.scale / a.scale, q),
  };
};

export const ATLANTIC: Frame = { center: [-24, 26], scale: 760 };
export const ATL_CLOSE: Frame = { center: [-25, 22], scale: 900 };
/** The hook's last frame: France and French Guiana both whole inside the frame, the Atlantic between them. */
export const HOOK_END: Frame = { center: [-25.3, 24.5], scale: 600 };
/** Close on French Guiana and Brazil's border: the hook's first frame and the loop's last. */
export const GUIANA_MED: Frame = { center: [-53.2, 3.0], scale: 6200 };
export const GUIANA: Frame = { center: [-53.5, 3.2], scale: 4200 };
export const WORLD_WIDE: Frame = { center: [12, 22], scale: 205 };
export const EUROPE: Frame = { center: [12, 50], scale: 1150 };
export const BALTIC: Frame = { center: [23.6, 54.7], scale: 4800 };
/** Kaliningrad and Lithuania side by side, both big: the cheat's last frame and the squeeze's first. */
export const KAL_VIEW: Frame = { center: [23.0, 55.0], scale: 5400 };
export const BRAZIL: Frame = { center: [-54, -9], scale: 820 };
/** All of Brazil, French Guiana's blue on its northern edge: the turn's last frame and the payoff's first. */
export const BR_CLOSE: Frame = { center: [-54, -7], scale: 1250 };
export const ALASKA: Frame = { center: [-130, 56], scale: 520 };

/** Every country of the world drawn; `colors` paints some. */
export const Map: React.FC<{ f: Frame; colors?: Record<string, Fill>; political?: number; children?: React.ReactNode }> = ({
  f, colors = {}, political = 0.14, children,
}) => (
  <WorldMap w={1080} h={1920} center={f.center} scale={f.scale} kind="flat" look="vintage" political={political} sea={SEA}
    detail="50m" colors={colors}>
    {children}
  </WorldMap>
);

/** Every country of `names` painted in its code colour; `extra` overrides or adds (blank ones use BLANK). */
export const solid = (names: string[], extra: Record<string, Partial<Fill>> = {}): Record<string, Fill> => {
  const out: Record<string, Fill> = {};
  for (const n of names) if (FULL[n] !== undefined) out[n] = { fill: col(n), k: 1, ...extra[n] };
  for (const [name, e] of Object.entries(extra)) if (!out[name]) out[name] = { fill: e.fill ?? BLANK, k: 1, ...e };
  return out;
};

/** Paint each country of `at` in from its frame over `dur` frames. */
export const fills = (t: number, at: Record<string, number>, dur = 10, extra: Record<string, Partial<Fill>> = {}): Record<string, Fill> => {
  const out: Record<string, Fill> = {};
  for (const [name, f0] of Object.entries(at)) {
    if (FULL[name] === undefined) continue;
    const q = Math.max(0, Math.min(1, (t - f0) / dur));
    if (q <= 0) continue;
    out[name] = { fill: col(name), k: 1, paint: q, ...extra[name] };
  }
  for (const [name, e] of Object.entries(extra)) if (!out[name]) out[name] = { fill: e.fill ?? BLANK, k: 1, ...e };
  return out;
};

/** Spread `names` evenly over frames a..b. */
export const spread = (names: string[], a: number, b: number): Record<string, number> => {
  const out: Record<string, number> = {};
  names.forEach((n, i) => { out[n] = a + ((b - a) * i) / Math.max(1, names.length - 1); });
  return out;
};

/** Countries sorted by how far their middle is from a point (a wave spreading out from it). */
export const byDistance = (names: string[], from: LL, mids: Record<string, LL>): string[] =>
  [...names].sort((a, b) => {
    const da = mids[a] ? Math.hypot(mids[a]![0] - from[0], mids[a]![1] - from[1]) : 999;
    const db = mids[b] ? Math.hypot(mids[b]![0] - from[0], mids[b]![1] - from[1]) : 999;
    return da - db || a.localeCompare(b);
  });

/** Renders `draw(x, y)` at a [lon, lat]. */
export const On: React.FC<{ at: LL; draw: (x: number, y: number) => React.ReactNode }> = ({ at, draw }) => {
  const xy = useAt()(at);
  return xy ? <>{draw(xy[0], xy[1])}</> : null;
};

/** A giant wax crayon, its tip at (x, y), tilted `tilt` degrees; `snap` 0..1 breaks it; `k` drops it in. */
export const Crayon: React.FC<{ x: number; y: number; c: string; s?: number; tilt?: number; k?: number; snap?: number; hit?: number; seed?: string }> = ({
  x, y, c, s = 1, tilt = 35, k = 1, snap = 0, hit, seed = "crayon",
}) => {
  if (k <= 0) return null;
  const L = 330 * s, W = 64 * s, tip = 70 * s;
  const sn = Math.max(0, Math.min(1, snap));
  return (
    <Alive x={x} y={y} k={1} hit={hit} seed={seed} shadow={0}>
      <g transform={`translate(${x} ${y}) rotate(${tilt}) translate(0 ${(1 - Math.min(1, k)) * -400})`} opacity={Math.min(1, k * 2)}>
        <g transform={`translate(${14 * s} ${10 * s})`} opacity={0.22}>
          <path d={`M0,0 L${-W / 2},${-tip} L${-W / 2},${-tip - L} L${W / 2},${-tip - L} L${W / 2},${-tip} Z`} fill={INK} />
        </g>
        <g transform={`translate(${-sn * 40 * s} ${sn * 30 * s}) rotate(${-sn * 60})`}>
          <path d={`M0,0 L${-W / 2},${-tip} L${W / 2},${-tip} Z`} fill={c} stroke={INK} strokeWidth={STROKE} strokeLinejoin="round" />
          <path d={`M0,0 L${-W / 6},${-tip * 0.75} L${W / 8},${-tip * 0.8} Z`} fill="#ffffff" opacity={0.25} />
        </g>
        <g transform={`translate(0 ${-sn * 14 * s})`}>
          <rect x={-W / 2} y={-tip - L} width={W} height={L} rx={10 * s} fill={c} stroke={INK} strokeWidth={STROKE} />
          <rect x={-W / 2} y={-tip - L * 0.78} width={W} height={L * 0.62} fill="#f4ecd8" stroke={INK} strokeWidth={STROKE * 0.8} />
          <rect x={-W / 2} y={-tip - L * 0.7} width={W} height={L * 0.07} fill={c} opacity={0.9} />
          <rect x={-W / 2} y={-tip - L * 0.27} width={W} height={L * 0.07} fill={c} opacity={0.9} />
          <rect x={-W / 2 + 8 * s} y={-tip - L + 10 * s} width={W * 0.22} height={L - 20 * s} rx={6 * s} fill="#ffffff" opacity={0.22} />
        </g>
      </g>
    </Alive>
  );
};

/** A row of crayons standing at the top of the frame (in screen space): `n` of the four shown (fractional = the next
 * dropping in), `crossed` 0..1 crosses out the first `cross` of them, `fifth` 0..1 a grey fifth crayon trembling. */
export const CrayonRow: React.FC<{ t: number; n?: number; y?: number; crossed?: number; cross?: number; crossAt?: Record<number, number>; snapAt?: Record<number, number>; fifth?: number; fifthDrop?: number; active?: number; hit?: number }> = ({
  t, n = 4, y = 470, crossed = 0, cross = 0, crossAt = {}, snapAt = {}, fifth = 0, fifthDrop = 0, active = -1, hit,
}) => {
  const xs = [250, 410, 570, 730, 890];
  return (
    <g>
      {COLS.map((c, i) => {
        const k = Math.max(0, Math.min(1, n - i));
        if (k <= 0) return null;
        const up = i === active ? 30 + Math.sin(t / 3) * 6 : 0;
        return (
          <g key={i}>
            {i === active ? <Glow x={xs[i]!} y={y - 160} r={120} color={GOLD} o={0.5} /> : null}
            <Crayon x={xs[i]!} y={y - up} c={c} s={0.62} tilt={Math.sin(t / 17 + i) * 4} k={k} snap={snapAt[i] ?? 0} hit={hit} seed={`row${i}`} />
            {(i < cross && crossed > 0) || (crossAt[i] ?? 0) > 0 ? (
              <path d={`M${xs[i]! - 60},${y - 260} L${xs[i]! + 60},${y - 40} M${xs[i]! + 60},${y - 260} L${xs[i]! - 60},${y - 40}`} stroke={RED} strokeWidth={22}
                strokeLinecap="round" pathLength={1} strokeDasharray={`${Math.min(1, i < cross && crossed > 0 ? crossed : crossAt[i] ?? 0)} 1`} />
            ) : null}
          </g>
        );
      })}
      {fifth > 0 ? (
        <g transform={`translate(${Math.sin(t * 1.7) * 6 * (1 - fifthDrop)} ${fifthDrop * 900}) rotate(${fifthDrop * 120} ${xs[4]} ${y})`}>
          <Crayon x={xs[4]!} y={y} c="#9a8f7a" s={0.62} tilt={8} k={fifth} seed="fifth" />
          <text x={xs[4]!} y={y - 300} fontFamily="Poppins" fontWeight={900} fontSize={110} textAnchor="middle" fill={GOLD} stroke={INK} strokeWidth={6} opacity={Math.min(1, fifth * 2) * (1 - fifthDrop)}>?</text>
        </g>
      ) : null}
    </g>
  );
};

/** A big question mark that drops in and bobs. */
export const QMark: React.FC<{ x: number; y: number; k: number; t: number; size?: number; color?: string }> = ({ x, y, k, t, size = 230, color = GOLD }) => {
  if (k <= 0) return null;
  const drop = (1 - Math.min(1, k)) * -300;
  return (
    <g transform={`translate(0 ${drop + Math.sin(t / 9) * 8})`} opacity={Math.min(1, k * 2)}>
      <Glow x={x} y={y - size * 0.35} r={size * 0.6} color={color} o={0.35} />
      <text x={x + 7} y={y + 9} fontFamily="Poppins" fontWeight={900} fontSize={size} textAnchor="middle" fill="#1b1b2a" opacity={0.35}>?</text>
      <text x={x} y={y} fontFamily="Poppins" fontWeight={900} fontSize={size} textAnchor="middle" fill={color} stroke="#1b1b2a" strokeWidth={8}>?</text>
    </g>
  );
};

/** A dotted arc over the sea from a to b ([lon, lat]), drawn to `k`, a dot riding its head. */
export const Arc: React.FC<{ a: LL; b: LL; k: number; color?: string; lift?: number; t: number }> = ({ a, b, k, color = "#ffffff", lift = 0.25, t }) => {
  const at = useAt();
  const pa = at(a), pb = at(b);
  if (!pa || !pb || k <= 0) return null;
  const mx = (pa[0] + pb[0]) / 2, my = (pa[1] + pb[1]) / 2 - Math.hypot(pb[0] - pa[0], pb[1] - pa[1]) * lift;
  const kk = Math.min(1, k);
  const q = kk, x = (1 - q) * (1 - q) * pa[0] + 2 * (1 - q) * q * mx + q * q * pb[0], y = (1 - q) * (1 - q) * pa[1] + 2 * (1 - q) * q * my + q * q * pb[1];
  const d = `M${pa[0].toFixed(1)},${pa[1].toFixed(1)} Q${mx.toFixed(1)},${my.toFixed(1)} ${pb[0].toFixed(1)},${pb[1].toFixed(1)}`;
  return (
    <g>
      <path d={d} fill="none" stroke={INK} strokeWidth={16} strokeLinecap="round" opacity={0.25} pathLength={1} strokeDasharray={`${kk} 1`} />
      <path d={d} fill="none" stroke={color} strokeWidth={10} strokeLinecap="round" pathLength={1} strokeDasharray={`${kk} 1`} />
      <path d={d} fill="none" stroke={COLS[0]} strokeWidth={10} strokeLinecap="round" strokeDasharray="0.02 0.03" pathLength={1} strokeDashoffset={-t / 90} opacity={kk >= 1 ? 0.9 : 0} />
      {kk < 1 ? <circle cx={x} cy={y} r={18} fill={GOLD} stroke={INK} strokeWidth={4} /> : <circle cx={pb[0]} cy={pb[1]} r={14 + Math.sin(t / 5) * 3} fill={GOLD} stroke={INK} strokeWidth={4} />}
    </g>
  );
};

/** Middles used for waves, crayons and labels. */
export const MID: Record<string, LL> = {
  France: [2.4, 46.6], "French Guiana": [-53.1, 3.9], Brazil: [-51.5, -10.5], Russia: [60, 60], Kaliningrad: [21.0, 54.75],
  Lithuania: [23.9, 55.3], Latvia: [25.2, 56.9], Belarus: [28.0, 53.5], Poland: [19.3, 52.0], "United States of America": [-99, 39],
  Alaska: [-152, 64], Spain: [-3.6, 40.2], Germany: [10.3, 51.1], Italy: [12.6, 42.8], Belgium: [4.6, 50.6], Suriname: [-55.9, 4.1],
};

/** A small flag on a pin planted at a [lon, lat], popping up on `k`. */
export const PinFlag: React.FC<{ at: LL; flag: string; k: number; t: number; w?: number }> = ({ at, flag, k, t, w = 110 }) => {
  if (k <= 0) return null;
  const h = (w * 2) / 3, rise = (1 - Math.min(1, k)) * 60;
  return (
    <On at={at} draw={(x, y) => (
      <g opacity={Math.min(1, k * 2)} transform={`translate(0 ${rise})`}>
        <line x1={x} y1={y} x2={x} y2={y - 40 - h} stroke={INK} strokeWidth={6} />
        <g transform={`rotate(${Math.sin(t / 9) * 3} ${x} ${y - 40 - h})`}>
          <rect x={x - 2} y={y - 42 - h} width={w + 4} height={h + 4} fill={INK} opacity={0.3} />
          <FlagArt name={flag} x={x} y={y - 44 - h} w={w} h={h} />
        </g>
      </g>
    )} />
  );
};

const props = { COLS };
export default props;
