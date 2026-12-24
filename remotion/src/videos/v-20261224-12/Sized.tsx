// The world sized by its people, on the map (every beat of v-20261224-12; adapted for the vertical frame from our
// airports long video L-20261216-11). Each beat's params say where the camera looks (`cams`, [lon, lat] and scale keyed
// on spoken words), which countries resize and when (`groups`: each set of names goes from its true size to its share of
// the World Bank's 2025 population table on its word) and what happens on the map on the words (`acts`): traces, crowds,
// signs with the figure from params.fig, rulers, question marks, rings. Every size comes from the script's sourced table
// ("@table.pop", sizedby.tsx); every count on a plate is the table's own text; every figure on a sign is params.fig.
import React, { useMemo } from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, Stage, View, countText, motion, rng, SourceLine } from "../../flat/kit";
import { CountryDots } from "../../flat/people";
import { Ring, Sign, Stamp } from "../../flat/life";
import { Lift, MapRoute, WorldMap, country, useAt, useMap } from "../../flat/map";
import { SizedBy, sizeFactors } from "../../flat/sizedby";
import { shortName, type TableData } from "../../flat/choropleth";
import { FlagArt, hasFlag } from "../../flat/flags";
import { PlaneTop, type LL } from "./props";


type Cam = { at: string | null; c: LL; s: number };
type Group = { names: string[] | "rest"; at: string | null; from: number; to?: number; dur?: number; labels?: string[]; except?: string[]; back?: string; out?: string };
type Act = { do: string; at: string | null; name?: string; via?: LL[]; dur?: number; ll?: LL; fig?: string; text?: string; xy?: [number, number]; to?: LL; small?: boolean; rank?: string; out?: string; names?: string[]; ats?: string[]; tos?: LL[]; dy?: number };
type Params = { data: TableData; cams: Cam[]; groups?: Group[]; acts?: Act[]; fig?: Record<string, string>; /** countries shown in their flags from the beat's start (a traced one paints in on its trace) */ flags?: string[] };
type M = ReturnType<typeof motion>;

const REGION_TAGS: { ll: LL; text: string }[] = [
  { ll: [-102, 48], text: "NORTH AMERICA" }, { ll: [-60, -14], text: "SOUTH AMERICA" }, { ll: [14, 52], text: "EUROPE" },
  { ll: [20, 4], text: "AFRICA" }, { ll: [95, 40], text: "ASIA" }, { ll: [135, -26], text: "OCEANIA" },
];
/** The countries this video's lines name: each one's plate carries its flag (FlagArt) when it is named. ("Guinea" is
 * the word inside "Papua New Guinea"; Guinea itself never gets a plate.) */
const FLAGS_SHOWN: { flag: string }[] = [
  { flag: "United States of America" },
  { flag: "United Kingdom" },
  { flag: "Papua New Guinea" },
  { flag: "New Zealand" },
  { flag: "South Korea" },
  { flag: "Saudi Arabia" },
  { flag: "South Africa" },
  { flag: "Marshall Is." },
  { flag: "Russia" },
  { flag: "Canada" },
  { flag: "Mexico" },
  { flag: "Brazil" },
  { flag: "Colombia" },
  { flag: "Venezuela" },
  { flag: "Ecuador" },
  { flag: "Peru" },
  { flag: "Bolivia" },
  { flag: "Argentina" },
  { flag: "France" },
  { flag: "Germany" },
  { flag: "Italy" },
  { flag: "Czechia" },
  { flag: "Czech Rep." },
  { flag: "Slovakia" },
  { flag: "Niger" },
  { flag: "Mali" },
  { flag: "Chad" },
  { flag: "Kenya" },
  { flag: "Iran" },
  { flag: "Israel" },
  { flag: "Bahrain" },
  { flag: "China" },
  { flag: "India" },
  { flag: "Japan" },
  { flag: "Philippines" },
  { flag: "Mongolia" },
  { flag: "Kazakhstan" },
  { flag: "Australia" },
  { flag: "Fiji" },
  { flag: "Vanuatu" },
  { flag: "Cuba" },
  { flag: "Jamaica" },
  { flag: "Bahamas" },
  { flag: "Guinea" },
  { flag: "Bangladesh" },
  { flag: "Nigeria" },
  { flag: "Pakistan" },
  { flag: "Indonesia" },
  { flag: "United Kingdom" },
];
const flagged = (name: string) => hasFlag(name) && FLAGS_SHOWN.some((f) => f.flag === name || shortName(f.flag) === shortName(name));
const MEDAL: Record<string, string> = { gold: "#f2c230", silver: "#cfd6de", bronze: "#cd8a4e" };

// Natural Earth 1, the map's projection (d3's raw formula), to keep the camera on the map.
const neY = (f: number) => { const f2 = f * f, f4 = f2 * f2; return f * (1.007226 + f2 * (0.015085 + f4 * (-0.044475 + 0.028874 * f2 - 0.005916 * f4))); };
const YMAX = neY(Math.PI / 2);
const OVER = 320;
const RAD = Math.PI / 180;
/** The latitude whose projected y is `y` (bisection; y is monotonic in latitude). */
function latOfY(y: number): number {
  let lo = -90, hi = 90;
  for (let i = 0; i < 40; i++) { const mid = (lo + hi) / 2; if (neY(mid * RAD) < y) lo = mid; else hi = mid; }
  return (lo + hi) / 2;
}
/** Keep a frame of w×h px at scale s on the map: a minimum scale, the latitude kept so no more than `OVER` px of the
 * frame lies past the poles (the map is drawn without its rim, so that reads as more polar sea). */
function onMap(c: LL, s0: number, h: number): { c: LL; s: number } {
  const pad = 24;
  const s = Math.max(s0, (h / 2 + pad) / YMAX + 2);
  const yMax = YMAX - (h / 2 - OVER) / s, yMin = -YMAX + (h / 2 - OVER) / s;
  const yc = Math.max(yMin, Math.min(yMax, neY(c[1] * RAD)));
  const lat = latOfY(yc);
  // the sides need no clamp: past the 180° meridian, with no rim drawn, is more open ocean
  return { c: [c[0], lat], s };
}

/** The camera: each key's centre and scale, eased in from its word (longer for a bigger zoom or a longer pan), with a
 * slow drift, kept on the map. */
function camera(m: M, cams: Cam[], h: number): { c: LL; s: number } {
  let c: LL = cams[0]!.c, s = cams[0]!.s;
  for (const k of cams.slice(1)) {
    const f = k.at ? m.at(k.at, 0) : 0;
    const dur = Math.min(46, 20 + 14 * Math.abs(Math.log(k.s / s)) + Math.hypot(k.c[0] - c[0], k.c[1] - c[1]) * 0.08);
    const e = m.lerp([f, f + dur], [0, 1]);
    c = [c[0] + (k.c[0] - c[0]) * e, c[1] + (k.c[1] - c[1]) * e];
    s = Math.exp(Math.log(s) + (Math.log(k.s) - Math.log(s)) * e);
  }
  return onMap([c[0] + m.wave(140, 0.6 * 300 / s), c[1] + m.wave(170, 0.4 * 300 / s, 1)], s, h);
}

/** A plane from above riding a dotted route over its `dur`, then fading where it landed. */
const Flight: React.FC<{ m: M; a: Act }> = ({ m, a }) => {
  const f = a.at ? m.at(a.at, 0) : 0, dur = a.dur ?? 40;
  const k = m.lerp([f, f + dur], [0, 1]);
  const fade = 1 - m.lerp([f + dur + 18, f + dur + 30], [0, 1]);
  if (k <= 0 || fade <= 0 || !a.via) return null;
  return <g opacity={fade}><MapRoute via={a.via} k={k} color="#ffffff" width={7} mover={(x, y, ang) => <PlaneTop x={x} y={y} angle={ang} s={1.3} />} /></g>;
};

/** Screen point of a country's middle on the current map. */
function useMid(name: string): [number, number] | null {
  const { path } = useMap();
  const c = country(name, "110m") ?? country(name, "50m");
  if (!c) return null;
  const p = path.centroid(c);
  return Number.isFinite(p[0]) ? [p[0], p[1]] : null;
}

/** A plate on a country: its flag, its short name and the table's own count text, dropping in on `at`. */
const Plate: React.FC<{ m: M; name: string; at: number; data: TableData; color?: string; dy?: number }> = ({ m, name, at, data, color = "#fff6e6", dy = -90 }) => {
  const xy = useMid(name);
  const k = m.pop(at);
  if (!xy || k <= 0) return null;
  const text = data.text?.[name] ?? "";
  const label = `${shortName(name)}  ${text}`.toUpperCase();
  const w = 80 + label.length * 29;
  const FW = 1080;
  const x = Math.max(40, Math.min(FW - 170 - w, xy[0] - w / 2)), y = Math.max(260, Math.min(1260, xy[1] + dy));
  return (
    <g transform={`translate(${x} ${y}) scale(${0.94 + 0.06 * Math.min(1, k)})`} opacity={Math.min(1, k * 2)}>
      <line x1={w / 2} y1={56} x2={xy[0] - x} y2={xy[1] - y} stroke={INK} strokeWidth={4} opacity={0.6} />
      <rect x={0} y={0} width={w} height={72} rx={14} fill={color} stroke={INK} strokeWidth={5} />
      {flagged(name) ? <g transform="translate(10 14)"><FlagArt name={name} w={66} h={44} /></g> : null}
      <text x={flagged(name) ? 86 : 18} y={52} fontFamily="Poppins" fontWeight={800} fontSize={46} fill={INK}>{label}</text>
    </g>
  );
};

const Medal: React.FC<{ m: M; a: Act; data: TableData }> = ({ m, a, data }) => {
  const xy = useMid(a.name ?? "");
  const f = a.at ? m.at(a.at, 0) : 0;
  const k = m.pop(f);
  if (!xy || k <= 0) return null;
  return (
    <g>
      <Ring x={xy[0]} y={xy[1]} r={75} k={k} color={MEDAL[a.rank ?? "gold"]} hit={f} seed={a.name} />
      <g transform={`translate(${xy[0]} ${xy[1] + 60 * k}) scale(${k})`}>
        <circle r={44} fill={MEDAL[a.rank ?? "gold"]} stroke={INK} strokeWidth={6} />
        <circle r={30} fill="none" stroke={INK} strokeWidth={3} opacity={0.5} />
      </g>
      <Plate m={m} name={a.name ?? ""} at={f + 4} data={data} color={MEDAL[a.rank ?? "gold"]} dy={-230} />
    </g>
  );
};

/** A big "?" over a place, bobbing; on `out` it lifts off and shrinks away (the answer has arrived). */
const Question: React.FC<{ m: M; ll: LL; at: number; out?: number }> = ({ m, ll, at, out = Infinity }) => {
  const xy = useAt()(ll);
  const k = m.pop(at) * (1 - m.lerp([out, out + 10], [0, 1]));
  if (!xy || k <= 0) return null;
  const y = Math.max(300, Math.min(1200, xy[1]));
  return (
    <g transform={`translate(${Math.max(130, Math.min(830, xy[0]))} ${y - 20 * k - 90 * m.lerp([out, out + 10], [0, 1]) + m.wave(30, 8)}) rotate(${m.wave(44, 8)}) scale(${k})`}>
      <circle r={86} fill="#fff6e6" stroke={INK} strokeWidth={7} />
      <text y={46} textAnchor="middle" fontFamily="Poppins" fontWeight={900} fontSize={140} fill="#d8323c">?</text>
    </g>
  );
};

/** A tape measure unrolling between two map points. */
const Ruler: React.FC<{ m: M; a: Act }> = ({ m, a }) => {
  const at = useAt();
  const f = a.at ? m.at(a.at, 0) : 0;
  const k = m.lerp([f, f + (a.dur ?? 30)], [0, 1]);
  const p0 = at(a.via![0]!), p1 = at(a.via![1]!);
  if (!p0 || !p1 || k <= 0) return null;
  const x1 = p0[0] + (p1[0] - p0[0]) * k, y1 = p0[1] + (p1[1] - p0[1]) * k;
  const len = Math.hypot(x1 - p0[0], y1 - p0[1]), ang = Math.atan2(y1 - p0[1], x1 - p0[0]) * 180 / Math.PI;
  return (
    <g transform={`translate(${p0[0]} ${p0[1]}) rotate(${ang})`}>
      <rect x={0} y={-18} width={len} height={36} fill="#f2c230" stroke={INK} strokeWidth={5} />
      {Array.from({ length: Math.floor(len / 30) }, (_, i) => <line key={i} x1={i * 30} y1={-18} x2={i * 30} y2={i % 4 ? -4 : 8} stroke={INK} strokeWidth={3} />)}
      <rect x={len - 10} y={-30} width={40} height={60} rx={8} fill="#d8323c" stroke={INK} strokeWidth={5} />
    </g>
  );
};

/** The Factbook ledger: drops in and its pages flip. */
const Ledger: React.FC<{ m: M; ll: LL; at: number }> = ({ m, ll, at }) => {
  const xy = useAt()(ll);
  const k = m.pop(at);
  if (!xy || k <= 0) return null;
  const flip = ((m.t - at) / 6) % 1;
  return (
    <g transform={`translate(${xy[0]} ${Math.max(300, Math.min(620, xy[1]))}) scale(${k})`}>
      <rect x={-150} y={-100} width={300} height={200} rx={10} fill="#2f5f8a" stroke={INK} strokeWidth={6} />
      <rect x={-136} y={-88} width={134} height={176} fill="#fff6e6" stroke={INK} strokeWidth={3} />
      <rect x={2} y={-88} width={134} height={176} fill="#fff6e6" stroke={INK} strokeWidth={3} />
      {m.t - at < 30 ? <rect x={2} y={-88} width={134 * (1 - flip)} height={176} fill="#f0e2c4" stroke={INK} strokeWidth={3} /> : null}
      {Array.from({ length: 6 }, (_, i) => <line key={i} x1={-120} y1={-60 + i * 26} x2={-20} y2={-60 + i * 26} stroke={INK} strokeWidth={4} opacity={0.4} />)}
      {Array.from({ length: 6 }, (_, i) => <line key={i} x1={18} y1={-60 + i * 26} x2={118} y2={-60 + i * 26} stroke={INK} strokeWidth={4} opacity={0.4} />)}
    </g>
  );
};

/** A sign over a place with a figure from params.fig counting up. */
const FigSign: React.FC<{ m: M; a: Act; fig: Record<string, string> }> = ({ m, a, fig }) => {
  const xy = useAt()(a.ll!);
  const f = a.at ? m.at(a.at, 0) : 0;
  if (!xy) return null;
  const text = countText(fig[a.fig ?? ""] ?? "", m.lerp([f, f + 30], [0, 1]));
  return <Sign x={Math.max(220, Math.min(820, xy[0]))} y={Math.max(380, Math.min(1200, xy[1]))} text={text} h={110} pole={a.small ? 90 : 130} k={m.pop(f)} hit={f + 30} seed={a.fig} />;
};

const Giraffe: React.FC<{ m: M; ll: LL; at: number }> = ({ m, ll, at }) => {
  const xy = useAt()(ll);
  const k = m.pop(at);
  if (!xy || k <= 0) return null;
  const nod = m.wave(40, 4);
  return (
    <g transform={`translate(${xy[0] - 140} ${xy[1] + 60}) scale(${0.9 * k})`}>
      {[-20, 20].map((lx) => <rect key={lx} x={lx} y={-60} width={10} height={60} fill="#e3b04b" stroke={INK} strokeWidth={3} />)}
      <ellipse cx={0} cy={-76} rx={44} ry={26} fill="#e3b04b" stroke={INK} strokeWidth={4} />
      <g transform={`rotate(${nod} 34 -86)`}>
        <rect x={26} y={-196} width={16} height={112} fill="#e3b04b" stroke={INK} strokeWidth={4} />
        <ellipse cx={46} cy={-200} rx={24} ry={13} fill="#e3b04b" stroke={INK} strokeWidth={4} />
      </g>
      {[[-14, -80], [10, -70], [30, -150]].map(([sx, sy], i) => <circle key={i} cx={sx} cy={sy} r={6} fill="#8a5a2a" />)}
    </g>
  );
};

export const SizedScene: React.FC<{ p: SceneProps; extra?: React.ReactNode }> = ({ p, extra }) => {
  const m = motion(p);
  const P = p.beat.params as unknown as Params;
  const data = P.data;
  const fig = P.fig ?? {};
  const factors = useMemo(() => sizeFactors(data), [data]);
  const acts = P.acts ?? [];
  const at = (a: { at: string | null }) => (a.at ? m.at(a.at, 0) : 0);
  const { c, s } = camera(m, P.cams, p.tl.height);
  const named = new Set((P.groups ?? []).flatMap((g) => (g.names === "rest" ? [] : g.names)));
  const groups = (P.groups ?? []).map((g) => {
    const names = g.names === "rest" ? Object.keys(factors).filter((n) => !named.has(n) && !(g.except ?? []).includes(n)) : g.names;
    const to = g.to ?? (g.from >= 1 ? 1 : 1);
    let k = g.at ? g.from + (to - g.from) * m.lerp([at(g), at(g) + (g.dur ?? 40)], [0, 1]) : g.from;
    if (g.back) k = k * (1 - m.lerp([m.at(g.back, 0), m.at(g.back, 0) + 45], [0, 1]));
    const fade = g.out ? 1 - m.lerp([m.at(g.out, 1e9), m.at(g.out, 1e9) + 14], [0, 1]) : 1;   // a group that leaves (its copy flew elsewhere)
    return { names, k, labels: g.labels ?? [], hit: g.at ? at(g) + (g.dur ?? 40) : undefined, fade };
  });
  const sandAt = acts.find((a) => a.do === "sand");
  const spot = acts.find((a) => a.do === "spot");
  const glass = acts.find((a) => a.do === "glass");
  const stamp = acts.find((a) => a.do === "stamp");
  const traces = Object.fromEntries(acts.filter((a) => a.do === "trace" && a.name).map((a) => [a.name!, { fill: "#f2b544", flag: a.name, trace: m.lerp([at(a), at(a) + 30], [0, 1]), paint: m.lerp([at(a) + 10, at(a) + 40], [0, 0.9]) }]));
  const r = rng(`sand${p.beat.id}`);
  // the resized countries painted in their flags: those named earlier (params.flags) from the start, a traced one as
  // its border is drawn
  const flagK: Record<string, number> = Object.fromEntries((P.flags ?? []).map((n) => [n, 1]));
  for (const a of acts) if (a.do === "trace" && a.name) flagK[a.name] = Math.max(flagK[a.name] ?? 0, m.lerp([at(a) + 8, at(a) + 26], [0, 1]));
  return (
    <>
      <Stage p={p} bg="#8ec5e0">
        <View zoom={1 + m.pulse(acts.length ? at(acts[0]!) : -99, 8) * 0.02}>
          <WorldMap w={p.tl.width} h={p.tl.height} kind="world" center={c} scale={s} political={0.5} land="#efe3c4" sea="#8ec5e0" border="#5b5140" detail="110m" rim={false} colors={traces}>
            {groups.map((g, i) => (
              <g key={i} opacity={g.fade}><SizedIn data={data} factors={factors} names={g.names} k={g.k} labels={g.k > 0.6 ? g.labels : []} hit={g.hit} w={p.tl.width} h={p.tl.height} flags={g.names.filter((n) => (flagK[n] ?? 0) > 0)} flagK={Math.max(0, ...g.names.map((n) => flagK[n] ?? 0))} /></g>
            ))}
            {acts.map((a, i) => {
              const f = at(a);
              switch (a.do) {
                case "plane": return <Flight key={i} m={m} a={a} />;
                case "pins": return <CountryDots key={i} name={a.name ?? ""} n={Math.round(Math.min(40, Math.max(5, Math.sqrt(Number(data.values[a.name ?? ""] ?? 25)) / 2.6)))} k={m.lerp([f, f + 30], [0, 1])} color="#e8453c" r={8} t={m.t} seed="pins" />;
                case "crowd": return <CountryDots key={i} name={a.name ?? ""} n={70} k={m.lerp([f, f + 30], [0, 1])} color="#ffd84a" r={5} t={m.t} seed="crowd" />;
                case "sign": return <FigSign key={i} m={m} a={a} fig={fig} />;
                case "ruler": return <Ruler key={i} m={m} a={a} />;
                case "ledger": return <Ledger key={i} m={m} ll={a.ll!} at={f} />;
                case "question": return <Question key={i} m={m} ll={a.ll!} at={a.at ? f : -60} out={a.out ? m.at(a.out, Infinity) : Infinity} />;
                case "ring": return <RingAt key={i} m={m} ll={a.ll!} at={f} />;
                case "mag": return <RingAt key={i} m={m} ll={a.ll!} at={f} big />;
                case "glow": case "ghostflash": return <RingOn key={i} m={m} name={a.name ?? ""} at={f} />;
                case "label": return <Plate key={i} m={m} name={a.name ?? ""} at={f} data={data} dy={a.dy ?? -90} />;
                case "medal": return <Medal key={i} m={m} a={a} data={data} />;
                case "lift": return <Lift key={i} name={a.name ?? ""} to={a.to!} k={m.lerp([f, f + 30], [0, 1])} fill="#e8453c" flag={a.name} />;
                case "beside": return <Beside key={i} m={m} a={a} factors={factors} />;
                case "giraffe": return <Giraffe key={i} m={m} ll={a.ll!} at={f} />;
                case "regions": return <g key={i}>{REGION_TAGS.map((tg, j) => <Tag key={j} m={m} ll={tg.ll} text={tg.text} at={f + j * 5} />)}</g>;
                default: return null;
              }
            })}
            {extra}
          </WorldMap>
        </View>
        {sandAt ? Array.from({ length: 40 }, (_, i) => {
          const f = at(sandAt);
          const life = (m.t - f - i * 0.8) / 50;
          if (life <= 0 || life > 1.2) return null;
          return <ellipse key={i} cx={-200 + 2400 * life + r() * 200} cy={260 + r() * 460} rx={60 + r() * 80} ry={8 + r() * 10} fill="#e8cf8d" opacity={0.7 * Math.min(1, 1.2 - life)} />;
        }) : null}
        {spot ? <ellipse cx={m.lerp([at(spot), at(spot) + 60], [200, 1700])} cy={420} rx={260} ry={200} fill="#fff6c8" opacity={0.28 * m.lerp([at(spot), at(spot) + 10], [0, 1])} /> : null}
        {glass ? <Glass m={m} at={at(glass)} /> : null}
        {stamp ? <Stamp x={stamp.xy![0]} y={stamp.xy![1]} text={stamp.text ?? ""} size={54} k={m.pop(at(stamp))} hit={at(stamp)} /> : null}
      </Stage>
      <SourceLine p={p} />
    </>
  );
};

/** One group's resize, its plates only on countries whose middle is in frame (a plate never hangs on a stem to a
 * country off screen). */
const SizedIn: React.FC<{ data: TableData; factors: Record<string, number>; names: string[]; k: number; labels: string[]; hit?: number; w: number; h: number; flags: string[]; flagK: number }> = ({ data, factors, names, k, labels, hit, w, h, flags, flagK }) => {
  const { path } = useMap();
  const shown = labels.filter((n) => {
    const c = country(n, "110m");
    if (!c) return false;
    const [x, y] = path.centroid(c);
    return x > 60 && x < w - 60 && y > 160 && y < h - 420;
  });
  return <SizedBy data={data} factors={factors} only={names} k={k} stagger={names.length > 8 ? 0.5 : 0} labels={shown} faces faceMax={130} hit={hit} ghost={0.8} flags={flags} flagK={flagK} />;
};

/** Countries flown in beside the beat's subject at their resized size (each `names[i]` on its word `ats[i]`, landing
 * at `tos[i]`): the shrunk Russia, Canada and Australia next to the grown Nigeria, so "put together" is a picture.
 * Each is the country's own shape at the map's true scale (Lift), scaled by its factor from the table. */
const Beside: React.FC<{ m: M; a: Act; factors: Record<string, number> }> = ({ m, a, factors }) => {
  const at = useAt();
  return (
    <g>
      {(a.names ?? []).map((n, i) => {
        const to = a.tos?.[i];
        const f = m.at(a.ats?.[i] ?? "", Infinity);
        const xy = to ? at(to) : null;
        if (!to || !xy || m.t < f) return null;
        const k = m.lerp([f, f + 18], [0.82, 1]);
        const pop = m.pop(f, 9, 160);
        const sc = (factors[n] ?? 1) * (0.25 + 0.75 * Math.min(1.08, pop));
        return (
          <g key={n} transform={`translate(${xy[0]} ${xy[1]}) scale(${sc}) translate(${-xy[0]} ${-xy[1]})`} opacity={Math.min(1, pop * 2)}>
            <Lift name={n} to={to} k={k} fill="#3a7fd5" flag={n} />
          </g>
        );
      })}
    </g>
  );
};

const RingAt: React.FC<{ m: M; ll: LL; at: number; big?: boolean }> = ({ m, ll, at, big }) => {
  const xy = useAt()(ll);
  if (!xy) return null;
  return <Ring x={xy[0]} y={xy[1]} r={big ? 120 : 90} k={m.pop(at)} hit={at} seed={`${ll[0]}`} />;
};

const RingOn: React.FC<{ m: M; name: string; at: number }> = ({ m, name, at }) => {
  const xy = useMid(name);
  if (!xy || xy[0] < 0 || xy[0] > 1080 || xy[1] < 0 || xy[1] > 1500) return null;
  return <Ring x={xy[0]} y={xy[1]} r={120} k={m.pop(at) * (1 - m.lerp([at + 40, at + 55], [0, 1]))} hit={at} seed={name} />;
};

const Tag: React.FC<{ m: M; ll: LL; text: string; at: number }> = ({ m, ll, text, at }) => {
  const xy = useAt()(ll);
  if (!xy) return null;
  return <Sign x={xy[0]} y={Math.max(300, Math.min(760, xy[1]))} text={text} h={70} pole={60} size={32} k={m.pop(at)} seed={text} />;
};

const Glass: React.FC<{ m: M; at: number }> = ({ m, at }) => {
  const k = m.lerp([at, at + 40], [0, 1]);
  if (m.t < at) return null;
  const x = 300 + 900 * k, y = 420 + Math.sin(k * Math.PI) * -80;
  return (
    <g transform={`translate(${x} ${y}) rotate(-20)`}>
      <circle r={110} fill="#ffffff" opacity={0.18} stroke={INK} strokeWidth={12} />
      <rect x={96} y={-16} width={150} height={32} rx={14} fill="#6b4a2a" stroke={INK} strokeWidth={6} />
    </g>
  );
};

const Sized: React.FC<SceneProps> = (p) => <SizedScene p={p} />;
export default Sized;
