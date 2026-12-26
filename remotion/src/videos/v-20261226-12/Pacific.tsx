// The stage of "Is the Pacific bigger than every country put together?" (v-20261226-12): the Pacific on a Mercator map
// centred across the date line, every country lifted from home with the kit's DropOn and dropped into the water at its
// true size. A beat's params say what happens on which word: `cams` (the framing, eased between keys on words) and
// `layers`: `drop` (a country carried in on a word; `hold` keeps it hovering, `from` starts it part-way, `up` flies it
// home on a word, `delay` frames after its word), labels, a ?, tags, a buoy sign with a figure, a gauge, the open
// water glowing, a ghost Russia and a sailor. Figures only from params.fig.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Glow, INK, SourceLine, Stage, Tag, View, motion } from "../../flat/kit";
import { Alive, Ring, Sign } from "../../flat/life";
import { Char } from "../../flat/cast";
import { Graticule, MapLabel, Slide, WorldMap, useAt } from "../../flat/map";
import { DropOn } from "../../flat/moments";

/* eslint-disable @typescript-eslint/no-explicit-any */
type Any = any;
type Lay = Record<string, Any>;
type LL = [number, number];
type M = ReturnType<typeof motion>;

export const SEA = "#3f8fb5";
const LON0 = -160;
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const ease = (v: number) => { const x = clamp01(v); return x * x * (3 - 2 * x); };
/** smootherstep: a camera move that starts and lands without a kick */
const ease2 = (v: number) => { const x = clamp01(v); return x * x * x * (x * (6 * x - 15) + 10); };

/** Each country's colour as it lands (warm, so it reads on the blue). */
const TONES = ["#e8453c", "#f0a030", "#e8c23a", "#c86a3a", "#d8573a", "#e0803a", "#b84a6a", "#e86a5a", "#d0a040", "#c8503a"];
/** The countries whose flag fills them once they have landed (the kit's flag table names). */
const FLAGGED: Record<string, { flag: string }> = {
  russia: { flag: "Russia" }, canada: { flag: "Canada" }, usa: { flag: "United States of America" }, china: { flag: "China" },
  brazil: { flag: "Brazil" }, australia: { flag: "Australia" }, india: { flag: "India" },
};
const flagOf = (name: string): string | undefined => Object.values(FLAGGED).find((f) => f.flag === name)?.flag;

/** Where each country lands (its centre), packed over the whole basin so the pieces tile the ocean edge to edge at
 * true size instead of piling up in the middle (a greedy fit on the wide camera: each piece, biggest first, takes the
 * open water it overlaps least, the flagged giants and the pool kept for the leftover and Antarctica avoided; the labelled ones
 * kept where their names stay in frame). It
 * replaces a drop layer's `to`; the pool round [-130, -14] (near the equator, so Mercator keeps sizes nearly true) stays open for the ghost Russia and Antarctica. */
export const SPOT: Record<string, LL> = {
  "Russia": [-166, 8], "Canada": [-135, 22], "United States of America": [-167, -25], "China": [-193, -13],
  "Brazil": [-200, 13], "Australia": [-158, 40], "India": [-114, 13], "Algeria": [-184, 29],
  "Dem. Rep. Congo": [-102, 2], "Sudan": [-150, -39], "Libya": [-187, -32], "Chad": [-134, 42],
  "Niger": [-213, -1], "Angola": [-199, 31], "Mali": [-182, 41], "South Africa": [-120, 38],
  "Ethiopia": [-99, 12], "Mauritania": [-100, -9], "Egypt": [-163, -43], "Tanzania": [-178, -41],
  "Nigeria": [-200, -31], "Namibia": [-136, -41], "Mozambique": [-194, 39], "Zambia": [-98, -18],
  "S. Sudan": [-218, 6], "Somalia": [-211, 27], "Central African Rep.": [-126, -42], "Madagascar": [-91, -3],
  "Botswana": [-91, 6], "Kenya": [-221, 13], "France": [-100, -25], "Ukraine": [-189, -42],
  "Spain": [-140, 49], "Sweden": [-178, 49], "Germany": [-222, 1], "Norway": [-122, 45],
  "Finland": [-196, -38], "Poland": [-155, -48], "Italy": [-144, 9], "United Kingdom": [-188, 2],
  "Romania": [-172, 29], "Kazakhstan": [-85, -12], "Saudi Arabia": [-101, -34], "Indonesia": [-116, -40],
  "Iran": [-86, 13], "Mongolia": [-208, 41], "Pakistan": [-142, -49], "Turkey": [-194, 47],
  "Myanmar": [-173, -49], "Afghanistan": [-129, 51], "Thailand": [-212, 33], "Japan": [-176, 35],
  "Philippines": [-156, -11], "Argentina": [-233, 6], "Mexico": [-79, 1], "Peru": [-89, -24],
  "Colombia": [-127, -51], "Bolivia": [-188, -51], "Venezuela": [-163, -54], "Chile": [-146, 55],
  "New Zealand": [-176, -11], "Iceland": [-151, 23], "Cuba": [-152, 26], "Sri Lanka": [-125, 11],
  "Fiji": [-147, 5],
};
const spot = (l: Lay): LL => SPOT[l.name] ?? l.to;

/** Named fills a beat may ask for (no colour codes in the script). */
const FILLS: Record<string, string> = { ice: "#eef8ff" };
const toneOf = (name: string): string => {
  let h = 0;
  for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return TONES[h % TONES.length]!;
};

function camAt(m: M, cams: Lay[]): { c: LL; s: number } {
  if (!cams.length) return { c: [-160, 0], s: 420 };
  let c: LL = cams[0]!.c, s: number = cams[0]!.s;
  for (const k of cams.slice(1)) {
    const e = ease2((m.t - m.at(k.at, 0)) / (k.dur ?? 54));
    if (e <= 0) continue;
    c = [c[0] + (k.c[0] - c[0]) * e, c[1] + (k.c[1] - c[1]) * e];
    s = Math.exp(Math.log(s) + (Math.log(k.s) - Math.log(s)) * e);
  }
  return { c, s };
}

export const On: React.FC<{ ll: LL; draw: (x: number, y: number) => React.ReactNode }> = ({ ll, draw }) => {
  const xy = useAt()(ll);
  return xy ? <>{draw(xy[0], xy[1])}</> : null;
};

/** How far a dropped country is on its way (0 home .. 1 landed). */
function dropK(m: M, l: Lay): number {
  if (l.up) return 1 - ease(m.lerp([m.at(l.up, 1e9), m.at(l.up, 1e9) + 22], [0, 1])) * (l.hold ? 1 - l.hold : 1);
  if (l.hold !== undefined && !l.at) {
    // `sink: [word, k]`: a hovering country tips on toward the water from that word
    const sk = l.sink ? ease(m.lerp([m.at(l.sink[0], 0), m.at(l.sink[0], 0) + 50], [0, 1])) * (l.sink[1] - l.hold) : 0;
    return l.hold + sk + 0.04 * Math.sin(m.t / 9);
  }
  if (!l.at) return 1;
  const f = m.at(l.at, 0) + (l.delay ?? 0);
  const from = l.from ?? 0;
  if (l.hold !== undefined) return m.lerp([f, f + 16], [0, l.hold]) + (m.t > f + 16 ? 0.03 * Math.sin(m.t / 8) : 0);
  return from + (1 - from) * m.lerp([f, f + (l.dur ?? 20)], [0, 1]);
}

/** A little wooden raft bobbing on the water (the sailor stands on it). */
export const Raft: React.FC<{ x: number; y: number; t: number }> = ({ x, y, t }) => {
  const b = Math.sin(t / 9) * 4, r = Math.sin(t / 13) * 2;
  return (
    <g transform={`translate(0 ${b}) rotate(${r} ${x} ${y})`}>
      <ellipse cx={x} cy={y + 18} rx={120} ry={18} fill="#ffffff" opacity={0.35} />
      {[-80, -40, 0, 40, 80].map((dx) => <rect key={dx} x={x + dx - 20} y={y - 6} width={38} height={22} rx={6} fill="#b07a44" stroke={INK} strokeWidth={4} />)}
    </g>
  );
};

/** A small buoy with a sign on it (the figure on a thing in the water). */
const Buoy: React.FC<{ x: number; y: number; text: string; k: number; t: number; hit?: number }> = ({ x, y, text, k, t, hit }) => {
  const bob = Math.sin(t / 10) * 6;
  return (
    <g opacity={Math.min(1, k * 2)} transform={`translate(0 ${bob})`}>
      <ellipse cx={x} cy={y + 24} rx={70} ry={16} fill="#2a6a8a" opacity={0.5} />
      <path d={`M${x - 46},${y} L${x + 46},${y} L${x + 30},${y + 34} L${x - 30},${y + 34} Z`} fill="#e8453c" stroke={INK} strokeWidth={5} />
      <rect x={x - 46} y={y - 10} width={92} height={14} fill="#ffffff" stroke={INK} strokeWidth={4} />
      <Sign x={x} y={y - 10} text={text} w={Math.max(300, text.length * 36 + 70)} size={60} pole={150} k={k} hit={hit} seed="buoy" />
    </g>
  );
};

/** A gauge of open water on a post, its bar draining as `k` goes 0 → 1 (no figure: the picture is the level). */
const Gauge: React.FC<{ x: number; y: number; k: number; pop: number; hit?: number }> = ({ x, y, k, pop, hit }) => {
  if (pop <= 0) return null;
  void hit;
  const lv = 1 - 0.75 * k;
  return (
    <g opacity={Math.min(1, pop * 2)} transform={`translate(${x} ${y}) scale(${0.6 + 0.4 * pop}) translate(${-x} ${-y})`}>
      <rect x={x - 8} y={y} width={16} height={170} fill="#6b4a2a" />
      <rect x={x - 70} y={y - 260} width={140} height={260} rx={18} fill="#f4e9cf" stroke={INK} strokeWidth={6} />
      <rect x={x - 46} y={y - 236 + 212 * (1 - lv)} width={92} height={212 * lv} rx={8} fill={lv < 0.4 ? "#e8453c" : "#3f8fb5"} />
      <rect x={x - 46} y={y - 236} width={92} height={212} rx={8} fill="none" stroke={INK} strokeWidth={4} />
    </g>
  );
};

export const PacificScene: React.FC<{ p: SceneProps; extra?: React.ReactNode; screen?: React.ReactNode; sea?: string; more?: Lay[] }> = ({ p, extra, screen, sea = SEA, more = [] }) => {
  const m = motion(p);
  const P = p.beat.params as Lay;
  const fig = (P.fig ?? {}) as Record<string, string>;
  const layers = [...((P.layers ?? []) as Lay[]), ...more];
  const W = p.tl.width, H = p.tl.height;
  const cam = camAt(m, (P.cams ?? []) as Lay[]);
  const under: React.ReactNode[] = [];
  const over: React.ReactNode[] = [];
  const top: React.ReactNode[] = [];
  layers.forEach((l, i) => {
    const hit = l.at ? m.at(l.at, 0) + (l.delay ?? 0) : undefined;
    const pop = l.at ? m.pop(m.at(l.at, 0)) : 1;
    switch (l.t) {
      case "drop": {
        const k = dropK(m, l);
        over.push(<DropOn key={i} name={l.name} to={spot(l)} k={k} fill={l.fill ? FILLS[l.fill] ?? toneOf(l.name) : toneOf(l.name)} label={k >= 0.92 && !(l.flag && k >= 0.97) ? l.label : undefined} labelSize={l.labelSize ?? 50}
          t={m.t} hit={l.at && l.hold === undefined ? (hit ?? 0) + Math.round((l.dur ?? 20) * 0.88) : undefined} detail="110m" ghost={false} />);
        // once it has landed, its own flag fills it (the same true-size shape, carried by the kit's Slide)
        const fl = l.flag ? flagOf(l.name) : undefined;
        if (fl && k >= 0.97) {
          const land = l.at ? m.at(l.at, 0) + (l.delay ?? 0) + (l.dur ?? 20) : -99;
          const fk = clamp01((m.t - land) / 10);
          over.push(<Slide key={`f${i}`} name={l.name} to={spot(l)} k={1} fill={toneOf(l.name)} flag={fl} flagK={fk} label={l.label} labelSize={l.labelSize ?? 50} />);
        }
        break;
      }
      case "label":
        top.push(<MapLabel key={i} at={l.ll} text={l.text} size={l.size ?? 56} fill="#ffffff" k={pop} hit={hit} />);
        break;
      case "qmark":
        top.push(<On key={i} ll={l.ll} draw={(x, y) => (
          <Alive x={x} y={y} k={pop * (l.out ? 1 - m.lerp([m.at(l.out, 1e9), m.at(l.out, 1e9) + 10], [0, 1]) : 1)} hit={hit} seed={`q${i}`}>
            <text x={x} y={y + m.wave(30, 8)} fontFamily="Poppins" fontWeight={900} fontSize={l.size ?? 200} textAnchor="middle" fill="#ffd84a" stroke={INK} strokeWidth={14} paintOrder="stroke">?</text>
          </Alive>
        )} />);
        break;
      case "rim":
        under.push(<On key={i} ll={[-160, 2]} draw={(x, y) => <Ring x={x} y={y} r={430} k={m.lerp([m.at(l.at, 0), m.at(l.at, 0) + 24], [0, 1])} color="#ffd84a" hit={hit} seed="rim" />} />);
        break;
      case "ringall":
        under.push(<On key={i} ll={[-160, 2]} draw={(x, y) => <Ring x={x} y={y} r={470} k={m.lerp([m.at(l.at, 0), m.at(l.at, 0) + 20], [0, 1])} color="#ffffff" hit={hit} seed="ringall" />} />);
        break;
      case "ring":
        under.push(<On key={i} ll={l.ll} draw={(x, y) => <Ring x={x} y={y} r={l.r ?? 300} ry={(l.r ?? 300) * 0.6} k={m.lerp([m.at(l.at, 0), m.at(l.at, 0) + 18], [0, 1])} color="#bff4ff" hit={hit} seed={`rg${i}`} />} />);
        break;
      case "tag":
        top.push(<On key={i} ll={l.ll} draw={(x, y) => {
          const fs = 48, w = l.text.length * fs * 0.7 + 50;
          return <Tag x={x - w / 2} y={y - fs} w={w} h={fs * 1.6} text={l.text} size={fs} k={pop} hit={hit} rot={-4} />;
        }} />);
        break;
      case "buoy":
        top.push(<On key={i} ll={l.ll} draw={(x, y) => <Buoy x={x} y={y} text={fig[l.fig] ? `${fig[l.fig]} km²` : ""} k={pop} t={m.t} hit={hit} />} />);
        break;
      case "gauge":
        top.push(<On key={i} ll={l.ll} draw={(x, y) => <Gauge x={x} y={y} k={Math.min(1, (l.lvl ?? 0) + (l.at ? 0.15 * m.lerp([m.at(l.at, 0), m.at(l.at, 0) + 30], [0, 1]) : 0))} pop={pop} hit={hit} />} />);
        break;
      case "sign": {
        const text = fig[l.fig] ?? l.text ?? "";
        top.push(<On key={i} ll={l.ll} draw={(x, y) => <Sign x={x} y={y} text={text} w={Math.max(300, text.length * 40 + 80)} size={64} pole={150} k={pop} hit={hit} seed={`sg${i}`} />} />);
        break;
      }
      case "glowsea": {
        const a = m.lerp([m.at(l.at, 0), m.at(l.at, 0) + 20], [0, 1]);
        const spots: LL[] = l.spots ?? [[-150, -50], [-178, -47], [-122, -50], [-150, -38], [-165, -56]];
        spots.forEach((s, j) => under.push(<On key={`${i}-${j}`} ll={s} draw={(x, y) => <Glow x={x} y={y} r={170} color="#bff4ff" o={0.6 * a * (0.8 + 0.2 * Math.sin(m.t / 7 + j))} />} />));
        break;
      }
      case "ghost": {
        const k = ease(m.lerp([m.at(l.at, 0), m.at(l.at, 0) + 30], [0, 1]));
        if (k > 0) over.push(<Slide key={i} name={l.name} to={l.to} k={1} fill="#bff4ff" opacity={0.25 + 0.45 * k} label={k > 0.6 ? (l.label ?? "RUSSIA") : undefined} />);
        break;
      }
      case "hidden":
        // the last piece in the queue, kept secret: a white blob with a dashed edge, bobbing over the water
        top.push(<On key={i} ll={l.ll} draw={(x, y) => (
          <Alive x={x} y={y} k={pop} hit={hit} seed={`hd${i}`}>
            <path transform={`translate(${x} ${y + m.wave(40, 6)}) scale(${1.7 + 0.06 * Math.sin(m.t / 6)}) translate(${-x} ${-y})`} d={`M${x - 130},${y + 10} C${x - 120},${y - 60} ${x - 30},${y - 50} ${x + 10},${y - 40} C${x + 80},${y - 70} ${x + 140},${y - 20} ${x + 120},${y + 30} C${x + 90},${y + 70} ${x - 60},${y + 70} ${x - 130},${y + 10} Z`}
              fill="#ffffff" opacity={0.85} stroke={INK} strokeWidth={5} strokeDasharray="16 10" />
          </Alive>
        )} />);
        break;
      case "frost": {
        const f = m.at(l.at, 1e9);
        if (m.t >= f) top.push(<On key={i} ll={l.ll} draw={(x, y) => (
          <g>{Array.from({ length: 14 }, (_, j) => {
            const a = j * 2.4, r = 60 + (j * 37) % 220, q = clamp01((m.t - f - j) / 10);
            const tw = 0.5 + 0.5 * Math.sin(m.t / 4 + j);
            return <path key={j} d={`M${x + Math.cos(a) * r},${y + Math.sin(a) * r * 0.5 - 14} l4,10 l10,4 l-10,4 l-4,10 l-4,-10 l-10,-4 l10,-4 Z`} fill="#ffffff" opacity={q * tw} />;
          })}</g>
        )} />);
        break;
      }
      case "char":
        top.push(<On key={i} ll={l.ll} draw={(x, y) => (
          <Alive x={x} y={y} k={pop} hit={hit} seed={`ch${i}`}>
            <Char x={x} y={y + m.wave(70, 3, i)} s={l.s ?? 150} face="grin" outfit="shirt" top="#f0a030" hair="side" hairColor="#5a3218" skin="#e0a878"
              talk={m.t < (l.out ? m.at(l.out, 1e9) : 1e9) ? 0.5 + 0.5 * Math.sin(m.t / 2.2) : 0} armR={[120 + 20 * Math.sin(m.t / 6), 40]} />
          </Alive>
        )} />);
        break;
      default:
        break;
    }
  });
  return (
    <Stage p={p} bg={sea} vignette={0.25}>
      <View zoom={1.01 + m.wave(140, 0.006)}>
        <WorldMap w={W} h={H} kind="flat" center={cam.c} scale={cam.s} lon0={LON0} look="vintage" political={0.25} sea={sea} detail="110m">
          <Graticule step={15} k={1} color="#d8f0ff" width={2} />
          {under}
          {over}
          {extra}
          {top}
        </WorldMap>
      </View>
      {screen}
      <SourceLine p={p} />
    </Stage>
  );
};
const Pacific: React.FC<SceneProps> = (p) => <PacificScene p={p} />;
export default Pacific;
