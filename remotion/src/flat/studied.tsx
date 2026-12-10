// Study-rule pieces for the flat kit (2026-12-10, Naksha Bharat's study of "Oklahoma Panhandle: why does Oklahoma
// have it and not Texas?" and "Why Cyprus is divided"). Each is a pure function of the story clock, timed to a
// spoken word's frame; every word or figure they show comes in through props from params (params.fig for figures),
// never typed here.
import React, { useContext, useId } from "react";
import { EASE, INK, shade, Txt } from "./kit";
import { useClock } from "./life";
import { MapCtx, country } from "./map";
import { stateShape } from "./india";

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const prog = (t: number, a: number, d: number) => EASE(clamp01((t - a) / Math.max(1, d)));
/** 0 → 1.05 by `d` frames, then settles to 1 four frames later: a small overshoot pop. */
const popScale = (t: number, a: number, d = 6) => {
  if (t < a) return 0;
  const x = t - a;
  if (x <= d) return 1.05 * EASE(x / d);
  return 1 + 0.05 * Math.max(0, 1 - (x - d) / 4);
};
const fadeOut = (t: number, out?: number, d = 8) => (out === undefined ? 1 : 1 - prog(t, out, d));

/** Kinetic date fly-in: when the narration says a year ("1850 में…"), the year flies down from the top edge to its
 * place in oversized type over 10 frames, motion-blurred and trailing two ghosts while it falls, lands with a small
 * squash and holds; `out` fades it. `text` is the year as spoken (from params.fig), `sub` an optional small line
 * under it (the event). Put it above the map's focus, never over the captions' band. */
export const DateFlyIn: React.FC<{ text: string; start: number; x?: number; y?: number; size?: number; sub?: string; color?: string; stroke?: string; out?: number; dur?: number }> = ({
  text, start, x = 540, y = 520, size = 230, sub, color = "#ffffff", stroke = INK, out, dur = 10,
}) => {
  const { t } = useClock();
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  if (t < start) return null;
  const fade = fadeOut(t, out);
  if (fade <= 0) return null;
  const k = prog(t, start, dur);
  const from = -size;
  const yy = from + (y - from) * k;
  const speed = k < 1 ? (y - from) / dur : 0;
  const blur = Math.min(26, speed * 0.12);
  const land = t - start - dur;
  const squash = land >= 0 && land < 6 ? 1 - 0.08 * Math.sin((land / 6) * Math.PI) : 1;
  return (
    <g opacity={fade}>
      <defs><filter id={`db${uid}`} x="-20%" y="-60%" width="140%" height="220%"><feGaussianBlur stdDeviation={`0 ${blur}`} /></filter></defs>
      {k < 1 ? [0.35, 0.18].map((o, i) => (
        <g key={i} opacity={o} filter={`url(#db${uid})`} data-probe="skip">
          <text x={x} y={yy - (i + 1) * size * 0.35} fontFamily="Poppins" fontWeight={900} fontSize={size} fill={color} textAnchor="middle" dominantBaseline="central">{text}</text>
        </g>
      )) : null}
      <g transform={`translate(${x} ${yy}) scale(${1 / squash} ${squash}) translate(${-x} ${-yy})`} filter={k < 1 ? `url(#db${uid})` : undefined}>
        <Txt x={x} y={yy} size={size} fill={color} stroke={stroke} weight={900}>{text}</Txt>
      </g>
      {sub && k >= 1 ? <g opacity={prog(t, start + dur, 6)}><Txt x={x} y={y + size * 0.72} size={Math.max(48, size * 0.26)} fill={color} stroke={stroke} weight={700}>{sub}</Txt></g> : null}
    </g>
  );
};

/** Word-triggered icon pop: when the narration names a key noun or an obstacle (a river, a mountain, a treaty, a
 * wall), the thing's own drawing (`children`, drawn centred on 0,0: a kit prop, a flag, a little building) pops in
 * at `x`,`y` on that word, scaling 0 → 105% over 6 frames with an overshoot and settling to 100%, with a soft ring
 * flashing behind it; `out` shrinks it away. Use one per named thing, on the word that names it. */
export const IconPop: React.FC<{ x: number; y: number; start: number; size?: number; ring?: string; out?: number; children: React.ReactNode }> = ({
  x, y, start, size = 1, ring = "#ffd84a", out, children,
}) => {
  const { t } = useClock();
  const s = popScale(t, start);
  if (s <= 0) return null;
  const gone = out === undefined ? 1 : 1 - prog(t, out, 6);
  if (gone <= 0) return null;
  const flash = clamp01(1 - (t - start) / 12);
  return (
    <g transform={`translate(${x} ${y})`}>
      {flash > 0 ? <circle r={90 * size * (0.6 + 0.6 * (1 - flash))} fill="none" stroke={ring} strokeWidth={10 * size * flash} opacity={flash} data-probe="skip" /> : null}
      <g transform={`scale(${s * size * gone})`}>{children}</g>
    </g>
  );
};

/** Magnifying glass callout: when the line introduces a small or intricate place (a strip of land, a buffer zone,
 * an enclave, a tiny union territory), a round glass opens over the map at `lens` on the spoken word and shows the
 * spot at `focus` magnified `zoom` times (1.5 by default) inside it, while the map outside softly blurs and dims; a
 * rim, a glint and a handle make it read as a glass. `children` is the map layer itself (the same `WorldMap` or
 * `IndiaMap` drawn under it), drawn twice: blurred outside, magnified inside. `out` closes it. */
export const Magnifier: React.FC<{ focus: [number, number]; lens?: [number, number]; r?: number; zoom?: number; start: number; out?: number; blur?: number; dim?: number; rim?: string; children: React.ReactNode }> = ({
  focus, lens, r = 230, zoom = 1.5, start, out, blur = 6, dim = 0.25, rim = INK, children,
}) => {
  const { t } = useClock();
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const open = t < start ? 0 : prog(t, start, 8) * fadeOut(t, out);
  const [lx, ly] = lens ?? focus;
  const [fx, fy] = focus;
  if (open <= 0) return <>{children}</>;
  const R = r * (0.4 + 0.6 * open);
  const z = 1 + (zoom - 1) * open;
  return (
    <g>
      <defs>
        <filter id={`mb${uid}`} x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation={blur * open} /></filter>
        <clipPath id={`mc${uid}`}><circle cx={lx} cy={ly} r={R} /></clipPath>
      </defs>
      <g filter={`url(#mb${uid})`}>{children}</g>
      <rect x={-4000} y={-4000} width={8000} height={8000} fill="#000" opacity={dim * open} data-probe="skip" />
      <g clipPath={`url(#mc${uid})`}>
        <g transform={`translate(${lx} ${ly}) scale(${z}) translate(${-fx} ${-fy})`}>{children}</g>
      </g>
      <g opacity={open} data-probe="skip">
        <line x1={lx + R * 0.72} y1={ly + R * 0.72} x2={lx + R * 1.25} y2={ly + R * 1.25} stroke={rim} strokeWidth={R * 0.16} strokeLinecap="round" />
        <circle cx={lx} cy={ly} r={R} fill="none" stroke={rim} strokeWidth={R * 0.09} />
        <circle cx={lx} cy={ly} r={R * 0.955} fill="none" stroke="#ffffff" strokeWidth={R * 0.02} opacity={0.7} />
        <path d={`M ${lx - R * 0.62} ${ly - R * 0.38} A ${R * 0.72} ${R * 0.72} 0 0 1 ${lx - R * 0.2} ${ly - R * 0.68}`} fill="none" stroke="#ffffff" strokeWidth={R * 0.06} strokeLinecap="round" opacity={0.55} />
      </g>
    </g>
  );
};

/** Percentage land share badge: when the line gives a share of land ("37% of the island", "a third of the state"),
 * a dot lands on the territory at `at`, a leader line draws out to `to` and the share pops in there in bold white
 * type with a dark drop shadow, `label` (what it is a share of) smaller under it. `text` comes from params.fig.
 * One badge per side when the line compares two shares. */
export const ShareBadge: React.FC<{ at: [number, number]; to: [number, number]; text: string; label?: string; start: number; size?: number; line?: string; out?: number }> = ({
  at, to, text, label, start, size = 96, line = "#ffffff", out,
}) => {
  const { t } = useClock();
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  if (t < start) return null;
  const fade = fadeOut(t, out);
  if (fade <= 0) return null;
  const dot = popScale(t, start, 4), lead = prog(t, start + 3, 8), s = popScale(t, start + 9);
  const [ax, ay] = at, [bx, by] = to;
  const ex = ax + (bx - ax) * lead, ey = ay + (by - ay) * lead;
  return (
    <g opacity={fade}>
      <defs><filter id={`sb${uid}`} x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx={size * 0.05} dy={size * 0.07} stdDeviation={size * 0.06} floodColor="#000" floodOpacity={0.6} /></filter></defs>
      <g data-probe="skip">
        <line x1={ax} y1={ay} x2={ex} y2={ey} stroke={INK} strokeWidth={10} strokeLinecap="round" opacity={0.6} />
        <line x1={ax} y1={ay} x2={ex} y2={ey} stroke={line} strokeWidth={5} strokeLinecap="round" />
        <circle cx={ax} cy={ay} r={14 * dot} fill={line} stroke={INK} strokeWidth={5} />
      </g>
      {s > 0 ? (
        <g transform={`translate(${bx} ${by}) scale(${s}) translate(${-bx} ${-by})`} filter={`url(#sb${uid})`}>
          <Txt x={bx} y={by} size={size} fill="#ffffff" stroke={INK} weight={900}>{text}</Txt>
          {label ? <Txt x={bx} y={by + size * 0.72} size={Math.max(44, size * 0.42)} fill="#ffffff" stroke={INK} weight={700}>{label}</Txt> : null}
        </g>
      ) : null}
    </g>
  );
};

const lenOf = (pts: [number, number][]) => pts.slice(1).reduce((a, p, i) => a + Math.hypot(p[0] - pts[i]![0], p[1] - pts[i]![1]), 0);
/** The point `k` (0..1) of the way along a polyline, and the heading there in degrees. */
function along(pts: [number, number][], k: number): { x: number; y: number; a: number } {
  const total = lenOf(pts);
  let left = total * clamp01(k);
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1]!, [x1, y1] = pts[i]!;
    const seg = Math.hypot(x1 - x0, y1 - y0);
    if (left <= seg || i === pts.length - 1) {
      const q = seg ? clamp01(left / seg) : 0;
      return { x: x0 + (x1 - x0) * q, y: y0 + (y1 - y0) * q, a: (Math.atan2(y1 - y0, x1 - x0) * 180) / Math.PI };
    }
    left -= seg;
  }
  const [x, y] = pts[0]!;
  return { x, y, a: 0 };
}

const Knife: React.FC<{ s: number }> = ({ s }) => (
  <g transform={`scale(${s})`}>
    <path d="M -10 -14 L 120 -4 Q 150 0 120 10 L -10 12 Z" fill="#e8edf2" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <path d="M -10 -2 L 118 2" stroke="#b9c3cc" strokeWidth={3} />
    <rect x={-92} y={-16} width={86} height={32} rx={12} fill="#8a4b2a" stroke={INK} strokeWidth={5} />
    <circle cx={-70} cy={0} r={4} fill="#e8d3a0" /><circle cx={-30} cy={0} r={4} fill="#e8d3a0" />
  </g>
);
const Rifle: React.FC<{ s: number }> = ({ s }) => (
  <g transform={`scale(${s})`}>
    <path d="M -110 -6 L -40 -14 L 30 -12 L 30 -2 L -30 4 L -60 30 L -100 30 Z" fill="#6b4a2e" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <rect x={20} y={-16} width={120} height={10} rx={3} fill="#4a4f57" stroke={INK} strokeWidth={4} />
    <rect x={-20} y={-24} width={46} height={10} rx={4} fill="#4a4f57" stroke={INK} strokeWidth={4} />
    <path d="M 0 -2 L 8 16 L 18 16 L 14 -2 Z" fill="#4a4f57" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
  </g>
);

/** The polyline from its start to `k` (0..1) of the way along it. */
function partial(pts: [number, number][], k: number): [number, number][] {
  const total = lenOf(pts);
  let left = total * clamp01(k);
  const out: [number, number][] = [pts[0]!];
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1]!, [x1, y1] = pts[i]!;
    const seg = Math.hypot(x1 - x0, y1 - y0);
    if (left >= seg) { out.push([x1, y1]); left -= seg; continue; }
    const q = seg ? left / seg : 0;
    out.push([x0 + (x1 - x0) * q, y0 + (y1 - y0) * q]);
    break;
  }
  return out;
}

/** Metaphoric action object: when the line explains a political act as a thing done to the land (a partition, a
 * line drawn through an island, an invasion, a coup), a flat drawn object acts it out on the map. `kind` "knife"
 * slides along `path` (frame pixels) from the spoken word, cutting: a red-and-white cut line opens behind its tip;
 * "rifle" travels the path as a trajectory with a dotted trail behind it. It takes `dur` frames and leaves the cut
 * (or the trail) on the map; `out` fades it. Use once, for the act the story turns on, never as decoration. */
export const ActionObject: React.FC<{ kind: "knife" | "rifle"; path: [number, number][]; start: number; dur?: number; size?: number; out?: number; color?: string }> = ({
  kind, path, start, dur = 24, size = 1, out, color = "#e8453c",
}) => {
  const { t } = useClock();
  if (t < start || path.length < 2) return null;
  const fade = fadeOut(t, out);
  if (fade <= 0) return null;
  const k = prog(t, start, dur);
  const head = along(path, k);
  const d = `M ${path.map((p) => p.join(" ")).join(" L ")}`;
  const enter = popScale(t, start, 5);
  const leave = 1 - prog(t, start + dur + 4, 8);
  return (
    <g opacity={fade}>
      <g data-probe="skip">
        {kind === "knife" ? (
          <>
            <path d={d} fill="none" stroke="#ffffff" strokeWidth={18} strokeLinecap="round" pathLength={1} strokeDasharray={`${k} 1`} />
            <path d={d} fill="none" stroke={color} strokeWidth={10} strokeLinecap="round" pathLength={1} strokeDasharray={`${k} 1`} />
          </>
        ) : (
          <path d={`M ${partial(path, k).map((p) => p.join(" ")).join(" L ")}`} fill="none" stroke={INK} strokeWidth={9} strokeLinecap="round" strokeDasharray="1 26" opacity={0.75} />
        )}
      </g>
      {leave > 0 ? (
        <g transform={`translate(${head.x} ${head.y}) rotate(${head.a}) translate(${kind === "knife" ? -130 * size : -60 * size} 0)`} opacity={leave}>
          <ActionArt kind={kind} s={size * enter} />
        </g>
      ) : null}
    </g>
  );
};
const ActionArt: React.FC<{ kind: "knife" | "rifle"; s: number }> = ({ kind, s }) => (kind === "knife" ? <Knife s={s} /> : <Rifle s={s} />);

/** Dynamic regional colour fill: when the line says who held or took a region (an occupation, an empire's reach, a
 * state joining), the region fills with `color` from 0 to `to` (80%) over 12 frames (0.4 s) from the spoken word
 * while its border strokes in the same colour, swelling and settling. Give a world country's `name` (inside
 * `WorldMap`), an Indian state's `state` (inside `IndiaMap`), or the outline as `d` (frame pixels). `out` fades it. */
export const RegionFill: React.FC<{ name?: string; state?: string; d?: string; color?: string; start: number; to?: number; dur?: number; width?: number; out?: number }> = ({
  name, state, d: d0, color = "#e8453c", start, to = 0.8, dur = 12, width = 6, out,
}) => {
  const map = useContext(MapCtx);
  const { t } = useClock();
  const shape = state ? stateShape(state) : name ? country(name, "50m") : undefined;
  const d = d0 ?? (shape && map ? map.path(shape) ?? undefined : undefined);
  if (!d || t < start) return null;
  const fade = fadeOut(t, out);
  if (fade <= 0) return null;
  const k = prog(t, start, dur);
  const swell = 1 + 0.6 * Math.sin(Math.PI * k);
  return (
    <g data-probe="skip" opacity={fade}>
      <path d={d} fill={color} opacity={to * k} />
      <path d={d} fill="none" stroke={shade(color, -0.25)} strokeWidth={width * swell} strokeLinejoin="round" opacity={k} />
    </g>
  );
};
