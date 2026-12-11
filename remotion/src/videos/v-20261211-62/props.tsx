// Shared pieces for "Rasgulla Bengal ka ya Odisha ka? GI tag ka jawab" (India Maps, every_state, Har State Ka #1):
// India's official map fills state by state with each state's GI-tagged food on a receipt-style tag, its year (from
// params.fig) under it; the GI stamp slams on each; Bengal and Odisha each end with their own rasgulla tag.
// Dish names come from params.labels; every figure from params.fig.
import React from "react";
import { INK, STROKE, Stage, Txt, View, motion } from "../../flat/kit";
import { Alive, Stamp } from "../../flat/life";
import { useAt } from "../../flat/map";
import { CoastSurf, IndiaMap, SeaRipples, frameOf, lerpFrame, stateColours, type StateFx } from "../../flat/india";
import type { SceneProps } from "../../scenes/kit";

export type Frame = { center: [number, number]; scale: number };
export type LL = [number, number];
export type M = ReturnType<typeof motion>;

export const ORDER = ["West Bengal", "Madhya Pradesh", "Bihar", "Telangana", "Andhra Pradesh", "Goa", "Tamil Nadu", "Karnataka", "Odisha"];
const TONES = ["#e8453c", "#f08a3c", "#ffc43d", "#2fb5a5", "#3d8bd9", "#b467c9", "#e66aa0", "#8fbf3f"];
export const COLOUR: Record<string, string> = { ...stateColours(TONES, ORDER, 1), "West Bengal": "#e66aa0", Odisha: "#ffc43d" };
export const BG = "#2a1f18";

export const PIN: Record<string, LL> = {
  "West Bengal": [88.0, 23.2], Odisha: [84.6, 20.4], "Madhya Pradesh": [75.04, 23.33], Bihar: [85.6, 25.2],
  Telangana: [78.47, 17.38], "Andhra Pradesh": [81.13, 16.18], Goa: [74.0, 15.35], "Tamil Nadu": [77.62, 9.51], Karnataka: [75.0, 15.46],
};

const up = (f: Frame, px: number): Frame => ({ center: [f.center[0], f.center[1] - px / (f.scale * Math.PI / 180)], scale: f.scale });
const fit = (names: string[], pad: number, h = 900, lift = -120): Frame => up(frameOf(names, 1080, h, pad), lift);
export const F = {
  india: fit(["India"], 60, 1100, -180),
  east: fit(["West Bengal", "Odisha", "Jharkhand"], 90),
  bengal: fit(["West Bengal"], 150),
  mp: fit(["Madhya Pradesh"], 90),
  central: fit(["Madhya Pradesh", "Uttar Pradesh", "Bihar"], 60),
  bihar: fit(["Bihar", "Jharkhand"], 120),
  deccan: fit(["Telangana", "Andhra Pradesh"], 90),
  ap: fit(["Andhra Pradesh"], 110),
  goa: fit(["Goa", "Karnataka"], 110),
  south: fit(["Tamil Nadu", "Kerala", "Karnataka"], 80),
  karnataka: fit(["Karnataka"], 120),
} satisfies Record<string, Frame>;

export const camera = (m: M, keys: [number, Frame][]): Frame => {
  let f = keys[0]![1];
  for (let i = 1; i < keys.length; i++) f = lerpFrame(f, keys[i]![1], m.lerp([keys[i]![0] - 4, keys[i]![0] + 18], [0, 1]));
  return f;
};

export const painted = (names: string[]): Record<string, StateFx> => Object.fromEntries(names.map((n) => [n, { fill: COLOUR[n]! }]));

export const At: React.FC<{ at: LL; children: (x: number, y: number) => React.ReactNode }> = ({ at, children }) => {
  const xy = useAt()(at);
  return xy ? <>{children(xy[0], xy[1])}</> : null;
};

/** A receipt-style food tag on a stem (its stem's foot at x, y): the dish name, the year under it. */
export const FoodTag: React.FC<{ x: number; y: number; name: string; year?: string; k: number; yearK?: number; hit?: number; out?: number; dx?: number; dy?: number }> = ({ x, y, name, year, k, yearK = 1, hit, out, dx = 0, dy = -170 }) => {
  if (k <= 0) return null;
  const fs = 46;
  const w = Math.max(260, name.length * fs * 0.52 + 60);
  const h = year && yearK > 0 ? 170 : 96;
  const cx = x + dx, cy = y + dy;
  return (
    <Alive x={cx} y={cy} k={k} hit={hit} out={out} idle={0.5}>
      <line x1={x} y1={y} x2={cx} y2={cy + h / 2} stroke={INK} strokeWidth={5} />
      <circle cx={x} cy={y} r={10} fill="#ffffff" stroke={INK} strokeWidth={4} />
      <rect x={cx - w / 2 + 8} y={cy - h / 2 + 10} width={w} height={h} rx={10} fill={INK} opacity={0.35} />
      <path d={`M${cx - w / 2} ${cy - h / 2} H${cx + w / 2} V${cy + h / 2 - 10} l-20 10 l-20 -10 l-20 10 l-20 -10 H${cx - w / 2} Z`} fill="#fffaf0" stroke={INK} strokeWidth={STROKE} />
      <Txt x={cx} y={cy - h / 2 + 52} size={fs} fill={INK} weight={800}>{name}</Txt>
      {year && yearK > 0 ? <g opacity={Math.min(1, yearK * 2)}><Txt x={cx} y={cy - h / 2 + 122} size={54} fill="#b3261e" weight={800}>{year}</Txt></g> : null}
    </Alive>
  );
};

/** A bowl of rasgulla (screen pixels, its foot at x, y). */
export const Bowl: React.FC<{ x: number; y: number; s?: number; k?: number; hit?: number; t: number }> = ({ x, y, s = 1, k = 1, hit, t }) => {
  if (k <= 0) return null;
  return (
    <Alive x={x} y={y} k={k} hit={hit} idle={0.6} shadow={170 * s}>
      <g transform={`translate(${x} ${y}) scale(${s})`}>
        <ellipse cx={0} cy={-70} rx={92} ry={22} fill="#f3e6b8" stroke={INK} strokeWidth={4} />
        {[-44, 0, 44, -22, 22].map((dx, i) => (
          <g key={i}>
            <circle cx={dx} cy={i < 3 ? -78 : -100} r={26} fill="#fffdf6" stroke={INK} strokeWidth={4} />
            <circle cx={dx - 8} cy={(i < 3 ? -78 : -100) - 8} r={6} fill="#ffffff" opacity={0.6 + 0.4 * Math.sin(t / 9 + i)} />
          </g>
        ))}
        <path d="M-100 -70 Q0 40 100 -70 Z" fill="#c7d8e8" stroke={INK} strokeWidth={STROKE} />
        <path d="M-60 -40 Q0 0 60 -40" fill="none" stroke="#ffffff" strokeWidth={5} opacity={0.6} />
      </g>
    </Alive>
  );
};

/** The GI register: a big open ledger (screen pixels, middle x, y) swinging down with `k`. */
export const Register: React.FC<{ x: number; y: number; k: number; hit?: number }> = ({ x, y, k, hit }) => {
  if (k <= 0) return null;
  const drop = (1 - Math.min(1, k)) * -360;
  return (
    <Alive x={x} y={y} k={k} hit={hit} idle={0.3}>
      <g transform={`translate(${x} ${y + drop})`}>
        <rect x={-300} y={-120} width={600} height={240} rx={14} fill="#7a2e22" stroke={INK} strokeWidth={STROKE} />
        <rect x={-282} y={-106} width={276} height={212} fill="#fbf4e2" stroke={INK} strokeWidth={4} />
        <rect x={6} y={-106} width={276} height={212} fill="#fbf4e2" stroke={INK} strokeWidth={4} />
        {[0, 1, 2, 3].map((i) => <line key={i} x1={-260} x2={-30} y1={-30 + i * 34} y2={-30 + i * 34} stroke="#c9bfa5" strokeWidth={4} />)}
        {[0, 1, 2, 3].map((i) => <line key={i} x1={30} x2={260} y1={-30 + i * 34} y2={-30 + i * 34} stroke="#c9bfa5" strokeWidth={4} />)}
        <Txt x={-144} y={-66} size={48} fill={INK} weight={800}>जीआई</Txt>
        <Txt x={144} y={-66} size={48} fill={INK} weight={800}>रजिस्टर</Txt>
      </g>
    </Alive>
  );
};


/** One dish drawn as a thing (screen pixels, its foot at x, y), landing with `k` and punched on `hit`. Drawn shapes
 * only (no photo): sev as golden threads in a bowl, khaja as a layered pastry stack, haleem as a brown stew bowl,
 * laddu as round yellow balls on a plate, bebinca as a layered cake slice, palkova as milk-sweet blocks, peda as
 * brown discs on a plate. */
export const Dish: React.FC<{ kind: string; x: number; y: number; k: number; hit?: number; s?: number; t: number }> = ({ kind, x, y, k, hit, s = 1, t }) => {
  if (k <= 0) return null;
  const plate = (c = "#f4f1ea") => <ellipse cx={0} cy={-10} rx={110} ry={30} fill={c} stroke={INK} strokeWidth={5} />;
  const bowl = (c: string) => (
    <g>
      <ellipse cx={0} cy={-62} rx={92} ry={22} fill={c} stroke={INK} strokeWidth={4} />
      <path d="M-96 -62 Q0 46 96 -62 Z" fill="#c7d8e8" stroke={INK} strokeWidth={STROKE} />
    </g>
  );
  let body: React.ReactNode = null;
  if (kind === "sev") body = (<g>{bowl("#e7b23a")}{Array.from({ length: 9 }, (_, i) => <path key={i} d={`M${-70 + i * 17} -60 q8 -${18 + (i % 3) * 6} 16 0`} fill="none" stroke="#c98a1c" strokeWidth={6} strokeLinecap="round" />)}</g>);
  else if (kind === "khaja") body = (<g>{plate()}{[0, 1, 2].map((i) => <g key={i}><rect x={-70 + i * 8} y={-50 - i * 34} width={130} height={30} rx={12} fill="#f2c46b" stroke={INK} strokeWidth={4} />{[0, 1, 2, 3].map((j) => <line key={j} x1={-60 + i * 8 + j * 30} y1={-44 - i * 34} x2={-60 + i * 8 + j * 30 + 18} y2={-26 - i * 34} stroke="#d49a3a" strokeWidth={3} />)}</g>)}</g>);
  else if (kind === "haleem") body = (<g>{bowl("#8a5a2b")}<circle cx={-20} cy={-66} r={8} fill="#5a8a3a" /><circle cx={24} cy={-60} r={7} fill="#e9d6a0" /><path d="M-40 -70 q20 -10 40 0" stroke="#5e3a18" strokeWidth={4} fill="none" /></g>);
  else if (kind === "laddu") body = (<g>{plate()}{[[-50, -40], [0, -44], [50, -40], [-25, -82], [25, -82]].map(([cx, cy], i) => <g key={i}><circle cx={cx} cy={cy} r={30} fill="#f5b52e" stroke={INK} strokeWidth={4} />{[0, 1, 2].map((j) => <circle key={j} cx={cx! - 10 + j * 10} cy={cy! - 6 + (j % 2) * 10} r={3} fill="#c97f10" />)}</g>)}</g>);
  else if (kind === "bebinca") body = (<g>{plate()}{Array.from({ length: 6 }, (_, i) => <rect key={i} x={-70} y={-40 - i * 16} width={140} height={16} fill={i % 2 ? "#b8752e" : "#e9b45a"} stroke={INK} strokeWidth={3} />)}</g>);
  else if (kind === "palkova") body = (<g>{plate()}{[[-50, -36], [10, -36], [-20, -72]].map(([bx, by], i) => <rect key={i} x={bx} y={by} width={56} height={36} rx={8} fill="#f6e7c4" stroke={INK} strokeWidth={4} />)}</g>);
  else if (kind === "peda") body = (<g>{plate()}{[[-50, -34], [0, -38], [50, -34], [-25, -64], [25, -64]].map(([cx, cy], i) => <g key={i}><ellipse cx={cx} cy={cy} rx={32} ry={16} fill="#a8682e" stroke={INK} strokeWidth={4} /><circle cx={cx} cy={cy! - 2} r={4} fill="#6e3e14" /></g>)}</g>);
  return (
    <Alive x={x} y={y} k={k} hit={hit} idle={0.5} shadow={200 * s}>
      <g transform={`translate(${x} ${y + Math.sin(t / 14) * 2}) scale(${s})`}>{body}</g>
    </Alive>
  );
};

export { Stamp };

/** One fill-up beat: `before` already painted; each of `items` paints on its word, its tag pops on `tagAt`
 * (default the same word) with its dish from params.labels and its year from params.fig (`figKey`). */
export const FillBeat: React.FC<{
  p: SceneProps;
  before: string[];
  items: { state: string; at: string; tagAt?: string; figKey: string; dx?: number; dy?: number; fallback: number; stamp?: string; dish?: string; dishAt?: string; ddx?: number; ddy?: number }[];
  keys: [string | 0, Frame][];
  bg?: string;
  children?: (m: M) => React.ReactNode;
  over?: (m: M) => React.ReactNode;
  extra?: (m: M) => Record<string, StateFx>;
}> = ({ p, before, items, keys, bg = BG, children, over, extra }) => {
  const m = motion(p);
  const labels = (p.beat.params as { labels?: Record<string, string> }).labels ?? {};
  const fig = (p.beat.params as { fig?: Record<string, string> }).fig ?? {};
  const base = camera(m, keys.map(([e, f], i) => [e === 0 ? 0 : m.at(e, 10 + i * 30), f] as [number, Frame]));
  // same-size pans on the camera keys given in seconds (params.camera), so the map moves while a year is read
  const secs = ((p.beat.params as { camera?: { sec?: number }[] }).camera ?? []).map((c) => c.sec ?? 0).filter((s) => s > 0);
  let dx = 0;
  secs.forEach((s, i) => { const k = Math.round(s * p.fps); dx += (i % 2 === 0 ? 0.3 : -0.25) * m.lerp([k - 4, k + 18], [0, 1]); });
  const frame: Frame = { center: [base.center[0] + dx, base.center[1] + dx * 0.3], scale: base.scale };
  const states: Record<string, StateFx> = { ...painted(before), ...(extra ? extra(m) : {}) };
  for (const it of items) {
    const a = m.at(it.at, it.fallback);
    states[it.state] = { fill: COLOUR[it.state]!, paint: m.lerp([a, a + 14], [0, 1]), from: PIN[it.state], lift: 0.1 + 0.45 * m.pulse(a + 8, 14), trace: m.lerp([a, a + 20], [0, 1]) };
  }
  return (
    <Stage p={p} bg={bg} vignette={0.3}>
      <View zoom={1.02 + m.wave(70, 0.012)}>
        <IndiaMap w={1080} h={1920} frame={frame} states={states} dim={0.45} sheet="#efe5cf">
          <g data-probe="skip"><SeaRipples t={m.t} gap={56} /><CoastSurf t={m.t} k={0.8} /></g>
          {children ? children(m) : null}
          {items.map((it) => {
            const a = m.at(it.at, it.fallback), ta = m.at(it.tagAt ?? it.at, a + 8);
            return (
              <At key={it.state} at={PIN[it.state]!}>{(x, y) => (
                <g>
                  {it.dish ? <Dish kind={it.dish} x={x + (it.ddx ?? 190)} y={y + (it.ddy ?? 150)} s={1.35} k={m.pop(m.at(it.dishAt ?? it.at, a) - 2, 8)} hit={m.at(it.dishAt ?? it.at, a) + 8} t={m.t} /> : null}
                  <FoodTag x={x} y={y} name={labels[it.state] ?? ""} year={fig[it.figKey]} k={m.pop(a + 2, 8)} yearK={m.lerp([ta, ta + 8], [0, 1])} hit={ta + 8} dx={it.dx} dy={it.dy} />
                  {it.stamp !== undefined && m.t >= m.at(it.stamp, ta) - 2 ? <Stamp x={x - 30} y={y + 110} text="जीआई" size={50} k={m.pop(m.at(it.stamp, ta) - 2, 6)} rot={-10} /> : null}
                </g>
              )}</At>
            );
          })}
        </IndiaMap>
      </View>
      {over ? over(m) : null}
    </Stage>
  );
};
export default FillBeat;
