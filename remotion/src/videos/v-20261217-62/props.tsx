// Shared pieces for "Himachal ya UP: Army ka asli jawan state kaun? (Har State Ka #3)" (every_state, versus).
// Device: India's official map (flat/india.tsx IndiaMap) with Himachal Pradesh and Uttar Pradesh made on screen,
// jawans as helmets marching out of each state, crowds as people dots, "one jawan for every N people" as a row of
// people with one helmet, and two village lanes. Every figure comes from params.fig.
import React from "react";
import { Block, INK, STROKE, Txt, rng } from "../../flat/kit";
import { Char, type FaceKind } from "../../flat/cast";
import { groupIndian } from "../../fmt/inr";
import { IndiaMap, frameOf, lerpFrame, type StateFx } from "../../flat/india";

export { lerpFrame, frameOf };
export const HP = "Himachal Pradesh", UP = "Uttar Pradesh";
export const GREEN = "#2fa86a", SAFF = "#f08a3c", GOLD = "#ffd84a", OLIVE = "#55703a", NIGHT = "#13261c";
export const W = 1080, H = 1920;

export const F = {
  both: frameOf([HP, UP], W, H, 150),
  north: frameOf([HP, UP, "Punjab", "Uttarakhand"], W, H, 120),
  up: frameOf([UP], W, H, 200),
  hp: frameOf([HP], W, H, 260),
  india: frameOf(["India"], W, H, 70),
};

export const Map: React.FC<{ frame: { center: [number, number]; scale: number }; states?: Record<string, StateFx>; children?: React.ReactNode }> = ({ frame, states = {}, children }) => (
  <IndiaMap w={W} h={H} frame={frame} states={states} dim={0.45}>{children}</IndiaMap>
);

/** An Army helmet (olive dome, brim, a net band) at (x, y), `s` px wide. */
export const Helmet: React.FC<{ x: number; y: number; s: number; k?: number; rot?: number; color?: string; shadow?: boolean }> = ({ x, y, s, k = 1, rot = 0, color = OLIVE, shadow = true }) => {
  if (k <= 0) return null;
  const q = Math.min(1, k);
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${(s / 100) * q})`}>
      {shadow ? <ellipse cx={4} cy={30} rx={56} ry={12} fill={INK} opacity={0.3} /> : null}
      <path d="M -46 18 Q -46 -44 0 -46 Q 46 -44 46 18 Z" fill={color} stroke={INK} strokeWidth={6} />
      <path d="M -36 -10 Q 0 -22 36 -10" fill="none" stroke="#3b4f27" strokeWidth={6} strokeDasharray="6 5" />
      <path d="M -58 18 Q 0 28 58 18 L 54 26 Q 0 36 -54 26 Z" fill="#43592c" stroke={INK} strokeWidth={5} />
    </g>
  );
};

/** A column of helmets marching from (x0, y0) toward (x1, y1): `n` helmets, `k` 0 -> 1 how far the column has come. */
export const March: React.FC<{ x0: number; y0: number; x1: number; y1: number; n: number; k: number; t: number; s?: number; color?: string }> = ({ x0, y0, x1, y1, n, k, t, s = 54, color }) => {
  if (k <= 0) return null;
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const q = Math.min(1, Math.max(0, k * 1.4 - (i / n) * 0.4));
        if (q <= 0) return null;
        const f = i / Math.max(1, n - 1);
        const x = x0 + (x1 - x0) * f * q, y = y0 + (y1 - y0) * f * q + Math.abs(Math.sin(t / 4 + i)) * -6;
        return <Helmet key={i} x={x} y={y} s={s} k={Math.min(1, q * 3)} color={color} />;
      })}
    </g>
  );
};

/** People dots scattered in a box, `n` of them, `k` 0 -> 1 how many have arrived. */
export const Crowd: React.FC<{ x: number; y: number; w: number; h: number; n: number; k: number; t: number; color: string; seed: string; r?: number; jostle?: number }> = ({ x, y, w, h, n, k, t, color, seed, r = 9, jostle = 0 }) => {
  if (k <= 0) return null;
  const R = rng(seed);
  const pts = Array.from({ length: n }, () => [x + R() * w, y + R() * h] as [number, number]);
  return (
    <g data-probe="skip">
      {pts.map(([px, py], i) => {
        const s = Math.max(0, Math.min(1, k * 1.5 - (i / n) * 0.5));
        return s > 0 ? (
          <g key={i} transform={`translate(${px + jostle * 3 * Math.sin(t * 1.3 + i)} ${py + Math.sin(t / 8 + i) * 1.5}) scale(${s})`}>
            <rect x={-r * 0.95} y={-r * 0.1} width={r * 1.9} height={r * 1.7} rx={r * 0.8} fill={color} stroke={INK} strokeWidth={2.5} />
            <circle cy={-r * 0.75} r={r * 0.62} fill="#e8b98a" stroke={INK} strokeWidth={2.5} />
          </g>
        ) : null;
      })}
    </g>
  );
};

/** A board on a post with a big figure and a caption under it. */
export const Board: React.FC<{ x: number; y: number; k: number; value: string; caption: string; fill?: string; rot?: number }> = ({ x, y, k, value, caption, fill = GOLD, rot = -3 }) => {
  if (k <= 0) return null;
  const Wd = 520, Hd = 230, drop = (1 - Math.min(1, k)) * -260;
  return (
    <g transform={`translate(${x} ${y + drop}) rotate(${rot})`} opacity={Math.min(1, k * 2)}>
      <rect x={-12} y={Hd / 2 - 10} width={24} height={200} fill="#6b4a2a" stroke={INK} strokeWidth={5} />
      <rect x={-Wd / 2 + 10} y={-Hd / 2 + 12} width={Wd} height={Hd} rx={26} fill={INK} opacity={0.35} />
      <Block x={-Wd / 2} y={-Hd / 2} w={Wd} h={Hd} r={26} fill={fill} sw={STROKE} shadow={false} />
      <Txt x={0} y={-22} size={96} fill={INK} weight={900}>{value}</Txt>
      <Txt x={0} y={64} size={48} fill={INK} weight={800}>{caption}</Txt>
    </g>
  );
};

/** A pill tag. */
export const Tag: React.FC<{ x: number; y: number; k: number; text: string; bg?: string; fg?: string; size?: number }> = ({ x, y, k, text, bg = "#ffffff", fg = INK, size = 54 }) => {
  if (k <= 0) return null;
  const Wd = text.length * size * 0.62 + 80, Hd = size * 1.6;
  const cx = Math.min(Math.max(x, Wd / 2 + 40), W - 150 - Wd / 2);
  return (
    <g transform={`translate(${cx} ${y}) scale(${Math.min(1, k)})`}>
      <rect x={-Wd / 2 + 6} y={-Hd / 2 + 8} width={Wd} height={Hd} rx={Hd / 2} fill={INK} opacity={0.35} />
      <Block x={-Wd / 2} y={-Hd / 2} w={Wd} h={Hd} r={Hd / 2} fill={bg} sw={STROKE} shadow={false} />
      <Txt x={0} y={2} size={size} fill={fg} weight={800}>{text}</Txt>
    </g>
  );
};

export const Badge: React.FC<{ x: number; y: number; k: number; t: number; mark?: string; fill?: string }> = ({ x, y, k, t, mark = "?", fill = "#2a9d8f" }) => {
  if (k <= 0) return null;
  const s = Math.min(1, k) * (1 + 0.04 * Math.sin(t / 8));
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle cx={8} cy={12} r={80} fill={INK} opacity={0.35} />
      <circle cx={0} cy={0} r={80} fill={fill} stroke={INK} strokeWidth={STROKE + 2} />
      <Txt x={0} y={8} size={110} fill="#ffffff" weight={900}>{mark}</Txt>
    </g>
  );
};

/** A row of little people, one of them (index `jawan`) wearing a helmet: "one jawan for every N people". */
export const PeopleRow: React.FC<{ x: number; y: number; n: number; k: number; t: number; gap?: number; color: string; jawan?: number; hk?: number }> = ({ x, y, n, k, t, gap = 64, color, jawan = -1, hk = 0 }) => (
  <g>
    {Array.from({ length: n }, (_, i) => {
      const s = Math.max(0, Math.min(1, k * n * 0.5 - i * 0.5));
      if (s <= 0) return null;
      const px = x + i * gap, py = y + Math.sin(t / 9 + i) * 2;
      return (
        <g key={i} transform={`translate(${px} ${py}) scale(${s})`}>
          <rect x={-16} y={-10} width={32} height={58} rx={14} fill={color} stroke={INK} strokeWidth={4} />
          <circle cx={0} cy={-30} r={18} fill="#e8b98a" stroke={INK} strokeWidth={4} />
          {i === jawan && hk > 0 ? <Helmet x={0} y={-40} s={52} k={hk} /> : null}
        </g>
      );
    })}
  </g>
);

export default Map;

export const HP_AT: [number, number] = [77.2, 31.9];
export const UP_AT: [number, number] = [80.6, 27.0];
import { useAt } from "../../flat/map";
/** Children placed at a map point in screen pixels. */
export const OnMap: React.FC<{ at: [number, number]; children: (x: number, y: number) => React.ReactNode }> = ({ at, children }) => {
  const xy = useAt()(at);
  if (!xy) return null;
  return <>{children(xy[0], xy[1])}</>;
};

/** A Uttar Pradesh plains scene: wheat fields to a low horizon, a road running away, a sun. `pan` shifts it left. */
export const Plains: React.FC<{ t: number; pan?: number; children?: React.ReactNode }> = ({ t, pan = 0, children }) => (
  <g>
    <rect x={-200} y={-200} width={1480} height={900} fill="#f6d79a" />
    <circle cx={820} cy={330} r={90} fill="#ffcf5a" stroke={INK} strokeWidth={6} />
    <rect x={-200} y={700} width={1480} height={1400} fill="#d9b458" />
    {Array.from({ length: 14 }, (_, i) => <path key={i} data-probe="skip" d={`M ${-200 + i * 110 - pan * 0.3} ${760 + (i % 3) * 30} q 40 -24 80 0`} fill="none" stroke="#b8923a" strokeWidth={6} />)}
    <path d="M 420 700 L 660 700 L 1100 1950 L -20 1950 Z" fill="#a89a86" stroke={INK} strokeWidth={5} />
    <g transform={`translate(${-pan} 0)`}>{children}</g>
    <path data-probe="skip" d={`M 0 ${690 + 4 * Math.sin(t / 30)} L 1080 ${690 + 4 * Math.sin(t / 30)}`} stroke={INK} strokeWidth={4} opacity={0.4} />
  </g>
);

/** A Himachal hill scene: snowy peaks, terraced green slopes, a winding path. */
export const Hills: React.FC<{ t: number; children?: React.ReactNode }> = ({ t, children }) => (
  <g>
    <rect x={-200} y={-200} width={1480} height={1100} fill="#bfe3f5" />
    <path d="M -100 820 L 180 330 L 360 620 L 560 240 L 780 600 L 960 360 L 1220 820 Z" fill="#7e8fa3" stroke={INK} strokeWidth={6} />
    <path d="M 120 435 L 180 330 L 240 430 Z M 500 345 L 560 240 L 620 350 Z M 905 450 L 960 360 L 1015 455 Z" fill="#ffffff" />
    <rect x={-200} y={800} width={1480} height={1300} fill="#5aa05a" />
    {Array.from({ length: 6 }, (_, i) => <path key={i} d={`M -200 ${880 + i * 150} Q 540 ${840 + i * 150 + 20 * Math.sin(t / 40 + i)} 1280 ${880 + i * 150}`} fill="none" stroke="#3f7f3f" strokeWidth={8} />)}
    {children}
  </g>
);

// ------------------------------------------------------------------ people with faces

const SKINS = ["#c98652", "#b8743f", "#d9a06a", "#a8683a", "#e0b07e"];
const TOPS = ["#e07a2e", "#2b6cb0", "#c0392b", "#8e44ad", "#16a085", "#d4a017", "#7f8c8d", "#e84393"];
const HAIRS = ["side", "spiky", "bun", "long", "bald"] as const;

/** A villager with a face (feet at x, y; about 2.8 s tall): rises in on `k`, sways or walks (`walk` 0..1). */
export const Person: React.FC<{ x: number; y: number; s: number; k?: number; t: number; seed: number; walk?: number; face?: FaceKind; look?: [number, number]; top?: string }> = ({ x, y, s, k = 1, t, seed, walk = 0, face = "neutral", look, top }) => {
  if (k <= 0) return null;
  const q = Math.min(1.08, k);
  const ph = t / 4.2 + seed * 1.7;
  const bob = -Math.abs(Math.sin(ph)) * 0.07 * s * walk + Math.sin(t / 22 + seed) * 0.02 * s;
  const sw = 26 * walk * Math.sin(ph);
  return (
    <g transform={`translate(${x} ${y + bob}) scale(${q}) translate(${-x} ${-y})`}>
      <ellipse cx={x} cy={y + 2} rx={0.5 * s} ry={0.1 * s} fill={INK} opacity={0.22} />
      <Char x={x} y={y} s={s} skin={SKINS[seed % SKINS.length]} top={top ?? TOPS[seed % TOPS.length]} outfit={seed % 3 === 0 ? "kurta" : "shirt"}
        hair={HAIRS[seed % HAIRS.length]} face={face} look={look ?? [Math.sin(seed) * 0.4, 0]} armL={[12 + sw, 10]} armR={[12 - sw, 10]} blink={(Math.floor(t + seed * 13) % 97) < 3} />
    </g>
  );
};

/** A jawan: olive uniform, a face, his helmet on (`hk` drops it on); `salute` 0..1 brings the right hand to the brow. */
export const Jawan: React.FC<{ x: number; y: number; s: number; k?: number; t: number; seed?: number; hk?: number; salute?: number; face?: FaceKind; look?: [number, number]; march?: number }> = ({ x, y, s, k = 1, t, seed = 0, hk = 1, salute = 0, face = "neutral", look = [0, 0], march = 0 }) => {
  if (k <= 0) return null;
  const q = Math.min(1.08, k);
  const ph = t / 3.6 + seed * 0.9;
  const bob = -Math.abs(Math.sin(ph)) * 0.06 * s * march;
  const sw = 22 * march * Math.sin(ph);
  const sa = Math.max(0, Math.min(1, salute));
  const armR: [number, number] = [12 - sw + (120 - 12) * sa, 10 + (232 - 10) * sa];
  const hy = y - 2.3 * s - 0.36 * s;
  return (
    <g transform={`translate(${x} ${y + bob}) scale(${q}) translate(${-x} ${-y})`}>
      <ellipse cx={x} cy={y + 2} rx={0.55 * s} ry={0.11 * s} fill={INK} opacity={0.25} />
      <Char x={x} y={y} s={s} skin={SKINS[seed % SKINS.length]} top="#5d6e3b" pants="#4b5a2f" shoes="#2a2418" outfit="shirt" hair="cap" hat="#4b5a2f"
        moustache={seed % 2 === 0} face={face} look={look} armL={[12 + sw, 10]} armR={armR} blink={(Math.floor(t + seed * 11) % 89) < 3} />
      <Helmet x={x} y={hy - (1 - Math.min(1, hk)) * 3 * s} s={1.28 * s} k={hk > 0 ? 1 : 0} shadow={false} />
    </g>
  );
};

/** A medal on a striped V ribbon hanging from (x, y) and swinging by `ang` degrees; `k` grows it in. */
export const Medal: React.FC<{ x: number; y: number; r: number; k: number; ang: number; ribbon?: [string, string, string]; star?: boolean }> = ({ x, y, r, k, ang, ribbon = ["#ff9933", "#ffffff", "#138808"], star = true }) => {
  if (k <= 0) return null;
  const L = r * 2.1;
  const pts5 = Array.from({ length: 10 }, (_, i) => {
    const a = (i * Math.PI) / 5 - Math.PI / 2, rr = i % 2 ? r * 0.3 : r * 0.66;
    return `${Math.cos(a) * rr},${L + Math.sin(a) * rr}`;
  }).join(" ");
  return (
    <g transform={`translate(${x} ${y}) rotate(${ang}) scale(${Math.min(1.1, k)})`}>
      {[-1, 1].map((sd) => (
        <g key={sd}>
          <path d={`M ${sd * r * 0.95} 0 L ${sd * r * 0.95 - sd * r * 0.55} 0 L ${sd * 0.05 * r} ${L - r * 0.6} L ${sd * 0.6 * r} ${L - r * 0.75} Z`} fill={ribbon[0]} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
          <path d={`M ${sd * r * 0.8} 0 L ${sd * r * 0.58} 0 L ${sd * 0.2 * r} ${L - r * 0.65} L ${sd * 0.4 * r} ${L - r * 0.7} Z`} fill={ribbon[1]} />
          <path d={`M ${sd * r * 0.55} 0 L ${sd * r * 0.42} 0 L ${sd * 0.26 * r} ${L - r * 0.67} L ${sd * 0.34 * r} ${L - r * 0.69} Z`} fill={ribbon[2]} />
        </g>
      ))}
      <rect x={-r * 1.05} y={-r * 0.22} width={r * 2.1} height={r * 0.34} rx={r * 0.1} fill="#c99a2e" stroke={INK} strokeWidth={5} />
      <circle cx={6} cy={L + 8} r={r} fill={INK} opacity={0.3} />
      <circle cx={0} cy={L} r={r} fill={GOLD} stroke={INK} strokeWidth={7} />
      <circle cx={0} cy={L} r={r * 0.82} fill="#f2c230" stroke="#b8860b" strokeWidth={5} />
      {star ? <polygon points={pts5} fill="#fff3b0" stroke="#b8860b" strokeWidth={4} strokeLinejoin="round" /> : null}
      <path d={`M ${-r * 0.55} ${L - r * 0.5} A ${r * 0.75} ${r * 0.75} 0 0 1 ${r * 0.2} ${L - r * 0.72}`} fill="none" stroke="#ffffff" strokeWidth={6} opacity={0.55} strokeLinecap="round" />
    </g>
  );
};

/** A damped pendulum swing (degrees) for a thing hung at frame `f0`. */
export const swing = (t: number, f0: number, amp = 26, period = 26, decay = 40): number =>
  t < f0 ? 0 : amp * Math.exp(-(t - f0) / decay) * Math.sin(((t - f0) / period) * Math.PI * 2) + 2 * Math.sin(t / 30);

/** UP's plains in perspective: a sky with a warm sun, wheat fields with rows running to the horizon, trees on it. */
export const Plains2: React.FC<{ t: number; horizon?: number; children?: React.ReactNode }> = ({ t, horizon = 700, children }) => {
  const hz = horizon;
  const R = rng("plains2");
  return (
    <g>
      <defs>
        <linearGradient id="pl2sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffd9a0" /><stop offset="1" stopColor="#fff0c9" /></linearGradient>
        <linearGradient id="pl2field" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#d8b24f" /><stop offset="1" stopColor="#c8962e" /></linearGradient>
      </defs>
      <rect x={-300} y={-300} width={1680} height={hz + 300} fill="url(#pl2sky)" />
      <g transform={`translate(830 ${hz - 330}) rotate(${t * 0.25})`} data-probe="skip">
        {Array.from({ length: 12 }, (_, i) => <rect key={i} x={-6} y={-190} width={12} height={60} rx={6} fill="#ffb547" opacity={0.6} transform={`rotate(${i * 30})`} />)}
      </g>
      <circle cx={830} cy={hz - 330} r={95} fill="#ffcf5a" stroke={INK} strokeWidth={6} />
      {Array.from({ length: 9 }, (_, i) => {
        const x = -120 + i * 160 + R() * 60, s = 0.7 + R() * 0.5;
        return (
          <g key={i} transform={`translate(${x} ${hz}) scale(${s})`} data-probe="skip">
            <rect x={-6} y={-60} width={12} height={60} fill="#6b4a2a" stroke={INK} strokeWidth={3} />
            <ellipse cx={Math.sin(t / 40 + i) * 2} cy={-80} rx={42} ry={34} fill="#5b8c3a" stroke={INK} strokeWidth={4} />
          </g>
        );
      })}
      <rect x={-300} y={hz} width={1680} height={1700} fill="url(#pl2field)" />
      {Array.from({ length: 22 }, (_, i) => {
        const xb = -900 + i * 140;
        return <line key={i} data-probe="skip" x1={540 + (xb - 540) * 0.02} y1={hz} x2={xb} y2={2100} stroke="#a87e25" strokeWidth={5} opacity={0.55} />;
      })}
      {Array.from({ length: 26 }, (_, i) => {
        const z = 1 + i * 1.2, y = hz + 900 / z;
        return <path key={i} data-probe="skip" d={`M -300 ${y} Q 540 ${y - 6 + 3 * Math.sin(t / 20 + i)} 1380 ${y}`} fill="none" stroke="#e8c76a" strokeWidth={Math.max(2, 10 / z)} opacity={0.6} />;
      })}
      <path d={`M 525 ${hz} L 555 ${hz} L 1160 2100 L -80 2100 Z`} fill="#b8a78e" stroke={INK} strokeWidth={5} />
      <path d={`M 540 ${hz} L 540 2100`} stroke="#fff6e0" strokeWidth={8} strokeDasharray="40 50" opacity={0.6} />
      {children}
    </g>
  );
};

/** Himachal's hills in layers: far snowy range, near green ridges with pines, terraces, a winding path to a village. */
export const Hills2: React.FC<{ t: number; children?: React.ReactNode; path: (u: number) => [number, number, number] }> = ({ t, children, path }) => {
  const R = rng("hills2");
  const pathD = Array.from({ length: 41 }, (_, i) => { const [x, y] = path(i / 40); return `${i ? "L" : "M"} ${x} ${y}`; }).join(" ");
  const edge = (side: 1 | -1) => Array.from({ length: 41 }, (_, i) => { const [x, y, s] = path(i / 40); return `${i ? "L" : "M"} ${x + side * 120 * s} ${y}`; }).join(" ");
  return (
    <g>
      <defs>
        <linearGradient id="hl2sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8ecdf0" /><stop offset="1" stopColor="#dff2fb" /></linearGradient>
      </defs>
      <rect x={-300} y={-300} width={1680} height={1400} fill="url(#hl2sky)" />
      {[0, 1, 2].map((i) => <ellipse key={i} data-probe="skip" cx={((150 + i * 380 + t * (0.6 + i * 0.2)) % 1500) - 200} cy={170 + i * 70} rx={110} ry={34} fill="#ffffff" opacity={0.85} />)}
      <path d="M -300 760 L -60 380 L 120 560 L 330 250 L 520 520 L 700 300 L 880 500 L 1060 330 L 1380 760 Z" fill="#8a9bb3" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <path d="M -120 470 L -60 380 L 0 470 L -30 450 Z M 260 350 L 330 250 L 400 345 L 360 330 L 330 360 L 300 330 Z M 640 385 L 700 300 L 760 385 L 725 370 L 700 395 L 675 370 Z M 995 420 L 1060 330 L 1125 425 L 1090 405 L 1060 430 L 1030 405 Z" fill="#ffffff" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      <path d="M -300 900 Q 150 600 520 760 Q 860 900 1380 640 L 1380 2200 L -300 2200 Z" fill="#6fb35d" stroke={INK} strokeWidth={6} />
      {Array.from({ length: 9 }, (_, i) => <path key={i} data-probe="skip" d={`M -300 ${960 + i * 120} Q 540 ${860 + i * 132} 1380 ${780 + i * 125}`} fill="none" stroke="#4f9443" strokeWidth={7} opacity={0.7} />)}
      {Array.from({ length: 16 }, (_, i) => {
        const x = -100 + R() * 1280, y = 760 + R() * 300, s = 0.6 + R() * 0.6, sway = Math.sin(t / 30 + i) * 2;
        return (
          <g key={i} transform={`translate(${x} ${y}) scale(${s}) rotate(${sway})`} data-probe="skip">
            <rect x={-5} y={-20} width={10} height={24} fill="#5b3b22" />
            <path d="M 0 -110 L 34 -50 L 18 -50 L 44 -10 L -44 -10 L -18 -50 L -34 -50 Z" fill="#2f6b3a" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
          </g>
        );
      })}
      {[[760, 830], [840, 815], [905, 840]].map(([x, y], i) => (
        <g key={i} transform={`translate(${x} ${y}) scale(0.55)`}>
          <rect x={-50} y={-60} width={100} height={70} fill="#f3e3c3" stroke={INK} strokeWidth={5} />
          <path d="M -64 -58 L 0 -110 L 64 -58 Z" fill="#8a5a3a" stroke={INK} strokeWidth={5} />
          <rect x={-14} y={-30} width={28} height={40} fill="#6b4a2a" />
        </g>
      ))}
      <path d={`${edge(-1)} ${edge(1).replace(/^M/, "M")}`} fill="none" />
      <path d={pathD} fill="none" stroke="#c9b38a" strokeWidth={1} />
      {Array.from({ length: 40 }, (_, i) => {
        const [x0, y0, s0] = path(i / 40), [x1, y1, s1] = path((i + 1) / 40);
        return <path key={i} d={`M ${x0 - 120 * s0} ${y0} L ${x0 + 120 * s0} ${y0} L ${x1 + 120 * s1} ${y1} L ${x1 - 120 * s1} ${y1} Z`} fill="#d8c39a" stroke="#d8c39a" strokeWidth={2} />;
      })}
      <path d={edge(-1)} fill="none" stroke={INK} strokeWidth={4} opacity={0.6} />
      <path d={edge(1)} fill="none" stroke={INK} strokeWidth={4} opacity={0.6} />
      {children}
    </g>
  );
};

/** Roll a code-computed figure up in Indian grouping ("1,44,317"), landing on the figure exactly as given. */
export function rollIN(final: string, k: number): string {
  if (k >= 1) return final;
  const mm = final.match(/(\d[\d,]*)/);
  if (!mm || mm.index === undefined) return final;
  const v = Math.round(parseInt(mm[1]!.replace(/,/g, ""), 10) * Math.max(0, k));
  return final.slice(0, mm.index) + groupIndian(v) + final.slice(mm.index + mm[1]!.length);
}

/** India's tricolour on a pole (foot at x, y), waving: the cloth ripples in a travelling wave; `k` raises it. */
export const Flag: React.FC<{ x: number; y: number; h: number; k: number; t: number }> = ({ x, y, h, k, t }) => {
  if (k <= 0) return null;
  const fw = h * 0.55, fh = fw * 0.66, top = y - h + (1 - Math.min(1, k)) * h * 0.6;
  const band = (i: number) => {
    const N = 12, pts: string[] = [], back: string[] = [];
    for (let j = 0; j <= N; j++) {
      const u = j / N, wv = Math.sin(t / 5 - u * 5) * fh * 0.09 * u;
      pts.push(`${x + u * fw},${top + (i * fh) / 3 + wv}`);
      back.push(`${x + (1 - u) * fw},${top + ((i + 1) * fh) / 3 + Math.sin(t / 5 - (1 - u) * 5) * fh * 0.09 * (1 - u)}`);
    }
    return `M ${pts.join(" L ")} L ${back.join(" L ")} Z`;
  };
  return (
    <g>
      <rect x={x - 6} y={y - h - 10} width={12} height={h + 10} rx={6} fill="#8a6a43" stroke={INK} strokeWidth={4} />
      <circle cx={x} cy={y - h - 14} r={10} fill={GOLD} stroke={INK} strokeWidth={3} />
      {["#ff9933", "#ffffff", "#138808"].map((c, i) => <path key={i} d={band(i)} fill={c} stroke={INK} strokeWidth={3} strokeLinejoin="round" />)}
      <circle cx={x + fw * 0.5} cy={top + fh * 0.5 + Math.sin(t / 5 - 2.5) * fh * 0.045} r={fh * 0.11} fill="none" stroke="#000080" strokeWidth={3} />
    </g>
  );
};
