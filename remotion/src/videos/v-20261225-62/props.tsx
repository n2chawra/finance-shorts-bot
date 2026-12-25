// Shared pieces for "Japan chhota, phir bhi zyada bheed kiski?" (what_if_swap, shape the-swap-squeeze). Device: a pale
// world map, India's official outline carried whole by flat/india.tsx IndiaShift until Delhi sits on Tokyo, its home left
// as a dashed ghost; Japan dropped at true size into the ghost (flat/momentsMore DropOn); and a two-pan crowd scale that
// stays level under a '?' until the people beat. India is only ever drawn by flat/india.tsx. Every figure on screen comes
// from params.fig; the coordinates below are map positions, never shown.
import React from "react";
import { useCurrentFrame } from "remotion";
import { Block, INK, STROKE, Txt } from "../../flat/kit";
import { Graticule, WorldMap, useAt, useMap, type Fill } from "../../flat/map";
import { IndiaOutline, IndiaShift, indiaOutline, indiaShiftPoint, lerpFrame, northRot } from "../../flat/india";

export { lerpFrame, indiaShiftPoint };
export type LL = [number, number];
export type Frame = { center: LL; scale: number };

export const SAFF = "#f08a3c", GOLD = "#ffd84a", SKY = "#5aa9d6", SEA = "#2f6f9f", NIGHT = "#0d2033", PRT = "#e8453c", GREEN = "#2a9d8f";
export const LON0 = 60;
/** where the hook ends and the flight begins */
/** The hook's frame 0 (and the loop's last): India framed close, Japan hovering just above it. */
export const HOOK0 = { center: [82, 17] as LL, scale: 1050 };
/** Japan's carry (DropOn k) at frame 0: over India, not yet dropped. */
export const HOVER = 0.8;
export const HOOK_END = { center: [92, 6] as LL, scale: 950 };

export const DELHI: LL = [77.21, 28.62];
export const TOKYO: LL = [139.69, 35.69];
/** Delhi on Tokyo: India carried whole to Japan's place. */
export const TO: LL = TOKYO;
export const JPN = "#e8453c";
export const KANYA: LL = [77.54, 8.08];
export const MUMBAI: LL = [72.88, 19.07];
export const GOA: LL = [74.0, 15.4];
export const KERALAM: LL = [76.4, 10.4];

/** Where a home point of India sits once India has slid (k 0 -> 1). */
export const moved = (p: LL, k = 1): LL => indiaShiftPoint(p, DELHI, TO, k);

export const F = {
  both: { center: [108, 27] as LL, scale: 760 },
  bothClose: { center: [110, 28] as LL, scale: 900 },
  home: { center: [80, 22] as LL, scale: 1450 },
  homeWide: { center: [95, 25] as LL, scale: 950 },
  east: { center: [138, 32] as LL, scale: 1050 },
  eastClose: { center: [139, 33] as LL, scale: 1500 },
  mid: { center: [112, 28] as LL, scale: 640 },
};

/** The map: a pale world on a deep-blue sea with soft swell; India only through `children` (IndiaOutline at home
 * when `home` > 0 and IndiaShift for the moved one). */
export const Map: React.FC<{ frame: Frame; colors?: Record<string, Fill>; children?: React.ReactNode; home?: number; homeFill?: Record<string, string> }> = ({ frame, colors = {}, children, home = 1, homeFill = {} }) => {
  const t = useCurrentFrame();
  return (
    <g>
      <rect x={-600} y={-600} width={2280} height={3120} fill={SEA} />
      {Array.from({ length: 150 }, (_, i) => {
        const x = (i * 197) % 1200 - 60 + 12 * Math.sin(t / 25 + i), y = ((i * 131) % 2000) - 40 + 8 * Math.cos(t / 30 + i);
        return <path key={i} data-probe="skip" d={`M ${x} ${y} q 14 -12 28 0 q 14 12 28 0`} fill="none" stroke="#7fb3d9" strokeWidth={5} strokeLinecap="round" opacity={0.35} />;
      })}
      <WorldMap w={1080} h={1920} kind="world" lon0={LON0} center={frame.center} scale={frame.scale} detail="110m" hide={["India"]} land="#d9d2bf" sea="none" colors={colors}>
        <Graticule step={10} color="#ffffff" width={2} k={0.25} />
        {home > 0 ? <IndiaOutline sheet="#f3ead6" fill={homeFill} lines k={home} /> : null}
        {children}
      </WorldMap>
    </g>
  );
};

/** India slid north by `k` (0 home, 1 Delhi on Lisbon's latitude). */
export const Moved: React.FC<{ k: number; lift?: number; ghost?: number; edge?: number; fill?: string; o?: number }> = ({ k, lift = 0, ghost = 0, edge = 0, fill = SAFF, o = 1 }) => (
  <IndiaShift from={DELHI} to={TO} k={k} lift={lift} ghost={ghost} edge={edge} fill={fill} o={o} />
);

/** Children placed at a map point in screen pixels, with the angle north points there. */
export const OnMap: React.FC<{ at: LL; children: (x: number, y: number, north: number) => React.ReactNode }> = ({ at, children }) => {
  const xy = useAt()(at);
  const { proj } = useMap();
  if (!xy) return null;
  return <>{children(xy[0], xy[1], northRot(proj as unknown as (p: LL) => LL | null, at))}</>;
};

/** A straight line across the frame at a map latitude (Natural Earth keeps parallels straight), drawn on with `k`
 * from the left, dashed; `x0` where it starts. */
export const LatLine: React.FC<{ lat: number; k: number; color?: string; width?: number; x0?: number; dash?: boolean }> = ({ lat, k, color = GOLD, width = 10, x0 = -60, dash = true }) => {
  const { proj } = useMap();
  if (k <= 0) return null;
  const a = proj([LON0, lat]);
  if (!a) return null;
  const y = a[1], x1 = x0 + (1160 - x0) * Math.min(1, k);
  return (
    <g data-probe="skip">
      <line x1={x0} y1={y} x2={x1} y2={y} stroke={INK} strokeWidth={width + 6} opacity={0.35} strokeLinecap="round" strokeDasharray={dash ? "34 20" : undefined} />
      <line x1={x0} y1={y} x2={x1} y2={y} stroke={color} strokeWidth={width} strokeLinecap="round" strokeDasharray={dash ? "34 20" : undefined} />
    </g>
  );
};

export const clampX = (x: number, half: number) => Math.min(Math.max(x, half + 40), 1080 - 150 - half);

/** A pill tag with words at (x, y). */
export const Tag: React.FC<{ x: number; y: number; k: number; text: string; bg?: string; fg?: string; size?: number }> = ({ x, y, k, text, bg = GOLD, fg = INK, size = 56 }) => {
  if (k <= 0) return null;
  const W = text.length * size * 0.6 + 80, H = size * 1.6;
  return (
    <g transform={`translate(${clampX(x, W / 2)} ${y}) scale(${Math.min(1, k)})`}>
      <rect x={-W / 2 + 6} y={-H / 2 + 8} width={W} height={H} rx={H / 2} fill={INK} opacity={0.35} />
      <Block x={-W / 2} y={-H / 2} w={W} h={H} r={H / 2} fill={bg} sw={STROKE} shadow={false} />
      <Txt x={0} y={2} size={size} fill={fg} weight={800}>{text}</Txt>
    </g>
  );
};

/** The "काल्पनिक" (hypothetical) tag. */
export const Hypo: React.FC<{ k?: number; t: number; y?: number; x?: number; s?: number }> = ({ k = 1, t, y = 250, x = 560, s = 1 }) => {
  if (k <= 0) return null;
  return (
    <g transform={`translate(${x} ${y}) scale(${s}) rotate(${-3 + Math.sin(t / 20) * 1})`} opacity={Math.min(1, k)}>
      <rect x={-200} y={-52} width={400} height={104} rx={20} fill={NIGHT} opacity={0.75} />
      <rect x={-200} y={-52} width={400} height={104} rx={20} fill="none" stroke={GOLD} strokeWidth={6} strokeDasharray="16 10" />
      <Txt x={0} y={4} size={Math.max(62, 66 / s)} fill={GOLD} weight={900}>काल्पनिक</Txt>
    </g>
  );
};

/** A round badge with a mark ("?") that breathes. */
export const Badge: React.FC<{ x: number; y: number; k: number; t: number; mark?: string; fill?: string; r?: number }> = ({ x, y, k, t, mark = "?", fill = GREEN, r = 80 }) => {
  if (k <= 0) return null;
  const s = Math.min(1, k) * (1 + 0.04 * Math.sin(t / 8));
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle cx={8} cy={12} r={r} fill={INK} opacity={0.35} />
      <circle cx={0} cy={0} r={r} fill={fill} stroke={INK} strokeWidth={STROKE + 2} />
      <Txt x={0} y={r * 0.1} size={r * 1.35} fill="#ffffff" weight={900}>{mark}</Txt>
    </g>
  );
};

/** An arrow that grows from (x, y0) to (x, y1) and bounces; points up when y1 < y0, down otherwise. */
export const VArrow: React.FC<{ x: number; y0: number; y1: number; k: number; t: number; color?: string; width?: number }> = ({ x, y0, y1, k, t, color = GOLD, width = 14 }) => {
  if (k <= 0) return null;
  const kk = Math.min(1, k), dir = y1 < y0 ? -1 : 1, tip = y0 + (y1 - y0) * kk + dir * 6 * Math.sin(t / 6);
  return (
    <g>
      <line x1={x} y1={y0} x2={x} y2={tip} stroke={INK} strokeWidth={width + 8} strokeLinecap="round" opacity={0.5} />
      <line x1={x} y1={y0} x2={x} y2={tip} stroke={color} strokeWidth={width} strokeLinecap="round" />
      <path d={`M ${x - 34} ${tip - dir * 30} L ${x} ${tip + dir * 14} L ${x + 34} ${tip - dir * 30} Z`} fill={color} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    </g>
  );
};

export const smooth = (x: number) => x * x * (3 - 2 * x);
export default Map;


export type Params = { fig?: Record<string, string>; labels?: Record<string, string> };
export const paramsOf = (p: { beat: { params: unknown }; tl?: { beats?: { id: string; params?: unknown }[] } }) => {
  const q = p.beat.params as Params;
  // the country names the scale's pans carry, from the hook's labels when a beat has none of its own
  const hook = ((p.tl?.beats ?? []).find((b) => b.id === "hook")?.params ?? {}) as Params;
  const labels = { ...(hook.labels ?? {}), ...(q.labels ?? {}) };
  return { fig: q.fig ?? {}, labels };
};

/** Crowd dots heaped on a pan (centre x, y top of the pan), `n` of them as `k` goes 0 → 1, each one jostling; `size`
 *  scales every little person (1.5 reads on a phone inside the scale). New people drop in from above as `k` rises. */
export const Crowd: React.FC<{ x: number; y: number; n: number; k: number; t: number; w?: number; color?: string; seed?: number; size?: number }> = ({ x, y, n, k, t, w = 220, color = "#2a2440", seed = 1, size = 1 }) => {
  const kk = Math.max(0, Math.min(1, k));
  const exact = n * kk, shown = Math.ceil(exact);
  const cols = Math.max(4, Math.round(w / (19 * size)));
  return (
    <g data-probe="skip">
      {Array.from({ length: shown }, (_, i) => {
        const a = Math.sin(i * 12.9898 + seed * 78.233) * 43758.5453, r = a - Math.floor(a);
        const row = Math.floor(i / cols), col = i % cols;
        // the newest one is still falling onto the heap
        const fall = i === shown - 1 ? 1 - (exact - Math.floor(exact) || 1) : 0;
        const px = x - w / 2 + (col + 0.5 + (row % 2) * 0.5) * (w / (cols + 0.5)) + 2.5 * size * Math.sin(t / 5 + i);
        const py = y - 12 * size - row * 17 * size + 2 * Math.cos(t / 6 + i * 1.7) - 60 * fall * fall;
        const tone = ["#2a2440", "#3d5a80", "#9b2335", "#2a9d8f", "#e9a23b"][i % 5];
        return (
          <g key={i}>
            <rect x={px - 8 * size} y={py - 2 * size} width={16 * size} height={16 * size} rx={6 * size} fill={i % 3 ? tone : color} stroke={INK} strokeWidth={1.5} />
            <circle cx={px} cy={py - 9 * size} r={7.5 * size} fill={r > 0.5 ? "#f5d3b0" : "#d9a57c"} stroke={INK} strokeWidth={2} />
          </g>
        );
      })}
    </g>
  );
};

/** Where the crowd scale stands in every beat: in the band under the map and above the captions. */
export const SC = { x: 540, y: 1440, s: 0.9 };

/** Japan-sized land blocks: a square of Japan's area (side ~615 km) at a map point, Japan's flag on it, dropping in
 *  with weight as `k` goes 0 → 1 and squashing when it lands. Coordinates only; never a shown figure. */
export const JAPAN_SIDE_KM = 615;
export const JapanBlock: React.FC<{ at: LL; k: number; t: number; tone?: string }> = ({ at, k, t, tone = JPN }) => {
  const { proj } = useMap();
  if (k <= 0) return null;
  const dLat = JAPAN_SIDE_KM / 111.2 / 2, dLon = JAPAN_SIDE_KM / (111.2 * Math.cos((at[1] * Math.PI) / 180)) / 2;
  const c = [[at[0] - dLon, at[1] + dLat], [at[0] + dLon, at[1] + dLat], [at[0] + dLon, at[1] - dLat], [at[0] - dLon, at[1] - dLat]].map((q) => proj(q as LL));
  if (c.some((q) => !q)) return null;
  const pts = c as [number, number][];
  const [p0, p1, p2] = [pts[0]!, pts[1]!, pts[2]!];
  const cx = (p0[0] + p2[0]) / 2, cy = (p0[1] + p2[1]) / 2;
  const kk = Math.min(1, k), fall = 1 - kk, landed = Math.max(0, k - 1);
  const sq = landed > 0 && landed < 0.5 ? 0.12 * Math.sin(landed * Math.PI * 2) : 0;
  const side = Math.abs(p1[0] - p0[0]);
  const d = `M${pts.map((q) => `${q[0]} ${q[1]}`).join(" L")} Z`;
  return (
    <g transform={`translate(${cx} ${cy - 160 * fall * fall}) scale(${1 + sq} ${1 - sq}) translate(${-cx} ${-cy})`} opacity={Math.min(1, kk * 3)}>
      <path d={d} fill={INK} opacity={0.3 * kk} transform={`translate(${6 + 40 * fall} ${8 + 160 * fall * fall})`} />
      <path d={d} fill={tone} stroke={INK} strokeWidth={STROKE} strokeLinejoin="round" />
      <rect x={cx - side * 0.3} y={cy - side * 0.2} width={side * 0.6} height={side * 0.4} rx={4} fill="#ffffff" stroke={INK} strokeWidth={3} />
      <circle cx={cx} cy={cy} r={side * 0.12 * (1 + 0.05 * Math.sin(t / 7 + at[0]))} fill="#bc002d" />
    </g>
  );
};

/** The two-pan crowd scale (its post's foot at x, y): beam tips by `tip` (-1 left down .. 1 right down); left and right
 *  pans carry `left` and `right` (names) and whatever `leftIn` / `rightIn` draw (crowds); a '?' badge on the post (qk). */
export const Scale: React.FC<{ x: number; y: number; tip: number; t: number; k?: number; left: string; right: string; qk?: number; mark?: string;
  leftIn?: (px: number, py: number) => React.ReactNode; rightIn?: (px: number, py: number) => React.ReactNode; s?: number }> = ({ x, y, tip, t, k = 1, left, right, qk = 0, mark = "?", leftIn, rightIn, s = 1 }) => {
  if (k <= 0) return null;
  const ang = 14 * Math.max(-1, Math.min(1, tip)) + 1.2 * Math.sin(t / 14);
  const L = 300, top = y - 520;
  const rad = ang * Math.PI / 180;
  const lx = x - L * Math.cos(rad), ly = top - L * Math.sin(rad), rx = x + L * Math.cos(rad), ry = top + L * Math.sin(rad);
  const pan = (px: number, py: number, name: string, inner?: (a: number, b: number) => React.ReactNode) => (
    <g>
      <line x1={px} y1={py} x2={px - 120} y2={py + 180} stroke="#cfc6b0" strokeWidth={5} />
      <line x1={px} y1={py} x2={px + 120} y2={py + 180} stroke="#cfc6b0" strokeWidth={5} />
      {inner ? inner(px, py + 180) : null}
      <path d={`M${px - 150} ${py + 180} Q${px} ${py + 250} ${px + 150} ${py + 180} Z`} fill="#c9a44c" stroke={INK} strokeWidth={STROKE} />
      <Txt x={px} y={py + 290} size={Math.max(52, 60 / s)} fill="#fffaf0" weight={800} stroke={INK}>{name}</Txt>
    </g>
  );
  return (
    <g transform={`translate(${x} ${y}) scale(${s * Math.min(1, k)}) translate(${-x} ${-y})`} opacity={Math.min(1, k * 2)}>
      <path d={`M${x - 120} ${y} L${x + 120} ${y} L${x + 40} ${y - 40} L${x - 40} ${y - 40} Z`} fill="#8a6a2c" stroke={INK} strokeWidth={STROKE} />
      <rect x={x - 14} y={top} width={28} height={y - 40 - top} fill="#b38a3a" stroke={INK} strokeWidth={5} />
      <line x1={lx} y1={ly} x2={rx} y2={ry} stroke="#b38a3a" strokeWidth={22} strokeLinecap="round" />
      <line x1={lx} y1={ly} x2={rx} y2={ry} stroke={INK} strokeWidth={4} strokeLinecap="round" opacity={0.5} />
      <circle cx={x} cy={top} r={24} fill="#ffd84a" stroke={INK} strokeWidth={5} />
      {pan(lx, ly, left, leftIn)}
      {pan(rx, ry, right, rightIn)}
      {qk > 0 ? <Badge x={x} y={top + 170} k={qk} t={t} mark={mark} r={70} /> : null}
    </g>
  );
};

/** A packed Tokyo commuter train (side view, centre x, y, size `s`): a stainless car with a green stripe, a rounded
 *  cab, doors with faces pressed to the glass and people squeezed shoulder to shoulder; it sways on its bogies and
 *  `k` runs it in from the right, braking with a lean; `squeeze` (0..1) pushes the faces against the glass. */
export const Train: React.FC<{ x: number; y: number; k: number; t: number; s?: number; squeeze?: number }> = ({ x, y, k, t, s = 1, squeeze = 0 }) => {
  if (k <= 0) return null;
  const kk = Math.min(1, k);
  const xx = x + 1300 * (1 - kk) * (1 - kk) + 3 * Math.sin(t / 3);
  const lean = 4 * Math.sin(Math.PI * kk) * (1 - kk) * 3;
  const sway = 2 * Math.sin(t / 4);
  const wins = [-330, -170, 0, 170, 330];
  return (
    <g transform={`translate(${xx} ${y + sway}) scale(${s}) rotate(${-lean})`}>
      <ellipse cx={0} cy={150} rx={470} ry={20} fill={INK} opacity={0.3} />
      <rect x={-480} y={120} width={960} height={14} rx={6} fill="#6b6f78" />
      {/* the car body and its cab nose on the right */}
      <path d="M -440 -130 L 380 -130 Q 470 -130 480 -40 L 480 90 Q 480 112 458 112 L -440 112 Q -460 112 -460 92 L -460 -110 Q -460 -130 -440 -130 Z" fill="#e8ebef" stroke={INK} strokeWidth={STROKE} />
      <rect x={-460} y={52} width={940} height={26} fill="#2f9e5a" />
      <rect x={-460} y={78} width={940} height={8} fill="#1d6b3d" />
      <rect x={-300} y={-170} width={130} height={40} rx={6} fill="#9aa1ab" stroke={INK} strokeWidth={4} />
      <path d="M -235 -170 L -200 -220 L -140 -220" fill="none" stroke={INK} strokeWidth={6} />
      {wins.map((wx, i) => {
        const door = i % 2 === 1;
        const W = door ? 96 : 130;
        return (
          <g key={wx}>
            <rect x={wx - W / 2} y={door ? -112 : -104} width={W} height={door ? 210 : 124} rx={10} fill="#a9d8f2" stroke={INK} strokeWidth={5} />
            {/* the people inside: three rows of heads, packed, pressed to the glass on the squeeze */}
            {[0, 1, 2].map((row) => (door || row < 2) ? Array.from({ length: door ? 3 : 4 }, (_, j) => {
              const n = door ? 3 : 4;
              const fx = wx - W / 2 + (j + 0.5) * (W / n) + 3 * Math.sin(t / 5 + i * 2 + j + row);
              const fy = (door ? -70 : -66) + row * 44 + 3 * Math.sin(t / 4 + i + j * 1.3);
              const r = 19 + 4 * squeeze;
              return (
                <g key={`${row}-${j}`}>
                  <rect x={fx - r} y={fy + r * 0.6} width={r * 2} height={r * 1.4} rx={r * 0.6} fill={["#2a2440", "#3d5a80", "#9b2335", "#5b5b6b"][(i + j + row) % 4]} />
                  <circle cx={fx} cy={fy} r={r} fill={(i + j + row) % 3 ? "#f5d3b0" : "#d9a57c"} stroke={INK} strokeWidth={3} />
                  <circle cx={fx - r * 0.32} cy={fy - 2} r={2.6} fill={INK} /><circle cx={fx + r * 0.32} cy={fy - 2} r={2.6} fill={INK} />
                  <path d={`M ${fx - r * 0.3} ${fy + r * 0.45} q ${r * 0.3} ${-4 + 6 * squeeze} ${r * 0.6} 0`} fill="none" stroke={INK} strokeWidth={2.5} />
                </g>
              );
            }) : null)}
            <rect x={wx - W / 2 + 8} y={(door ? -112 : -104) + 8} width={W * 0.18} height={door ? 190 : 104} rx={4} fill="#ffffff" opacity={0.35} />
          </g>
        );
      })}
      <rect x={420} y={-100} width={46} height={70} rx={10} fill="#a9d8f2" stroke={INK} strokeWidth={4} />
      <circle cx={455} cy={70} r={12} fill="#ffd84a" stroke={INK} strokeWidth={3} />
      {[-340, -240, 240, 340].map((wx) => <circle key={wx} cx={wx} cy={128 + Math.abs(sway) * 0.3} r={30} fill={INK} stroke="#6b6f78" strokeWidth={6} />)}
    </g>
  );
};

/** A figure another beat carries in its params (already filled in from the code's placeholders). */
export const figOf = (p: { tl?: { beats?: { id: string; params?: unknown }[] } }, beat: string, key: string): string => {
  const q = ((p.tl?.beats ?? []).find((b) => b.id === beat)?.params ?? {}) as Params;
  return q.fig?.[key] ?? "";
};
/** The number inside a figure string ("8.2×" → 8.2), for how many blocks to draw; NaN-safe. */
export const valueOf = (s: string, dflt = 0): number => {
  const v = parseFloat(s.replace(/[^\d.]/g, ""));
  return Number.isFinite(v) ? v : dflt;
};

/** One Japan's worth of people as a block: a red slab with Japan's flag and a row of heads on top, landing with a thud
 *  (`k` 0 → 1 falls, past 1 squashes). */
export const PeopleBlock: React.FC<{ x: number; y: number; w: number; h: number; k: number; t: number; i: number; part?: number }> = ({ x, y, w, h, k, t, i, part = 1 }) => {
  if (k <= 0) return null;
  const kk = Math.min(1, k), fall = 1 - kk, land = Math.max(0, k - 1);
  const sq = land > 0 && land < 0.5 ? 0.14 * Math.sin(land * Math.PI * 2) : 0;
  const hh = h * part;
  const yy = y - 260 * fall * fall;
  return (
    <g transform={`translate(${x} ${yy + hh}) scale(${1 + sq} ${1 - sq}) translate(${-x} ${-(yy + hh)})`} opacity={Math.min(1, kk * 3)}>
      <rect x={x - w / 2} y={yy} width={w} height={hh} rx={10} fill={i % 2 ? "#f06a5e" : JPN} stroke={INK} strokeWidth={4} />
      {part > 0.6 ? (
        <g>
          <rect x={x - w / 2 + 10} y={yy + hh / 2 - 13} width={38} height={26} rx={3} fill="#ffffff" stroke={INK} strokeWidth={2.5} />
          <circle cx={x - w / 2 + 29} cy={yy + hh / 2} r={7} fill="#bc002d" />
          {Array.from({ length: 6 }, (_, j) => (
            <circle key={j} cx={x - w / 2 + 70 + j * ((w - 84) / 6)} cy={yy + hh / 2 + 1.5 * Math.sin(t / 5 + i + j)} r={12.5} fill={(i + j) % 3 ? "#f5d3b0" : "#d9a57c"} stroke={INK} strokeWidth={2} />
          ))}
        </g>
      ) : null}
    </g>
  );
};

/** Children clipped to India's official outline at home, then that outline drawn bold on top (white dashes by
 *  default): so blocks laid in India's empty place read as India's own shape. */
export const InIndia: React.FC<{ id: string; children: React.ReactNode; edge?: string; dash?: boolean; width?: number }> = ({ id, children, edge = "#ffffff", dash = true, width = 9 }) => {
  const { path } = useMap();
  const d = path(indiaOutline()) ?? undefined;
  return (
    <g>
      <clipPath id={id}><path d={d} /></clipPath>
      <g clipPath={`url(#${id})`}>{children}</g>
      <path d={d} fill="none" stroke={INK} strokeWidth={width + 6} opacity={0.45} strokeLinejoin="round" />
      <path d={d} fill="none" stroke={edge} strokeWidth={width} strokeDasharray={dash ? "26 14" : undefined} strokeLinejoin="round" />
    </g>
  );
};
