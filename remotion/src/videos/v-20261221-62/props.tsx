// Shared pieces for "Rajasthan kitni riyasaton se bana?" (India Maps, india_through_time): India's official map with
// Rajasthan as the subject; the princely states pictured as small gold crowns standing on the map (their number
// pictures "many", never a figure: every figure comes from params.fig), merging into today's states.
import React, { useId } from "react";
import { AbsoluteFill, Easing } from "remotion";
import { FONT } from "../../design/fonts";
import { INK, STROKE, SourceLine, Stage, Txt, View, motion, rng } from "../../flat/kit";
import { Alive, useClock } from "../../flat/life";
import { useAt, useMap } from "../../flat/map";
import { IndiaMap, statePoints, stateShape, type StateFx } from "../../flat/india";
import type { SceneProps } from "../../scenes/kit";

export type LL = [number, number];
export type M = ReturnType<typeof motion>;
export type Cam = { c: LL; ppd: number };

export const BG = "#1b1730";
export const RAJ = "#e8a23c";
export const GOLD = "#ffcf3f";
export const CITY: Record<string, LL> = { Jaipur: [75.79, 26.91], Jodhpur: [73.02, 26.24], Udaipur: [73.71, 24.58], Bikaner: [73.31, 28.02] };
export const CITY_HI: Record<string, string> = { Jaipur: "जयपुर", Jodhpur: "जोधपुर", Udaipur: "उदयपुर", Bikaner: "बीकानेर" };

export const C = {
  raj: { c: [74.0, 26.6], ppd: 118 },
  rajClose: { c: [74.3, 26.4], ppd: 150 },
  jaipur: { c: [75.6, 26.8], ppd: 190 },
  jodhpur: { c: [73.3, 26.3], ppd: 190 },
  udaipur: { c: [73.8, 24.9], ppd: 190 },
  bikaner: { c: [73.4, 27.8], ppd: 190 },
  india: { c: [80.5, 23.0], ppd: 42 },
  north: { c: [78.0, 25.5], ppd: 60 },
  full: { c: [79.3, 23.8], ppd: 52 },
} satisfies Record<string, Cam>;

/** The camera eases on a sine: no snap at the middle of a long dive or pull. */
const CAM_EASE = Easing.inOut(Easing.sin);
const lerpCam = (a: Cam, b: Cam, k: number): Cam => {
  const q = Math.max(0, Math.min(1, k));
  return { c: [a.c[0] + (b.c[0] - a.c[0]) * q, a.c[1] + (b.c[1] - a.c[1]) * q], ppd: Math.exp(Math.log(a.ppd) + (Math.log(b.ppd) - Math.log(a.ppd)) * q) };
};
export const camAt = (m: M, keys: [number, Cam, number?][]): Cam => {
  let f = keys[0]![1];
  for (let i = 1; i < keys.length; i++) f = lerpCam(f, keys[i]![1], m.lerp([keys[i]![0] - 3, keys[i]![0] + (keys[i]![2] ?? 20)], [0, 1], CAM_EASE));
  return { c: [f.c[0] + m.wave(150, 0.05 * 100 / f.ppd), f.c[1] + m.wave(190, 0.04 * 100 / f.ppd)], ppd: f.ppd * (1 + m.wave(170, 0.006)) };
};
const toFrame = (cam: Cam): { center: LL; scale: number } => ({ center: [cam.c[0], cam.c[1] - 160 / cam.ppd], scale: cam.ppd * 180 / Math.PI });

export const At: React.FC<{ at: LL; children: (x: number, y: number) => React.ReactNode }> = ({ at, children }) => {
  const xy = useAt()(at);
  return xy ? <>{children(xy[0], xy[1])}</> : null;
};

export type Params = { fig?: Record<string, string> };
export const figOf = (p: SceneProps) => (p.beat.params as Params).fig ?? {};

/** One map beat: the camera through keys (event names or frames), painted states, things on the map. */
export const MapBeat: React.FC<{
  p: SceneProps; keys: [string | number, Cam, number?][]; states: (m: M) => Record<string, StateFx>;
  children?: (m: M) => React.ReactNode; over?: (m: M) => React.ReactNode; source?: boolean; sheet?: string;
  /** 0..1: the "princely borders are approximate" tag, shown only while the kingdoms' patches or old lines are on screen */
  approx?: (m: M) => number;
}> = ({ p, keys, states, children, over, source, sheet = "#efe5cf", approx }) => {
  const m = motion(p);
  const cam = camAt(m, keys.map(([e, c, d], i) => [typeof e === "number" ? e : m.at(e, 12 + i * 30), c, d] as [number, Cam, number?]));
  return (
    <AbsoluteFill>
      <Stage p={p} bg={BG} vignette={0.32}>
        <View zoom={1.01 + m.wave(80, 0.006)}>
          <IndiaMap w={1080} h={1920} frame={toFrame(cam)} states={states(m)} dim={0.45} sheet={sheet}>
            {children ? children(m) : null}
          </IndiaMap>
        </View>
        {over ? over(m) : null}
      </Stage>
      {source ? <SourceLine p={p} /> : null}
      {/* the kingdoms' patches are drawn by code round their capitals, not the historic borders: said while they show */}
      {approx && approx(m) > 0.01 ? <div style={{ position: "absolute", left: 0, right: 0, top: 1262, display: "flex", justifyContent: "center", pointerEvents: "none", opacity: approx(m) }}>
        <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 44, lineHeight: 1.2, color: "#fff", background: "rgba(10,12,24,0.66)", padding: "6px 24px", borderRadius: 26 }}>रियासतों की सीमाएँ अनुमानित</div>
      </div> : null}
    </AbsoluteFill>
  );
};

/** A small gold crown (its foot at x, y). */
export const Crown: React.FC<{ x: number; y: number; s?: number; k: number; hit?: number; out?: number; seed?: string | number; glow?: number; drop?: number; tilt?: number; hop?: number }> = ({ x, y, s = 1, k, hit, out, seed, glow = 0, drop = 0, tilt = 0, hop }) => {
  const { t } = useClock();
  if (k <= 0) return null;
  const h = hop === undefined ? 0 : t - hop;
  const fall = drop * (1 - Math.min(1, k)) ** 2 + (h >= 0 && h < 12 ? 34 * s * Math.sin((Math.PI * h) / 12) : 0);
  return (
    <g transform={`translate(0 ${-fall}) rotate(${tilt} ${x} ${y})`}>
    <Alive x={x} y={y} k={k} hit={hit} out={out} idle={0.6} seed={seed} shadow={46 * s}>
      <g transform={`translate(${x} ${y}) scale(${s})`}>
        {glow > 0 ? <circle cx={0} cy={-22} r={40} fill={GOLD} opacity={0.35 * glow} /> : null}
        <path d="M-24 0 L-27 -32 L-13 -18 L0 -40 L13 -18 L27 -32 L24 0 Z" fill={GOLD} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
        <rect x={-25} y={-8} width={50} height={9} rx={3} fill="#e0a21f" stroke={INK} strokeWidth={3} />
        <circle cx={0} cy={-40} r={5} fill="#e8453c" stroke={INK} strokeWidth={2} />
        <circle cx={-27} cy={-32} r={4} fill="#3d8bd9" stroke={INK} strokeWidth={2} />
        <circle cx={27} cy={-32} r={4} fill="#3d8bd9" stroke={INK} strokeWidth={2} />
      </g>
    </Alive>
    </g>
  );
};

/** Crowns standing on a state (or "India"), on a grid of `cell` km with a seeded jitter; `k(i, n)` gives each crown its
 * 0 -> 1 (drop-ins in order, west to east, or all at once), `hit(i)` its punch, `pull` 0 -> 1 draws each crown toward
 * `to` [lon, lat] (merging). */
export const Crowns: React.FC<{
  state: string; cell: [number, number]; k: (i: number, n: number) => number; hit?: (i: number) => number | undefined; out?: number;
  s?: number; pull?: number; to?: LL; skip?: (p: LL) => boolean; drop?: number; outAt?: (i: number, n: number) => number;
}> = ({ state, cell, k, hit, out, s = 1, pull = 0, to, skip, drop = 0, outAt }) => {
  const at = useAt();
  const r = rng(`crowns-${state}-${cell.join("x")}`);
  const pts = statePoints(state, cell).map((pt) => [pt[0] + (r() - 0.5) * cell[0] / 160, pt[1] + (r() - 0.5) * cell[1] / 160] as LL).filter((pt) => !(skip && skip(pt)));
  const dest = to ? at(to) : null;
  return (
    <g data-probe="skip">
      {pts.map((pt, i) => {
        const xy = at(pt);
        if (!xy) return null;
        const q = Math.max(0, Math.min(1, pull));
        const x = dest ? xy[0] + (dest[0] - xy[0]) * q : xy[0], y = dest ? xy[1] + (dest[1] - xy[1]) * q : xy[1];
        return <Crown key={i} x={x} y={y} s={s * (1 - 0.6 * q)} k={k(i, pts.length)} hit={hit ? hit(i) : undefined} out={outAt ? outAt(i, pts.length) : out} seed={i} drop={drop} />;
      })}
    </g>
  );
};

/** A counter board on a stand (centred at x, y) with a label over a value from params.fig. */
export const Board: React.FC<{ x: number; y: number; label: string; value: string; k: number; hit?: number; out?: number; w?: number; fs?: number }> = ({ x, y, label, value, k, hit, out, w = 520, fs = 110 }) => {
  if (k <= 0) return null;
  const h = fs * 2.1;
  return (
    <Alive x={x} y={y + h / 2} k={k} hit={hit} out={out} idle={0.4} shadow={w * 0.6}>
      <rect x={x - w / 2 + 10} y={y - h / 2 + 12} width={w} height={h} rx={26} fill={INK} opacity={0.3} />
      <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={26} fill="#2a2140" stroke={INK} strokeWidth={STROKE} />
      <rect x={x - w / 2 + 14} y={y - h / 2 + 14} width={w - 28} height={h - 28} rx={18} fill="none" stroke={GOLD} strokeWidth={4} />
      <Txt x={x} y={y - h * 0.24} size={48} fill={GOLD} weight={800}>{label}</Txt>
      {value ? <Txt x={x} y={y + h * 0.14} size={fs} fill="#ffffff" weight={900}>{value}</Txt> : null}
    </Alive>
  );
};

/** A name pennant on a short pole (its foot at x, y). */
export const Pennant: React.FC<{ x: number; y: number; text: string; k: number; hit?: number; out?: number; fs?: number; color?: string }> = ({ x, y, text, k, hit, out, fs = 54, color = "#b3462f" }) => {
  if (k <= 0) return null;
  const w = text.length * fs * 0.6 + fs * 1.3, h = fs * 1.5, top = y - 150;
  if (x + w > 1000) { const dx = x + w - 1000; x -= dx; }
  return (
    <Alive x={x} y={y} k={k} hit={hit} out={out} idle={0.5}>
      <line x1={x} y1={y} x2={x} y2={top} stroke={INK} strokeWidth={7} strokeLinecap="round" />
      <path d={`M${x} ${top} L${x + w} ${top} L${x + w - fs * 0.4} ${top + h / 2} L${x + w} ${top + h} L${x} ${top + h} Z`} fill={color} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <Txt x={x + (w - fs * 0.3) / 2} y={top + h / 2 + 2} size={fs} fill="#ffffff" weight={800}>{text}</Txt>
    </Alive>
  );
};

// ------------------------------------------------------------------ the riyasat patchwork
/** The princely states of Rajputana by their capitals [lon, lat] (approximate seats; the patches are a picture of
 * "many kingdoms side by side", cut from each capital's nearest ground, never the true historic borders). */
export const RIYASAT: { n: string; hi: string; at: LL }[] = [
  { n: "Jaipur", hi: "जयपुर", at: [75.79, 26.91] }, { n: "Jodhpur", hi: "जोधपुर", at: [73.02, 26.24] },
  { n: "Udaipur", hi: "उदयपुर", at: [73.71, 24.58] }, { n: "Bikaner", hi: "बीकानेर", at: [73.31, 28.02] },
  { n: "Jaisalmer", hi: "जैसलमेर", at: [70.91, 26.92] }, { n: "Alwar", hi: "अलवर", at: [76.6, 27.56] },
  { n: "Bharatpur", hi: "भरतपुर", at: [77.49, 27.22] }, { n: "Kota", hi: "कोटा", at: [75.83, 25.18] },
  { n: "Bundi", hi: "बूंदी", at: [75.64, 25.44] }, { n: "Dholpur", hi: "धौलपुर", at: [77.89, 26.7] },
  { n: "Karauli", hi: "करौली", at: [77.02, 26.5] }, { n: "Tonk", hi: "टोंक", at: [75.79, 26.17] },
  { n: "Sirohi", hi: "सिरोही", at: [72.86, 24.89] }, { n: "Banswara", hi: "बांसवाड़ा", at: [74.44, 23.55] },
  { n: "Dungarpur", hi: "डूंगरपुर", at: [73.71, 23.84] }, { n: "Pratapgarh", hi: "प्रतापगढ़", at: [74.78, 24.03] },
  { n: "Kishangarh", hi: "किशनगढ़", at: [74.86, 26.59] }, { n: "Jhalawar", hi: "झालावाड़", at: [76.16, 24.6] },
  { n: "Shahpura", hi: "शाहपुरा", at: [75.0, 25.63] },
];
/** Each capital's crown size (1 where it has room, smaller where kingdoms crowd together in the east). */
export const CROWN_S: number[] = RIYASAT.map((r, i) => {
  const nn = Math.min(...RIYASAT.filter((_, j) => j !== i).map((o) => Math.hypot(o.at[0] - r.at[0], o.at[1] - r.at[1])));
  return Math.max(0.6, Math.min(1, nn / 0.8));
});
export const RI = (n: string) => RIYASAT.findIndex((r) => r.n === n);
export const HEART: LL = [73.9, 26.9];

type P = [number, number];
const clipHalf = (poly: P[], a: P, b: P): P[] => {
  const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, nx = b[0] - a[0], ny = b[1] - a[1];
  const side = (p: P) => (p[0] - mx) * nx + (p[1] - my) * ny;
  const out: P[] = [];
  for (let i = 0; i < poly.length; i++) {
    const p = poly[i]!, q = poly[(i + 1) % poly.length]!, sp = side(p), sq = side(q);
    if (sp <= 0) out.push(p);
    if ((sp <= 0) !== (sq <= 0)) { const u = sp / (sp - sq); out.push([p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u]); }
  }
  return out;
};
/** Each capital's nearest ground (a Voronoi cell in lon/lat, which the equirectangular map keeps as drawn). */
const CELLS: P[][] = RIYASAT.map((r, i) => RIYASAT.reduce<P[]>((poly, o, j) => (j === i ? poly : clipHalf(poly, r.at, o.at)),
  [[67.5, 21.5], [80, 21.5], [80, 31.5], [67.5, 31.5]]));
const touches = (i: number, j: number) => CELLS[i]!.some((p) => CELLS[j]!.some((q) => Math.hypot(p[0] - q[0], p[1] - q[1]) < 1e-6));
/** Kingdom colours: strong, warm and cool, no two neighbours alike. */
const KPAL = ["#e0603f", "#f2b441", "#c7477a", "#3f9fb5", "#8fb24a", "#9a6fd0", "#e8873a", "#d64f55"];
export const KCOL: string[] = (() => {
  const c: number[] = [];
  RIYASAT.forEach((_, i) => {
    const used = new Set(c.filter((_, j) => touches(i, j)));
    let k = i % KPAL.length;
    for (let n = 0; n < KPAL.length && used.has(k); n++) k = (k + 1) % KPAL.length;
    c.push(k);
  });
  return c.map((k) => KPAL[k]!);
})();
export const mix = (a: string, b: string, k: number) => {
  const q = Math.max(0, Math.min(1, k));
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16)), pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return `#${pa.map((v, i) => Math.round(v + (pb[i]! - v) * q).toString(16).padStart(2, "0")).join("")}`;
};

export type CellFx = {
  /** colour (default the kingdom's own) */ fill?: string;
  /** border in ink, 0..1, and how far it has drawn itself 0..1 */ edge?: number; draw?: number;
  /** a white dashed ghost border (the old lines remembered), 0..1 */ ghost?: number;
  /** rises off the state with a shadow, 0..1 */ lift?: number;
  /** a bright flash over it, 0..1 */ flash?: number;
  /** a gold glow round the outside of a group of joined patches (drawn under the group's fills), 0..1 */ halo?: number;
};
/** Rajasthan cut into its princely states: each patch coloured, bordered, lifted, flashed per `fx(i)`, clipped to
 * the official outline. `dy` follows the state's own lift (px). */
export const Patchwork: React.FC<{ fx: (i: number) => CellFx; dy?: number }> = ({ fx, dy = 0 }) => {
  const { path, proj } = useMap();
  const { t } = useClock();
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const shape = stateShape("Rajasthan");
  const sd = shape ? path(shape) ?? undefined : undefined;
  const ds = CELLS.map((poly) => {
    const pts = poly.map((pt) => proj(pt) as P | null).filter((q): q is P => !!q);
    return pts.length ? `M${pts.map((q) => `${q[0].toFixed(1)},${q[1].toFixed(1)}`).join("L")}Z` : "";
  });
  const fxs = RIYASAT.map((_, i) => fx(i));
  const order = RIYASAT.map((_, i) => i).sort((a, b) => ((fxs[a]!.halo ?? 0) > 0 ? 1 : 0) - ((fxs[b]!.halo ?? 0) > 0 ? 1 : 0) || (fxs[a]!.lift ?? 0) - (fxs[b]!.lift ?? 0));
  const halos = order.filter((i) => (fxs[i]!.halo ?? 0) > 0);
  return (
    <g data-probe="skip" transform={`translate(0 ${dy})`}>
      <defs><clipPath id={`rj${uid}`}><path d={sd} /></clipPath></defs>
      <g clipPath={`url(#rj${uid})`}>
        {order.map((i) => {
          const f = fxs[i]!, haloStart = halos[0] === i;
          const halo = haloStart ? halos.map((j) => <path key={`h${j}`} d={ds[j]} fill="none" stroke={GOLD} strokeWidth={22} strokeLinejoin="round" opacity={Math.min(1, fxs[j]!.halo!)} />) : null, lift = Math.max(0, f.lift ?? 0), up = lift * 22;
          return (
            <g key={i}>
              {halo}
              {lift > 0 ? <path d={ds[i]} fill={INK} opacity={0.35 * lift} transform={`translate(${8 * lift} ${10 * lift})`} /> : null}
              <g transform={`translate(0 ${-up})`}>
                <path d={ds[i]} fill={f.fill ?? KCOL[i]} />
                {(f.flash ?? 0) > 0 ? <path d={ds[i]} fill="#fff6d8" opacity={0.7 * Math.min(1, f.flash!)} /> : null}
                {(f.edge ?? 0) > 0 ? <path d={ds[i]} fill="none" stroke={INK} strokeWidth={5 + 3 * lift} strokeLinejoin="round" opacity={Math.min(1, f.edge!)}
                  pathLength={1} strokeDasharray={(f.draw ?? 1) < 1 ? `${Math.max(0, f.draw!)} 1` : undefined} /> : null}
                {(f.ghost ?? 0) > 0 ? <path d={ds[i]} fill="none" stroke="#ffffff" strokeWidth={5} strokeDasharray="16 12" strokeDashoffset={-t * 3} strokeLinecap="round" opacity={Math.min(1, f.ghost!)} /> : null}
              </g>
            </g>
          );
        })}
      </g>
      {/* the official border stays on top, in ink */}
      <path d={sd} fill="none" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    </g>
  );
};

export const raj = (extra: Partial<StateFx> = {}): StateFx => ({ fill: RAJ, ...extra });
export default MapBeat;
