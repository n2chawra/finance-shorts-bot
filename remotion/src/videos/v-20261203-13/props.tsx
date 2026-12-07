// Shared pieces for "What if India and Tuvalu had the same number of people?" (device: route and race). The
// channel's vintage map centred on the Indo-Pacific, India drawn on its official outline (Natural Earth's India is
// hidden, flat/india.tsx IndiaOutline on top), crowds of tiny people, Tuvalu's nine atolls (too small for Natural
// Earth, so drawn on their real spots), Tuvalu's flag, signs for the figures, and the trains, planes and boats.
import React from "react";
import { Ball, Block, Glow, INK, Limb, Txt, rng } from "../../flat/kit";
import { WorldMap, countries, useAt, useMap, type Fill } from "../../flat/map";
import { useCurrentFrame } from "remotion";
import { IndiaOutline } from "../../flat/india";
import { FlagArt } from "../../flat/flags";

export type LL = [number, number];
export type Frame = { center: LL; scale: number };

export const SEA = "#5f9fae";
export const SAFFRON = "#f2b56b";

export const WORLD: Frame = { center: [95, 18], scale: 290 };
export const BOTH: Frame = { center: [130, 6], scale: 470 };
export const ASIA: Frame = { center: [86, 18], scale: 620 };
export const INDIA_F: Frame = { center: [80, 21], scale: 1350 };
export const PACIFIC: Frame = { center: [160, -12], scale: 520 };
export const TUV_F: Frame = { center: [178.1, -8.2], scale: 7500 };

export const mix = (a: Frame, b: Frame, k: number): Frame => {
  const kk = Math.max(0, Math.min(1, k));
  let dl = b.center[0] - a.center[0];
  if (dl > 180) dl -= 360;
  if (dl < -180) dl += 360;
  return { center: [a.center[0] + dl * kk, a.center[1] + (b.center[1] - a.center[1]) * kk], scale: a.scale * Math.pow(b.scale / a.scale, kk) };
};

/** Tuvalu's nine islands (atoll centres, simplified), Funafuti first. */
export const TUVALU: LL[] = [[179.13, -8.52], [176.12, -5.67], [176.32, -6.29], [177.34, -6.11], [177.15, -7.22], [178.68, -7.48], [178.4, -8.03], [179.83, -9.38], [179.47, -10.78]];
export const FUNAFUTI: LL = TUVALU[0]!;
export const DELHI: LL = [77.2, 28.6];
export const MUMBAI: LL = [72.88, 19.08];
export const KOLKATA: LL = [88.36, 22.57];

/** A rough outline of India (for scattering its crowd only; the map draws the official outline). */
const INDIA_POLY: LL[] = [[68.5, 23.5], [71, 24.5], [70.5, 27.8], [74, 30.5], [74, 34], [77.5, 35.5], [79, 32.5], [81, 30], [84, 28], [88, 27.3], [89, 26.2],
  [92, 27.2], [95.5, 28], [96, 26.8], [93.5, 24], [92, 22.8], [89, 21.8], [87, 21.5], [85, 19.5], [82, 17], [80.2, 15.4], [80, 13], [79.3, 10.3], [77.5, 8.1],
  [76.4, 9.5], [74.8, 13], [73.3, 16], [72.8, 19.5], [72.6, 21.5], [70, 20.8], [68.8, 22.4]];
const inside = (p: LL, poly: LL[]): boolean => {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i]!, [xj, yj] = poly[j]!;
    if (yi > p[1] !== yj > p[1] && p[0] < ((xj - xi) * (p[1] - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
};
/** Where India's crowd stands: denser round the big cities. */
export const INDIA_PEOPLE: LL[] = (() => {
  const r = rng("india-people");
  const out: LL[] = [];
  const hubs: LL[] = [DELHI, MUMBAI, KOLKATA, [80.27, 13.08], [77.6, 12.97], [78.5, 17.4], [85.1, 25.6], [80.9, 26.8]];
  while (out.length < 230) {
    const hub = r() < 0.45 ? hubs[Math.floor(r() * hubs.length)]! : null;
    const p: LL = hub ? [hub[0] + (r() - 0.5) * 4, hub[1] + (r() - 0.5) * 4] : [68 + r() * 29, 8 + r() * 28];
    if (inside(p, INDIA_POLY)) out.push(p);
  }
  return out;
})();
/** A few people on every inhabited continent (the world's crowd). */
export const WORLD_PEOPLE: LL[] = (() => {
  const r = rng("world-people");
  const boxes: [number, number, number, number][] = [[100, 20, 120, 40], [-10, 40, 30, 55], [0, 5, 35, 15], [-100, 30, -75, 45], [-70, -30, -45, -5], [115, -35, 150, -20], [100, 0, 110, 15], [45, 25, 60, 35], [-120, 35, -100, 50]];
  const out: LL[] = [];
  boxes.forEach((b) => { for (let i = 0; i < 14; i++) out.push([b[0] + r() * (b[2] - b[0]), b[1] + r() * (b[3] - b[1])]); });
  return out;
})();

/** The map, centred on the Indo-Pacific, India on its official outline (painted `india`). */
export const Map: React.FC<{ f: Frame; colors?: Record<string, Fill>; india?: string; indiaK?: number; detail?: "110m" | "50m"; children?: React.ReactNode }> = ({ f, colors = {}, india = SAFFRON, indiaK = 1, detail = "110m", children }) => (
  <WorldMap w={1080} h={1920} center={f.center} scale={f.scale} kind="flat" lon0={150} look="vintage" political={0.35} detail={detail} colors={colors} hide={["India"]}>
    <SeaTexture />
    <IndiaOutline sheet={india} k={indiaK} lines={false} />
    {children}
  </WorldMap>
);

/** Wave crests drifting over the open sea (masked off the land), so the sea never reads as a flat sheet. */
const SeaTexture: React.FC = () => {
  const t = useCurrentFrame();
  const { path } = useMap();
  const land = countries("110m").map((c) => path(c as never) ?? "").join(" ");
  const marks: React.ReactNode[] = [];
  for (let r = 0; r < 32; r++) {
    for (let c = 0; c < 17; c++) {
      const x = c * 66 + (r % 2) * 33 + ((t * 0.4) % 66) - 33, y = r * 62 + 10 + Math.sin((t + c * 13 + r * 7) / 18) * 3;
      marks.push(<path key={`${r}-${c}`} d={`M${x - 14},${y} q7,-7 14,0 t14,0`} />);
    }
  }
  return (
    <g>
      <defs><mask id="sea-tex13" maskUnits="userSpaceOnUse" x={-200} y={-200} width={1480} height={2320}>
        <rect x={-200} y={-200} width={1480} height={2320} fill="#fff" />
        <path d={land} fill="#000" stroke="#000" strokeWidth={10} />
      </mask></defs>
      <g mask="url(#sea-tex13)" fill="none" stroke="#e8f4f2" strokeWidth={6} strokeLinecap="round" opacity={0.55}>{marks}</g>
    </g>
  );
};

/** Renders `draw(x, y)` at a [lon, lat]. */
export const On: React.FC<{ at: LL; draw: (x: number, y: number) => React.ReactNode }> = ({ at, draw }) => {
  const xy = useAt()(at);
  return xy ? <>{draw(xy[0], xy[1])}</> : null;
};

/** One tiny person (head and body), `s` tall, in `c`. */
export const Person: React.FC<{ x: number; y: number; s: number; c: string; o?: number }> = ({ x, y, s, c, o = 1 }) => (
  <g opacity={o}>
    <path d={`M${x - s * 0.28},${y} Q${x - s * 0.3},${y - s * 0.55} ${x},${y - s * 0.58} Q${x + s * 0.3},${y - s * 0.55} ${x + s * 0.28},${y} Z`} fill={c} stroke={INK} strokeWidth={Math.max(1, s * 0.08)} />
    <circle cx={x} cy={y - s * 0.78} r={s * 0.2} fill="#f3d2a8" stroke={INK} strokeWidth={Math.max(1, s * 0.07)} />
  </g>
);

const COLORS = ["#e8453c", "#2f6fb0", "#f2b134", "#3f8a3a", "#8a4fb0", "#e07a2f"];

/** A crowd at [lon, lat] points: `lit` of them (0..1) bright, the rest faded to `dim`; `away` (0..1) carries the
 * faded ones out along `dir` (degrees on screen) as they leave; each bobs a little with `t`. */
export const Crowd: React.FC<{ pts: LL[]; s: number; t: number; lit?: number; dim?: number; away?: number; spread?: number; tint?: string; k?: number }> = ({ pts, s, t, lit = 1, dim = 0.15, away = 0, spread = 900, tint, k = 1 }) => {
  const at = useAt();
  if (k <= 0) return null;
  const keep = Math.round(pts.length * Math.max(0, Math.min(1, lit)));
  return (
    <g>
      {pts.map((p, i) => {
        const xy = at(p);
        if (!xy) return null;
        const stays = i < keep;
        const a = ((i * 137.5) % 360) * (Math.PI / 180);
        const go = stays ? 0 : Math.max(0, Math.min(1, away * 1.3 - (i % 7) * 0.05));
        const x = xy[0] + Math.cos(a) * spread * go, y = xy[1] + Math.sin(a) * spread * go + Math.sin(t / 6 + i) * s * 0.06;
        const o = (stays ? 1 : away > 0 ? 1 - go * 0.9 : dim) * Math.min(1, k * 1.5 - (i % 10) * 0.05);
        return <Person key={i} x={x} y={y} s={s} c={tint ?? COLORS[i % COLORS.length]!} o={Math.max(0, o)} />;
      })}
    </g>
  );
};

/** Tuvalu's flag: light blue, the Union Jack in the canton, nine gold stars set like its islands. */
export const TuvaluFlag: React.FC<{ x: number; y: number; w: number; h: number }> = ({ x, y, w, h }) => {
  const stars: [number, number][] = [[0.62, 0.84], [0.7, 0.62], [0.78, 0.74], [0.8, 0.5], [0.86, 0.64], [0.88, 0.3], [0.92, 0.12], [0.6, 0.6], [0.72, 0.9]];
  const star = (cx: number, cy: number, r: number, key: number) => {
    const pts = Array.from({ length: 10 }, (_, i) => {
      const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r * 0.4 : r;
      return `${(cx + rr * Math.cos(a)).toFixed(1)},${(cy + rr * Math.sin(a)).toFixed(1)}`;
    }).join(" ");
    return <polygon key={key} points={pts} fill="#ffce00" />;
  };
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill="#5b97d6" stroke={INK} strokeWidth={2} />
      <FlagArt name="United Kingdom" x={x} y={y} w={w / 2} h={h / 2} />
      {stars.map(([u, v], i) => star(x + u * w, y + v * h, h * 0.07, i))}
    </g>
  );
};

/** A flag on a pole (a Natural Earth name, or "Tuvalu"), waving with `t`. */
export const Pole: React.FC<{ x: number; y: number; flag: string; k: number; t: number; s?: number }> = ({ x, y, flag, k, t, s = 1 }) => {
  if (k <= 0) return null;
  return (
    <g transform={`translate(${x},${y}) scale(${Math.min(1, k) * s})`}>
      <Limb a={[0, 0]} b={[0, -160]} w={7} color="#6b4a2a" sw={2} />
      <g transform={`translate(4,-150) skewY(${3 * Math.sin(t / 7)})`}>
        {flag === "Tuvalu" ? <TuvaluFlag x={0} y={0} w={96} h={48} /> : <FlagArt name={flag} x={0} y={0} w={96} h={64} />}
      </g>
    </g>
  );
};

/** A wooden sign on two posts with a label and a big figure. */
export const Sign: React.FC<{ x: number; y: number; label: string; value: string; k: number; pulse?: number; w?: number }> = ({ x, y, label, value, k, pulse = 0, w = 460 }) => {
  if (k <= 0) return null;
  const q = Math.min(1, k) * (1 + 0.08 * pulse);
  return (
    <g transform={`translate(${x},${y - (1 - Math.min(1, k)) * 60}) scale(${q})`} opacity={Math.min(1, k * 2)}>
      <Limb a={[-w * 0.3, -150]} b={[-w * 0.3, -230]} w={6} color="#6b4a2a" sw={2} />
      <Limb a={[w * 0.3, -150]} b={[w * 0.3, -230]} w={6} color="#6b4a2a" sw={2} />
      <Block x={-w / 2} y={-150} w={w} h={190} fill="#f4e6c4" r={16} />
      <Txt x={0} y={-100} size={44} fill="#7a5a32" weight={800}>{label}</Txt>
      <Txt x={0} y={5} size={92} fill="#3a2a1a" weight={900}>{value}</Txt>
    </g>
  );
};

/** A coral atoll: a ring of sand and palms round a turquoise lagoon, popping up with `k`. */
export const Atoll: React.FC<{ x: number; y: number; s: number; k: number; t: number; glow?: number }> = ({ x, y, s, k, t, glow = 0 }) => {
  if (k <= 0) return null;
  const q = Math.min(1, k);
  return (
    <g transform={`translate(${x},${y}) scale(${q})`}>
      {glow > 0 && <Glow x={0} y={0} r={s * 1.6} color="#fff3b0" o={0.5 * glow} />}
      <ellipse cx={0} cy={0} rx={s} ry={s * 0.6} fill="#f2e2b0" stroke={INK} strokeWidth={4} />
      <ellipse cx={0} cy={0} rx={s * 0.68} ry={s * 0.36} fill="#6fd0c8" stroke={INK} strokeWidth={3} />
      {[[-0.8, -0.1], [0.1, -0.52], [0.82, 0.05]].map(([u, v], i) => (
        <g key={i} transform={`translate(${u! * s},${v! * s})`}>
          <Limb a={[0, 0]} b={[s * 0.05, -s * 0.34]} w={s * 0.05} color="#8a6a3a" sw={2} />
          {[-50, -10, 30, 70, 110].map((a) => <path key={a} d={`M${s * 0.05},${-s * 0.34} q${Math.cos((a * Math.PI) / 180) * s * 0.12},${-s * 0.08} ${Math.cos((a * Math.PI) / 180) * s * 0.22},${s * 0.04}`} stroke="#3f8a3a" strokeWidth={s * 0.05} fill="none" strokeLinecap="round" transform={`rotate(${Math.sin(t / 12 + i) * 4})`} />)}
        </g>
      ))}
    </g>
  );
};

/** A crowd standing on an atoll's ring: `n` people, popping in as `k` goes 0..1. */
export const AtollCrowd: React.FC<{ x: number; y: number; s: number; n: number; k: number; t: number; seed: string; spill?: number }> = ({ x, y, s, n, k, t, seed, spill = 0 }) => {
  if (k <= 0) return null;
  const r = rng(seed);
  const shown = Math.round(n * Math.min(1, k));
  return (
    <g>
      {Array.from({ length: n }).map((_, i) => {
        const a = r() * Math.PI * 2, rr = 0.68 + r() * 0.3 + spill * r() * 0.9;
        if (i >= shown) return null;
        return <Person key={i} x={x + Math.cos(a) * s * rr} y={y + Math.sin(a) * s * rr * 0.6 + Math.sin(t / 5 + i) * 2} s={s * 0.22} c={COLORS[i % COLORS.length]!} />;
      })}
    </g>
  );
};

/** A balance scale: `tilt` (-1..1) tips the beam; `k` pops it in. */
export const Scale: React.FC<{ x: number; y: number; s: number; k: number; tilt: number; left?: string; right?: string }> = ({ x, y, s, k, tilt, left, right }) => {
  if (k <= 0) return null;
  const a = tilt * 14;
  const rad = (a * Math.PI) / 180;
  const lx = -s * Math.cos(rad), ly = -s * Math.sin(rad), rx = s * Math.cos(rad), ry = s * Math.sin(rad);
  const pan = (px: number, py: number, label: string | undefined, key: string) => (
    <g key={key}>
      <Limb a={[px, py]} b={[px - s * 0.3, py + s * 0.45]} w={3} color="#6b4a2a" sw={1} />
      <Limb a={[px, py]} b={[px + s * 0.3, py + s * 0.45]} w={3} color="#6b4a2a" sw={1} />
      <path d={`M${px - s * 0.36},${py + s * 0.45} Q${px},${py + s * 0.7} ${px + s * 0.36},${py + s * 0.45} Z`} fill="#f2b134" stroke={INK} strokeWidth={4} />
      {label && <Txt x={px} y={py + s * 0.9} size={46} fill="#3a2a1a" weight={900}>{label}</Txt>}
    </g>
  );
  return (
    <g transform={`translate(${x},${y - (1 - Math.min(1, k)) * 80}) scale(${Math.min(1, k)})`}>
      <Block x={-s * 0.06} y={-s * 0.1} w={s * 0.12} h={s * 1.1} fill="#a8763e" r={4} />
      <Block x={-s * 0.4} y={s * 0.95} w={s * 0.8} h={s * 0.14} fill="#a8763e" r={6} />
      <Limb a={[lx, ly]} b={[rx, ry]} w={10} color="#a8763e" sw={3} />
      <Ball x={0} y={0} r={s * 0.07} fill="#f2b134" />
      {pan(lx, ly, left, "l")}
      {pan(rx, ry, right, "r")}
    </g>
  );
};

/** A question mark ball. */
export const QMark: React.FC<{ x: number; y: number; size: number; k: number; t: number }> = ({ x, y, size, k, t }) => {
  if (k <= 0) return null;
  const s = Math.min(1.1, k) * (1 + 0.04 * Math.sin(t / 6));
  return (
    <g transform={`translate(${x},${y + Math.sin(t / 9) * 6}) scale(${s})`}>
      <Ball x={0} y={0} r={size * 0.6} fill="#f2b134" />
      <Txt x={0} y={size * 0.2} size={size * 0.75} fill="#3a2a1a" weight={900}>?</Txt>
    </g>
  );
};

/** A train of three coaches heading right (rotate it with `angle`). */
export const Train: React.FC<{ x: number; y: number; s: number; angle?: number }> = ({ x, y, s, angle = 0 }) => (
  <g transform={`translate(${x},${y}) rotate(${angle}) scale(${s / 100})`}>
    {[0, 1, 2].map((i) => (
      <g key={i} transform={`translate(${-i * 92},0)`}>
        <Block x={-44} y={-30} w={86} h={44} fill={i === 0 ? "#e8453c" : "#2f6fb0"} r={10} />
        {[-30, -6, 18].map((wx) => <rect key={wx} x={wx} y={-22} width={16} height={14} rx={3} fill="#cfe8f5" stroke={INK} strokeWidth={2} />)}
        <circle cx={-26} cy={16} r={8} fill={INK} /><circle cx={24} cy={16} r={8} fill={INK} />
      </g>
    ))}
  </g>
);

/** An airliner seen from above, pointing right. */
export const Plane: React.FC<{ x: number; y: number; s: number; angle?: number }> = ({ x, y, s, angle = 0 }) => (
  <g transform={`translate(${x},${y}) rotate(${angle}) scale(${s / 100})`}>
    <path d="M-60,-8 L50,-8 Q70,0 50,8 L-60,8 Z" fill="#f4f4f4" stroke={INK} strokeWidth={4} />
    <path d="M0,-6 L-30,-60 L-14,-60 L22,-6 Z M0,6 L-30,60 L-14,60 L22,6 Z" fill="#dfe6ee" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    <path d="M-52,-6 L-68,-28 L-58,-28 L-40,-6 Z M-52,6 L-68,28 L-58,28 L-40,6 Z" fill="#dfe6ee" stroke={INK} strokeWidth={3} />
  </g>
);

/** A boat packed with people, pointing right. */
export const Boat: React.FC<{ x: number; y: number; s: number; angle?: number; t: number }> = ({ x, y, s, angle = 0, t }) => (
  <g transform={`translate(${x},${y + Math.sin(t / 8) * 3}) rotate(${angle + Math.sin(t / 11) * 3}) scale(${s / 100})`}>
    {[-30, -10, 10, 30].map((px, i) => <Person key={i} x={px} y={-8} s={30} c={COLORS[i]!} />)}
    <path d="M-60,-6 L60,-6 L44,22 L-48,22 Z" fill="#c0563a" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    <path d="M-70,30 q10,-6 20,0 t20,0 M40,30 q10,-6 20,0 t20,0" stroke="#e8f4f2" strokeWidth={4} fill="none" />
  </g>
);

/** A suitcase. */
export const Case: React.FC<{ x: number; y: number; s: number; k: number; c?: string }> = ({ x, y, s, k, c = "#7a4a2a" }) => {
  if (k <= 0) return null;
  const q = Math.min(1, k);
  return (
    <g transform={`translate(${x},${y}) scale(${q * s / 60})`}>
      <path d="M-12,-30 L-12,-38 L12,-38 L12,-30" fill="none" stroke={INK} strokeWidth={5} />
      <Block x={-30} y={-30} w={60} h={42} fill={c} r={6} />
      <rect x={-30} y={-12} width={60} height={5} fill="#f2b134" />
    </g>
  );
};

/** A magnifying glass, the lens centred at (x, y). */
export const Glass: React.FC<{ x: number; y: number; r: number; k: number }> = ({ x, y, r, k }) => {
  if (k <= 0) return null;
  return (
    <g opacity={Math.min(1, k * 2)}>
      <Limb a={[x + r * 0.7, y + r * 0.7]} b={[x + r * 1.6, y + r * 1.6]} w={r * 0.22} color="#6b4a2a" sw={4} />
      <circle cx={x} cy={y} r={r} fill="#e8f4f2" fillOpacity={0.18} stroke={INK} strokeWidth={10} />
      <circle cx={x} cy={y} r={r - 8} fill="none" stroke="#f2b134" strokeWidth={6} />
    </g>
  );
};

/** A stamp with a word, slammed down as `k` goes 0..1. */
export const Stamp: React.FC<{ x: number; y: number; text: string; k: number; rot?: number }> = ({ x, y, text, k, rot = -8 }) => {
  if (k <= 0) return null;
  const s = 1 + 1.2 * (1 - Math.min(1, k));
  return (
    <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`} opacity={Math.min(1, k * 2)}>
      <rect x={-210} y={-60} width={420} height={110} rx={14} fill="none" stroke="#c0392b" strokeWidth={10} />
      <Txt x={0} y={20} size={64} fill="#c0392b" weight={900}>{text}</Txt>
    </g>
  );
};

/** Waves rolling round a point. */
export const Surf: React.FC<{ x: number; y: number; r: number; k: number; t: number }> = ({ x, y, r, k, t }) => {
  if (k <= 0) return null;
  return (
    <g opacity={Math.min(1, k)} fill="none" stroke="#e8f4f2" strokeWidth={5}>
      {[0, 1, 2].map((i) => {
        const q = ((t / 40 + i / 3) % 1);
        return <ellipse key={i} cx={x} cy={y} rx={r * (0.7 + q * 0.5)} ry={r * (0.4 + q * 0.3)} opacity={1 - q} />;
      })}
    </g>
  );
};
export default Map;
