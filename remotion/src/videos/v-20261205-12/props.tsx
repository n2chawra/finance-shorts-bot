// Shared pieces for "Erase two borders: would Russia lose its crown?" (device: erase and redraw). The channel's vintage
// world map centred on the Pacific (lon0 -170 keeps Russia and North America whole), the three countries in their
// flags, an eraser that rubs out the borders between them (the merged land repainted in one colour behind it), Russia's
// crown, a size meter measured against Russia, medals, cacti and jungle trees.
import React from "react";
import { useCurrentFrame } from "remotion";
import { Ball, Block, INK, Limb, Txt, rng } from "../../flat/kit";
import { WorldMap, country, useAt, useMap, type Fill } from "../../flat/map";

export type LL = [number, number];
export type Frame = { center: LL; scale: number };

export const SEA = "#5f9fae";
export const US = "United States of America";
export const MERGED = "#e6b54a";
export const US_FILL = "#4f7fc4", CA_FILL = "#d9584a", MX_FILL = "#3f9a5c", RU_FILL = "#c96b5a";
export const LON0 = -170;

export const NA: Frame = { center: [-100, 45], scale: 1000 };
export const NA_RU: Frame = { center: [-165, 57], scale: 520 };
export const BORDER_N: Frame = { center: [-98, 48], scale: 1400 };
export const BORDER_S: Frame = { center: [-104, 29], scale: 2000 };
export const RUSSIA_F: Frame = { center: [80, 57], scale: 760 };
export const MEXICO_F: Frame = { center: [-101, 23], scale: 1500 };

export const WASHINGTON: LL = [-77.04, 38.9];
export const OTTAWA: LL = [-75.7, 45.42];
export const MEXICO_CITY: LL = [-99.13, 19.43];

export const mixF = (a: Frame, b: Frame, k: number): Frame => {
  const kk = Math.max(0, Math.min(1, k));
  let dl = b.center[0] - a.center[0];
  if (dl > 180) dl -= 360;
  if (dl < -180) dl += 360;
  let lon = a.center[0] + dl * kk;
  if (lon > 180) lon -= 360;
  if (lon < -180) lon += 360;
  return { center: [lon, a.center[1] + (b.center[1] - a.center[1]) * kk], scale: a.scale * Math.pow(b.scale / a.scale, kk) };
};

const NEAR = ["Canada", US, "Mexico", "Russia", "Greenland", "Guatemala", "Belize", "Honduras", "El Salvador", "Nicaragua", "Cuba", "Bahamas",
  "Haiti", "Dominican Rep.", "Jamaica", "Iceland", "Norway", "Sweden", "Finland", "Estonia", "Latvia", "Lithuania", "Belarus", "Ukraine", "Kazakhstan",
  "Mongolia", "China", "Japan", "North Korea", "South Korea", "Georgia", "Azerbaijan", "Poland", "Uzbekistan", "Turkmenistan", "Kyrgyzstan"];

/** Wave crests drifting on the sea (drawn first, so the land covers them). */
export const Sea: React.FC = () => {
  const t = useCurrentFrame();
  const marks: React.ReactNode[] = [];
  for (let r = 0; r < 32; r++) for (let c = 0; c < 17; c++) {
    const x = c * 66 + (r % 2) * 33 + ((t * 0.4) % 66) - 33, y = r * 62 + 10 + Math.sin((t + c * 13 + r * 7) / 18) * 3;
    marks.push(<path key={`${r}-${c}`} d={`M${x - 14},${y} q7,-7 14,0 t14,0`} />);
  }
  return <g fill="none" stroke="#e8f4f2" strokeWidth={5} strokeLinecap="round" opacity={0.4}>{marks}</g>;
};

/** The map on frame `f`. */
export const Map: React.FC<{ f: Frame; colors?: Record<string, Fill>; children?: React.ReactNode }> = ({ f, colors = {}, children }) => (
  <WorldMap w={1080} h={1920} center={f.center} scale={f.scale} lon0={LON0} look="vintage" political={0.35} detail={f.scale > 1200 ? "50m" : "110m"} only={NEAR} colors={colors}>
    {children}
  </WorldMap>
);

/** Each country in its flag colours (the default look before the merge). */
export const flags = (k = 1): Record<string, Fill> => ({
  [US]: { fill: US_FILL, k, flag: "United States of America" },
  Canada: { fill: CA_FILL, k, flag: "Canada" },
  Mexico: { fill: MX_FILL, k, flag: "Mexico" },
});

/** The merged land in one colour: `names` filled over the map (no stroke, so the borders between them vanish), shown
 * only where `reveal` says: a function of frame x/y in the map's frame (x < edge), as a clip rectangle. */
export const Merged: React.FC<{ names: string[]; clip?: { x0: number; x1: number; y0: number; y1: number }; o?: number; fill?: string; glow?: number }> = ({ names, clip, o = 1, fill = MERGED, glow = 0 }) => {
  const { path } = useMap();
  const d = names.map((n) => { const c = country(n === "USA" ? US : n, "50m"); return c ? path(c as never) ?? "" : ""; }).join(" ");
  if (!d || o <= 0) return null;
  const id = `mg12${names.join("").replace(/[^a-zA-Z]/g, "").slice(0, 12)}`;
  return (
    <g opacity={o}>
      {clip ? <defs><clipPath id={id}><rect x={clip.x0} y={clip.y0} width={Math.max(0, clip.x1 - clip.x0)} height={Math.max(0, clip.y1 - clip.y0)} /></clipPath></defs> : null}
      <g clipPath={clip ? `url(#${id})` : undefined}>
        {glow > 0 ? <path d={d} fill="none" stroke="#fff3b0" strokeWidth={18} opacity={0.6 * glow} strokeLinejoin="round" /> : null}
        <path d={d} fill={fill} />
      </g>
    </g>
  );
};

/** The border between two countries as a bright line (their shared edge only, as a thick stroke of `a` clipped to
 * `b`'s outline widened), drawn when `k` > 0. */
export const SharedBorder: React.FC<{ a: string; b: string; k: number; color?: string; width?: number }> = ({ a, b, k, color = "#ffe066", width = 14 }) => {
  const { path } = useMap();
  if (k <= 0) return null;
  const ca = country(a, "50m"), cb = country(b, "50m");
  if (!ca || !cb) return null;
  const da = path(ca as never) ?? "", db = path(cb as never) ?? "";
  const id = `sb12${a.slice(0, 3)}${b.slice(0, 3)}`.replace(/[^a-zA-Z0-9]/g, "");
  return (
    <g opacity={Math.min(1, k)}>
      <defs><clipPath id={id}><path d={db} /></clipPath></defs>
      <path d={da} fill="none" stroke={color} strokeWidth={width * 2} clipPath={`url(#${id})`} strokeLinejoin="round" />
    </g>
  );
};

/** A big pink eraser at x, y (frame px), rubbing (`rub` 0..1 wiggles it), crumbs behind it. */
export const Eraser: React.FC<{ x: number; y: number; k: number; rub?: number; t: number; s?: number }> = ({ x, y, k, rub = 0, t, s = 1 }) => {
  if (k <= 0) return null;
  const w = Math.sin(t / 2.2) * 14 * rub;
  const r = rng(`cr${Math.floor(t / 3)}`);
  return (
    <g transform={`translate(${x + w},${y + (1 - Math.min(1, k)) * -260}) rotate(-24) scale(${s})`} opacity={Math.min(1, k * 2)}>
      {rub > 0 ? Array.from({ length: 6 }, (_, i) => <circle key={i} cx={-90 - r() * 80} cy={40 + (r() - 0.5) * 60} r={4 + r() * 5} fill="#f2a7b5" stroke={INK} strokeWidth={2} />) : null}
      <Block x={-90} y={-46} w={180} h={92} fill="#f2a7b5" r={18} sw={6} />
      <Block x={20} y={-46} w={70} h={92} fill="#4f7fc4" r={14} sw={6} />
      <Txt x={-25} y={14} size={30} fill={INK} weight={800} deco>ERASE</Txt>
    </g>
  );
};

/** A gold crown (k drops it in), `tilt` degrees. */
export const Crown: React.FC<{ x: number; y: number; s: number; k: number; tilt?: number; t: number }> = ({ x, y, s, k, tilt = 0, t }) => {
  if (k <= 0) return null;
  const q = Math.min(1, k);
  return (
    <g transform={`translate(${x},${y + (1 - q) * -220 + Math.sin(t / 10) * 4}) rotate(${tilt}) scale(${s / 100})`} opacity={Math.min(1, q * 2)}>
      <path d="M-60,30 L-70,-40 L-35,-5 L0,-55 L35,-5 L70,-40 L60,30 Z" fill="#f2c230" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <rect x={-62} y={22} width={124} height={22} rx={6} fill="#e0a91e" stroke={INK} strokeWidth={6} />
      <Ball x={0} y={-6} r={10} fill="#d9483b" sw={3} shadow={false} />
      {[-70, 0, 70].map((cx, i) => <Ball key={i} x={cx} y={i === 1 ? -58 : -42} r={8} fill="#fff6d0" sw={3} shadow={false} />)}
    </g>
  );
};

/** A medal on a ribbon with its words (no figures). */
export const Medal: React.FC<{ x: number; y: number; k: number; text: string; color?: string; t: number }> = ({ x, y, k, text, color = "#c9ced6", t }) => {
  if (k <= 0) return null;
  const q = Math.min(1, k);
  return (
    <g transform={`translate(${x},${y + (1 - q) * -200}) rotate(${Math.sin(t / 9) * 6})`} opacity={Math.min(1, q * 2)}>
      <path d="M-40,-150 L-10,-40 L10,-40 L40,-150" fill="#2f6fb3" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <Ball x={0} y={0} r={56} fill={color} sw={6} />
      <Txt x={0} y={14} size={44} fill={INK} weight={900}>{text}</Txt>
    </g>
  );
};

/** The size meter: a tall glass labelled RUSSIA with its full mark, filled to `level` (1 = one Russia) in layers. */
export const Meter: React.FC<{ x: number; y: number; w: number; h: number; k: number; layers: { level: number; color: string; label?: string }[]; mark?: string; hit?: number; t: number }> = ({ x, y, w, h, k, layers, mark, t }) => {
  if (k <= 0) return null;
  const q = Math.min(1, k);
  const full = y + h * 0.2;            // the "one Russia" line: 80% up the glass, so an overflow has room
  const unit = h * 0.8;
  let acc = 0;
  return (
    <g opacity={Math.min(1, q * 2)} transform={`translate(0,${(1 - q) * 80})`}>
      <Block x={x} y={y} w={w} h={h} fill="#f5f0e3" r={16} sw={6} />
      {layers.map((l, i) => {
        const lv = Math.max(0, l.level);
        const top = y + h - unit * (acc + lv), hh = unit * lv;
        acc += lv;
        if (hh <= 0.5) return null;
        const wave = Math.sin(t / 5 + i) * 4;
        return (
          <g key={i}>
            <path d={`M${x + 6},${top + wave} Q${x + w / 2},${top - wave} ${x + w - 6},${top + wave} L${x + w - 6},${top + hh} L${x + 6},${top + hh} Z`} fill={l.color} />
            {l.label && hh > 60 ? <Txt x={x + w / 2} y={top + hh / 2 + 18} size={48} fill="#ffffff" weight={900}>{l.label}</Txt> : null}
          </g>
        );
      })}
      <line x1={x - 20} y1={full} x2={x + w + 20} y2={full} stroke="#d9483b" strokeWidth={8} strokeDasharray="18 10" />
      {mark ? <Txt x={x + w / 2} y={y - 24} size={48} fill="#ffffff" weight={900}>{mark}</Txt> : null}
    </g>
  );
};

/** A cactus popping up with k. */
export const Cactus: React.FC<{ x: number; y: number; k: number; s?: number }> = ({ x, y, k, s = 1 }) => {
  if (k <= 0) return null;
  return (
    <g transform={`translate(${x},${y}) scale(${Math.min(1, k) * s})`}>
      <Limb a={[0, 0]} b={[0, -70]} w={20} color="#4f9a4a" sw={4} />
      <Limb a={[0, -30]} b={[-24, -30]} w={12} color="#4f9a4a" sw={4} />
      <Limb a={[-24, -30]} b={[-24, -52]} w={12} color="#4f9a4a" sw={4} />
      <Limb a={[0, -40]} b={[22, -40]} w={12} color="#4f9a4a" sw={4} />
      <Limb a={[22, -40]} b={[22, -60]} w={12} color="#4f9a4a" sw={4} />
    </g>
  );
};

/** A jungle tree popping up with k, swaying. */
export const Tree: React.FC<{ x: number; y: number; k: number; t: number; s?: number }> = ({ x, y, k, t, s = 1 }) => {
  if (k <= 0) return null;
  return (
    <g transform={`translate(${x},${y}) scale(${Math.min(1, k) * s}) rotate(${Math.sin(t / 12 + x) * 3})`}>
      <Limb a={[0, 0]} b={[0, -50]} w={10} color="#7a4a2a" sw={3} />
      <Ball x={0} y={-62} r={30} fill="#2f8a33" sw={4} />
      <Ball x={-20} y={-48} r={20} fill="#3fa040" sw={4} shadow={false} />
      <Ball x={20} y={-50} r={20} fill="#3fa040" sw={4} shadow={false} />
    </g>
  );
};

/** A tiny person, bobbing. */
export const Tiny: React.FC<{ x: number; y: number; s: number; c: string; t: number; ph: number }> = ({ x, y, s, c, t, ph }) => {
  const b = Math.abs(Math.sin(t / 6 + ph)) * s * 0.25;
  return (
    <g transform={`translate(${x},${y - b})`}>
      <rect x={-s * 0.35} y={-s * 1.2} width={s * 0.7} height={s * 0.9} rx={s * 0.3} fill={c} stroke={INK} strokeWidth={Math.max(1.5, s * 0.12)} />
      <circle cx={0} cy={-s * 1.5} r={s * 0.36} fill="#c98a5a" stroke={INK} strokeWidth={Math.max(1.5, s * 0.12)} />
    </g>
  );
};
export const COATS = ["#e8453c", "#2f6fb3", "#f2b134", "#ffffff", "#7a4bb0", "#e07a2f", "#2e9e7a"];

/** People scattered over a lon/lat box, popping in as k goes 0..1; `dx` slides them (a stream). */
export const People: React.FC<{ box: [number, number, number, number]; n: number; k: number; t: number; s?: number; seed?: string; dx?: number; dy?: number }> = ({ box, n, k, t, s = 16, seed = "pp", dx = 0, dy = 0 }) => {
  const at = useAt();
  if (k <= 0) return null;
  const r = rng(seed);
  const out: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const lon = box[0] + (box[2] - box[0]) * r(), lat = box[1] + (box[3] - box[1]) * r(), ph = r() * 6, c = COATS[Math.floor(r() * COATS.length)]!;
    const q = Math.max(0, Math.min(1, k * n - i * 0.7));
    if (q <= 0) continue;
    const xy = at([lon, lat]);
    if (!xy) continue;
    out.push(<g key={i} opacity={Math.min(1, q * 2)}><Tiny x={xy[0] + dx} y={xy[1] + dy + (1 - Math.min(1, q)) * -30} s={s} c={c} t={t} ph={ph} /></g>);
  }
  return <g>{out}</g>;
};

/** A speech bubble with a word. */
export const Bubble: React.FC<{ x: number; y: number; text: string; k: number; color?: string; t: number }> = ({ x, y, text, k, color = "#ffffff", t }) => {
  if (k <= 0) return null;
  const q = Math.min(1.08, k);
  const w = text.length * 34 + 70;
  return (
    <g transform={`translate(${x},${y + Math.sin(t / 8 + x) * 5}) scale(${q})`}>
      <path d={`M${-w / 2},-60 h${w} a20,20 0 0 1 20,20 v60 a20,20 0 0 1 -20,20 h${-w / 2 + 30} l-30,34 l0,-34 h${-w / 2} a20,20 0 0 1 -20,-20 v-60 a20,20 0 0 1 20,-20 Z`} fill={color} stroke={INK} strokeWidth={6} />
      <Txt x={0} y={14} size={50} fill={INK} weight={800}>{text}</Txt>
    </g>
  );
};

/** A gold star for a capital. */
export const Star: React.FC<{ x: number; y: number; r: number; k: number }> = ({ x, y, r, k }) => {
  if (k <= 0) return null;
  const q = Math.min(1.1, k);
  const pts = Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r * 0.45 : r; return `${(x + Math.cos(a) * rr * q).toFixed(1)},${(y + Math.sin(a) * rr * q).toFixed(1)}`; }).join(" ");
  return <polygon points={pts} fill="#f2c230" stroke={INK} strokeWidth={5} strokeLinejoin="round" />;
};

/** A question-mark ball. */
export const QMark: React.FC<{ x: number; y: number; size: number; k: number; t: number }> = ({ x, y, size, k, t }) => {
  if (k <= 0) return null;
  const s = Math.min(1.1, k) * (1 + 0.04 * Math.sin(t / 6));
  return (
    <g transform={`translate(${x},${y + Math.sin(t / 9) * 6}) scale(${s})`}>
      <Ball x={0} y={0} r={size * 0.6} fill="#f2b134" />
      <Txt x={0} y={size * 0.22} size={size * 0.8} fill="#3a2a1a" weight={900}>?</Txt>
    </g>
  );
};

/** Draw anything at a [lon, lat] on the current map. */
export const On: React.FC<{ at: LL; draw: (x: number, y: number) => React.ReactNode }> = ({ at: ll, draw }) => {
  const xy = useAt()(ll);
  return xy ? <>{draw(xy[0], xy[1])}</> : null;
};

export default Map;
