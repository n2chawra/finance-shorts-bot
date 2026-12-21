// The world sized by its highest mountain, on the map (every map beat of L-20261221-11). Each beat's params say where
// the camera looks (`cams`, [lon, lat] and scale keyed on spoken words), which countries resize and when (`groups`: each
// set of names, or "rest", goes from its true size to its share of the Factbook's highest points on its word, or back),
// and what happens on the map on the words (`acts`): small mountains pushing up through a country with a flag on top,
// signs with the figure from params.fig, plates with the table's own text, rings, medals, question marks, a stamp, a
// ledger and region tags. Every size comes from the script's sourced table ("@table.peak", sizedby.tsx); every height on
// a plate is the table's own text; every figure on a sign is params.fig.
import React, { useMemo } from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, Stage, View, countText, motion, rng, SourceLine } from "../../flat/kit";
import { Ring, Sign, Stamp } from "../../flat/life";
import { WorldMap, country, useAt, useMap } from "../../flat/map";
import { SizedBy, sizeFactors } from "../../flat/sizedby";
import { shortName, type TableData } from "../../flat/choropleth";
import { FlagArt, hasFlag } from "../../flat/flags";
import { Peak, PoleFlag, type LL } from "./props";

type Cam = { at: string | null; c: LL; s: number };
type Group = { names: string[] | "rest"; at: string | null; from: number; to?: number; dur?: number; labels?: string[]; except?: string[]; back?: string };
type Act = { dx?: number; dy?: number; do: string; at: string | null; name?: string; via?: LL[]; dur?: number; ll?: LL; fig?: string; text?: string; xy?: [number, number]; to?: LL; small?: boolean; rank?: string };
type Params = { data: TableData; cams: Cam[]; groups?: Group[]; acts?: Act[]; fig?: Record<string, string> };
type M = ReturnType<typeof motion>;

const REGION_TAGS: { ll: LL; text: string }[] = [
  { ll: [-102, 48], text: "NORTH AMERICA" }, { ll: [-60, -14], text: "SOUTH AMERICA" }, { ll: [14, 52], text: "EUROPE" },
  { ll: [20, 4], text: "AFRICA" }, { ll: [95, 40], text: "ASIA" }, { ll: [135, -26], text: "OCEANIA" },
];
/** The countries this video's lines name: each one's plate carries its flag (FlagArt) when it is named. */
const FLAGS_SHOWN: { flag: string }[] = [
  { flag: "China" },
  { flag: "Nepal" },
  { flag: "Bhutan" },
  { flag: "Tajikistan" },
  { flag: "Kyrgyzstan" },
  { flag: "Afghanistan" },
  { flag: "India" },
  { flag: "Pakistan" },
  { flag: "Kazakhstan" },
  { flag: "Mongolia" },
  { flag: "Indonesia" },
  { flag: "Japan" },
  { flag: "Maldives" },
  { flag: "Russia" },
  { flag: "Georgia" },
  { flag: "Switzerland" },
  { flag: "Austria" },
  { flag: "France" },
  { flag: "Italy" },
  { flag: "Denmark" },
  { flag: "Netherlands" },
  { flag: "United Kingdom" },
  { flag: "Germany" },
  { flag: "Tanzania" },
  { flag: "Kenya" },
  { flag: "Algeria" },
  { flag: "Libya" },
  { flag: "Sudan" },
  { flag: "Rwanda" },
  { flag: "Lesotho" },
  { flag: "Argentina" },
  { flag: "Chile" },
  { flag: "Peru" },
  { flag: "Bolivia" },
  { flag: "Brazil" },
  { flag: "Ecuador" },
  { flag: "United States of America" },
  { flag: "Canada" },
  { flag: "Mexico" },
  { flag: "Cuba" },
  { flag: "Jamaica" },
  { flag: "Haiti" },
  { flag: "Australia" },
  { flag: "Papua New Guinea" },
  { flag: "New Zealand" },
  { flag: "Guinea" },
];
const flagged = (name: string) => hasFlag(name) && FLAGS_SHOWN.some((f) => f.flag === name || shortName(f.flag) === shortName(name));
const MEDAL: Record<string, string> = { gold: "#f2c230", silver: "#cfd6de", bronze: "#cd8a4e" };

/** The camera: each key's centre and scale, eased in over ~22 frames from its word, with a slow drift. */
function camera(m: M, cams: Cam[]): { c: LL; s: number } {
  let c: LL = cams[0]!.c, s = cams[0]!.s;
  for (const k of cams.slice(1)) {
    const f = k.at ? m.at(k.at, 0) : 0;
    const e = m.lerp([f, f + 22], [0, 1]);
    c = [c[0] + (k.c[0] - c[0]) * e, c[1] + (k.c[1] - c[1]) * e];
    s = Math.exp(Math.log(s) + (Math.log(k.s) - Math.log(s)) * e);
  }
  return { c: [c[0] + m.wave(140, 0.6 * 300 / s), c[1] + m.wave(170, 0.4 * 300 / s, 1)], s };
}

/** A small mountain pushing up through a country at `ll` on the map, its flag planted on top once it stands. */
const MapPeak: React.FC<{ m: M; a: Act }> = ({ m, a }) => {
  const xy = useAt()(a.ll!);
  const f = a.at ? m.at(a.at, 0) : 0;
  const k = m.lerp([f, f + 24], [0, 1]);
  if (!xy || k <= 0) return null;
  const s = a.small ? 0.7 : 1;
  return (
    <g transform={`translate(${xy[0]} ${xy[1]}) scale(${s})`}>
      <ellipse cx={0} cy={4} rx={110} ry={20} fill={INK} opacity={0.25 * k} />
      <Peak x={0} y={0} w={200} h={170} grow={k} snow={0.34} rock="#8a7f74" seed={a.name ?? "mp"} />
      {a.name ? <PoleFlag name={a.name} x={8} y={-170} k={m.lerp([f + 20, f + 34], [0, 1])} s={0.8} /> : null}
    </g>
  );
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
const Plate: React.FC<{ m: M; name: string; at: number; data: TableData; color?: string; dy?: number; dx?: number }> = ({ m, name, at, data, color = "#fff6e6", dy = -90, dx = 0 }) => {
  const xy = useMid(name);
  const k = m.pop(at);
  if (!xy || k <= 0) return null;
  const text = data.text?.[name] ?? "";
  const label = `${shortName(name)}  ${text}`.toUpperCase();
  const w = 64 + label.length * 21;
  const x = Math.max(40, Math.min(1880 - w, xy[0] + dx - w / 2)), y = Math.max(210, Math.min(700, xy[1] + dy));
  return (
    <g transform={`translate(${x} ${y}) scale(${0.94 + 0.06 * Math.min(1, k)})`} opacity={Math.min(1, k * 2)}>
      <line x1={w / 2} y1={56} x2={xy[0] - x} y2={xy[1] - y} stroke={INK} strokeWidth={4} opacity={0.6} />
      <rect x={0} y={0} width={w} height={58} rx={12} fill={color} stroke={INK} strokeWidth={5} />
      {flagged(name) ? <g transform="translate(10 11)"><FlagArt name={name} w={54} h={36} /></g> : null}
      <text x={flagged(name) ? 72 : 18} y={41} fontFamily="Poppins" fontWeight={800} fontSize={32} fill={INK}>{label}</text>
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
      <Plate m={m} name={a.name ?? ""} at={f + 4} data={data} color={MEDAL[a.rank ?? "gold"]} dy={a.dy ?? -230} dx={a.dx ?? 0} />
    </g>
  );
};

const Question: React.FC<{ m: M; ll: LL; at: number }> = ({ m, ll, at }) => {
  const xy = useAt()(ll);
  const k = m.pop(at);
  if (!xy || k <= 0) return null;
  const y = Math.max(260, Math.min(640, xy[1]));
  return (
    <g transform={`translate(${xy[0]} ${y - 20 * k + m.wave(30, 8)}) rotate(${m.wave(44, 8)}) scale(${k})`}>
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
  return <Sign x={xy[0]} y={Math.max(330, Math.min(760, xy[1]))} text={text} h={a.small ? 84 : 110} pole={a.small ? 90 : 130} k={m.pop(f)} hit={f + 30} seed={a.fig} />;
};

const Sized: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const P = p.beat.params as unknown as Params;
  const data = P.data;
  const fig = P.fig ?? {};
  const factors = useMemo(() => sizeFactors(data), [data]);
  const acts = P.acts ?? [];
  const at = (a: { at: string | null }) => (a.at ? m.at(a.at, 0) : 0);
  const { c, s } = camera(m, P.cams);
  const named = new Set((P.groups ?? []).flatMap((g) => (g.names === "rest" ? [] : g.names)));
  const groups = (P.groups ?? []).map((g) => {
    const names = g.names === "rest" ? Object.keys(factors).filter((n) => !named.has(n) && !(g.except ?? []).includes(n)) : g.names;
    const to = g.to ?? (g.from >= 1 ? 1 : 1);
    let k = g.at ? g.from + (to - g.from) * m.lerp([at(g), at(g) + (g.dur ?? 40)], [0, 1]) : g.from;
    if (g.back) k = k * (1 - m.lerp([m.at(g.back, 0), m.at(g.back, 0) + 45], [0, 1]));
    return { names, k, labels: g.labels ?? [], hit: g.at ? at(g) + (g.dur ?? 40) : undefined };
  });
  const sandAt = acts.find((a) => a.do === "sand");
  const spot = acts.find((a) => a.do === "spot");
  const glass = acts.find((a) => a.do === "glass");
  const stamp = acts.find((a) => a.do === "stamp");
  const traces = Object.fromEntries(acts.filter((a) => a.do === "trace" && a.name).map((a) => [a.name!, { fill: "#f2b544", flag: a.name, trace: m.lerp([at(a), at(a) + 30], [0, 1]), paint: m.lerp([at(a) + 10, at(a) + 40], [0, 0.9]) }]));
  const r = rng(`sand${p.beat.id}`);
  return (
    <>
      <Stage p={p} bg="#86bcd6">
        <View zoom={1 + m.pulse(acts.length ? at(acts[0]!) : -99, 8) * 0.02}>
          <WorldMap w={1920} h={1080} kind="world" center={c} scale={s} political={0.5} land="#eadfc2" sea="#86bcd6" border="#5b5140" detail="110m" colors={traces}>
            {groups.map((g, i) => (
              <SizedBy key={i} data={data} factors={factors} only={g.names} k={g.k} stagger={g.names.length > 8 ? 0.5 : 0} labels={g.k > 0.6 ? g.labels : []} faces faceMax={130} hit={g.hit} ghost={0.55} />
            ))}
            {acts.map((a, i) => {
              const f = at(a);
              switch (a.do) {
                case "peak": return <MapPeak key={i} m={m} a={a} />;
                case "sign": return <FigSign key={i} m={m} a={a} fig={fig} />;
                case "ruler": return <Ruler key={i} m={m} a={a} />;
                case "ledger": return <Ledger key={i} m={m} ll={a.ll!} at={f} />;
                case "question": return <Question key={i} m={m} ll={a.ll!} at={f} />;
                case "ring": return <RingAt key={i} m={m} ll={a.ll!} at={f} />;
                case "mag": return <RingAt key={i} m={m} ll={a.ll!} at={f} big />;
                case "glow": case "ghostflash": return <RingOn key={i} m={m} name={a.name ?? ""} at={f} />;
                case "label": return <Plate key={i} m={m} name={a.name ?? ""} at={f} data={data} />;
                case "medal": return <Medal key={i} m={m} a={a} data={data} />;
                case "regions": return <g key={i}>{REGION_TAGS.map((tg, j) => <Tag key={j} m={m} ll={tg.ll} text={tg.text} at={f + j * 5} />)}</g>;
                default: return null;
              }
            })}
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

const RingAt: React.FC<{ m: M; ll: LL; at: number; big?: boolean }> = ({ m, ll, at, big }) => {
  const xy = useAt()(ll);
  if (!xy) return null;
  return <Ring x={xy[0]} y={xy[1]} r={big ? 120 : 90} k={m.pop(at)} hit={at} seed={`${ll[0]}`} />;
};

const RingOn: React.FC<{ m: M; name: string; at: number }> = ({ m, name, at }) => {
  const xy = useMid(name);
  if (!xy) return null;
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

export default Sized;
