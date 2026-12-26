// Shared pieces for "Bangladesh ke log India se hokar ghar kyun jaate?" (India Maps, borders_strategy; Tin Bigha).
// Two stages: India's official map close on Cooch Behar (IndiaMap, Bangladesh as a Neighbour) and a drawn ground plan
// of the place itself, not to scale: the Dahagram–Angarpota pocket (Bangladesh, green) ringed by Indian fields, the
// thin Tin Bigha strip (Indian land, saffron) with its road joining the pocket to mainland Bangladesh, the Teesta.
// At street height: the strip's road between two gates, a BSF post, lamps. Every figure comes from params.fig.
import React from "react";
import { Block, INK, STROKE, Txt, shade } from "../../flat/kit";
import { useAt } from "../../flat/map";
import { Alive } from "../../flat/life";
import { IndiaMap, Neighbour, SeaRipples, frameOf, lerpFrame, type StateFx } from "../../flat/india";

export { lerpFrame };
export type Frame = { center: [number, number]; scale: number };
export type LL = [number, number];

export const BD = "#2f8f5f", BD_RED = "#f42a41", SAFFRON = "#f2a33a", GOLD = "#ffd84a", FIELD = "#cfe3a0", FIELD2 = "#b9d488", NAVY = "#1f3b57";
const PX_DEG = 180 / Math.PI;
const WB = frameOf(["West Bengal"], 1080, 1500, 80);
export const at = (lon: number, lat: number, scale: number, sx = 540, sy = 860): Frame =>
  ({ center: [lon + ((540 - sx) * PX_DEG) / scale, lat - ((960 - sy) * PX_DEG) / scale], scale });

/** Tin Bigha on the map (Cooch Behar district, on the border with Bangladesh). */
export const TB: LL = [88.95, 26.33];
export const F = {
  bengal: at(88.6, 25.2, WB.scale * 1.1, 520, 820),
  close: at(TB[0], TB[1], WB.scale * 3.2, 520, 800),
} satisfies Record<string, Frame>;

/** India's official map with Bangladesh in its flag, the camera at `frame`. */
export const MapStage: React.FC<{ frame: Frame; states?: Record<string, StateFx>; t?: number; bdK?: number; flagK?: number; children?: React.ReactNode }> = ({ frame, states = {}, t = 0, bdK = 1, flagK = 0.55, children }) => (
  <IndiaMap w={1080} h={1920} frame={frame} states={states} dim={0.45} sheet="#f1e6cf">
    <SeaRipples t={t} />
    <Neighbour name="Bangladesh" fill={BD} flag="Bangladesh" k={bdK} flagK={flagK} />
    {children}
  </IndiaMap>
);

export const OnMap: React.FC<{ at: LL; children: (x: number, y: number) => React.ReactNode }> = ({ at: ll, children }) => {
  const xy = useAt()(ll);
  return xy ? <>{children(xy[0], xy[1])}</> : null;
};

export const clampX = (x: number, half: number) => Math.min(Math.max(x, half + 40), 1080 - 150 - half);

/** A name pill (screen pixels). */
export const Tag: React.FC<{ x: number; y: number; k: number; text: string; bg?: string; fg?: string; size?: number }> = ({ x, y, k, text, bg = "#ffffff", fg = INK, size = 52 }) => {
  if (k <= 0) return null;
  const w = Math.max(180, text.length * size * 0.62 + 70), hh = size * 1.6;
  const s = 0.7 + 0.3 * Math.min(1, k) + 0.12 * Math.sin(Math.min(1, k) * Math.PI);
  return (
    <g transform={`translate(${clampX(x, w / 2)} ${y}) scale(${s})`} opacity={Math.min(1, k * 2)}>
      <rect x={-w / 2 + 7} y={-hh / 2 + 9} width={w} height={hh} rx={hh / 2} fill={INK} opacity={0.4} />
      <rect x={-w / 2} y={-hh / 2} width={w} height={hh} rx={hh / 2} fill={bg} stroke={INK} strokeWidth={STROKE} />
      <Txt x={0} y={3} size={size} fill={fg} weight={800}>{text}</Txt>
    </g>
  );
};

/** A board with a label and a big figure (screen pixels), dropping in with `k`. */
export const Board: React.FC<{ x: number; y: number; k: number; label: string; value: string; bg?: string; w?: number; hit?: number }> = ({ x, y, k, label, value, bg = NAVY, w = 600, hit }) => {
  if (k <= 0) return null;
  const drop = (1 - Math.min(1, k)) * -260;
  const vs = Math.min(104, (w - 70) / Math.max(1, value.length * 0.6));
  const cx = clampX(x, w / 2);
  return (
    <Alive x={cx} y={y} hit={hit} idle={0.4}>
      <g transform={`translate(${cx} ${y + drop})`} opacity={Math.min(1, k * 2)}>
        <rect x={-w / 2 + 10} y={-105 + 12} width={w} height={210} rx={26} fill={INK} opacity={0.4} />
        <Block x={-w / 2} y={-105} w={w} h={210} r={26} fill={bg} sw={STROKE} shadow={false} />
        <Txt x={0} y={-40} size={48} fill="#ffffff" weight={700}>{label}</Txt>
        <Txt x={0} y={48} size={vs} fill="#ffffff" weight={900}>{value}</Txt>
      </g>
    </Alive>
  );
};

/** A tiny walker seen from above-ish (a head, a body, swinging legs), walking along +x, `t` the clock. */
export const Walker: React.FC<{ x: number; y: number; t: number; s?: number; c?: string; phase?: number }> = ({ x, y, t, s = 1, c = "#e0812f", phase = 0 }) => {
  const sw = Math.sin((t + phase) / 3.2) * 9 * s;
  return (
    <g transform={`translate(${x} ${y + Math.abs(Math.sin((t + phase) / 3.2)) * -3 * s})`}>
      <ellipse cx={0} cy={4 * s} rx={14 * s} ry={4 * s} fill={INK} opacity={0.3} />
      <line x1={-3 * s} y1={-14 * s} x2={-3 * s + sw} y2={2 * s} stroke={INK} strokeWidth={6 * s} strokeLinecap="round" />
      <line x1={3 * s} y1={-14 * s} x2={3 * s - sw} y2={2 * s} stroke={INK} strokeWidth={6 * s} strokeLinecap="round" />
      <rect x={-9 * s} y={-40 * s} width={18 * s} height={28 * s} rx={8 * s} fill={c} stroke={INK} strokeWidth={3 * s} />
      <circle cx={0} cy={-50 * s} r={10 * s} fill="#c98652" stroke={INK} strokeWidth={3 * s} />
    </g>
  );
};

/** The ground plan (screen pixels, not to scale): Indian fields over the whole frame, the Teesta winding down, the
 * mainland of Bangladesh along the bottom-right, the Dahagram pocket (cx, cy, r) and the strip from the pocket to the
 * mainland. `pocketK` traces the pocket, `stripK` draws the strip, `roadK` paints its road, `ring` closes a glowing
 * ring of India round the pocket, `glow` lights the strip saffron. */
export const POCKET = { x: 470, y: 700, r: 230 };
export const STRIP = { x0: 610, y0: 860, x1: 760, y1: 1040, w: 54 };
export const Plan: React.FC<{ t: number; pocketK?: number; stripK?: number; roadK?: number; ring?: number; glow?: number; villages?: number; main?: number; tint?: number; walk?: number; q?: number; trace?: number; walkS?: number; children?: React.ReactNode }> = ({
  t, pocketK = 1, stripK = 1, roadK = 1, ring = 0, glow = 0, villages = 0, main = 1, tint = 0, walk = 0, q = 0, trace, walkS = 1.3, children,
}) => {
  const tr = trace ?? pocketK;
  const { x, y, r } = POCKET;
  // the pocket's edge: a wobbly loop
  const pts = Array.from({ length: 28 }, (_, i) => {
    const a = (i / 28) * Math.PI * 2;
    const rr = r * (1 + 0.08 * Math.sin(a * 3 + 1) + 0.05 * Math.cos(a * 5));
    return [x + Math.cos(a) * rr * 1.15, y + Math.sin(a) * rr * 0.9] as const;
  });
  const pocket = `M ${pts.map(([px, py]) => `${px.toFixed(1)} ${py.toFixed(1)}`).join(" L ")} Z`;
  const { x0, y0, x1, y1, w } = STRIP;
  const ang = Math.atan2(y1 - y0, x1 - x0), len = Math.hypot(x1 - x0, y1 - y0);
  const sk = Math.max(0, Math.min(1, stripK)), rk = Math.max(0, Math.min(1, roadK));
  const rows = Array.from({ length: 9 }, (_, i) => i);
  return (
    <g>
      <rect x={-400} y={-400} width={1880} height={2720} fill={FIELD} />
      {/* India's land lit saffron */}
      <rect x={-400} y={-400} width={1880} height={2720} fill={SAFFRON} opacity={0.45 * Math.max(0, Math.min(1, tint))} />
      {/* field rows */}
      {rows.map((i) => <path key={i} d={`M -200 ${160 + i * 190} q 400 ${30 + (i % 3) * 20} 800 0 t 800 0`} stroke={FIELD2} strokeWidth={34} fill="none" opacity={0.7} />)}
      {/* the Teesta */}
      <path d={`M 120 -100 C 220 300 60 520 160 760 S 120 1240 260 1500 S 380 2000 300 2300`} stroke="#7cc3e8" strokeWidth={64} fill="none" strokeLinecap="round" />
      <path d={`M 120 -100 C 220 300 60 520 160 760 S 120 1240 260 1500 S 380 2000 300 2300`} stroke="#ffffff" strokeWidth={6} fill="none" strokeDasharray="26 40" strokeDashoffset={-t * 2} opacity={0.6} />
      {/* mainland Bangladesh along the bottom right */}
      <g opacity={main}>
        <path d={`M 560 1040 C 700 1010 880 1080 1100 1000 L 1500 1000 L 1500 2400 L 520 2400 Z`} fill={BD} stroke={INK} strokeWidth={STROKE} />
        <circle cx={900} cy={1260} r={70} fill={BD_RED} opacity={0.9} />
      </g>
      {/* the pocket */}
      <path d={pocket} fill={BD} stroke={INK} strokeWidth={STROKE} opacity={Math.min(1, pocketK * 1.5)} />
      <path d={pocket} fill="none" stroke={GOLD} strokeWidth={trace === undefined ? 10 : 14} pathLength={1} strokeDasharray={tr < 1 ? `${tr} 1` : undefined} opacity={tr > 0 ? 0.9 : 0} />
      {villages > 0 ? [[-90, -60], [60, -110], [110, 40], [-40, 80], [-130, 30]].map(([dx, dy], i) => {
        const k = Math.max(0, Math.min(1, villages * 5 - i));
        return k > 0 ? (
          <g key={i} transform={`translate(${x + dx!} ${y + dy! - (1 - k) * 30})`} opacity={k}>
            <rect x={-26} y={-20} width={52} height={36} fill="#f4e9cf" stroke={INK} strokeWidth={4} />
            <path d="M -34 -20 L 0 -46 L 34 -20 Z" fill="#c4553a" stroke={INK} strokeWidth={4} />
          </g>
        ) : null;
      }) : null}
      {/* the ring of India round the pocket */}
      {ring > 0 ? <ellipse cx={x} cy={y} rx={r * 1.15 + 50} ry={r * 0.9 + 50} fill="none" stroke={SAFFRON} strokeWidth={18} pathLength={1} strokeDasharray={ring < 1 ? `${ring} 1` : undefined} opacity={0.85} /> : null}
      {/* the strip: Indian land, with its road */}
      {sk > 0 ? (
        <g transform={`translate(${x0} ${y0}) rotate(${(ang * 180) / Math.PI})`}>
          <rect x={-10} y={-w / 2 - 16} width={(len + 20) * sk} height={w + 32} fill={SAFFRON} stroke={INK} strokeWidth={STROKE} opacity={0.6 + 0.4 * glow} />
          {glow > 0 ? <rect x={-30} y={-w / 2 - 36} width={(len + 60) * sk} height={w + 72} fill="none" stroke={GOLD} strokeWidth={8} opacity={glow} /> : null}
          {rk > 0 ? <rect x={-10} y={-w / 2 + 6} width={(len + 20) * rk * sk} height={w - 12} fill="#6b6f78" /> : null}
          {rk > 0 ? <line x1={0} y1={0} x2={len * rk * sk} y2={0} stroke="#ffffff" strokeWidth={5} strokeDasharray="20 16" /> : null}
        </g>
      ) : null}
      {/* walkers on the strip's road, from the pocket to the mainland, looping */}
      {walk > 0 ? [0, 1, 2, 3].map((i) => {
        const f = ((t / 90 + i / 4) % 1);
        const px = x0 + (x1 - x0) * f, py = y0 + (y1 - y0) * f;
        return <g key={i} opacity={Math.min(1, walk) * Math.min(1, f * 6, (1 - f) * 6)}><Walker x={px} y={py} t={t} s={walkS} c={["#e0812f", "#2f5fb3", "#d8323c", "#7a4fc9"][i]} phase={i * 7} /></g>;
      }) : null}
      {q > 0 ? (
        <g transform={`translate(${(x0 + x1) / 2 + 150} ${(y0 + y1) / 2 + 40}) scale(${(0.6 + 0.4 * Math.min(1, q)) * 1.7 * (1 + 0.04 * Math.sin(t / 6))})`} opacity={Math.min(1, q * 2)}>
          <circle r={62} fill="#ffffff" stroke={INK} strokeWidth={STROKE} />
          <Txt x={0} y={4} size={88} fill="#d8323c" weight={900}>?</Txt>
        </g>
      ) : null}
      {children}
    </g>
  );
};

/** A close-up drawn big in the place (not a camera zoom): the ground plan scaled `s` about (cx, cy). */
export const Near: React.FC<{ s: number; cx: number; cy: number; children: React.ReactNode }> = ({ s, cx, cy, children }) => (
  <g transform={`translate(${cx} ${cy}) scale(${s}) translate(${-cx} ${-cy})`}>{children}</g>
);

/** The deal paper: a cream sheet with a red seal, `title` on top and a `value` line (from params.fig or words);
 * `hide` 0..1 covers the value with a "?" sticker. Screen pixels, middle at x, y; `k` drops it in. */
export const Paper: React.FC<{ x: number; y: number; k: number; title: string; value?: string; hide?: number; rot?: number; w?: number; hit?: number }> = ({ x, y, k, title, value = "", hide = 0, rot = -4, w = 420, hit }) => {
  if (k <= 0) return null;
  const h = w * 1.2, drop = (1 - Math.min(1, k)) * -300;
  return (
    <Alive x={x} y={y} hit={hit} idle={0.4}>
      <g transform={`translate(${x} ${y + drop}) rotate(${rot})`} opacity={Math.min(1, k * 2)}>
        <rect x={-w / 2 + 10} y={-h / 2 + 12} width={w} height={h} rx={10} fill={INK} opacity={0.35} />
        <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={10} fill="#fbf3df" stroke={INK} strokeWidth={STROKE} />
        {[0, 1, 2, 3, 4].map((i) => <line key={i} x1={-w / 2 + 40} x2={w / 2 - 40} y1={-h / 2 + 200 + i * 40} y2={-h / 2 + 200 + i * 40} stroke="#c9bfa6" strokeWidth={6} />)}
        <Txt x={0} y={-h / 2 + 80} size={54} fill={INK} weight={800}>{title}</Txt>
        {value ? <Txt x={0} y={h / 2 - 120} size={64} fill="#b3261e" weight={900}>{value}</Txt> : null}
        <circle cx={w / 2 - 70} cy={h / 2 - 60} r={38} fill="#d8323c" stroke={INK} strokeWidth={4} />
        {hide > 0 ? (
          <g transform={`translate(0 ${h / 2 - 125}) scale(${Math.min(1, hide)})`}>
            <circle r={70} fill={GOLD} stroke={INK} strokeWidth={STROKE} />
            <Txt x={0} y={4} size={96} fill={INK} weight={900}>?</Txt>
          </g>
        ) : null}
      </g>
    </Alive>
  );
};

/** A BSF post: a small sentry hut with a flag and a guard (screen pixels, feet at y), rising on `k`, saluting on `salute`. */
export const Post: React.FC<{ x: number; y: number; k: number; t: number; salute?: number; s?: number }> = ({ x, y, k, t, salute = 0, s = 1 }) => {
  if (k <= 0) return null;
  const rise = (1 - Math.min(1, k)) * 120 * s, wave = Math.sin(t / 6) * 6;
  const arm = -30 - 110 * Math.max(0, Math.min(1, salute));
  return (
    <g transform={`translate(${x} ${y + rise}) scale(${s})`} opacity={Math.min(1, k * 2)}>
      <rect x={-120} y={-230} width={150} height={230} fill="#c9b48a" stroke={INK} strokeWidth={STROKE} />
      <path d="M -140 -230 L -45 -290 L 50 -230 Z" fill="#6b4a2a" stroke={INK} strokeWidth={STROKE} />
      <rect x={-85} y={-160} width={80} height={70} fill="#2a3a4a" stroke={INK} strokeWidth={4} />
      <line x1={40} y1={0} x2={40} y2={-360} stroke={INK} strokeWidth={8} />
      <g transform={`translate(40 -360)`}>
        <path d={`M 0 0 L 110 ${wave} L 110 ${66 + wave} L 0 66 Z`} fill="#ffffff" stroke={INK} strokeWidth={4} />
        <path d={`M 0 0 L 110 ${wave} L 110 ${22 + wave} L 0 22 Z`} fill="#ff9933" />
        <path d={`M 0 44 L 110 ${44 + wave} L 110 ${66 + wave} L 0 66 Z`} fill="#138808" />
        <circle cx={55} cy={33 + wave / 2} r={8} fill="none" stroke="#000080" strokeWidth={3} />
      </g>
      {/* the guard */}
      <g transform="translate(120 0)">
        <rect x={-22} y={-60} width={16} height={60} fill="#4a5a3a" stroke={INK} strokeWidth={3} />
        <rect x={6} y={-60} width={16} height={60} fill="#4a5a3a" stroke={INK} strokeWidth={3} />
        <rect x={-30} y={-150} width={60} height={95} rx={14} fill="#5d6e45" stroke={INK} strokeWidth={4} />
        <circle cx={0} cy={-175} r={26} fill="#c98652" stroke={INK} strokeWidth={4} />
        <path d="M -30 -188 Q 0 -222 30 -188 Z" fill="#3e4c2c" stroke={INK} strokeWidth={4} />
        <line x1={24} y1={-140} x2={24 + 55 * Math.sin((arm * Math.PI) / 180) * -1} y2={-140 + 55 * Math.cos((arm * Math.PI) / 180) * -1} stroke="#5d6e45" strokeWidth={14} strokeLinecap="round" />
      </g>
    </g>
  );
};

/** A padlock (screen pixels), slamming shut on `k`. */
export const Lock: React.FC<{ x: number; y: number; k: number; s?: number }> = ({ x, y, k, s = 1 }) => {
  if (k <= 0) return null;
  const q = Math.min(1, k), shackle = (1 - q) * -30;
  return (
    <g transform={`translate(${x} ${y}) scale(${s * (0.7 + 0.3 * q + 0.15 * Math.sin(q * Math.PI))})`} opacity={Math.min(1, k * 2)}>
      <path d={`M -38 ${-10 + shackle} L -38 ${-60 + shackle} A 38 38 0 0 1 38 ${-60 + shackle} L 38 ${-10 + shackle}`} fill="none" stroke="#8a8f98" strokeWidth={18} />
      <rect x={-62} y={-20} width={124} height={100} rx={16} fill={GOLD} stroke={INK} strokeWidth={STROKE} />
      <circle cx={0} cy={22} r={12} fill={INK} />
    </g>
  );
};

/** At street height: the strip's road running into the distance between two fields, a gate at the front (`open` 0..1),
 * `night` 0..1 darkens the sky and lights the lamps. */
export const Street: React.FC<{ t: number; open?: number; night?: number; children?: React.ReactNode }> = ({ t, open = 1, night = 0, children }) => {
  const n = Math.max(0, Math.min(1, night));
  return (
    <g>
      <rect x={-300} y={-300} width={1680} height={1300} fill="#9fd2f0" />
      {/* dusk, then night, blend in (no step in the sky's colour) */}
      <rect x={-300} y={-300} width={1680} height={1300} fill="#f0a060" opacity={Math.min(1, n * 2.5) * (1 - n) * 0.8} />
      <rect x={-300} y={-300} width={1680} height={1300} fill="#13203a" opacity={n} />
      <rect x={-300} y={-300} width={1680} height={1300} fill="#0b1426" opacity={n * 0.6} />
      <rect x={-300} y={760} width={1680} height={1500} fill={shade(FIELD, -0.1 * n - 0.05)} />
      {/* the road narrowing to the horizon */}
      <path d="M 300 1900 L 500 760 L 580 760 L 780 1900 Z" fill="#6b6f78" stroke={INK} strokeWidth={STROKE} />
      {[0, 1, 2, 3, 4].map((i) => {
        const f = ((i + (t / 40) % 1) / 5);
        const yy = 760 + f * f * 1140, hh = 12 + f * 60;
        return <rect key={i} x={540 - (3 + f * 10)} y={yy} width={6 + f * 20} height={hh} fill="#ffffff" opacity={0.85} />;
      })}
      {/* lamps */}
      {[[380, 1180], [700, 1180], [450, 960], [630, 960]].map(([lx, ly], i) => (
        <g key={i}>
          <line x1={lx} y1={ly} x2={lx} y2={ly! - 160 * (ly! / 1180)} stroke={INK} strokeWidth={8} />
          <circle cx={lx} cy={ly! - 160 * (ly! / 1180)} r={14 * (ly! / 1180)} fill={n > 0.3 ? "#ffe9a0" : "#d8d8d8"} stroke={INK} strokeWidth={4} />
          {n > 0.3 ? <circle cx={lx} cy={ly! - 160 * (ly! / 1180)} r={70 * (ly! / 1180)} fill="#ffe9a0" opacity={0.25 * n} /> : null}
        </g>
      ))}
      {/* the gate: two posts and a swinging bar */}
      <rect x={250} y={1240} width={44} height={330} fill="#e8e2d0" stroke={INK} strokeWidth={STROKE} />
      <rect x={786} y={1240} width={44} height={330} fill="#e8e2d0" stroke={INK} strokeWidth={STROKE} />
      <g transform={`rotate(${-80 * Math.max(0, Math.min(1, open))} 272 1300)`}>
        <rect x={272} y={1282} width={536} height={36} fill="#ffffff" stroke={INK} strokeWidth={STROKE} />
        {[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={290 + i * 88} y={1282} width={44} height={36} fill="#d8323c" />)}
      </g>
      {children}
    </g>
  );
};
export default MapStage;
