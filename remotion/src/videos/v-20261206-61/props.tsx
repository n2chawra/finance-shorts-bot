// Shared pieces for "Manipur, Meghalaya, Tripura ek hi din state kaise bane?" (21 January 1972). Device: the
// north-east on India's official map (flat/india.tsx): three states lit at dawn, then the map before it (two UTs and
// one big Assam), the cut, the two late UTs and the shared statehood day. Every figure comes from params.fig.
import React from "react";
import { Ball, Block, INK, STROKE, Txt } from "../../flat/kit";
import { useAt } from "../../flat/map";
import { IndiaMap, StateUnion, frameOf, lerpFrame, type StateFx } from "../../flat/india";

export { frameOf, lerpFrame };
export type Frame = { center: [number, number]; scale: number };
export type LL = [number, number];

export const MN = "Manipur", ML = "Meghalaya", TR = "Tripura", AS = "Assam", MZ = "Mizoram", AR = "Arunachal Pradesh", NL = "Nagaland";
export const MN_C = "#f08a3c", ML_C = "#3fae6a", TR_C = "#4f97d6", AS_C = "#e0b03a", MZ_C = "#a86ad0", AR_C = "#e86a9a", RED = "#e8453c", GREY = "#cfc6b4";

export const AT: Record<string, LL> = {
  [MN]: [93.85, 24.75], [ML]: [91.3, 25.55], [TR]: [91.75, 23.75], [AS]: [92.9, 26.3], [MZ]: [92.8, 23.25], [AR]: [94.4, 28.0],
  delhi: [77.1, 28.65], bay: [89.6, 21.6],
};

const lift = (f: Frame, px: number): Frame => ({ center: [f.center[0], f.center[1] - (px / f.scale) * (180 / Math.PI)], scale: f.scale });
const fit = (names: string[], pad: number, px = 230): Frame => lift(frameOf(names, 1080, 1360, pad), px);

export const F = {
  three: fit([MN, ML, TR], 120, 230),
  threeClose: fit([MN, ML, TR], 40, 210),
  ne: fit([AS, AR, MZ, MN, ML, TR, NL], 50, 230),
  west: fit(["Delhi", MN, TR], 50, 220),
  assam: fit([AS, ML], 50, 230),
  cut: fit([ML, AS], 40, 220),
  late: fit([MZ, AR, MN], 60, 220),
} satisfies Record<string, Frame>;

export const MapView: React.FC<{ frame: Frame; states?: Record<string, StateFx>; dim?: number; children?: React.ReactNode }> = ({ frame, states = {}, dim = 0.5, children }) => (
  <IndiaMap w={1080} h={1920} frame={frame} states={states} dim={dim} sheet="#f1e6cd">{children}</IndiaMap>
);

/** Old Assam (before 1972): Assam with the Meghalaya hills and the Mizo hills as one state. */
export const OldAssam: React.FC<{ k?: number; lift?: number; trace?: number; withMeghalaya?: boolean }> = ({ k = 1, lift = 0, trace = 0, withMeghalaya = true }) => (
  <StateUnion names={withMeghalaya ? [AS, ML, MZ] : [AS, MZ]} fill={AS_C} k={k} lift={lift} trace={trace} />
);

export const OnMap: React.FC<{ at: LL; children: (x: number, y: number) => React.ReactNode }> = ({ at, children }) => {
  const xy = useAt()(at);
  if (!xy) return null;
  return <>{children(xy[0], xy[1])}</>;
};

export const clampX = (x: number, half: number) => Math.min(Math.max(x, half + 40), 1080 - 150 - half);

/** A calendar page (no number on it): `k` drops it in, `circle` rings one day, `month` writes the month on its band. */
export const DayPage: React.FC<{ x: number; y: number; k: number; t: number; circle: number; month?: string; s?: number; flip?: number }> = ({ x, y, k, t, circle, month, s = 1, flip = 0 }) => {
  if (k <= 0) return null;
  const W = 340, H = 300, drop = (1 - Math.min(1, k)) * -500, rot = 3 + Math.sin(t / 13) * 1.5;
  const c = Math.max(0, Math.min(1, circle));
  const f = Math.max(0, Math.min(1, flip));
  return (
    <g transform={`translate(${x} ${y + drop}) rotate(${rot}) scale(${s})`} opacity={Math.min(1, k * 2)}>
      <rect x={-W / 2 + 10} y={12} width={W} height={H} rx={22} fill={INK} opacity={0.4} />
      <Block x={-W / 2} y={0} w={W} h={H} r={22} fill="#fffaf0" sw={STROKE} shadow={false} />
      <Block x={-W / 2} y={0} w={W} h={92} r={22} fill={RED} sw={STROKE} shadow={false} />
      <rect x={-W / 2 + STROKE / 2} y={60} width={W - STROKE} height={30} fill={RED} />
      {month ? <Txt x={0} y={48} size={58} fill="#ffffff" weight={900}>{month}</Txt> : null}
      {Array.from({ length: 15 }, (_, i) => (
        <rect key={i} x={-W / 2 + 34 + (i % 5) * 56} y={118 + Math.floor(i / 5) * 56} width={40} height={36} rx={6} fill={i === 7 ? "#ffd84a" : "#e6dcc6"} stroke={INK} strokeWidth={i === 7 ? 4 : 0} />
      ))}
      <circle cx={-W / 2 + 54 + 2 * 56} cy={136 + 56} r={44} fill="none" stroke={RED} strokeWidth={9} strokeDasharray={`${276 * c} 400`} />
      {f > 0 ? (
        <g transform={`translate(0 ${92}) scale(1 ${1 - f})`}>
          <rect x={-W / 2} y={-92} width={W} height={H} rx={22} fill="#fffaf0" stroke={INK} strokeWidth={STROKE} opacity={1 - f} />
        </g>
      ) : null}
    </g>
  );
};

/** A big year tag stamped on the map (the figure from params.fig), at screen (x, y). */
export const YearTag: React.FC<{ x: number; y: number; k: number; value: string; fill?: string }> = ({ x, y, k, value, fill = RED }) => {
  if (k <= 0) return null;
  const W = 380, H = 170, s = 1 + (1 - Math.min(1, k)) * 0.9;
  return (
    <g transform={`translate(${clampX(x, W / 2)} ${y}) scale(${s}) rotate(-4)`} opacity={Math.min(1, k * 2)}>
      <rect x={-W / 2 + 9} y={-H / 2 + 12} width={W} height={H} rx={26} fill={INK} opacity={0.4} />
      <Block x={-W / 2} y={-H / 2} w={W} h={H} r={26} fill={fill} sw={STROKE} shadow={false} />
      <rect x={-W / 2 + 14} y={-H / 2 + 14} width={W - 28} height={H - 28} rx={18} fill="none" stroke="#ffffff" strokeWidth={5} strokeDasharray="12 9" />
      <Txt x={0} y={4} size={120} fill="#ffffff" weight={900}>{value}</Txt>
    </g>
  );
};

/** A speech or comment bubble at screen (x, y). */
export const Bubble: React.FC<{ x: number; y: number; w: number; h: number; k: number; text: string; size?: number; o?: number; fill?: string }> = ({ x, y, w, h, k, text, size = 56, o = 1, fill = "#ffffff" }) => {
  if (k <= 0 || o <= 0) return null;
  const tail = `M ${-w * 0.28} ${h / 2 - 4} L ${-w * 0.36} ${h / 2 + 62} L ${-w * 0.1} ${h / 2 - 4} Z`;
  return (
    <g transform={`translate(${clampX(x, w / 2)} ${y}) scale(${0.85 + 0.15 * Math.min(1.2, k)})`} opacity={Math.min(1, k * 2) * o}>
      <g transform="translate(8 11)" opacity={0.4}>
        <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h / 2.4} fill={INK} />
        <path d={tail} fill={INK} />
      </g>
      <path d={tail} fill={fill} stroke={INK} strokeWidth={STROKE} strokeLinejoin="round" />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h / 2.4} fill={fill} stroke={INK} strokeWidth={STROKE} />
      <Txt x={0} y={4} size={size} fill={INK} weight={800}>{text}</Txt>
    </g>
  );
};

export const Question: React.FC<{ x: number; y: number; k: number; r?: number }> = ({ x, y, k, r = 80 }) => {
  if (k <= 0) return null;
  const s = 0.6 + 0.4 * Math.min(1, k) + 0.15 * Math.sin(Math.min(1, k) * Math.PI);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={Math.min(1, k * 2)}>
      <circle cx={6} cy={8} r={r} fill={INK} opacity={0.35} />
      <circle r={r} fill="#ffffff" stroke={INK} strokeWidth={8} />
      <Txt x={0} y={4} size={r * 1.4} fill={RED} weight={900}>?</Txt>
    </g>
  );
};

/** A sign board with a label and the figure big (screen pixels, its middle at x, y). */
export const CountBoard: React.FC<{ x: number; y: number; k: number; label: string; value: string; fill?: string }> = ({ x, y, k, label, value, fill = "#1f5a3a" }) => {
  if (k <= 0) return null;
  const W = 420, H = 230, s = 1 + (1 - Math.min(1, k)) * 0.7;
  return (
    <g transform={`translate(${clampX(x, W / 2)} ${y}) scale(${s})`} opacity={Math.min(1, k * 2)}>
      <rect x={-W / 2 + 10} y={-H / 2 + 12} width={W} height={H} rx={24} fill={INK} opacity={0.4} />
      <Block x={-W / 2} y={-H / 2} w={W} h={H} r={24} fill={fill} sw={STROKE} shadow={false} />
      <rect x={-W / 2 + 16} y={-H / 2 + 16} width={W - 32} height={H - 32} rx={14} fill="none" stroke="#ffffff" strokeWidth={5} />
      <Txt x={0} y={-46} size={50} fill="#ffffff" weight={700}>{label}</Txt>
      <Txt x={0} y={54} size={116} fill="#ffd84a" weight={900}>{value}</Txt>
    </g>
  );
};

/** A rising sun (screen pixels): `k` lifts it. */
export const Sun: React.FC<{ x: number; y: number; k: number; t: number }> = ({ x, y, k, t }) => {
  if (k <= 0) return null;
  const up = (1 - Math.min(1, k)) * 160;
  return (
    <g data-probe="skip" transform={`translate(${x} ${y + up})`} opacity={Math.min(1, k * 2)}>
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i * Math.PI) / 6 + t / 60;
        return <line key={i} x1={Math.cos(a) * 110} y1={Math.sin(a) * 110} x2={Math.cos(a) * 160} y2={Math.sin(a) * 160} stroke="#ffb627" strokeWidth={14} strokeLinecap="round" />;
      })}
      <circle r={90} fill="#ffd84a" stroke={INK} strokeWidth={6} />
    </g>
  );
};

/** A hanging board on a post (a Union Territory sign), its foot at screen (x, y); `k` drops it, `swing` rocks it. */
export const UtBoard: React.FC<{ x: number; y: number; k: number; t: number; text: string; swing?: number; fill?: string; o?: number }> = ({ x, y, k, t, text, swing = 0, fill = "#5a6170", o = 1 }) => {
  if (k <= 0 || o <= 0) return null;
  const W = Math.max(180, text.length * 34 + 70), H = 96, drop = (1 - Math.min(1, k)) * -300;
  const rot = Math.sin(t / 6) * 6 * swing + Math.sin(t / 17) * 1.2;
  return (
    <g transform={`translate(${x} ${y + drop})`} opacity={Math.min(1, k * 2) * o}>
      <ellipse cx={0} cy={2} rx={24} ry={7} fill={INK} opacity={0.35} />
      <rect x={-6} y={-170} width={12} height={170} fill="#8a6a45" stroke={INK} strokeWidth={3} />
      <g transform={`translate(0 -170) rotate(${rot})`}>
        <line x1={-W / 3} y1={0} x2={-W / 3} y2={26} stroke={INK} strokeWidth={4} />
        <line x1={W / 3} y1={0} x2={W / 3} y2={26} stroke={INK} strokeWidth={4} />
        <rect x={-W / 2 + 7} y={34} width={W} height={H} rx={14} fill={INK} opacity={0.35} />
        <Block x={-W / 2} y={26} w={W} h={H} r={14} fill={fill} sw={STROKE} shadow={false} />
        <Txt x={0} y={26 + H / 2 + 2} size={54} fill="#ffffff" weight={900}>{text}</Txt>
      </g>
    </g>
  );
};

/** A place pin with its name on a white flag, dropping onto (lon, lat). */
export const PlacePin: React.FC<{ at: LL; k: number; name: string; t: number; side?: 1 | -1; color?: string; hit?: number }> = ({ at, k, name, t, side = 1, color = RED, hit = 0 }) => {
  const xy = useAt()(at);
  if (!xy || k <= 0) return null;
  const drop = (1 - Math.min(1, k)) * -260, sway = Math.sin(t / 11 + at[0]) * 1.5;
  const w = Math.max(200, name.length * 34 + 70), h = 90;
  const fx = side > 0 ? 20 : -20 - w;
  return (
    <g transform={`translate(${xy[0]} ${xy[1] + drop}) rotate(${sway}) scale(${1 + 0.15 * hit})`} opacity={Math.min(1, k * 2)}>
      <ellipse cx={0} cy={2} rx={22} ry={7} fill={INK} opacity={0.35} />
      <line x1={0} y1={0} x2={0} y2={-150} stroke={INK} strokeWidth={7} />
      <rect x={fx + 7} y={-168} width={w} height={h} rx={16} fill={INK} opacity={0.35} />
      <Block x={fx} y={-176} w={w} h={h} r={16} fill="#ffffff" sw={STROKE} shadow={false} />
      <Txt x={fx + w / 2} y={-130} size={52} fill={INK} weight={800}>{name}</Txt>
      <Ball x={0} y={-150} r={18} fill={color} sw={4} shadow={false} />
    </g>
  );
};

/** A string pulled from (x1, y1) toward (x2, y2), drawn `k` of the way, with a slight sag. */
export const Str: React.FC<{ x1: number; y1: number; x2: number; y2: number; k: number; color?: string; t?: number }> = ({ x1, y1, x2, y2, k, color = "#ffd84a", t = 0 }) => {
  if (k <= 0) return null;
  const q = Math.min(1, k), x = x1 + (x2 - x1) * q, y = y1 + (y2 - y1) * q;
  const mx = (x1 + x) / 2, my = (y1 + y) / 2 + 40 + Math.sin(t / 9) * 6;
  const d = `M ${x1} ${y1} Q ${mx} ${my} ${x} ${y}`;
  return (
    <g data-probe="skip">
      <path d={d} fill="none" stroke={INK} strokeWidth={14} strokeLinecap="round" />
      <path d={d} fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" strokeDasharray="18 10" />
      <circle cx={x} cy={y} r={12} fill={color} stroke={INK} strokeWidth={4} />
    </g>
  );
};

/** An open law book with a red seal (screen pixels, its middle at x, y): `k` drops it, `open` opens the cover. */
export const LawBook: React.FC<{ x: number; y: number; k: number; open: number; seal: number; t: number; title: string }> = ({ x, y, k, open, seal, t, title }) => {
  if (k <= 0) return null;
  const o = Math.max(0, Math.min(1, open)), drop = (1 - Math.min(1, k)) * -400, bob = Math.sin(t / 14) * 4;
  return (
    <g transform={`translate(${x} ${y + drop + bob})`} opacity={Math.min(1, k * 2)}>
      <ellipse cx={0} cy={140} rx={240} ry={26} fill={INK} opacity={0.3} />
      <Block x={-230} y={-120} w={460} h={250} r={18} fill="#7a3b2a" sw={STROKE} shadow={false} />
      <Block x={-214} y={-108} w={428} h={226} r={12} fill="#fffaf0" sw={4} shadow={false} />
      <line x1={0} y1={-108} x2={0} y2={118} stroke={INK} strokeWidth={5} />
      {[0, 1, 2, 3].map((i) => <line key={i} x1={-186} y1={-30 + i * 34} x2={-30} y2={-30 + i * 34} stroke="#c9bda4" strokeWidth={8} strokeLinecap="round" />)}
      {[0, 1, 2, 3].map((i) => <line key={`r${i}`} x1={30} y1={-30 + i * 34} x2={186} y2={-30 + i * 34} stroke="#c9bda4" strokeWidth={8} strokeLinecap="round" />)}
      <Txt x={0} y={-66} size={48} fill={INK} weight={900}>{title}</Txt>
      <g transform={`translate(-107 0) scale(${1 - o} 1) translate(107 0)`}>
        {o < 1 ? <Block x={-214} y={-120} w={214} h={250} r={14} fill="#8f4632" sw={STROKE} shadow={false} /> : null}
      </g>
      {seal > 0 ? (
        <g transform={`translate(120 70) scale(${0.6 + 0.4 * Math.min(1, seal) + 0.3 * Math.sin(Math.min(1, seal) * Math.PI)})`}>
          <circle r={46} fill={RED} stroke={INK} strokeWidth={5} />
          <circle r={30} fill="none" stroke="#ffd2c8" strokeWidth={4} />
        </g>
      ) : null}
    </g>
  );
};

/** A parliament dome (round building with columns), its foot at screen (x, y). */
export const Dome: React.FC<{ x: number; y: number; k: number; s?: number }> = ({ x, y, k, s = 1 }) => {
  if (k <= 0) return null;
  const drop = (1 - Math.min(1, k)) * -300;
  return (
    <g transform={`translate(${x} ${y + drop}) scale(${s})`} opacity={Math.min(1, k * 2)}>
      <ellipse cx={0} cy={4} rx={190} ry={20} fill={INK} opacity={0.3} />
      <Block x={-180} y={-40} w={360} h={40} r={6} fill="#e8d6b4" sw={STROKE} shadow={false} />
      <Block x={-160} y={-150} w={320} h={110} r={8} fill="#f2e3c4" sw={STROKE} shadow={false} />
      {Array.from({ length: 8 }, (_, i) => <rect key={i} x={-145 + i * 40} y={-140} width={14} height={92} fill="#d8c29a" stroke={INK} strokeWidth={3} />)}
      <path d="M -120 -150 A 120 80 0 0 1 120 -150 Z" fill="#e8d6b4" stroke={INK} strokeWidth={STROKE} />
      <rect x={-5} y={-250} width={10} height={40} fill={INK} />
      <path d="M 5 -250 L 50 -240 L 5 -228 Z" fill="#f08a3c" stroke={INK} strokeWidth={3} />
    </g>
  );
};

/** An hourglass (screen pixels, middle at x, y): `k` drops it, `run` 0..1 moves the sand from top to bottom. */
export const Hourglass: React.FC<{ x: number; y: number; k: number; run: number; t: number; s?: number }> = ({ x, y, k, run, t, s = 1 }) => {
  if (k <= 0) return null;
  const r = Math.max(0, Math.min(1, run)), drop = (1 - Math.min(1, k)) * -400, wob = Math.sin(t / 10) * 2;
  const topH = 110 * (1 - r), botH = 110 * r;
  return (
    <g transform={`translate(${x} ${y + drop}) rotate(${wob}) scale(${s})`} opacity={Math.min(1, k * 2)}>
      <ellipse cx={0} cy={190} rx={130} ry={18} fill={INK} opacity={0.3} />
      <Block x={-120} y={-180} w={240} h={30} r={8} fill="#8a6a45" sw={STROKE} shadow={false} />
      <Block x={-120} y={150} w={240} h={30} r={8} fill="#8a6a45" sw={STROKE} shadow={false} />
      <path d="M -90 -150 L 90 -150 L 12 0 L 90 150 L -90 150 L -12 0 Z" fill="#e9f4fb" stroke={INK} strokeWidth={STROKE} strokeLinejoin="round" />
      {topH > 2 ? <path d={`M ${-90 * (topH / 150) - 12} ${-topH} L ${90 * (topH / 150) + 12} ${-topH} L 10 -4 L -10 -4 Z`} fill="#f0b84a" /> : null}
      {botH > 2 ? <path d={`M -88 148 L 88 148 L ${30 + 40 * r} ${150 - botH} L ${-30 - 40 * r} ${150 - botH} Z`} fill="#f0b84a" /> : null}
      {r > 0 && r < 1 ? <line x1={0} y1={0} x2={0} y2={150 - botH} stroke="#f0b84a" strokeWidth={6} /> : null}
    </g>
  );
};

/** A firework burst (screen pixels): `k` 0..1 runs it from launch to fade. */
export const Firework: React.FC<{ x: number; y: number; k: number; color: string; r?: number }> = ({ x, y, k, color, r = 130 }) => {
  if (k <= 0 || k >= 1.4) return null;
  const q = Math.min(1, k), fade = k > 1 ? 1 - (k - 1) / 0.4 : 1;
  if (q < 0.25) {
    const u = q / 0.25;
    return <circle data-probe="skip" cx={x} cy={y + 260 * (1 - u)} r={8} fill={color} opacity={0.9} />;
  }
  const u = (q - 0.25) / 0.75;
  return (
    <g data-probe="skip" opacity={fade}>
      {Array.from({ length: 14 }, (_, i) => {
        const a = (i / 14) * Math.PI * 2, rr = r * (0.3 + 0.7 * u);
        return <line key={i} x1={x + Math.cos(a) * rr * 0.45} y1={y + Math.sin(a) * rr * 0.45 + 30 * u * u} x2={x + Math.cos(a) * rr} y2={y + Math.sin(a) * rr + 40 * u * u} stroke={color} strokeWidth={10} strokeLinecap="round" />;
      })}
      <circle cx={x} cy={y} r={18 * (1 - u) + 4} fill="#fff6c8" />
    </g>
  );
};

export default MapView;
