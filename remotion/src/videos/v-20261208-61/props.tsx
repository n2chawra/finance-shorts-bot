// Shared pieces for "Azadi ke baad bhi Goa Portugal ka kyun raha?" (Goa joins India, December 1961). Device: the flag
// swap on Goa's own flagpole, on India's official map (flat/india.tsx). Every figure comes from params.fig.
import React from "react";
import { useCurrentFrame } from "remotion";
import { Block, INK, STROKE, Txt } from "../../flat/kit";
import { FlagArt } from "../../flat/flags";
import { useAt } from "../../flat/map";
import { CoastSurf, IndiaMap, SeaRipples, frameOf, lerpFrame, type StateFx } from "../../flat/india";

export { lerpFrame };
export type Frame = { center: [number, number]; scale: number };
export type LL = [number, number];

export const GOA = "Goa", MH = "Maharashtra", KA = "Karnataka";
export const TEAL = "#2a9d8f", SAFF = "#f08a3c", GREEN = "#3fae6a", RED = "#e8453c", GREY = "#b9b2a4";
export const AT = { goa: [74.05, 15.35] as LL, pole: [74.0, 15.45] as LL, delhi: [77.1, 28.65] as LL, sea: [72.2, 15.2] as LL, portugal: [60.0, 18.0] as LL } satisfies Record<string, LL>;

const lift = (f: Frame, px: number): Frame => ({ center: [f.center[0], f.center[1] - (px / f.scale) * (180 / Math.PI)], scale: f.scale });
const fit = (names: string[], pad: number, px = 230): Frame => lift(frameOf(names, 1080, 1360, pad), px);
const west = (f: Frame, deg: number): Frame => ({ center: [f.center[0] - deg, f.center[1]], scale: f.scale });

const REGION = fit([GOA, KA], 80, 230);
const onGoa = (zoom: number, px = 230): Frame => lift({ center: [74.05, 15.35], scale: REGION.scale * zoom }, px);
export const F = {
  coast: onGoa(2.4, 200),
  close: onGoa(3.2, 220),
  region: REGION,
  flag: onGoa(4.2, -120),
  sea: west(fit([GOA, KA], 60, 230), 2.2),
  india: fit(["India"], 70, 200),
} satisfies Record<string, Frame>;

/** The states around Goa in free India's colours, brushed in from the middle as `k` goes 0 → 1. */
export const FREE = ["Maharashtra", "Karnataka", "Gujarat", "Madhya Pradesh", "Kerala", "Tamil Nadu", "Andhra Pradesh", "Telangana", "Rajasthan", "Uttar Pradesh", "Chhattisgarh", "Odisha"];
export const freeStates = (k: number): Record<string, StateFx> =>
  k <= 0 ? {} : Object.fromEntries(FREE.map((n, i) => [n, { fill: i % 3 === 0 ? "#f6b26b" : i % 3 === 1 ? "#9fd3a6" : "#f3d9a0", paint: Math.min(1, k * 1.3 - i * 0.02) }]));

export const MapView: React.FC<{ frame: Frame; states?: Record<string, StateFx>; dim?: number; children?: React.ReactNode }> = ({ frame, states = {}, dim = 0.5, children }) => (
  <IndiaMap w={1080} h={1920} frame={frame} states={states} dim={dim} sheet="#f1e6cd"><MapLife />{children}</IndiaMap>
);

/** Small life on every map frame: ripples on the Arabian Sea, surf on the coast, towns dotted over the land. */
const TOWNS: LL[] = [[72.88, 19.07], [73.86, 18.52], [74.24, 16.7], [75.12, 15.36], [74.5, 15.85], [74.86, 12.91], [77.59, 12.97], [76.64, 12.3], [75.9, 17.67],
  [73.0, 17.0], [73.3, 16.2], [74.7, 14.4], [75.5, 13.9], [76.9, 15.15], [77.3, 14.0], [75.3, 19.88], [76.1, 16.8], [78.0, 17.4], [76.5, 18.4], [74.1, 14.8], [74.8, 18.9], [73.8, 20.0]];
const MapLife: React.FC = () => {
  const t = useCurrentFrame();
  const at = useAt();
  return (
    <>
      <SeaRipples t={t} gap={70} />
      <CoastSurf t={t} />
      {TOWNS.map((ll, i) => {
        const xy = at(ll);
        if (!xy) return null;
        return <g key={i} data-probe="skip"><circle cx={xy[0]} cy={xy[1]} r={16} fill="#ffffff" opacity={0.5} /><circle cx={xy[0]} cy={xy[1]} r={9} fill={INK} opacity={0.75} /></g>;
      })}
    </>
  );
};

export const OnMap: React.FC<{ at: LL; children: (x: number, y: number) => React.ReactNode }> = ({ at, children }) => {
  const xy = useAt()(at);
  if (!xy) return null;
  return <>{children(xy[0], xy[1])}</>;
};

export const clampX = (x: number, half: number) => Math.min(Math.max(x, half + 40), 1080 - 150 - half);

/** A flagpole standing on (x, y) (its foot). Each flag sits at `h` 0 (foot) .. 1 (top) of the pole and shows while
 * its `o` > 0; `wave` grows the flutter. */
export const Pole: React.FC<{ x: number; y: number; t: number; s?: number; k?: number; flags: { name: string; h: number; o?: number; white?: boolean }[]; wave?: number }> = ({ x, y, t, s = 1, k = 1, flags, wave = 1 }) => {
  if (k <= 0) return null;
  const pole = 380 * s, fw = 190 * s, fh = 127 * s, drop = (1 - Math.min(1, k)) * -260;
  return (
    <g transform={`translate(${x} ${y + drop})`} opacity={Math.min(1, k * 2)}>
      <ellipse cx={0} cy={6} rx={40 * s} ry={12 * s} fill={INK} opacity={0.35} />
      <line x1={0} y1={0} x2={0} y2={-pole} stroke={INK} strokeWidth={16 * s} strokeLinecap="round" />
      <line x1={0} y1={0} x2={0} y2={-pole} stroke="#e9e2d2" strokeWidth={7 * s} strokeLinecap="round" />
      <circle cx={0} cy={-pole - 6 * s} r={13 * s} fill="#f2b134" stroke={INK} strokeWidth={4 * s} />
      {flags.map((f, i) => {
        const o = Math.max(0, Math.min(1, f.o ?? 1));
        if (o <= 0) return null;
        const top = -pole + 8 * s + (1 - Math.max(0, Math.min(1, f.h))) * (pole - fh - 20 * s);
        const sk = Math.sin(t / 7 + i) * 6 * wave;
        return (
          <g key={i} transform={`translate(${6 * s} ${top}) skewY(${sk})`} opacity={o}>
            <rect x={6} y={8} width={fw} height={fh} fill={INK} opacity={0.3} />
            {f.white ? <rect x={0} y={0} width={fw} height={fh} fill="#ffffff" /> : <FlagArt name={f.name} x={0} y={0} w={fw} h={fh} />}
            <path d={`M ${fw * 0.35} 0 Q ${fw * 0.45} ${fh / 2} ${fw * 0.35} ${fh}`} stroke={INK} strokeOpacity={0.12} strokeWidth={10 * s} fill="none" />
            <rect x={0} y={0} width={fw} height={fh} fill="none" stroke={INK} strokeWidth={5 * s} />
          </g>
        );
      })}
    </g>
  );
};

/** A big year tag (the figure from params.fig) at screen (x, y). */
export const YearTag: React.FC<{ x: number; y: number; k: number; value: string; fill?: string; unit?: string }> = ({ x, y, k, value, fill = RED, unit }) => {
  if (k <= 0) return null;
  const W = unit ? 460 : 380, H = 170, s = 1 + (1 - Math.min(1, k)) * 0.9;
  return (
    <g transform={`translate(${clampX(x, W / 2)} ${y}) scale(${s}) rotate(-4)`} opacity={Math.min(1, k * 2)}>
      <rect x={-W / 2 + 9} y={-H / 2 + 12} width={W} height={H} rx={26} fill={INK} opacity={0.4} />
      <Block x={-W / 2} y={-H / 2} w={W} h={H} r={26} fill={fill} sw={STROKE} shadow={false} />
      <rect x={-W / 2 + 14} y={-H / 2 + 14} width={W - 28} height={H - 28} rx={18} fill="none" stroke="#ffffff" strokeWidth={5} strokeDasharray="12 9" />
      <Txt x={0} y={4} size={unit ? 96 : 120} fill="#ffffff" weight={900}>{unit ? `${value} ${unit}` : value}</Txt>
    </g>
  );
};

/** A letter (envelope) at screen (x, y), turned `rot`. */
export const Letter: React.FC<{ x: number; y: number; rot?: number; s?: number; o?: number }> = ({ x, y, rot = 0, s = 1, o = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} opacity={o}>
    <rect x={-66} y={-40} width={132} height={88} rx={8} fill={INK} opacity={0.3} transform="translate(6 8)" />
    <rect x={-66} y={-44} width={132} height={88} rx={8} fill="#fffaf0" stroke={INK} strokeWidth={5} />
    <path d="M -66 -44 L 0 8 L 66 -44" fill="none" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <circle cx={0} cy={8} r={13} fill={RED} stroke={INK} strokeWidth={3} />
  </g>
);

/** A navy ship seen from above-side, bow to the right, at (x, y). */
export const Ship: React.FC<{ x: number; y: number; s?: number; t?: number; flip?: boolean }> = ({ x, y, s = 1, t = 0, flip }) => (
  <g transform={`translate(${x} ${y + Math.sin(t / 9) * 3}) scale(${(flip ? -1 : 1) * s} ${s})`}>
    <path d="M -140 0 Q -150 -2 -200 6" stroke="#ffffff" strokeWidth={6} opacity={0.6} fill="none" />
    <path d="M -110 -10 L 100 -10 L 130 -30 L 120 20 L -100 20 Z" fill="#6c7a89" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <Block x={-60} y={-50} w={80} h={40} r={6} fill="#aab4bf" sw={4} shadow={false} />
    <Block x={-30} y={-80} w={30} h={30} r={4} fill="#d2d8de" sw={4} shadow={false} />
    <line x1={-15} y1={-80} x2={-15} y2={-120} stroke={INK} strokeWidth={5} />
    <rect x={-15} y={-120} width={32} height={20} fill="#ff9933" stroke={INK} strokeWidth={3} />
  </g>
);

/** A plane seen from above, nose along +x, at (x, y). */
export const Plane: React.FC<{ x: number; y: number; s?: number; rot?: number }> = ({ x, y, s = 1, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <ellipse cx={10} cy={14} rx={70} ry={14} fill={INK} opacity={0.18} />
    <path d="M -70 0 L 60 -8 Q 80 0 60 8 Z" fill="#dfe6ee" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <path d="M 0 -4 L -30 -70 L -12 -70 L 30 -4 Z M 0 4 L -30 70 L -12 70 L 30 4 Z" fill="#c6d0da" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <path d="M -60 -2 L -80 -30 L -68 -30 L -48 -2 Z M -60 2 L -80 30 L -68 30 L -48 2 Z" fill="#c6d0da" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
  </g>
);

/** A small soldier (screen pixels, feet at x, y), `step` swings the legs. */
export const Soldier: React.FC<{ x: number; y: number; s?: number; step?: number }> = ({ x, y, s = 1, step = 0 }) => {
  const a = Math.sin(step) * 14;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={0} cy={2} rx={22} ry={6} fill={INK} opacity={0.3} />
      <line x1={-4} y1={-34} x2={-4 - a * 0.6} y2={0} stroke={INK} strokeWidth={9} strokeLinecap="round" />
      <line x1={4} y1={-34} x2={4 + a * 0.6} y2={0} stroke={INK} strokeWidth={9} strokeLinecap="round" />
      <rect x={-14} y={-76} width={28} height={46} rx={10} fill="#5f6b3a" stroke={INK} strokeWidth={4} />
      <circle cx={0} cy={-90} r={14} fill="#c98b5e" stroke={INK} strokeWidth={4} />
      <path d="M -17 -92 Q 0 -114 17 -92 Z" fill="#4d5730" stroke={INK} strokeWidth={4} />
    </g>
  );
};

/** A hanging board on a post, its foot at screen (x, y); `k` drops it, `swing` rocks it. */
export const Board: React.FC<{ x: number; y: number; k: number; t: number; text: string; swing?: number; fill?: string; o?: number }> = ({ x, y, k, t, text, swing = 0, fill = "#5a6170", o = 1 }) => {
  if (k <= 0 || o <= 0) return null;
  const W = Math.max(220, text.length * 34 + 80), H = 104, drop = (1 - Math.min(1, k)) * -300;
  const rot = Math.sin(t / 6) * 6 * swing + Math.sin(t / 17) * 1.2;
  return (
    <g transform={`translate(${clampX(x, W / 2)} ${y + drop})`} opacity={Math.min(1, k * 2) * o}>
      <ellipse cx={0} cy={4} rx={36} ry={10} fill={INK} opacity={0.3} />
      <line x1={0} y1={0} x2={0} y2={-200} stroke={INK} strokeWidth={14} strokeLinecap="round" />
      <line x1={0} y1={0} x2={0} y2={-200} stroke="#8a6a45" strokeWidth={7} strokeLinecap="round" />
      <g transform={`translate(0 ${-200}) rotate(${rot})`}>
        <rect x={-W / 2 + 8} y={-H + 10} width={W} height={H} rx={16} fill={INK} opacity={0.35} />
        <Block x={-W / 2} y={-H} w={W} h={H} r={16} fill={fill} sw={STROKE} shadow={false} />
        <Txt x={0} y={-H / 2 + 2} size={54} fill="#ffffff" weight={800}>{text}</Txt>
      </g>
    </g>
  );
};

/** An hourglass (middle at x, y): `k` drops it, `run` 0..1 moves the sand down. */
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

/** A clock face (middle at x, y): `k` drops it, `spin` 0..1 turns the long hand round once. */
export const Clock: React.FC<{ x: number; y: number; k: number; spin: number; s?: number }> = ({ x, y, k, spin, s = 1 }) => {
  if (k <= 0) return null;
  const a = spin * 360, drop = (1 - Math.min(1, k)) * -300;
  return (
    <g transform={`translate(${x} ${y + drop}) scale(${s})`} opacity={Math.min(1, k * 2)}>
      <circle cx={8} cy={12} r={110} fill={INK} opacity={0.35} />
      <circle cx={0} cy={0} r={110} fill="#fffaf0" stroke={INK} strokeWidth={STROKE + 2} />
      {Array.from({ length: 12 }, (_, i) => {
        const r = (i / 12) * Math.PI * 2;
        return <line key={i} x1={Math.sin(r) * 84} y1={-Math.cos(r) * 84} x2={Math.sin(r) * 98} y2={-Math.cos(r) * 98} stroke={INK} strokeWidth={i % 3 === 0 ? 8 : 4} />;
      })}
      <line x1={0} y1={0} x2={0} y2={-52} stroke={INK} strokeWidth={10} strokeLinecap="round" transform={`rotate(${a / 12 + 60})`} />
      <line x1={0} y1={0} x2={0} y2={-82} stroke={RED} strokeWidth={7} strokeLinecap="round" transform={`rotate(${a})`} />
      <circle cx={0} cy={0} r={10} fill={INK} />
    </g>
  );
};

/** A scroll unrolling to the left from (x, y): `k` 0..1 unrolls it to `len` px; `fall` drops the cut piece. */
export const Scroll: React.FC<{ x: number; y: number; k: number; len: number; fall?: number; t: number }> = ({ x, y, k, len, fall = 0, t }) => {
  if (k <= 0) return null;
  const L = len * Math.max(0, Math.min(1, k)), H = 120, f = Math.max(0, Math.min(1, fall));
  return (
    <g transform={`translate(${x} ${y + f * 900}) rotate(${f * 25})`} opacity={1 - f * 0.8}>
      <rect x={-L + 8} y={-H / 2 + 12} width={L} height={H} fill={INK} opacity={0.3} />
      <rect x={-L} y={-H / 2} width={L} height={H} fill="#f6e7c1" stroke={INK} strokeWidth={5} />
      {Array.from({ length: Math.floor(L / 46) }, (_, i) => (
        <line key={i} x1={-i * 46 - 20} y1={-H / 2 + 22} x2={-i * 46 - 20} y2={H / 2 - 22} stroke="#c9a66b" strokeWidth={i % 5 === 0 ? 7 : 3} opacity={0.8} />
      ))}
      <rect x={-L - 22} y={-H / 2 - 16} width={30} height={H + 32} rx={14} fill="#b07a3a" stroke={INK} strokeWidth={5} transform={`rotate(${Math.sin(t / 8) * 2} ${-L} 0)`} />
      <rect x={-14} y={-H / 2 - 16} width={30} height={H + 32} rx={14} fill="#b07a3a" stroke={INK} strokeWidth={5} />
    </g>
  );
};

/** Scissors at (x, y): `snip` 0..1 closes the blades. */
export const Scissors: React.FC<{ x: number; y: number; k: number; snip: number; s?: number }> = ({ x, y, k, snip, s = 1 }) => {
  if (k <= 0) return null;
  const a = 26 * (1 - Math.max(0, Math.min(1, snip)));
  return (
    <g transform={`translate(${x} ${y}) scale(${s * Math.min(1, k)}) rotate(90)`}>
      <g transform={`rotate(${-a})`}><path d="M 0 0 L 150 -10 L 150 4 Z" fill="#d7dde3" stroke={INK} strokeWidth={5} /><circle cx={-50} cy={-22} r={28} fill="none" stroke={RED} strokeWidth={14} /></g>
      <g transform={`rotate(${a})`}><path d="M 0 0 L 150 10 L 150 -4 Z" fill="#c4cbd2" stroke={INK} strokeWidth={5} /><circle cx={-50} cy={22} r={28} fill="none" stroke={RED} strokeWidth={14} /></g>
      <circle cx={0} cy={0} r={9} fill={INK} />
    </g>
  );
};

/** A white Goan church with a bell tower, its foot at (x, y); `k` raises it. */
export const Church: React.FC<{ x: number; y: number; k: number; s?: number }> = ({ x, y, k, s = 1 }) => {
  if (k <= 0) return null;
  const q = Math.min(1, k);
  return (
    <g transform={`translate(${x} ${y}) scale(${s} ${s * q})`}>
      <ellipse cx={0} cy={4} rx={150} ry={16} fill={INK} opacity={0.3} />
      <Block x={-120} y={-200} w={240} h={200} r={4} fill="#fbf8f0" sw={STROKE} shadow={false} />
      <path d="M -130 -200 L 0 -280 L 130 -200 Z" fill="#fbf8f0" stroke={INK} strokeWidth={STROKE} strokeLinejoin="round" />
      <Block x={-34} y={-90} w={68} h={90} r={30} fill="#7a4b2a" sw={5} shadow={false} />
      <circle cx={0} cy={-150} r={24} fill="#9cc7e0" stroke={INK} strokeWidth={5} />
      <Block x={120} y={-300} w={80} h={300} r={4} fill="#f3efe4" sw={STROKE} shadow={false} />
      <path d="M 112 -300 L 160 -350 L 208 -300 Z" fill={RED} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <circle cx={160} cy={-250} r={16} fill="#f2b134" stroke={INK} strokeWidth={4} />
      <line x1={0} y1={-280} x2={0} y2={-330} stroke={INK} strokeWidth={8} />
      <line x1={-18} y1={-312} x2={18} y2={-312} stroke={INK} strokeWidth={8} />
    </g>
  );
};

/** A palm tree, foot at (x, y), swaying with t. */
export const Palm: React.FC<{ x: number; y: number; k: number; t: number; s?: number }> = ({ x, y, k, t, s = 1 }) => {
  if (k <= 0) return null;
  const sw = Math.sin(t / 14) * 5;
  return (
    <g transform={`translate(${x} ${y}) scale(${s * Math.min(1, k)})`}>
      <path d="M 0 0 Q 18 -90 6 -180" stroke="#8a6a45" strokeWidth={18} fill="none" strokeLinecap="round" />
      <g transform={`translate(6 -180) rotate(${sw})`}>
        {[-150, -110, -60, -20, 25].map((a, i) => (
          <path key={i} d="M 0 0 Q 50 -30 110 10" fill="none" stroke="#2f8a4a" strokeWidth={16} strokeLinecap="round" transform={`rotate(${a + 60})`} />
        ))}
      </g>
    </g>
  );
};

export default MapView;
