// Shared pieces for "Farakka par Ganga ka kitna paani Bangladesh ko?" Device (sensitive_debate, shape the-gauge): the
// Ganga drawn across India's official map (flat/india.tsx IndiaMap) to the Farakka barrage, where it forks into India's
// feeder canal (toward Kolkata) and the Padma into Bangladesh; a gauge board at the barrage whose level moves, each
// rule of the 1996 treaty switching on as the water rises. Both sides in two calm tones of equal weight (never red).
// Every figure comes from params.fig; river courses are approximate traces of the real ones.
import React from "react";
import { Block, FlowArrow, INK, STROKE, Txt } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { useAt } from "../../flat/map";
import { IndiaMap, Neighbour, lerpFrame, type StateFx } from "../../flat/india";

export { lerpFrame };
export type LL = [number, number];
export type Frame = { center: LL; scale: number };

/** India's side and Bangladesh's side: two calm tones of equal weight. */
export const IN_C = "#3d8fd6", BD_C = "#2aa58a", WATER = "#5fb4ef", FOAM = "#e9f8ff", GOLD = "#ffd84a", PAPER = "#f6ecd2";
/** Bangladesh's land: a pale tint of its side's tone, so its river arm reads on it and neither side outweighs the other. */
export const BD_LAND = "#bfe3d3";

export const FARAKKA: LL = [87.92, 24.81];
/** The Ganga from Gangotri to Farakka (approximate course). */
export const GANGA: LL[] = [[78.93, 30.99], [78.6, 30.3], [78.16, 29.95], [78.9, 28.9], [80.0, 27.3], [80.33, 26.45], [81.0, 25.9], [81.88, 25.43],
  [82.6, 25.2], [83.0, 25.3], [84.0, 25.6], [85.14, 25.62], [86.0, 25.4], [87.0, 25.25], [87.6, 25.1], FARAKKA];
/** Below the barrage: the Padma into Bangladesh, and the feeder canal / Bhagirathi-Hooghly toward Kolkata. */
export const PADMA: LL[] = [FARAKKA, [88.08, 24.64], [88.3, 24.46], [88.6, 24.36], [89.2, 24.05], [89.7, 23.8], [90.3, 23.5], [90.6, 23.2], [90.7, 22.8]];
export const FEEDER: LL[] = [FARAKKA, [87.98, 24.6], [88.07, 24.47], [88.27, 24.18], [88.3, 23.8], [88.4, 23.4], [88.45, 23.0], [88.36, 22.57], [88.15, 22.1]];
export const KOLKATA: LL = [88.36, 22.57];

export const F = {
  barrage: { center: [88.75, 23.85] as LL, scale: 13500 },
  close: { center: [88.2, 24.25] as LL, scale: 21000 },
  wide: { center: [84.4, 25.6] as LL, scale: 5000 },
  himalaya: { center: [80.6, 28.2] as LL, scale: 7400 },
} satisfies Record<string, Frame>;

/** The hook's first frame (the loop returns to it). */
export const HOOK0: Frame = { center: [88.45, 24.0], scale: 15000 };

/** The map with Bangladesh beside India (its flag at `flagK`), the camera at `frame`. */
export const MapView: React.FC<{ frame: Frame; bdK?: number; flagK?: number; lift?: number; states?: Record<string, StateFx>; dim?: number; children?: React.ReactNode }> = ({
  frame, bdK = 1, flagK = 0.8, lift = 0.15, states = {}, dim = 0.45, children,
}) => (
  <IndiaMap w={1080} h={1920} frame={frame} states={states} dim={dim} sheet="#efe4c8">
    <Neighbour name="Bangladesh" fill={BD_LAND} flag="Bangladesh" k={bdK} flagK={flagK * 0} lift={lift} />
    {children}
  </IndiaMap>
);

/** A river along `via` ([lon, lat]), drawn on as `k` goes 0 → 1, `w` px wide, with flow streaks moving downstream. */
export const River: React.FC<{ via: LL[]; k?: number; w?: number; color?: string; t: number; flow?: number; o?: number }> = ({ via, k = 1, w = 14, color = WATER, t, flow = 1, o = 1 }) => {
  const at = useAt();
  const xy = via.map((p) => at(p)).filter((p): p is [number, number] => !!p);
  if (xy.length < 2 || k <= 0) return null;
  const d = xy.map(([x, y], i) => `${i ? "L" : "M"} ${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");
  const q = Math.max(0, Math.min(1, k));
  return (
    <g opacity={o} data-probe="skip">
      <path d={d} fill="none" stroke={INK} strokeWidth={w + 8} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={`${q} 1`} opacity={0.55} />
      <path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={`${q} 1`} />
      {q >= 0.98 && flow > 0 ? (
        <path d={d} fill="none" stroke={FOAM} strokeWidth={Math.max(2, w * 0.28)} strokeLinecap="round" strokeDasharray="18 46" strokeDashoffset={-t * 2.4 * flow} opacity={0.8} />
      ) : null}
    </g>
  );
};

/** Screen position of a [lon, lat] on the map. */
export const OnMap: React.FC<{ at: LL; children: (x: number, y: number) => React.ReactNode }> = ({ at, children }) => {
  const xy = useAt()(at);
  if (!xy) return null;
  return <>{children(xy[0], xy[1])}</>;
};

/** The Farakka barrage across the river at (x, y): a row of piers and gates; `open` 0..1 lifts the gates, water foams below. */
export const Barrage: React.FC<{ x: number; y: number; open?: number; t: number; s?: number; rot?: number }> = ({ x, y, open = 1, t, s = 1, rot = -35 }) => {
  const n = 7, gw = 30, pw = 14, W = n * gw + (n + 1) * pw;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <rect x={-W / 2 - 14} y={-34} width={W + 28} height={30} rx={6} fill="#b9b2a2" stroke={INK} strokeWidth={STROKE * 0.8} />
      {Array.from({ length: n + 1 }, (_, i) => (
        <rect key={`p${i}`} x={-W / 2 + i * (gw + pw)} y={-30} width={pw} height={70} fill="#d9d2c0" stroke={INK} strokeWidth={4} />
      ))}
      {Array.from({ length: n }, (_, i) => {
        const gx = -W / 2 + pw + i * (gw + pw), lift = 34 * open;
        return (
          <g key={`g${i}`}>
            <rect x={gx} y={-4 - lift} width={gw} height={34} fill="#6f7f8f" stroke={INK} strokeWidth={3} />
            {open > 0.05 ? <ellipse cx={gx + gw / 2} cy={46 + 4 * Math.sin(t / 5 + i)} rx={gw * 0.55} ry={9 + 5 * open} fill={FOAM} opacity={0.85 * open} data-probe="skip" /> : null}
          </g>
        );
      })}
    </g>
  );
};

/** The gauge board: a tall board with a water column at `level` (0..1), tick marks, marks `{ v, text }` with a figure
 * each, and two arrows at the foot: India's and Bangladesh's share (`inText`, `bdText`), each popping on its own k. */
export const Gauge: React.FC<{
  x: number; y: number; k: number; level: number; t: number; marks?: { v: number; text: string; k: number; hot?: number }[];
  inText?: string; bdText?: string; inK?: number; bdK?: number; inW?: number; bdW?: number; s?: number;
}> = ({ x, y, k, level, t, marks = [], inText = "?", bdText = "?", inK = 0, bdK = 0, inW = 0.5, bdW = 0.5, s = 1 }) => {
  if (k <= 0) return null;
  const W = 300, H = 520, drop = (1 - Math.min(1, k)) * -320;
  const colH = H - 80, top = 40, lv = Math.max(0, Math.min(1, level));
  const wy = top + colH * (1 - lv);
  const arrow = (side: -1 | 1, text: string, kk: number, share: number, c: string, label: string) => {
    if (kk <= 0) return null;
    const ax = W / 2 + side * 120, s = 0.9 + 0.1 * Math.min(1, kk);
    const thick = 30 + 70 * share;
    return (
      <g transform={`translate(${ax} ${H + 150}) scale(${s})`} opacity={Math.min(1, kk)}>
        <path d={`M ${-side * 20} ${-thick / 2} L ${side * 60} ${-thick / 2} L ${side * 60} ${-thick / 2 - 26} L ${side * 120} 0 L ${side * 60} ${thick / 2 + 26} L ${side * 60} ${thick / 2} L ${-side * 20} ${thick / 2} Z`}
          fill={c} stroke={INK} strokeWidth={STROKE * 0.8} strokeLinejoin="round" />
        <Txt x={side * 20} y={-thick / 2 - 66} size={50} fill="#ffffff" weight={900} stroke={INK}>{label}</Txt>
        <Block x={-140 + side * 20} y={thick / 2 + 36} w={280} h={92} r={20} fill="#ffffff" sw={STROKE * 0.8} shadow={false} />
        <Txt x={side * 20} y={thick / 2 + 84} size={56} fill={INK} weight={900}>{text}</Txt>
      </g>
    );
  };
  return (
    <g transform={`translate(${x} ${y + drop}) scale(${s}) translate(${-W / 2} 0)`}>
      <rect x={10} y={14} width={W} height={H} rx={22} fill={INK} opacity={0.35} />
      <Block x={0} y={0} w={W} h={H} r={22} fill={PAPER} sw={STROKE} shadow={false} />
      <rect x={W / 2 - 50} y={top} width={100} height={colH} rx={14} fill="#dbe9f2" stroke={INK} strokeWidth={4} />
      <path d={`M ${W / 2 - 50} ${wy} q 25 ${-8 * Math.sin(t / 6)} 50 0 t 50 0 L ${W / 2 + 50} ${top + colH} L ${W / 2 - 50} ${top + colH} Z`} fill={WATER} stroke={INK} strokeWidth={3} />
      {Array.from({ length: 11 }, (_, i) => (
        <line key={i} x1={W / 2 - 50} x2={W / 2 - 50 + (i % 5 ? 18 : 32)} y1={top + (colH * i) / 10} y2={top + (colH * i) / 10} stroke={INK} strokeWidth={3} data-probe="skip" />
      ))}
      {marks.map((mk, i) => {
        if (mk.k <= 0) return null;
        const my = top + colH * (1 - mk.v), hot = mk.hot ?? 0;
        return (
          <g key={i} opacity={Math.min(1, mk.k * 2)}>
            <line x1={W / 2 - 64} x2={W / 2 + 64} y1={my} y2={my} stroke={hot > 0 ? GOLD : INK} strokeWidth={8} />
            <g transform={`translate(${W + 20} ${my}) scale(${(0.6 + 0.4 * Math.min(1, mk.k)) * (1 + 0.15 * hot)})`}>
              <Block x={0} y={-44} w={300} h={88} r={18} fill={hot > 0 ? GOLD : "#ffffff"} sw={STROKE * 0.8} shadow={false} />
              <Txt x={150} y={2} size={52} fill={INK} weight={900}>{mk.text}</Txt>
            </g>
          </g>
        );
      })}
      <Txt x={W / 2} y={H - 18} size={Math.max(46, 58 / s)} fill={INK} weight={800}>क्यूसेक</Txt>
      {arrow(-1, inText, inK, inW, IN_C, "भारत")}
      {arrow(1, bdText, bdK, bdW, BD_C, "बांग्लादेश")}
    </g>
  );
};

/** A treaty scroll at (x, y): unrolls as `open` 0 → 1, rolls shut as `shut` 0 → 1; `seal` stamps its seal with `text`. */
export const Scroll: React.FC<{ x: number; y: number; k: number; open: number; shut?: number; seal?: number; text?: string; title?: string; s?: number }> = ({
  x, y, k, open, shut = 0, seal = 0, text = "", title = "संधि", s = 1,
}) => {
  if (k <= 0) return null;
  const drop = (1 - Math.min(1, k)) * -300;
  const o = Math.max(0, Math.min(1, open)) * (1 - Math.max(0, Math.min(1, shut)) * 0.92);
  const W = 520, H = 80 + 480 * o;
  return (
    <g transform={`translate(${x} ${y + drop}) scale(${s})`}>
      <rect x={-W / 2 + 10} y={12} width={W} height={H} fill={INK} opacity={0.3} />
      <rect x={-W / 2} y={0} width={W} height={H} fill={PAPER} stroke={INK} strokeWidth={STROKE} />
      {o > 0.4 ? (
        <g opacity={Math.min(1, (o - 0.4) * 2.5)}>
          <Txt x={0} y={90} size={64} fill={INK} weight={900}>{title}</Txt>
          {[0, 1, 2, 3].map((i) => <rect key={i} x={-W / 2 + 60} y={150 + i * 50} width={W - 120 - (i % 2) * 80} height={12} rx={6} fill="#c9bd9f" data-probe="skip" />)}
          {seal > 0 ? (
            <g transform={`translate(0 ${H - 140}) scale(${1 + (1 - Math.min(1, seal)) * 0.8}) rotate(-6)`} opacity={Math.min(1, seal * 2)}>
              <circle r={110} fill="#b5462e" stroke={INK} strokeWidth={STROKE} />
              <circle r={88} fill="none" stroke="#f3c9a8" strokeWidth={5} strokeDasharray="10 8" />
              <Txt x={0} y={4} size={66} fill="#ffffff" weight={900}>{text}</Txt>
            </g>
          ) : null}
        </g>
      ) : null}
      <rect x={-W / 2 - 22} y={-26} width={W + 44} height={52} rx={26} fill="#c69a5b" stroke={INK} strokeWidth={STROKE} />
      <rect x={-W / 2 - 22} y={H - 26} width={W + 44} height={52} rx={26} fill="#c69a5b" stroke={INK} strokeWidth={STROKE} />
    </g>
  );
};

/** A pill tag at screen (x, y). */
export const Pill: React.FC<{ x: number; y: number; k: number; text: string; bg?: string; fg?: string; size?: number }> = ({ x, y, k, text, bg = "#ffffff", fg = INK, size = 54 }) => {
  if (k <= 0) return null;
  const W = text.length * size * 0.6 + 80, H = size * 1.6, cx = Math.min(Math.max(x, W / 2 + 40), 1080 - 160 - W / 2);
  return (
    <g transform={`translate(${cx} ${y}) scale(${Math.min(1, k)})`}>
      <rect x={-W / 2 + 6} y={-H / 2 + 8} width={W} height={H} rx={H / 2} fill={INK} opacity={0.35} />
      <Block x={-W / 2} y={-H / 2} w={W} h={H} r={H / 2} fill={bg} sw={STROKE} shadow={false} />
      <Txt x={0} y={2} size={size} fill={fg} weight={800}>{text}</Txt>
    </g>
  );
};

/** A tag riding on a river arm at [lon, lat] (screen offset dx, dy): it pops on `k`, punches on `hit`, leaves on `out`. */
export const ArmTag: React.FC<{ at: LL; k: number; text: string; bg?: string; fg?: string; hit?: number; out?: number; dx?: number; dy?: number; size?: number }> = ({
  at, k, text, bg = "#ffffff", fg = INK, hit, out, dx = 0, dy = 0, size = 54,
}) => (
  <OnMap at={at}>{(x, y) => (
    <Alive x={x + dx} y={y + dy} k={k} hit={hit} out={out} ring={bg === "#ffffff" ? "#ffffff" : bg} ringR={60} seed={text}>
      <Pill x={x + dx} y={y + dy} k={1} text={text} bg={bg} fg={fg} size={size} />
    </Alive>
  )}</OnMap>
);

/** A share flowing down an arm: a fat streaming arrow from one [lon, lat] to another, `width` px wide (the share). */
export const ArmFlow: React.FC<{ from: LL; to: LL; k: number; width: number; color: string; hit?: number; out?: number; speed?: number }> = ({ from, to, k, width, color, hit, out, speed = 1.4 }) => {
  const at = useAt();
  const a = at(from), b = at(to);
  if (!a || !b || k <= 0) return null;
  return <FlowArrow from={a} to={b} k={k} width={width} color={color} hit={hit} out={out} speed={speed} />;
};

/** A month strip: the months from January to May as tiles; tile i lights at `lit(i)` (0..1). */
export const MONTHS = ["जनवरी", "फ़रवरी", "मार्च", "अप्रैल", "मई"];
export const Months: React.FC<{ x: number; y: number; k: number; lit: (i: number) => number; hot?: number[] }> = ({ x, y, k, lit, hot = [] }) => {
  if (k <= 0) return null;
  const tw = 168, th = 120, W = MONTHS.length * tw;
  return (
    <g transform={`translate(${x - W / 2} ${y + (1 - Math.min(1, k)) * -240})`}>
      <rect x={8} y={10} width={W} height={th} rx={18} fill={INK} opacity={0.3} />
      {MONTHS.map((mn, i) => {
        const l = Math.max(0, Math.min(1, lit(i)));
        const isHot = hot.includes(i);
        return (
          <g key={mn} transform={`translate(${i * tw} ${-14 * l})`}>
            <rect x={0} y={0} width={tw - 8} height={th} rx={16} fill={l > 0.5 ? (isHot ? GOLD : "#f2a65a") : "#ffffff"} stroke={INK} strokeWidth={STROKE * 0.7} />
            <Txt x={(tw - 8) / 2} y={th / 2 + 2} size={46} fill={INK} weight={800}>{mn}</Txt>
          </g>
        );
      })}
    </g>
  );
};

/** A big question mark in a white disc at screen (x, y). */
export const Question: React.FC<{ x: number; y: number; k: number; r?: number }> = ({ x, y, k, r = 60 }) => {
  if (k <= 0) return null;
  const s = 0.6 + 0.4 * Math.min(1, k);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={Math.min(1, k * 2)}>
      <circle cx={5} cy={7} r={r} fill={INK} opacity={0.35} />
      <circle r={r} fill="#ffffff" stroke={INK} strokeWidth={7} />
      <Txt x={0} y={4} size={r * 1.4} fill={IN_C} weight={900}>?</Txt>
    </g>
  );
};

export default MapView;
