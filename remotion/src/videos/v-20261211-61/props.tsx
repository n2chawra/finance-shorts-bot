// Shared pieces for "Tax ke hisse mein UP ko kitna, Kerala ko kitna?" (India Maps, sensitive_debate): India's official
// map at night, the states' pool of central taxes split by the Finance Commission's shares. North (UP, Bihar) and south
// (Karnataka, Kerala) lit in two neutral tones of equal weight; coins as the money, signs carrying the shares. Every
// figure comes from params.fig.
import React from "react";
import { INK, STROKE, Txt, motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { useAt } from "../../flat/map";
import { CoastSurf, IndiaMap, SeaRipples, StateTag, frameOf, lerpFrame, type StateFx } from "../../flat/india";

export { lerpFrame, StateTag };
export type Frame = { center: [number, number]; scale: number };
export type LL = [number, number];
export type M = ReturnType<typeof motion>;

export const NORTH_C = "#4f8fd6";
export const SOUTH_C = "#e0a43a";
export const BG = "#141b2e";

export const LL_ = {
  up: [80.6, 26.9] as LL, bihar: [85.6, 25.7] as LL, ka: [75.9, 14.6] as LL, kl: [76.4, 10.3] as LL, delhi: [77.2, 28.6] as LL,
  mid: [78.5, 22.0] as LL,
};

const up = (f: Frame, px: number): Frame => ({ center: [f.center[0], f.center[1] - px / (f.scale * Math.PI / 180)], scale: f.scale });
const fit = (names: string[], pad: number, h = 900, lift = -120): Frame => up(frameOf(names, 1080, h, pad), lift);

export const F = {
  india: fit(["India"], 60, 1100, -180),
  hook: fit(["India"], 140, 1000, -150),
  up: fit(["Uttar Pradesh"], 110),
  north: fit(["Uttar Pradesh", "Delhi", "Haryana", "Bihar"], 80),
  delhi: fit(["Delhi", "Haryana", "Uttar Pradesh"], 120),
  bihar: fit(["Bihar", "Jharkhand"], 140),
  south: fit(["Karnataka", "Kerala", "Tamil Nadu"], 90),
  kerala: fit(["Kerala", "Karnataka"], 130),
  centre: fit(["Madhya Pradesh", "Maharashtra", "Uttar Pradesh"], 40),
} satisfies Record<string, Frame>;

/** Camera along `keys` ([frame, framing]); each move takes about 20 frames from its key. */
export const camera = (m: M, keys: [number, Frame][]): Frame => {
  let f = keys[0]![1];
  for (let i = 1; i < keys.length; i++) f = lerpFrame(f, keys[i]![1], m.lerp([keys[i]![0] - 4, keys[i]![0] + 18], [0, 1]));
  return f;
};

export const lit = (names: string[], fill: string, extra: Partial<StateFx> = {}): Record<string, StateFx> =>
  Object.fromEntries(names.map((n) => [n, { fill, ...extra }]));

/** The map with the camera at `frame`. */
export const MapView: React.FC<{ frame: Frame; states: Record<string, StateFx>; dim?: number; t?: number; children?: React.ReactNode }> = ({ frame, states, dim = 0.5, t = 0, children }) => (
  <IndiaMap w={1080} h={1920} frame={frame} states={states} dim={dim} sheet="#ece3cf">
    <g data-probe="skip"><SeaRipples t={t} gap={56} /><CoastSurf t={t} k={0.8} /></g>
    {children}
  </IndiaMap>
);

/** A screen point for a map point. */
export const At: React.FC<{ at: LL; children: (x: number, y: number) => React.ReactNode }> = ({ at, children }) => {
  const xy = useAt()(at);
  return xy ? <>{children(xy[0], xy[1])}</> : null;
};

/** A stack of rupee coins standing on a map point (screen x, y = its foot): `n` coins at full height, `k` 0..1 builds
 * it up coin by coin; `hit` bounces it. The count only pictures more and less, never a figure. */
export const CoinStack: React.FC<{ x: number; y: number; n: number; k?: number; hit?: number; r?: number }> = ({ x, y, n, k = 1, hit, r = 34 }) => {
  const shown = Math.max(0, Math.min(n, Math.round(n * k)));
  if (shown <= 0) return null;
  return (
    <Alive x={x} y={y} k={1} hit={hit} idle={0.3} shadow={r * 2.6}>
      {Array.from({ length: shown }, (_, i) => {
        const cy = y - 8 - i * 13;
        const dx = ((i * 37) % 7) - 3;
        return (
          <g key={i}>
            <ellipse cx={x + dx} cy={cy + 6} rx={r} ry={r * 0.36} fill="#b88422" stroke={INK} strokeWidth={4} />
            <ellipse cx={x + dx} cy={cy} rx={r} ry={r * 0.36} fill="#f5c542" stroke={INK} strokeWidth={4} />
            {i === shown - 1 ? <Txt x={x + dx} y={cy + 2} size={22} fill="#8a5a12" weight={800} deco>₹</Txt> : null}
          </g>
        );
      })}
    </Alive>
  );
};

/** One coin flying from a to b along an arc as `q` goes 0 -> 1 (screen pixels). */
export const FlyCoin: React.FC<{ a: [number, number]; b: [number, number]; q: number; r?: number; arc?: number }> = ({ a, b, q, r = 22, arc = 160 }) => {
  if (q <= 0 || q >= 1) return null;
  const x = a[0] + (b[0] - a[0]) * q;
  const y = a[1] + (b[1] - a[1]) * q - Math.sin(Math.PI * q) * arc;
  const spin = Math.abs(Math.cos(q * Math.PI * 4));
  return (
    <g data-probe="skip">
      <ellipse cx={x} cy={y} rx={r * Math.max(0.15, spin)} ry={r} fill="#f5c542" stroke={INK} strokeWidth={3} />
    </g>
  );
};

/** A paper sheet hanging on two strings (screen pixels, its middle at x, y), dropping in with `k`; `hit` punches it. */
export const HangSheet: React.FC<{ x: number; y: number; k: number; text: string; hit?: number; w?: number; h?: number; size?: number; color?: string; fg?: string }> = ({ x, y, k, text, hit, w = 560, h = 190, size = 84, color = "#f7f0dc", fg = INK }) => {
  if (k <= 0) return null;
  const drop = (1 - Math.min(1, k)) * -320;
  return (
    <Alive x={x} y={y - h / 2} k={k} hit={hit} idle={0.4}>
      <g transform={`translate(${x} ${y + drop})`}>
        <line x1={-w * 0.32} y1={-h / 2} x2={0} y2={-h / 2 - 110} stroke="#d9d2c0" strokeWidth={5} />
        <line x1={w * 0.32} y1={-h / 2} x2={0} y2={-h / 2 - 110} stroke="#d9d2c0" strokeWidth={5} />
        <circle cx={0} cy={-h / 2 - 112} r={11} fill="#b8894f" stroke={INK} strokeWidth={4} />
        <rect x={-w / 2 + 10} y={-h / 2 + 14} width={w} height={h} rx={10} fill={INK} opacity={0.4} />
        <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={10} fill={color} stroke={INK} strokeWidth={STROKE} />
        <line x1={-w / 2 + 30} y1={h / 2 - 34} x2={w / 2 - 30} y2={h / 2 - 34} stroke="#c9bfa5" strokeWidth={4} />
        <Txt x={0} y={-6} size={size} fill={fg} weight={800}>{text}</Txt>
      </g>
    </Alive>
  );
};

/** The formula board: a dark board (middle x, top y) with up to three weight bars. Each bar fills to its share of
 * the board as `k` goes 0 -> 1; the share is read from the figure string in params (no figure typed here). */
export const FormulaBoard: React.FC<{
  x: number; y: number; k: number; hit?: number;
  bars: { label: string; fig: string; k: number; color: string; isNew?: number; hit?: number }[];
}> = ({ x, y, k, hit, bars }) => {
  if (k <= 0) return null;
  const w = 900, rowH = 170, h = 150 + rowH * bars.length;
  const drop = (1 - Math.min(1, k)) * -500;
  const barW = w - 120;
  return (
    <Alive x={x} y={y} k={k} hit={hit} idle={0.3}>
      <g transform={`translate(0 ${drop})`}>
        <line x1={x - w * 0.3} y1={y} x2={x} y2={y - 120} stroke="#d9d2c0" strokeWidth={5} />
        <line x1={x + w * 0.3} y1={y} x2={x} y2={y - 120} stroke="#d9d2c0" strokeWidth={5} />
        <rect x={x - w / 2 + 12} y={y + 14} width={w} height={h} rx={18} fill={INK} opacity={0.45} />
        <rect x={x - w / 2} y={y} width={w} height={h} rx={18} fill="#22303f" stroke={INK} strokeWidth={STROKE} />
        <Txt x={x} y={y + 70} size={56} fill="#f4e9cf" weight={800}>फ़ॉर्मूला</Txt>
        {bars.map((b, i) => {
          if (b.k <= 0 && !b.isNew) return null;
          const by = y + 130 + i * rowH;
          const share = Math.max(0, Math.min(100, parseFloat(b.fig) || 0)) / 100;
          const q = Math.max(0, Math.min(1, b.k));
          const slot = b.isNew === undefined ? 1 : Math.max(0, Math.min(1, b.isNew));
          return (
            <g key={b.label} opacity={slot}>
              <Txt x={x - w / 2 + 60} y={by + 30} size={46} fill="#f4e9cf" weight={700} anchor="start">{b.label}</Txt>
              <rect x={x - w / 2 + 60} y={by + 66} width={barW} height={56} rx={12} fill="#0f1720" stroke="#3b4a5a" strokeWidth={3} />
              <Alive x={x - w / 2 + 60} y={by + 94} k={1} hit={b.hit} idle={0}>
                <rect x={x - w / 2 + 60} y={by + 66} width={Math.max(0, barW * share * q * 1.6)} height={56} rx={12} fill={b.color} stroke={INK} strokeWidth={4} />
              </Alive>
              {q > 0.6 ? <Txt x={x - w / 2 + 60 + barW * share * 1.6 + 24} y={by + 96} size={48} fill="#ffffff" weight={800} anchor="start">{b.fig}</Txt> : null}
            </g>
          );
        })}
      </g>
    </Alive>
  );
};
export default MapView;

/** Same-size pans on the given seconds (the camera keys a line's long spoken figure needs): each one slides the
 * framing a little east or west over about 20 frames, so the map keeps moving while the figure is read. */
export const nudge = (f: Frame, m: M, secs: number[], fps: number): Frame => {
  let dx = 0;
  secs.forEach((s, i) => { const k = Math.round(s * fps); dx += (i % 2 === 0 ? 0.35 : -0.3) * m.lerp([k - 4, k + 18], [0, 1]); });
  return { center: [f.center[0] + dx, f.center[1] + dx * 0.3], scale: f.scale };
};
