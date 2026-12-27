/**
 * S-20261228-wa-4 (Story, fact): Point Roberts, Washington. The border keeps to the 49th parallel straight over the
 * Tsawwassen Peninsula, so its tip is American and the road from Blaine runs round Boundary Bay through Canada. A close-up
 * map, north up; the two countries are two colours, the land a slab standing in shallow water. Coast: art-20261228-wa-4.
 */
import React from "react";

import { BRANDS, Foot, Headline, Slide, type SocialItem } from "../kit";
import { FlagArt } from "../../flat/flags";
import { INK, rng } from "../../flat/kit";
import { K, KY, LAND, LON0, Y49 } from "./art-20261228-wa-4";

const brand = BRANDS["geography-maps-geopolitical-mysteries"];
const KIND = "story" as const;
const W = 1080, H = 1920;
type P = [number, number];
const at = (lon: number, lat: number): P => [(lon - LON0) * K, Y49 - (lat - 49) * KY];
const ink = { stroke: INK, strokeWidth: 4, strokeLinejoin: "round", strokeLinecap: "round" } as const;
const CAN = "#f7cfa6", USA = "#3f74e0", ROAD = "#ffd21f", RED = "#d8203a";

/** A smooth line through points given as [lon, lat] (Catmull-Rom). */
const curve = (ll: P[]): string => {
  const p = ll.map(([a, b]) => at(a, b)), g = (i: number) => p[Math.max(0, Math.min(p.length - 1, i))]!;
  return p.slice(1).reduce((d, q, i) => {
    const a = g(i - 1), b = g(i), n = g(i + 2), s = 7;
    return `${d}C${b[0] + (q[0] - a[0]) / s} ${b[1] + (q[1] - a[1]) / s} ${q[0] - (n[0] - b[0]) / s} ${q[1] - (n[1] - b[1]) / s} ${q[0]} ${q[1]}`;
  }, `M${p[0]![0]} ${p[0]![1]}`);
};

/** Blaine, Highway 99 round the bay, 17A past Ladner, 56 Street through Tsawwassen, Tyee Drive in Point Roberts. */
const ROUTE = curve([[-122.744, 48.988], [-122.751, 48.996], [-122.7555, 49.003], [-122.76, 49.017], [-122.774, 49.0313], [-122.787, 49.046], [-122.802, 49.0606], [-122.814, 49.071], [-122.828, 49.0795], [-122.852, 49.0915],
  [-122.875, 49.098], [-122.9, 49.1015], [-122.927, 49.1035], [-122.96, 49.104], [-122.99, 49.105], [-123.02, 49.1035], [-123.042, 49.1055], [-123.0535, 49.101], [-123.0555, 49.09], [-123.0557, 49.07], [-123.058, 49.055],
  [-123.0655, 49.0455], [-123.068, 49.038], [-123.0682, 49.02], [-123.0682, 49.003], [-123.0682, 48.985]]);
const SIDE: P[][] = [
  [[-122.744, 48.988], [-122.73, 48.975], [-122.716, 48.965], [-122.69, 48.95], [-122.67, 48.935]],
  [[-122.7345, 48.977], [-122.7345, 49.0], [-122.7345, 49.05], [-122.735, 49.1], [-122.735, 49.18]],
  [[-122.9, 49.1015], [-122.915, 49.12], [-122.94, 49.15], [-122.96, 49.18]],
  [[-123.0535, 49.101], [-123.058, 49.115], [-123.08, 49.14], [-123.09, 49.18]],
  [[-123.0655, 49.0455], [-123.08, 49.036], [-123.0965, 49.026], [-123.128, 49.0065]],
  [[-123.0557, 49.0895], [-123.0, 49.0895], [-122.96, 49.0915], [-122.9, 49.1015]],
  [[-122.76, 49.017], [-122.785, 49.022], [-122.801, 49.0313], [-122.801, 49.0606], [-122.814, 49.071]],
  [[-122.88, 49.0313], [-122.8, 49.0313], [-122.68, 49.0313]], [[-122.802, 49.0606], [-122.68, 49.0606]], [[-122.828, 49.0795], [-122.84, 49.11], [-122.845, 49.18]],
  [[-122.852, 49.0915], [-122.8, 49.104], [-122.735, 49.104], [-122.68, 49.104]], [[-122.73, 48.975], [-122.76, 48.94], [-122.75, 48.9], [-122.74, 48.84]], [[-122.76, 48.94], [-122.68, 48.94]], [[-122.75, 48.9], [-122.68, 48.9]],
];

/** Saturna and Tumbo, bottom left, are Canadian: the sea border turns south-west of Point Roberts. */
const ZONE = { can: `M-40 -40H1120V${Y49}H-40ZM-40 1770H280V1960H-40Z`, usa: `M-40 ${Y49}H1120V1960H280V1770H-40Z` };
/** Farm fields of the delta, in the survey grid, and blocks of houses where the towns are. */
const FIELDS = (() => {
  const r = rng(49), out: { x: number; y: number; w: number; h: number; c: string }[] = [];
  const tone = ["#e9c48f", "#d9cd8d", "#c4cf8e", "#f0d9ae", "#b8c884", "#ecc79c"];
  for (let y = 380; y < Y49; y += 47) for (let x = -20 - r() * 40; x < W + 40;) { const w = 34 + r() * 62; if (r() > 0.22) out.push({ x, y, w: w - 5, h: 42, c: tone[Math.floor(r() * tone.length)]! }); x += w; }
  return out;
})();
const TOWNS: [number, number, number, number, number][] = [[-123.071, 49.021, 11, 15, 1], [-123.083, 49.09, 11, 8, 2], [-122.807, 49.034, 20, 9, 3], [-122.86, 49.041, 10, 8, 4], [-122.775, 49.073, 13, 6, 5], [-122.712, 49.082, 8, 8, 8]];

const House: React.FC<{ x: number; y: number; c: string; k?: number }> = ({ x, y, c, k = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${k})`} stroke={INK} strokeWidth={2.4} strokeLinejoin="round"><path d="M-8 0V-9H8V0Z" fill="#fffaf0" /><path d="M-11 -8L0 -18L11 -8Z" fill={c} /></g>
);
const Fir: React.FC<{ x: number; y: number; k?: number }> = ({ x, y, k = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${k})`} stroke={INK} strokeWidth={2.6} strokeLinejoin="round"><path d="M-2.5 0V-7H2.5V0Z" fill="#7c4a22" /><path d="M-12 -6L0 -24L12 -6Z" fill="#1f7a4d" /><path d="M-9 -17L0 -36L9 -17Z" fill="#2b9660" /></g>
);

/** The Peace Arch: the white gate that stands on the border at Blaine. */
const PeaceArch: React.FC<{ x: number; y: number; k: number }> = ({ x, y, k }) => (
  <g transform={`translate(${x} ${y}) scale(${k})`} {...ink}>
    <ellipse cy={2} rx={66} ry={12} fill="#4fa364" />
    <path d="M-48 0V-88H48V0H21V-46Q21 -64 0 -64Q-21 -64 -21 -46V0Z" fill="#fff" />
    <path d="M30 0V-88H48V0Z" fill="#cfd8e6" /><path d="M-56 -88H56V-102H-56Z" fill="#fff" /><path d="M-44 -102H44V-114H-44Z" fill="#e4eaf3" />
    <path d="M-28 -114V-152M28 -114V-152" fill="none" strokeWidth={4} /><path d="M-28 -152H-60V-131H-28Z" fill={RED} /><path d="M-49 -152H-39V-131H-49Z" fill="#fff" strokeWidth={0} /><path d="M28 -152H62V-131H28Z" fill="#fff" />
    <path d="M30 -147H60M30 -139H60" stroke={RED} strokeWidth={4} strokeLinecap="butt" /><path d="M29.5 -150.500H44V-140H29.5Z" fill="#2347a8" strokeWidth={0} />
  </g>
);

/** A border post: a booth and a striped barrier over the road. */
const Gate: React.FC<{ x: number; y: number; k: number; bar?: boolean }> = ({ x, y, k, bar }) => (
  <g transform={`translate(${x} ${y}) scale(${k})`} {...ink}>
    {bar ? null : <><path d="M22 12V-34H60V12Z" fill="#fff" /><path d="M29 -26H53V-10H29Z" fill="#8fd6ea" /><path d="M15 -34H67V-46H15Z" fill={RED} /></>}
    <path d="M-46 -16H24V-4H-46Z" fill="#fff" /><path d="M-36 -14H-22V-6H-36ZM-10 -14H4V-6H-10Z" fill={RED} strokeWidth={0} />
  </g>
);

/** The family car on its way round, seen side on, bags on the roof. */
const Car: React.FC<{ x: number; y: number; k: number }> = ({ x, y, k }) => (
  <g transform={`translate(${x} ${y}) scale(${k})`} {...ink} strokeWidth={5}>
    <ellipse cy={26} rx={104} ry={12} fill={INK} opacity={0.35} strokeWidth={0} />
    <path d="M-20 -62H36V-84H-20Z" fill="#8a4b2a" /><path d="M-2 -62V-84M20 -62V-84" stroke="#ffd9a0" strokeWidth={5} /><path d="M40 -62V-76H62V-62Z" fill="#2fa7a0" />
    <path d="M-98 12Q-102 -14 -76 -18L-52 -22L-28 -58H54Q74 -40 80 -18Q98 -14 96 12Z" fill="#e8344a" />
    <path d="M-40 -22L-21 -49H8V-22ZM17 -22V-49H49Q61 -36 65 -22Z" fill="#c9f1fb" />
    <circle cx={-9} cy={-32} r={9.500} fill="#a8683c" strokeWidth={3} /><path d="M-19 -34Q-18 -46 -6 -44Q2 -42 0 -34Q-8 -40 -19 -34Z" fill={INK} strokeWidth={0} />
    <circle cx={36} cy={-31} r={9} fill="#f0b98a" strokeWidth={3} /><path d="M26 -32Q26 -44 38 -42Q48 -40 46 -24Q42 -38 26 -32Z" fill="#7c4a22" strokeWidth={0} />
    <path d="M-97 -4H-84" stroke="#fff3a8" strokeWidth={9} /><path d="M13 -18V8" strokeWidth={3} /><path d="M20 -10H30" strokeWidth={4} />
    {[-56, 54].map((c) => <g key={c}><circle cx={c} cy={12} r={19} fill="#2a2536" /><circle cx={c} cy={12} r={8} fill="#dfe5ee" strokeWidth={2} /></g>)}
  </g>
);

/** A BC ferry off the Tsawwassen terminal, side on. */
const Ferry: React.FC<{ x: number; y: number; k: number }> = ({ x, y, k }) => (
  <g transform={`translate(${x} ${y}) scale(${k})`} {...ink}>
    <ellipse cy={20} rx={138} ry={13} fill="#0b4a66" opacity={0.3} strokeWidth={0} />
    <path d="M-122 -18H122Q120 10 102 18H-104Q-120 10 -122 -18Z" fill="#fff" /><path d="M-121 -6H121L117 5H-118Z" fill="#1f56a8" strokeWidth={0} />
    <path d="M-104 -18V-44H104V-18Z" fill="#fff" /><path d="M-82 -44V-64H82V-44Z" fill="#fff" /><path d="M-70 -64V-80H-38V-64ZM38 -64V-80H70V-64Z" fill="#fff" /><path d="M-14 -64V-92H14V-64Z" fill="#1f56a8" />
    {Array.from({ length: 11 }, (_, i) => <path key={i} d={`M${-93 + i * 17.500} -36h9v9h-9z`} fill="#2b3d5c" strokeWidth={0} />)}{Array.from({ length: 8 }, (_, i) => <path key={i} d={`M${-70 + i * 18} -58h9v8h-9z`} fill="#2b3d5c" strokeWidth={0} />)}
    <path d="M-136 22q17 -12 34 0q17 12 34 0q17 -12 34 0q17 12 34 0q17 -12 34 0q17 12 34 0q17 -12 34 0q17 12 34 0" fill="none" stroke="#fff" strokeWidth={6} />
  </g>
);

/** A killer whale coming up for air, as they do in these waters. */
const Orca: React.FC<{ x: number; y: number; k: number }> = ({ x, y, k }) => (
  <g transform={`translate(${x} ${y}) scale(${k})`} {...ink}>
    <path d="M-112 14Q-108 -36 -44 -46Q-34 -48 -24 -48Q-18 -88 6 -112Q12 -72 28 -42Q84 -28 116 14Z" fill="#232136" />
    <path d="M-110 6Q-84 -6 -52 14H-112Z" fill="#fff" /><ellipse cx={-70} cy={-20} rx={15} ry={7.500} transform="rotate(-24 -70 -20)" fill="#fff" strokeWidth={0} /><path d="M26 -34Q54 -30 66 -14Q42 -16 26 -34Z" fill="#aeb6c8" strokeWidth={0} />
    <path d="M-62 -52Q-66 -84 -88 -90M-56 -54Q-54 -92 -34 -100M-59 -54V-108" fill="none" stroke="#fff" strokeWidth={8} />
    <path d="M-136 16q17 -13 34 0q17 13 34 0q17 -13 34 0q17 13 34 0q17 -13 34 0q17 13 34 0q17 -13 34 0q17 13 34 0" fill="none" stroke="#fff" strokeWidth={8} />
  </g>
);

const WAVES: P[] = [[330, 800], [560, 780], [440, 880], [610, 900], [330, 960], [500, 1060], [360, 1110], [600, 1130], [330, 1250], [560, 1260], [40, 1170], [700, 1330], [90, 1330], [500, 1420], [300, 1640], [620, 1600], [90, 1700], [480, 1760], [720, 1800], [220, 1840], [30, 1520]];
const PR = at(-123.0565, 48.985);

const Art: React.FC = () => (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
    <defs>
      <linearGradient id="sea" x1={0} y1={0} x2={0} y2={1}><stop offset={0.35} stopColor="#4fc3d6" /><stop offset={0.62} stopColor="#2a9fc0" /><stop offset={1} stopColor="#0f5f8c" /></linearGradient>
      <linearGradient id="top" x1={0} y1={0} x2={0} y2={1}><stop offset={0} stopColor="#a3172f" /><stop offset={0.72} stopColor="#b81d37" /><stop offset={1} stopColor="#b81d37" stopOpacity={0} /></linearGradient>
      <linearGradient id="foot" x1={0} y1={0} x2={0} y2={1}><stop offset={0} stopColor="#08274a" stopOpacity={0} /><stop offset={0.28} stopColor="#08274a" stopOpacity={0.62} /><stop offset={1} stopColor="#08274a" stopOpacity={0.7} /></linearGradient>
      <radialGradient id="halo"><stop offset={0.35} stopColor="#fff6b8" stopOpacity={0.95} /><stop offset={1} stopColor="#fff6b8" stopOpacity={0} /></radialGradient>
      <clipPath id="land"><path d={LAND} /></clipPath><clipPath id="can"><path d={ZONE.can} /></clipPath><clipPath id="usa"><path d={ZONE.usa} /></clipPath>
      <pattern id="hatch" width={16} height={16} patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width={16} height={16} fill={USA} /><rect width={5} height={16} fill="#5a8bef" /></pattern>
      <filter id="soft" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation={9} /></filter>
    </defs>
    <rect width={W} height={H} fill="url(#sea)" />
    {/* the tide flats round the shore */}
    <path d={LAND} fill="none" stroke="#8fe0de" strokeWidth={92} strokeLinejoin="round" opacity={0.4} filter="url(#soft)" /><path d={LAND} fill="none" stroke="#efe2b4" strokeWidth={40} strokeLinejoin="round" opacity={0.6} filter="url(#soft)" />
    <g fill="none" stroke="#e6fbff" strokeWidth={4.500} strokeLinecap="round" opacity={0.6}>{WAVES.map(([a, b], i) => <path key={i} d={`M${a - 28} ${b}q14 -12 28 0q14 12 28 0`} />)}</g>
    <circle cx={PR[0]} cy={PR[1]} r={200} fill="url(#halo)" opacity={0.8} />
    {/* the slab's side, then its top in two colours */}
    <g clipPath="url(#can)"><path d={LAND} transform="translate(0 15)" fill="#a8693f" {...ink} /></g>
    <path d={LAND} transform="translate(0 15)" clipPath="url(#usa)" fill="#1c3a86" {...ink} />
    <g clipPath="url(#land)">
      <path d={ZONE.can} fill={CAN} />{FIELDS.map((q, i) => <rect key={i} x={q.x} y={q.y} width={q.w} height={q.h} rx={3} fill={q.c} />)}
      <path d={curve([[-122.99, 49.112], [-122.95, 49.111], [-122.925, 49.125], [-122.95, 49.145], [-123.0, 49.14], [-122.99, 49.112]])} fill="#7fae6c" />
      {/* the Fraser's south arm above its mouth */}
      <path d={curve([[-123.088, 49.117], [-123.07, 49.123], [-123.05, 49.14], [-123.03, 49.153], [-122.98, 49.151], [-122.94, 49.165]])} fill="none" stroke="#49b9d0" strokeWidth={26} />
      <path d={ZONE.usa} fill="url(#hatch)" />
      {SIDE.map((s, i) => <path key={i} d={curve(s)} fill="none" stroke="#fffaf0" strokeWidth={6} opacity={0.85} />)}
    </g>
    <path d={LAND} fill="none" {...ink} strokeWidth={4.500} />
    {TOWNS.map(([lo, la, nx, ny, s], q) => { const r = rng(s), [x, y] = at(lo, la); return Array.from({ length: Math.round((nx * ny) / 11) }, (_, i) => <House key={`${q}-${i}`} x={x + (r() - 0.5) * nx * 9} y={y + (i / ((nx * ny) / 11) - 0.5) * ny * 9} c={["#d9503f", "#7a5a9e", "#2f7f8f", "#c77b2f"][i % 4]!} k={1.050} />); })}
    {([[-122.707, 48.985], [-122.79, 48.968], [-122.8, 48.957], [-122.715, 48.93], [-122.725, 48.915], [-122.705, 48.905], [-122.75, 48.882], [-122.73, 48.875], [-122.71, 48.87], [-122.768, 48.875], [-122.725, 49.045], [-122.705, 49.035], [-122.87, 49.052], [-122.845, 49.058]] as P[]).map(([a, b], i) => { const [x, y] = at(a, b); return <Fir key={i} x={x} y={y} k={1.150} />; })}

    {/* the 49th parallel */}
    <path d={`M-20 ${Y49}H1100`} stroke={INK} strokeWidth={17} /><path d={`M-20 ${Y49}H1100`} stroke="#fff" strokeWidth={10} /><path d={`M-20 ${Y49}H1100`} stroke={RED} strokeWidth={10} strokeDasharray="34 18" />

    {/* Point Roberts, lit */}
    <g clipPath="url(#pr)"><g clipPath="url(#land)"><FlagArt name="United States of America" x={62} y={Y49 - 4} w={196} h={128} /></g></g>
    <path d={LAND} clipPath="url(#pr)" fill="none" stroke={ROAD} strokeWidth={9} strokeLinejoin="round" /><clipPath id="pr"><path d={`M-20 ${Y49 + 8}H300V1300H-20Z`} /></clipPath>

    {/* the road */}
    <path d={ROUTE} fill="none" stroke={INK} strokeWidth={27} strokeLinecap="round" /><path d={ROUTE} fill="none" stroke={ROAD} strokeWidth={17} strokeLinecap="round" /><path d={ROUTE} fill="none" stroke="#fff" strokeWidth={4} strokeDasharray="14 14" />
    {[[-122.744, 48.988], [-123.0682, 48.985]].map(([a, b], i) => { const [x, y] = at(a!, b!); return <g key={i}><circle cx={x} cy={y} r={21} fill={INK} /><circle cx={x} cy={y} r={15} fill="#fff" /><circle cx={x} cy={y} r={8} fill={RED} /></g>; })}

    <PeaceArch x={at(-122.7555, 49)[0] + 76} y={Y49 + 6} k={0.84} />
    <Gate x={at(-122.7555, 49)[0]} y={Y49 + 4} k={0.9} bar /><Gate x={at(-123.0682, 49)[0]} y={Y49 + 4} k={0.9} />
    <Car x={at(-122.935, 49.1035)[0]} y={at(-122.94, 49.1035)[1] - 20} k={1.120} />
    <Ferry x={196} y={1452} k={1.050} /><Orca x={560} y={1452} k={1.050} />
    <rect width={W} height={540} fill="url(#top)" opacity={0.93} />
    <rect y={1420} width={W} height={500} fill="url(#foot)" />
  </svg>
);

const Name: React.FC<{ x: number; y: number; size?: number; color?: string; children: React.ReactNode }> = ({ x, y, size = 56, color = "#fff", children }) => (
  <div data-text style={{ position: "absolute", left: x, top: y, transform: "translate(-50%,-50%)", whiteSpace: "nowrap", textAlign: "center", fontSize: size, fontWeight: 900, lineHeight: 1.05, color, WebkitTextStroke: `11px ${INK}`, paintOrder: "stroke fill" }}>{children}</div>
);

const Story: React.FC = () => (
  <Slide kind={KIND} bg="#2a9fc0" art={<Art />}>
    <Headline kind={KIND} y={246} size={61} x={72} w={980} accent={brand.accent}><b style={{ fontSize: 112, lineHeight: 1.05 }}>Part of the USA.</b><br />By road, only through Canada.</Headline>
    <Name x={858} y={592} size={86}>CANADA</Name>
    <Name x={500} y={1050} size={44}>49th parallel</Name>
    <Name x={914} y={1246} size={46}>Blaine, USA</Name>
    <div data-text style={{ position: "absolute", left: 60, top: 1200, background: ROAD, color: INK, border: `5px solid ${INK}`, borderRadius: 16, padding: "8px 20px", fontSize: 60, fontWeight: 900, lineHeight: 1.1, whiteSpace: "nowrap" }}>Point Roberts, USA</div>
    <Foot kind={KIND} brand={brand} source="Library of Congress · Whatcom County" />
  </Slide>
);

const item: SocialItem = { channel: "geography-maps-geopolitical-mysteries", kind: KIND, slides: [Story] };
export default item;
