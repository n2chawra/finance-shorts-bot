/**
 * Empires and maps through time (2026-12-08, for the geography channel's `war_empires`, `war_alt_history` and
 * `maps_through_time` Shorts only). Inside a `WorldMap` framed close on the empire's region:
 *
 *   <Union names={["Spain", "Portugal", "France"]} fill="#c0392b" k={grow} label="ROME" />   one empire over modern borders
 *   <YearSlider x={90} y={1180} w={900} stops={[{ at: f1, year: fig.y1 }, …]} />             a year counter on a slider
 *   sliderAt(stops, m.t)                                                                      which stop is showing, to
 *                                                                                             drive the union's names
 *
 * A union is several modern countries drawn as one: one fill, no line inside, an ink outline round the outside only
 * (like india.tsx's `StateUnion`, on the world map). Years come from params (a sourced fact or the script's data),
 * never typed here.
 */
import React, { useId } from "react";
import { geoCentroid } from "d3-geo";
import type { Feature, Geometry } from "geojson";
import { INK, STROKE, shade } from "./kit";
import { Ticker, life, useClock } from "./life";
import { country, useAt, useMap } from "./map";

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

/**
 * Several modern countries (Natural Earth names, or `REGIONS` like "Alaska") drawn as one empire: one `fill`, no line
 * between them, an ink outline round the outside. `k` (0 → 1) grows it name by name in the order given (each country
 * paints in from its middle and flashes as it joins), so an empire spreads on the words; or give each name its own
 * time with `at` (frames: a country joins at its frame). `label` writes the empire's name at its middle (or `labelAt`);
 * `trace` (0 → 1) runs a bright line round its outside; `lift` raises it off the map; `hit` pulses its edge; `out` fades
 * it. `pattern` hatches it ("hatch") for a claimed or lost empire rather than a held one.
 */
export const Union: React.FC<{
  names: string[]; fill: string; k?: number; at?: number[]; label?: string; labelAt?: [number, number]; labelSize?: number;
  trace?: number; traceColor?: string; lift?: number; hit?: number; out?: number; pattern?: "hatch"; opacity?: number;
}> = ({ names, fill, k = 1, at, label, labelAt, labelSize = 60, trace = 0, traceColor = "#ffd84a", lift = 0, hit, out, pattern, opacity = 1 }) => {
  const { path } = useMap();
  const toXY = useAt();
  const { t, fps } = useClock();
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const fade = out !== undefined ? 1 - clamp01((t - out) / (fps * 0.4)) : 1;
  if (fade <= 0) return null;
  const n = names.length;
  // each member's own grow 0..1
  const kOf = (i: number) => (at ? clamp01((t - at[i]!) / (fps * 0.4)) : clamp01((k * n - i) * 1.4));
  const members = names.map((name, i) => ({ name, c: country(name), kk: kOf(i) }))
    .filter((m): m is { name: string; c: Feature<Geometry, { name: string }>; kk: number } => !!m.c && m.kk > 0);
  if (!members.length) return null;
  const ds = members.map((m) => ({ ...m, d: path(m.c) ?? "" }));
  const scale = Math.min(1.6, Math.max(0.6, 1));
  const sw = STROKE * 0.7 * scale;
  const up = clamp01(lift) * 16;
  const pulse = hit !== undefined && t >= hit ? Math.max(0, 1 - (t - hit) / (fps * 0.5)) : 0;
  const tr = clamp01(trace);
  // the paint: a growing disc from each country's middle until it is in
  const clips = ds.map((m, i) => {
    if (m.kk >= 1) return null;
    const [[x0, y0], [x1, y1]] = path.bounds(m.c);
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, R = Math.hypot(x1 - x0, y1 - y0) / 2 + 2;
    return <clipPath key={i} id={`uc${uid}${i}`}><circle cx={cx} cy={cy} r={R * (1 - Math.pow(1 - m.kk, 2))} /></clipPath>;
  });
  const xyLabel = (() => {
    if (!label) return null;
    if (labelAt) return toXY(labelAt);
    // the middle of the biggest member (so a label sits on land, not in a sea between members)
    let best = ds[0]!, area = -1;
    for (const m of ds) { const [[a, b], [c, d]] = path.bounds(m.c); const ar = (c - a) * (d - b); if (ar > area) { area = ar; best = m; } }
    return toXY(geoCentroid(best.c) as [number, number]);
  })();
  const labelK = clamp01((members.length / n - 0.3) * 2);
  return (
    <g opacity={fade * opacity}>
      <defs>
        {clips}
        <mask id={`um${uid}`}>
          <rect x={-5000} y={-5000} width={10000} height={10000} fill="#fff" />
          {ds.map((m, i) => <path key={i} d={m.d} fill="#000" clipPath={m.kk < 1 ? `url(#uc${uid}${i})` : undefined} />)}
        </mask>
        {pattern === "hatch" ? (
          <pattern id={`uh${uid}`} patternUnits="userSpaceOnUse" width={26} height={26} patternTransform="rotate(40)">
            <rect width={26} height={26} fill={shade(fill, 0.45)} /><rect width={11} height={26} fill={fill} />
          </pattern>
        ) : null}
      </defs>
      {up > 0 ? <g opacity={0.32 * clamp01(lift)} transform={`translate(${7 * clamp01(lift)} ${9 + up * 0.4})`}>{ds.map((m, i) => <path key={i} d={m.d} fill={INK} />)}</g> : null}
      <g transform={`translate(0 ${-up})`}>
        {ds.map((m, i) => (
          <g key={`f${i}`} clipPath={m.kk < 1 ? `url(#uc${uid}${i})` : undefined}>
            <path d={m.d} fill={pattern === "hatch" ? `url(#uh${uid})` : fill} stroke={pattern === "hatch" ? "none" : fill} strokeWidth={sw * 1.6} strokeLinejoin="round" />
            {m.kk < 1 ? <path d={m.d} fill="#fff6c8" opacity={0.5 * Math.sin(Math.PI * m.kk)} data-probe="skip" /> : null}
          </g>
        ))}
        {/* the outline outside only: every member's border, masked off wherever any member's land is */}
        <g mask={`url(#um${uid})`}>
          {ds.map((m, i) => <path key={`o${i}`} d={m.d} fill="none" stroke={pulse > 0 ? shade(INK, 0.6 * pulse) : INK} strokeWidth={sw * 2 * (1 + 0.6 * pulse)} strokeLinejoin="round" />)}
          {tr > 0 ? (
            <g data-probe="skip">
              {ds.map((m, i) => <path key={`t${i}`} d={m.d} fill="none" stroke={traceColor} strokeWidth={STROKE * 4.2} strokeLinejoin="round" strokeLinecap="round"
                pathLength={1} strokeDasharray={tr < 1 ? `${tr} 1` : undefined} />)}
            </g>
          ) : null}
        </g>
      </g>
      {label && xyLabel && labelK > 0 ? (
        <text x={xyLabel[0]} y={xyLabel[1] - up} fontFamily="Poppins" fontWeight={900} fontSize={labelSize} letterSpacing={labelSize * 0.08} textAnchor="middle" dominantBaseline="central"
          fill="#ffffff" stroke={INK} strokeWidth={labelSize * 0.16} paintOrder="stroke" opacity={labelK}
          transform={`translate(${xyLabel[0]} ${xyLabel[1]}) scale(${0.85 + 0.15 * labelK + 0.12 * pulse}) translate(${-xyLabel[0]} ${-xyLabel[1]})`}>{label}</text>
      ) : null}
    </g>
  );
};

export type YearStop = { at: number; year: string };

/** Which stop of a slider is showing at story frame `t`: its index (-1 before the first) and how far the knob has
 * slid from the stop before (`k`, 0 → 1 over `glide` frames after the stop's frame). Use it to switch a `Union`'s
 * names or colours with the year. */
export function sliderAt(stops: YearStop[], t: number, glide = 12): { i: number; k: number } {
  let i = -1;
  for (let j = 0; j < stops.length; j++) if (stops[j]!.at <= t) i = j;
  return { i, k: i < 0 ? 0 : clamp01((t - stops[i]!.at) / glide) };
}

/**
 * A year slider: a track with a notch for every stop, a knob that slides to each stop on its frame (`stops`, each
 * { at, year } with the year a string from params), and over it a big year counter whose digits roll like an odometer
 * (the kit's `Ticker`). `k` pops it in; `hit` punches it; `out` sends it off. (x, y) is the track's left end; the
 * counter sits `above` px over it. Notch labels (the stops' years) are written under the track when `ticks` is on and
 * there is room (at least 44 px).
 */
export const YearSlider: React.FC<{
  x: number; y: number; w: number; stops: YearStop[]; k?: number; hit?: number; out?: number; color?: string;
  above?: number; counterW?: number; counterH?: number; ticks?: boolean; label?: string;
}> = ({ x, y, w, stops, k = 1, hit, out, color = "#ffd84a", above = 190, counterW = 420, counterH = 170, ticks = true, label }) => {
  const { t, fps } = useClock();
  const L = life(t, fps, { k, hit, out, idle: 0, seed: `slider${x},${y}`, punch: 0.06 });
  if (k <= 0 || L.o <= 0.001 || !stops.length) return null;
  const { i, k: g } = sliderAt(stops, t);
  const n = stops.length;
  const px = (j: number) => x + (n === 1 ? w / 2 : (j / (n - 1)) * w);
  const e = g < 0.5 ? 2 * g * g : 1 - Math.pow(-2 * g + 2, 2) / 2;
  const kx = i < 0 ? px(0) : i === 0 ? px(0) : px(i - 1) + (px(i) - px(i - 1)) * e;
  const tickSize = 44;
  const room = n > 1 ? w / (n - 1) : w;
  const showTicks = ticks && stops.every((s) => s.year.length * tickSize * 0.62 < room * 0.95);
  const steps = stops.map((s) => ({ at: s.at, value: s.year }));
  const cx = x + w / 2;
  return (
    <g opacity={L.o * Math.min(1, k * 2)} transform={`translate(${cx} ${y}) scale(${L.s * L.sx} ${L.s * L.sy}) translate(${-cx} ${-y})`}>
      <Ticker x={cx - counterW / 2} y={y - above - counterH / 2} w={counterW} h={counterH} label={label} value={stops[Math.max(0, i)]!.year} steps={steps} color={color} />
      {/* the track: a groove, the filled part up to the knob, a notch per stop */}
      <rect x={x - 14} y={y - 14} width={w + 28} height={28} rx={14} fill={INK} />
      <rect x={x - 8} y={y - 8} width={w + 16} height={16} rx={8} fill="#3b3850" />
      <rect x={x - 8} y={y - 8} width={Math.max(0, kx - x + 8)} height={16} rx={8} fill={color} />
      {stops.map((s, j) => (
        <g key={j}>
          <circle cx={px(j)} cy={y} r={13} fill={j <= i ? color : "#fffaf0"} stroke={INK} strokeWidth={5} />
          {showTicks ? <text x={px(j)} y={y + 62} fontFamily="Poppins" fontWeight={800} fontSize={tickSize} textAnchor="middle" fill="#ffffff" stroke={INK} strokeWidth={8} paintOrder="stroke">{s.year}</text> : null}
        </g>
      ))}
      {/* the knob, with a squash as it lands on a stop */}
      <g transform={`translate(${kx} ${y}) scale(${1 + 0.12 * Math.sin(Math.PI * g)} ${1 - 0.1 * Math.sin(Math.PI * g)})`}>
        <ellipse cx={4} cy={8} rx={30} ry={30} fill={INK} opacity={0.3} />
        <circle r={30} fill="#fffaf0" stroke={INK} strokeWidth={STROKE} />
        <circle r={12} fill={color} stroke={INK} strokeWidth={4} />
      </g>
    </g>
  );
};
