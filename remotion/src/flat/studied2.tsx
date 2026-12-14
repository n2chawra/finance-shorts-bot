// Study-rule pieces for the flat kit, set 2 (2026-12-12: Naksha Bharat's study of "Napoleon & Tipu Sultan's Plan to
// Take India" and the geography channel's study of "Portugal Lost Brazil to the King's Own Son"). Each is a pure
// function of the story clock, timed to a spoken word's frame (`start`); every word or figure they show comes in
// through props from params (params.fig for figures), never typed here.
import React, { useContext, useId } from "react";
import { EASE, INK, STROKE, Txt } from "./kit";
import { useClock } from "./life";
import { MapCtx, country } from "./map";
import { FlagArt } from "./flags";

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const prog = (t: number, a: number, d: number) => EASE(clamp01((t - a) / Math.max(1, d)));
const fadeOut = (t: number, out?: number, d = 8) => (out === undefined ? 1 : 1 - prog(t, out, d));
/** 0 -> 1 with a bounce on landing (two shrinking hops), over `d` frames. */
const bounce = (x: number) => {
  if (x < 0.6) return (x / 0.6) ** 2;
  if (x < 0.85) { const u = (x - 0.725) / 0.125; return 1 - 0.12 * (1 - u * u); }
  const u = (x - 0.925) / 0.075; return 1 - 0.035 * Math.max(0, 1 - u * u);
};

/** Dual portrait overlay: a historical figure named in the line appears in a round vignette frame in a top corner
 * (`side` "left" or "right"), sliding in from that edge and fading up over 8 frames on the word that names them,
 * with their name on a small plaque under it (`name`, from params). `children` is the figure, drawn centred on 0,0
 * about 2·r across: a cast character's head, a photo head (studio/photo.tsx, a freely licensed file) or a
 * silhouette; a real person never speaks. Two of them (one per corner) face each other for "X and Y". `out` fades it. */
export const PortraitPop: React.FC<{ start: number; side?: "left" | "right"; name?: string; r?: number; y?: number; ring?: string; out?: number; children: React.ReactNode }> = ({
  start, side = "left", name, r = 150, y = 330, ring = "#ffd84a", out, children,
}) => {
  const { t } = useClock();
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  if (t < start) return null;
  const fade = fadeOut(t, out);
  if (fade <= 0) return null;
  const k = prog(t, start, 8);
  const x0 = side === "left" ? 60 + r : 1080 - 140 - r;   // clear of the right-edge buttons
  const x = x0 + (side === "left" ? -1 : 1) * (1 - k) * (r + 80);
  const breathe = 1 + 0.015 * Math.sin((t - start) / 14);
  return (
    <g opacity={fade * k}>
      <defs>
        <clipPath id={`pc${uid}`}><circle cx={x} cy={y} r={r} /></clipPath>
        <radialGradient id={`pv${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="62%" stopColor="#000" stopOpacity={0} /><stop offset="100%" stopColor="#000" stopOpacity={0.55} />
        </radialGradient>
      </defs>
      <circle cx={x + 6} cy={y + 9} r={r + 10} fill={INK} opacity={0.3} />
      <circle cx={x} cy={y} r={r + 10} fill={ring} stroke={INK} strokeWidth={STROKE} />
      <g clipPath={`url(#pc${uid})`}>
        <rect x={x - r} y={y - r} width={2 * r} height={2 * r} fill="#e9dcc0" />
        <g transform={`translate(${x} ${y + r * 0.12}) scale(${breathe})`}>{children}</g>
        <circle cx={x} cy={y} r={r} fill={`url(#pv${uid})`} />
      </g>
      <circle cx={x} cy={y} r={r} fill="none" stroke={INK} strokeWidth={4} />
      {name ? (
        <g opacity={prog(t, start + 6, 6)}>
          <rect x={x - r * 1.05} y={y + r + 18} width={r * 2.1} height={70} rx={14} fill="#fff8e6" stroke={INK} strokeWidth={4} />
          <Txt x={x} y={y + r + 53} size={44} fill={INK}>{name}</Txt>
        </g>
      ) : null}
    </g>
  );
};

/** Character state change via an overlay: a cage (or `kind` "bars" for a jail window) drops from above the frame onto
 * a character standing at `x`, feet at `y`, on the word for the arrest, the overthrow or the imprisonment; it falls
 * over `dur` frames with an easing bounce at impact, a dust puff at its foot and a small shake of the bars. Draw the
 * character first (the cage goes over it); `w`, `h` size the cage round them. `out` lifts it away. */
export const CageDrop: React.FC<{ x: number; y: number; start: number; w?: number; h?: number; dur?: number; kind?: "cage" | "bars"; color?: string; out?: number }> = ({
  x, y, start, w = 300, h = 420, dur = 14, kind = "cage", color = "#4a4f5c", out,
}) => {
  const { t } = useClock();
  if (t < start) return null;
  const lift = out === undefined ? 0 : prog(t, out, 10);
  if (lift >= 1) return null;
  const k = bounce(clamp01((t - start) / dur));
  const top = y - h;
  const fall = (1 - k) * (top + h + 40) + lift * (top + h + 40);
  const since = t - start - dur * 0.6;
  const shake = since > 0 && since < 12 ? Math.sin(since * 2.2) * 4 * (1 - since / 12) : 0;
  const bars = kind === "bars" ? 5 : 7;
  return (
    <g transform={`translate(${shake} ${-fall})`}>
      {kind === "cage" ? <path d={`M ${x - w / 2} ${top} Q ${x} ${top - h * 0.22} ${x + w / 2} ${top}`} fill="none" stroke={color} strokeWidth={12} /> : null}
      {kind === "cage" ? <path d={`M ${x} ${top - h * 0.11} L ${x} ${top - h * 0.24}`} stroke={color} strokeWidth={8} /> : null}
      {Array.from({ length: bars }, (_, i) => {
        const bx = x - w / 2 + (w * i) / (bars - 1);
        return <line key={i} x1={bx} y1={top} x2={bx} y2={y} stroke={color} strokeWidth={10} strokeLinecap="round" />;
      })}
      <rect x={x - w / 2 - 8} y={top - 8} width={w + 16} height={16} rx={6} fill={color} stroke={INK} strokeWidth={3} />
      <rect x={x - w / 2 - 12} y={y - 10} width={w + 24} height={22} rx={6} fill={color} stroke={INK} strokeWidth={3} />
      {since > 0 && since < 14 && lift === 0 ? [-1, 1].map((s) => (
        <ellipse key={s} cx={x + s * (w / 2 + 20 + since * 4)} cy={y + 4} rx={30 + since * 3} ry={12 + since} fill="#d9cdb5" opacity={0.7 * (1 - since / 14)} data-probe="skip" />
      )) : null}
    </g>
  );
};

/** Country outline flag texture reveal: a country (or empire taking territory) on a `WorldMap` gets its border drawn
 * on in about 6 frames from `start`, then its whole flag (`flag`, a name flags.tsx has; the country's own by
 * default) pops in clipped to its shape with a soft drop shadow, lifting a little off the map. Use it on the word
 * that names who holds the land. `out` fades it. Inside `WorldMap`. */
export const FlagFill: React.FC<{ name: string; start: number; flag?: string; stroke?: string; lift?: number; out?: number }> = ({
  name, start, flag, stroke = "#ffffff", lift = 10, out,
}) => {
  const map = useContext(MapCtx);
  const { t } = useClock();
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const shape = country(name, "50m");
  if (!map || !shape || t < start) return null;
  const fade = fadeOut(t, out);
  if (fade <= 0) return null;
  const d = map.path(shape) ?? "";
  const [[x0, y0], [x1, y1]] = map.path.bounds(shape);
  const draw = prog(t, start, 6);
  const pop = prog(t, start + 5, 7);
  const up = lift * pop;
  const s = 1 + 0.04 * Math.sin(Math.PI * pop);
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  return (
    <g opacity={fade}>
      <defs><clipPath id={`fc${uid}`}><path d={d} /></clipPath></defs>
      {pop > 0 ? <path d={d} fill={INK} opacity={0.35 * pop} transform={`translate(${up * 0.5} ${up})`} /> : null}
      <g transform={`translate(${cx} ${cy - up}) scale(${s}) translate(${-cx} ${-cy})`}>
        {pop > 0 ? (
          <g clipPath={`url(#fc${uid})`} opacity={pop}>
            <FlagArt name={flag ?? name} x={x0} y={y0} w={Math.max(1, x1 - x0)} h={Math.max(1, y1 - y0)} cover />
          </g>
        ) : null}
        <path d={d} fill="none" stroke={stroke} strokeWidth={5} strokeLinejoin="round" pathLength={1} strokeDasharray={`${draw} 1`} />
      </g>
    </g>
  );
};

/** Territory fragment breakout: an empire or union made of several countries (`names`, on a `WorldMap`) breaks
 * apart on the word for its end: each part pops 10% bigger and flies outward from the group's middle by `spread`
 * (0.1 = a tenth of its distance from the middle), with radial burst lines flashing out from the middle. Each part
 * is `fill` (or `fills[name]`), ink-edged. Pair it with a camera pull-out on the same word. `out` fades it. */
export const Breakout: React.FC<{ names: string[]; start: number; dur?: number; spread?: number; fill?: string; fills?: Record<string, string>; burst?: string; out?: number }> = ({
  names, start, dur = 12, spread = 0.18, fill = "#e8b04a", fills = {}, burst = "#ffffff", out,
}) => {
  const map = useContext(MapCtx);
  const { t } = useClock();
  if (!map) return null;
  const fade = fadeOut(t, out);
  if (fade <= 0) return null;
  const parts = names.map((n) => ({ n, f: country(n, "50m") })).filter((p) => p.f).map((p) => ({ n: p.n, d: map.path(p.f!) ?? "", c: map.path.centroid(p.f!) }));
  if (!parts.length) return null;
  const gx = parts.reduce((a, p) => a + p.c[0], 0) / parts.length, gy = parts.reduce((a, p) => a + p.c[1], 0) / parts.length;
  const k = t < start ? 0 : prog(t, start, dur);
  const sc = 1 + 0.1 * k;
  const flash = t < start ? 0 : clamp01(1 - (t - start) / 14);
  return (
    <g opacity={fade}>
      {flash > 0 ? Array.from({ length: 14 }, (_, i) => {
        const a = (i / 14) * Math.PI * 2, r0 = 60 + 260 * (1 - flash), r1 = r0 + 120 * flash;
        return <line key={i} data-probe="skip" x1={gx + Math.cos(a) * r0} y1={gy + Math.sin(a) * r0} x2={gx + Math.cos(a) * r1} y2={gy + Math.sin(a) * r1} stroke={burst} strokeWidth={8} strokeLinecap="round" opacity={flash} />;
      }) : null}
      {parts.map((p) => {
        const dx = (p.c[0] - gx) * spread * k, dy = (p.c[1] - gy) * spread * k;
        return (
          <g key={p.n} transform={`translate(${p.c[0] + dx} ${p.c[1] + dy}) scale(${sc}) translate(${-p.c[0]} ${-p.c[1]})`}>
            <path d={p.d} fill={INK} opacity={0.3 * k} transform="translate(5 7)" />
            <path d={p.d} fill={fills[p.n] ?? fill} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
          </g>
        );
      })}
    </g>
  );
};

/** Comparative icon grid multiplication: `n` small icons (`children`, drawn centred on 0,0 about `cell` px across:
 * a little person, a car, a mini map) spawn one after another, one a frame, row by row in a grid of `cols` at
 * (x, y) top-left, each popping in, until the grid pictures the comparison ("as many as 40 Belgiums"). `n` is a
 * computed count from params (an @result), never typed; the figure itself goes on a sign. `highlight` (an index)
 * rings one icon, e.g. the one that stands for us. `out` fades it. */
export const IconGrid: React.FC<{ n: number; start: number; x: number; y: number; cols?: number; cell?: number; every?: number; highlight?: number; out?: number; children: React.ReactNode }> = ({
  n, start, x, y, cols = 8, cell = 100, every = 1, highlight, out, children,
}) => {
  const { t } = useClock();
  if (t < start) return null;
  const fade = fadeOut(t, out);
  if (fade <= 0) return null;
  const count = Math.max(0, Math.min(400, Math.round(n)));
  return (
    <g opacity={fade}>
      {Array.from({ length: count }, (_, i) => {
        const at = start + i * every;
        if (t < at) return null;
        const p = clamp01((t - at) / 5);
        const s = p < 1 ? 1.15 * EASE(p) : 1;
        const cx = x + (i % cols) * cell + cell / 2, cy = y + Math.floor(i / cols) * cell + cell / 2;
        return (
          <g key={i} transform={`translate(${cx} ${cy}) scale(${s})`}>
            {i === highlight ? <circle r={cell * 0.52} fill="none" stroke="#ffd84a" strokeWidth={6} /> : null}
            {children}
          </g>
        );
      })}
    </g>
  );
};

/** Abstract schema to narrative scene, one continuous camera move, no cut (geography study "real-world-context-shift",
 * 2026-12-04: the camera pans off the breadboard into the bedroom where the switch is used). Use it when a line turns
 * from the map, diagram or rule (`map`) to the real place where it happens (`scene`: a harbour, a border post, a street
 * at eye level, with its characters acting). On the word (`start`) the camera tilts down and travels over `dur` frames:
 * the map tips back and flattens into the ground like a table seen from above as it slides up out of frame, a horizon
 * line sweeps in, and the scene rises from below into its place, so the viewer feels they walked from the map into the
 * story. `w`, `h` are the frame (1080×1920 in a Short, 1920×1080 in a long video); `back` reverses it to return to the
 * map on a later word. Both layers are drawn by the beat (kit pieces, a WorldMap, cast), this only moves them. */
export const MapToGround: React.FC<{ start: number; dur?: number; w?: number; h?: number; back?: number; sky?: string; ground?: string; map: React.ReactNode; scene: React.ReactNode }> = ({
  start, dur = 24, w = 1080, h = 1920, back, sky = "#bfe3f2", ground = "#c9b98f", map, scene,
}) => {
  const { t } = useClock();
  const go = prog(t, start, dur) * (back === undefined ? 1 : 1 - prog(t, back, dur));
  if (go <= 0) return <g>{map}</g>;
  const horizon = h * 0.42;
  // the map tips back (flattens toward the horizon) and slides up out of frame as the camera tilts down
  const mapY = -go * h * 0.95;
  const tip = 1 - 0.7 * go;
  // the scene rises from below into place, a touch larger at first like a camera settling
  const sceneY = (1 - go) * h * 0.9;
  const settle = 1 + 0.06 * (1 - go);
  const blur = Math.sin(go * Math.PI);   // motion streaks only mid-move
  return (
    <g>
      <rect x={0} y={0} width={w} height={h} fill={sky} opacity={go} />
      <rect x={0} y={horizon + sceneY} width={w} height={h - horizon} fill={ground} opacity={go} />
      <g opacity={1 - go} transform={`translate(0 ${mapY}) translate(${w / 2} ${horizon}) scale(1 ${tip}) translate(${-w / 2} ${-horizon})`}>{map}</g>
      <g transform={`translate(${w / 2} ${h / 2 + sceneY}) scale(${settle}) translate(${-w / 2} ${-h / 2})`}>{scene}</g>
      {blur > 0.05 ? (
        <g opacity={0.25 * blur}>
          {[0.18, 0.37, 0.55, 0.74, 0.9].map((fx, i) => (
            <rect key={i} x={w * fx} y={0} width={6} height={h} fill="#ffffff" transform={`translate(0 ${-blur * 60 * (i % 2 ? 1 : -1)})`} />
          ))}
        </g>
      ) : null}
      <line x1={0} x2={w} y1={horizon + sceneY} y2={horizon + sceneY} stroke={INK} strokeWidth={STROKE} opacity={go * (1 - go) * 4 > 1 ? 1 : go * (1 - go) * 4} />
    </g>
  );
};
