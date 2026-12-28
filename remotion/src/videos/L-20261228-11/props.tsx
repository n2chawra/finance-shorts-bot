// "Delete Every Country With Fewer People Than the Bar": the small pieces its places share. The story's one thing is the
// bar as a crate packed with people: it lands, doubles and outweighs. Every count, bar and margin comes from Python (the
// maths `cut` over the Factbook's population table) through a beat's params (`params.fig`); nothing here types, counts
// or decides a figure. The heads in a crate or a crowd picture "many", never a number.
import React, { useMemo } from "react";
import { INK, Tag, motion, rng, shade } from "../../flat/kit";
import { FlagArt, hasFlag } from "../../flat/flags";
import { shapeOf } from "../../flat/shapes";
import { DISPUTED } from "../../flat/claims";
import { ShapeFace, type Mood } from "../../flat/faces";

/* eslint-disable @typescript-eslint/no-explicit-any */
export type Any = any;
export type M = ReturnType<typeof motion>;

export const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
export const ease = (v: number) => { const x = clamp01(v); return x * x * (3 - 2 * x); };

/** Names as a plate shows them. */
const SHORT: Record<string, string> = {
  "United States of America": "USA", "United Kingdom": "UK", "Bosnia and Herz.": "Bosnia", "Côte d'Ivoire": "Ivory Coast",
  "Marshall Is.": "Marshall Is.", "Dem. Rep. Congo": "DR Congo", "Netherlands": "Netherlands",
};
export const short = (n: string) => SHORT[n] ?? n;

/** The frame an act starts (`at: null` = from the beat's first frame; a missing word = never). */
export const frameOf = (m: M, a: Any): number => (a?.at == null ? -1000 : m.at(String(a.at), 1e9));
export const actsOf = (acts: Any[], name: string): Any[] => acts.filter((a) => a.do === name);
/** The frame the first act called `name` starts (never, when the beat has none). */
export const fOf = (m: M, acts: Any[], name: string): number => { const a = acts.find((x) => x.do === name); return a ? frameOf(m, a) : 1e9; };
/** 0 → 1 over `dur` frames from the act called `name`. */
export const kAct = (m: M, acts: Any[], name: string, dur = 14): number => clamp01((m.t - fOf(m, acts, name)) / dur);
export const on = (m: M, acts: Any[], name: string): boolean => m.t >= fOf(m, acts, name);

/** A level that moves through every act called `name` in turn, each easing it to its `to` over `dur` frames. */
export function level(m: M, acts: Any[], start: number, name = "rise", dur = 40): number {
  let v = start;
  for (const a of actsOf(acts, name)) {
    if (typeof a.to !== "number") continue;
    v += (a.to - v) * ease((m.t - frameOf(m, a)) / (a.dur ?? dur));
  }
  return v;
}

/** Water seen side on: a rolling surface at `y` with a foam line, see-through so what it took shows as a ghost. */
export const Water: React.FC<{ y: number; t: number; x0?: number; w?: number; bottom?: number; deep?: string; amp?: number; o?: number }> = ({
  y, t, x0 = -200, w = 2400, bottom = 1200, deep = "#2f7fa8", amp = 7, o = 0.8,
}) => {
  const pts: string[] = [];
  for (let x = x0; x <= x0 + w; x += 40) pts.push(`${x},${(y + amp * Math.sin(x / 90 + t / 9) + amp * 0.5 * Math.sin(x / 37 - t / 6)).toFixed(1)}`);
  const top = `M${pts.join(" L")}`;
  return (
    <g data-probe="skip">
      <path d={`${top} L${x0 + w},${bottom} L${x0},${bottom} Z`} fill={deep} opacity={o} />
      <path d={`${top} L${x0 + w},${y + 46} L${x0},${y + 46} Z`} fill={shade(deep, 0.25)} opacity={0.45} />
      <path d={top} fill="none" stroke="#f4fbfb" strokeWidth={7} strokeLinecap="round" />
      {Array.from({ length: 9 }, (_, i) => {
        const x = x0 + ((i * 271 + t * 1.3) % w), yy = y + 70 + (i % 4) * 58;
        return yy < bottom ? <path key={i} d={`M${x - 26},${yy} Q${x},${yy - 9} ${x + 26},${yy}`} fill="none" stroke="#ffffff" strokeWidth={4} strokeLinecap="round" opacity={0.3} /> : null;
      })}
    </g>
  );
};

/** A flag on a pole standing at (x, y): it runs up the pole as `k` goes 0 → 1 and slides back down with `down`. */
export const FlagPole: React.FC<{ x: number; y: number; h?: number; name: string; k: number; down?: number; w?: number }> = ({ x, y, h = 190, name, k, down = 0, w = 96 }) => {
  if (k <= 0) return null;
  const fh = (w * 2) / 3;
  const up = ease(k) * (1 - ease(down));
  const fy = y - fh - (h - fh) * up;
  return (
    <g>
      <line x1={x} y1={y} x2={x} y2={y - h - 8} stroke={INK} strokeWidth={11} strokeLinecap="round" />
      <line x1={x} y1={y} x2={x} y2={y - h - 8} stroke="#d9d2c0" strokeWidth={5} strokeLinecap="round" />
      <circle cx={x} cy={y - h - 10} r={8} fill="#ffd84a" stroke={INK} strokeWidth={4} />
      {hasFlag(name) ? <g><FlagArt name={name} x={x + 4} y={fy} w={w} h={fh} wave /><rect x={x + 4} y={fy} width={w} height={fh} fill="none" stroke={INK} strokeWidth={3} opacity={0.5} /></g>
        : <rect x={x + 4} y={fy} width={w} height={fh} fill="#f2b544" stroke={INK} strokeWidth={4} />}
    </g>
  );
};

/** A soft cloud bank drifting on the story clock. */
export const Cloud: React.FC<{ x: number; y: number; s?: number; t: number; o?: number; speed?: number }> = ({ x, y, s = 1, t, o = 0.9, speed = 0.3 }) => {
  const xx = x + t * speed;
  return (
    <g opacity={o} data-probe="skip">
      {[[0, 0, 70], [70, -22, 86], [150, 0, 64], [60, 22, 90]].map(([dx, dy, r], i) => <ellipse key={i} cx={xx + dx! * s} cy={y + dy! * s} rx={r! * s} ry={r! * s * 0.55} fill="#ffffff" />)}
    </g>
  );
};

/** The camera's zoom from the beat's shot sizes (`params.camera`): each key eased in over ~0.8 s from its word, plus a slow creep. */
const ZOOM: Record<string, number> = { wide: 0.94, medium: 1.02, close: 1.16, extreme: 1.26 };
export function zoomOf(m: M, camera: Any[] | undefined): number {
  const keys = camera ?? [];
  let z = ZOOM[String(keys[0]?.size)] ?? 1;
  for (const c of keys.slice(1)) z += ((ZOOM[String(c.size)] ?? 1) - z) * ease((m.t - (c.at ? m.at(String(c.at), 1e9) : (c.sec ?? 0) * 30)) / 24);
  return z + m.t * 0.00016;
}


export const RED = "#e8453c", GOLD = "#ffd84a", CREAM = "#fbf4e2", WOOD = "#b9783f";
const SKIN = ["#8d5a3a", "#c98d62", "#f0c39a", "#6b4128", "#e0a97a", "#a86f48"];
const SHIRT = ["#e8453c", "#3f8fb5", "#ffd84a", "#4fae72", "#b06ad0", "#ff9d4d", "#fbf4e2"];

/** A gradient sky for the side-on places, with drifting clouds; `top` and `low` set the hour. */
export const Sky: React.FC<{ t: number; top: string; low: string; sun?: [number, number, number]; sunC?: string; clouds?: number }> = ({ t, top, low, sun, sunC = "#fff3b8", clouds = 3 }) => {
  const id = `sky28${(top + low).replace(/[^a-zA-Z0-9]/g, "")}`;
  return (
    <g data-probe="skip">
      <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={top} /><stop offset="1" stopColor={low} /></linearGradient></defs>
      <rect x={-400} y={-400} width={2720} height={1880} fill={`url(#${id})`} />
      {sun ? <><circle cx={sun[0]} cy={sun[1]} r={sun[2] * 1.7 + Math.sin(t / 20) * 6} fill={sunC} opacity={0.25} /><circle cx={sun[0]} cy={sun[1]} r={sun[2]} fill={sunC} /></> : null}
      {Array.from({ length: clouds }, (_, i) => <Cloud key={i} x={-150 + i * 660} y={120 + (i % 2) * 120} s={1.1 - (i % 3) * 0.2} t={t} o={0.7} speed={0.35 + i * 0.12} />)}
    </g>
  );
};

/** One small person, feet at (x, y), `s` px tall: a body, a head, arms that go up with `up` (0..1), a hop with `hop`. */
export const Peep: React.FC<{ x: number; y: number; s: number; i: number; up?: number; hop?: number; back?: boolean; walk?: number }> = ({ x, y, s, i, up = 0, hop = 0, back, walk = 0 }) => {
  const skin = SKIN[i % SKIN.length]!, shirt = SHIRT[(i * 3 + 1) % SHIRT.length]!, r = s * 0.17, lw = Math.max(2, s * 0.03), sw = Math.sin(walk + i) * s * 0.12 * (walk ? 1 : 0);
  const a = (0.35 + up * 2.4), ax = Math.sin(a) * s * 0.26, ay = Math.cos(a) * s * 0.26;
  return (
    <g transform={`translate(${x} ${y - hop})`} data-probe="skip">
      <line x1={-s * 0.07} y1={-s * 0.3} x2={-s * 0.08 + sw} y2={0} stroke={INK} strokeWidth={s * 0.11} strokeLinecap="round" /><line x1={s * 0.07} y1={-s * 0.3} x2={s * 0.08 - sw} y2={0} stroke={INK} strokeWidth={s * 0.11} strokeLinecap="round" />
      {[-1, 1].map((d) => <g key={d}><line x1={d * s * 0.12} y1={-s * 0.58} x2={d * (s * 0.12 + ax)} y2={-s * 0.58 + ay} stroke={INK} strokeWidth={s * 0.12} strokeLinecap="round" /><line x1={d * s * 0.12} y1={-s * 0.58} x2={d * (s * 0.12 + ax)} y2={-s * 0.58 + ay} stroke={skin} strokeWidth={s * 0.07} strokeLinecap="round" /></g>)}
      <rect x={-s * 0.15} y={-s * 0.66} width={s * 0.3} height={s * 0.4} rx={s * 0.09} fill={shirt} stroke={INK} strokeWidth={lw} />
      <circle cx={0} cy={-s * 0.82} r={r} fill={skin} stroke={INK} strokeWidth={lw} />
      <path d={`M${-r},${-s * 0.83} A${r},${r} 0 0 1 ${r},${-s * 0.83} Q0,${-s * (back ? 0.7 : 0.93)} ${-r},${-s * 0.83} Z`} fill={i % 4 === 2 ? "#8a5a2e" : INK} />
      {back ? null : <><circle cx={-r * 0.35} cy={-s * 0.8} r={r * 0.13} fill={INK} /><circle cx={r * 0.35} cy={-s * 0.8} r={r * 0.13} fill={INK} /></>}
    </g>
  );
};

/** A crowd of small people over a band, back rows first; each hops on its own beat when `cheer` > 0. */
export const Crowd: React.FC<{ x: number; y: number; w: number; rows?: number; per?: number; s?: number; t: number; cheer?: number; k?: number; seed?: string; back?: boolean; dy?: number }> = ({ x, y, w, rows = 2, per = 12, s = 90, t, cheer = 0, k = 1, seed = "crowd", back, dy = 34 }) => {
  const r = rng(seed), list = Array.from({ length: rows * per }, (_, i) => ({ row: Math.floor(i / per), u: (i % per + 0.5 + (r() - 0.5) * 0.5) / per, p: r(), i: Math.floor(r() * 90) }));
  return <g>{list.map((q, n) => { const kk = clamp01(k * 1.6 - q.p * 0.6); return kk <= 0 ? null : <Peep key={n} x={x + q.u * w} y={y + q.row * dy + (1 - ease(kk)) * 120} s={s * (0.9 + q.row * 0.07)} i={q.i} up={cheer * (0.6 + 0.4 * Math.sin(t / 4 + q.p * 6))} hop={(cheer * 0.9 + 0.06) * Math.abs(Math.sin(t / 5 + q.p * 6)) * s * 0.3} back={back} />; })}</g>;
};

/** The bar: a slatted crate packed with people, its bottom middle at (x, y). They bob, and jump with `jump`. */
export const Crate: React.FC<{ x: number; y: number; w?: number; h?: number; t: number; jump?: number; seed?: number; rot?: number }> = ({ x, y, w = 220, h = 160, t, jump = 0, seed = 0, rot = 0 }) => {
  const n = Math.max(4, Math.round(w / 34)), r = w / n / 2 + 3;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`} data-probe="skip">
      {[0, 1].map((row) => Array.from({ length: n }, (_, i) => { const id = i * 7 + row * 3 + seed, hx = -w / 2 + (i + 0.5) * (w / n) + (row ? 8 : -4), hy = -h - r * 0.35 + row * r * 1.1 - Math.abs(Math.sin(t / 6 + id)) * (5 + jump * 34);
        return <g key={`${row}${i}`}><circle cx={hx} cy={hy} r={r} fill={SKIN[id % SKIN.length]} stroke={INK} strokeWidth={4} /><path d={`M${hx - r},${hy - 2} A${r},${r} 0 0 1 ${hx + r},${hy - 2} Q${hx},${hy - r * 0.8} ${hx - r},${hy - 2} Z`} fill={id % 3 ? INK : SHIRT[id % SHIRT.length]} /><circle cx={hx - r * 0.34} cy={hy + 2} r={3} fill={INK} /><circle cx={hx + r * 0.34} cy={hy + 2} r={3} fill={INK} /></g>; }))}
      <rect x={-w / 2} y={-h} width={w} height={h} fill="#7d4a22" stroke={INK} strokeWidth={6} />
      {[0, 1, 2].map((i) => <rect key={i} x={-w / 2} y={-h + (i * h) / 3 + 5} width={w} height={h / 3 - 10} fill={i % 2 ? "#cf8f50" : "#c1803f"} stroke={INK} strokeWidth={4} />)}
      {[-1, 1].map((d) => <rect key={d} x={d * (w / 2 - 13) - 13} y={-h - 4} width={26} height={h + 6} fill="#e0a566" stroke={INK} strokeWidth={5} />)}
    </g>
  );
};

/** A stack of `n` crates (1, 2 or 4) with its bottom middle at (x, y), the bar's figure on a red board over it. */
export const CrateStack: React.FC<{ x: number; y: number; n: number; t: number; jump?: number; text?: string; hit?: number; grow?: number; w?: number }> = ({ x, y, n, t, jump = 0, text, hit, grow = 1, w }) => {
  const cw = w ?? (n >= 4 ? 176 : n >= 2 ? 190 : 230), ch = cw * 0.66, cols = n >= 2 ? 2 : 1, rows = Math.ceil(n / cols), g = ease(grow);
  return (
    <g>
      {Array.from({ length: n }, (_, i) => { const c = i % cols, r = Math.floor(i / cols), nu = i >= n / 2 && n > 1; const tx = x + (c - (cols - 1) / 2) * cw, ty = y - r * (ch + 26);
        return <Crate key={i} x={nu ? x + (tx - x) * g : tx} y={nu ? ty - (1 - g) * 150 : ty} w={cw - 4} h={ch} t={t} jump={jump} seed={i * 5} />; })}
      {text ? (() => { const tw = Math.max(210, text.length * 37 + 50), ty = y - rows * (ch + 26) - 122; return <Tag x={x - tw / 2} y={ty} w={tw} h={82} text={text} size={56} bg={RED} fg="#ffffff" hit={hit} />; })() : null}
    </g>
  );
};

/** Outlines whose middle is off their land, or too scattered to read: where the face sits (shares of w, h) and its size. */
const FACE: Record<string, [number, number, number]> = {
  "United States of America": [0.02, 0.0, 0.8], Chile: [0.02, -0.05, 0.9], Greece: [-0.16, -0.2, 0.7], Sweden: [-0.06, 0.02, 1], Italy: [-0.12, -0.18, 0.75], "South Africa": [0, 0.02, 0.9], Pakistan: [0, 0.03, 0.8], India: [-0.12, -0.27, 0.62], "United Kingdom": [0.16, 0.22, 0.75], Netherlands: [0.05, 0, 0.8],
};
const ROUND = new Set(["Kiribati", "Tonga", "Seychelles", "Fiji"]);
const USA_PARTS: Record<string, number> = { "United States of America": 0.3, France: 0.3, Netherlands: 0.2, Chile: 0.1, "South Korea": 0.05 };   // the mainland only (no Alaska, no French Guiana), so the token reads big

/** Areas two states claim (Kashmir's parts, the India-China sectors, Crimea; Natural Earth): hatched, no one's, everywhere. */
export const LEFT_OUT = DISPUTED.filter((a) => ["Arunachal Pradesh", "Tirpani Valleys", "Bara Hotii Valleys", "Demchok", "Samdu Valleys", "Jammu and Kashmir", "Shaksam Valley", "Aksai Chin", "Gilgit-Baltistan", "Azad Kashmir", "Siachen Glacier", "Crimea"].includes(a.name));

/** A country as a cut-out token in its flag with a face, its foot at (x, y); scattered island states ride a round islet. */
export const Token: React.FC<{ name: string; x: number; y: number; size: number; mood?: Mood; rot?: number; sx?: number; sy?: number; o?: number; id: string; face?: number }> = ({ name, x, y, size, mood = "neutral", rot = 0, sx = 1, sy = 1, o = 1, id, face = 1 }) => {
  const sh = useMemo(() => (ROUND.has(name) ? null : shapeOf(name, size, USA_PARTS[name] ?? 0.05)), [name, size]);
  const w = sh?.w ?? size, h = sh?.h ?? size, d = sh?.d ?? `M${-size / 2},0 a${size / 2},${size / 2} 0 1 0 ${size},0 a${size / 2},${size / 2} 0 1 0 ${-size},0 Z`;
  const hatch = useMemo(() => (sh && ["India", "China", "Pakistan"].includes(name) ? LEFT_OUT.map((a) => sh.draw({ type: "Feature", properties: {}, geometry: a.geometry })).join(" ") : ""), [sh, name]);
  const f = FACE[name] ?? [0, 0, 1], cid = `tk${id.replace(/[^a-zA-Z0-9]/g, "")}`;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${sx} ${sy}) translate(0 ${-h / 2})`} opacity={o}>
      <defs><clipPath id={cid}><path d={d} /></clipPath></defs>
      <path d={d} fill={INK} opacity={0.25} transform="translate(9 11)" />
      <path d={d} fill="#fffdf6" stroke="#fffdf6" strokeWidth={17} strokeLinejoin="round" />
      <path d={d} fill="#f2b544" />
      {hasFlag(name) ? <g clipPath={`url(#${cid})`}><FlagArt name={name} x={-w / 2} y={-h / 2} w={w} h={h} cover wave={false} /></g> : null}
      {hatch ? <g clipPath={`url(#${cid})`}><defs><pattern id={`${cid}h`} width={14} height={14} patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width={14} height={14} fill="#d5d9e4" /><rect width={6} height={14} fill="#98a1bd" /></pattern></defs><path d={hatch} fill={`url(#${cid}h)`} stroke="#5b6b93" strokeWidth={3} strokeDasharray="8 6" /></g> : null}
      <path d={d} fill="none" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <ShapeFace x={f[0] * w} y={f[1] * h} s={Math.max(74, Math.min(170, Math.min(w, h) * 0.6)) * f[2] * face} mood={mood} seed={id} />
    </g>
  );
};
/** How tall a token stands, so plates and rulers sit on it. */
export const tokenH = (name: string, size: number): number => (ROUND.has(name) ? size : shapeOf(name, size, USA_PARTS[name] ?? 0.05)?.h ?? size);

/** Dust kicked up where something heavy lands. */
export const Dust: React.FC<{ x: number; y: number; k: number; w?: number }> = ({ x, y, k, w = 260 }) => (k <= 0 || k >= 1 ? null : (
  <g data-probe="skip" opacity={1 - k}>{Array.from({ length: 9 }, (_, i) => <circle key={i} cx={x + (i / 8 - 0.5) * w * (1 + k * 1.3)} cy={y - Math.sin((i / 8) * Math.PI) * 50 * k - 6} r={12 + 26 * k * (0.6 + (i % 3) * 0.3)} fill="#efe3c6" stroke={INK} strokeWidth={3} strokeOpacity={0.35} />)}</g>
));

/** A palm, swaying. */
export const Palm: React.FC<{ x: number; y: number; h: number; t: number; lean?: number }> = ({ x, y, h, t, lean = 20 }) => {
  const sway = Math.sin(t / 26 + x) * 6, tx = x + lean + sway, ty = y - h;
  return (
    <g data-probe="skip">
      <path d={`M${x - 11},${y} Q${x + lean * 0.2},${y - h * 0.5} ${tx - 7},${ty} h14 Q${x + lean * 0.2 + 22},${y - h * 0.5} ${x + 13},${y} Z`} fill="#a8713f" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      {[-160, -125, -85, -40, -10, 25].map((a, i) => { const q = ((a + sway * 1.5) * Math.PI) / 180, L = h * 0.42, ex = tx + Math.cos(q) * L, ey = ty + Math.sin(q) * L * 0.6 + L * 0.28; return <path key={i} d={`M${tx},${ty} Q${tx + Math.cos(q) * L * 0.5},${ty + Math.sin(q) * L * 0.8 - 26} ${ex},${ey} Q${tx + Math.cos(q) * L * 0.5},${ty + Math.sin(q) * L * 0.5 + 18} ${tx},${ty} Z`} fill={i % 2 ? "#3f9a5c" : "#57b36f"} stroke={INK} strokeWidth={5} strokeLinejoin="round" />; })}
      <circle cx={tx - 9} cy={ty + 11} r={9} fill="#7a4a24" stroke={INK} strokeWidth={4} /><circle cx={tx + 10} cy={ty + 13} r={9} fill="#7a4a24" stroke={INK} strokeWidth={4} />
    </g>
  );
};

/** A row of townhouses or huts standing on y. */
export const Houses: React.FC<{ x: number; y: number; n: number; w?: number; h?: number; seed?: string; lit?: boolean; colors?: string[] }> = ({ x, y, n, w = 110, h = 150, seed = "row", lit, colors = ["#f4c98b", "#e99a7a", "#f7e3b5", "#d98a6a", "#cfe0d2"] }) => {
  const r = rng(seed);
  return (
    <g data-probe="skip">{Array.from({ length: n }, (_, i) => { const hh = h * (0.75 + r() * 0.5), xx = x + i * w, c = colors[Math.floor(r() * colors.length)]!; return (
      <g key={i}><rect x={xx} y={y - hh} width={w - 4} height={hh} fill={c} stroke={INK} strokeWidth={5} /><path d={`M${xx - 8},${y - hh} L${xx + w / 2 - 2},${y - hh - 44} L${xx + w + 4},${y - hh} Z`} fill={shade(c, -0.4)} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        {[0, 1].map((a) => [0, 1].map((b) => (hh - 40 - b * 52 > 20 ? <rect key={`${a}${b}`} x={xx + 18 + a * (w * 0.42)} y={y - hh + 22 + b * 52} width={24} height={30} fill={lit ? GOLD : "#8fd0ec"} stroke={INK} strokeWidth={4} /> : null)))}</g>); })}</g>
  );
};

/** This video's own pieces, by name. */
const PIECES = { Water, FlagPole, Cloud, Sky, Peep, Crowd, Crate, CrateStack, Token, Dust, Palm, Houses };
export default PIECES;
