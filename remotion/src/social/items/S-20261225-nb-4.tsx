/**
 * S-20261225-nb-4 (Story, fact): Minicoy, Lakshadweep's southern-most island, is nearer to the Maldives (about 130 km
 * to its northern-most island) than to Kochi (398 km) (Lakshadweep Administration, from the day file). A bright
 * midday sea chart of India's south-west: the coast is India's official map (flat/india.tsx) zoomed to Kerala and the
 * tip of the mainland; Lakshadweep's islands, Minicoy and the northern Maldives atolls are drawn at their true
 * coordinates on the same projection, so the two lines are true to the map's scale. Shelf water round the coast and
 * the atolls, deeper blue offshore, wave crests, the Kochi ship, a sailing boat and gulls fill the sea.
 */
import React from "react";
import { geoEquirectangular } from "d3-geo";

import { BRANDS, Foot, Headline, Scrim, Slide, type SocialItem } from "../kit";
import { IndiaMap, SeaRipples, indiaOutline } from "../../flat/india";
import { useMap } from "../../flat/map";
import { INK } from "../../flat/kit";

const brand = BRANDS["india-maps"];
const KIND = "story" as const;
const W = 1080, H = 1920;

// ---- the map's camera: 170 px a degree, Kochi upper right, Minicoy left of the middle --------------------------------
type LL = [number, number];
const PX_DEG = 170, LON0 = 71.6, LAT_TOP = 14.2;
const FRAME = { center: [LON0 + W / 2 / PX_DEG, LAT_TOP - H / 2 / PX_DEG] as LL, scale: (PX_DEG * 180) / Math.PI };
const P = geoEquirectangular().scale(FRAME.scale).center(FRAME.center).translate([W / 2, H / 2]) as unknown as (p: LL) => [number, number];
const KM = PX_DEG / 111.2;                                   // pixels a kilometre (north-south)

const MINICOY: LL = [73.05, 8.28], KOCHI: LL = [76.25, 9.96], MALDIVES_TIP: LL = [72.9, 7.1];
const pM = P(MINICOY), pK = P(KOCHI), pT = P(MALDIVES_TIP);

const HOT = "#ff5a36", SAND = "#fff1c4", LAGOON = "#8fe9e0";

/** Lakshadweep's other inhabited islands (lon, lat), small dots on the same projection. */
const LAKSHADWEEP: LL[] = [[72.64, 10.57], [72.19, 10.85], [73.68, 10.82], [73.64, 10.08], [72.73, 11.12], [72.78, 11.22]];
/** The Maldives' northern atolls: centre lon, lat, width and height in km, lean in degrees. */
const ATOLLS: [number, number, number, number, number][] = [
  [72.92, 6.955, 22, 30, 0], [73.2, 6.2, 42, 138, -8], [72.62, 6.3, 9, 26, 0], [72.93, 5.62, 32, 66, 0], [73.5, 5.4, 36, 36, 20],
  [72.97, 5.13, 42, 42, 0], [72.92, 4.86, 15, 10, 0], [73.5, 4.42, 38, 54, 0], [73.46, 4.96, 6, 6, 0], [72.97, 4.3, 11, 8, 0],
  [72.85, 3.87, 34, 88, 0], [73.45, 3.97, 22, 36, 0], [73.5, 3.5, 46, 40, 0],
];

const Atoll: React.FC<{ a: [number, number, number, number, number]; i: number }> = ({ a, i }) => {
  const [x, y] = P([a[0], a[1]]), rx = Math.max(5, (a[2] / 2) * KM), ry = Math.max(5, (a[3] / 2) * KM);
  const n = Math.max(5, Math.round((rx + ry) / 7)), dots: React.ReactNode[] = [];
  for (let j = 0; j < n; j++) {
    const t = (j / n) * Math.PI * 2 + i, r = 3.2 + 2.4 * Math.abs(Math.sin(j * 5.3 + i * 2.1));
    if (Math.sin(j * 3.7 + i) < -0.55) continue;                    // gaps in the rim, as a real atoll has
    dots.push(<ellipse key={j} cx={x + Math.cos(t) * rx} cy={y + Math.sin(t) * ry} rx={r * 1.25} ry={r} fill={SAND} stroke={INK} strokeWidth={1.6} />);
  }
  return (
    <g transform={`rotate(${a[4]} ${x} ${y})`}>
      <ellipse cx={x} cy={y} rx={rx + 26} ry={ry + 26} fill="#4fc6e0" opacity={0.35} />
      <ellipse cx={x} cy={y} rx={rx + 12} ry={ry + 12} fill="#66d6e2" opacity={0.6} />
      <ellipse cx={x} cy={y} rx={rx} ry={ry} fill={LAGOON} opacity={0.9} />
      <ellipse cx={x} cy={y} rx={rx} ry={ry} fill="none" stroke="#e9fffb" strokeWidth={2.5} opacity={0.8} />
      {dots}
    </g>
  );
};

const Islet: React.FC<{ at: LL; r?: number }> = ({ at, r = 7 }) => {
  const [x, y] = P(at);
  return (
    <g>
      <circle cx={x} cy={y} r={r + 20} fill="#4fc6e0" opacity={0.35} />
      <circle cx={x} cy={y} r={r + 9} fill={LAGOON} opacity={0.8} />
      <ellipse cx={x} cy={y} rx={r + 2} ry={r * 0.8 + 1} fill={SAND} stroke="#8a6a2a" strokeWidth={1.5} />
    </g>
  );
};

/** A coastal passenger ship seen from the side, its wake behind it. */
const Ship: React.FC<{ x: number; y: number; k?: number; rot?: number }> = ({ x, y, k = 1, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${k})`}>
    {[0, 1, 2, 3].map((i) => <path key={i} d={`M ${128 + i * 44} ${32 + (i % 2) * 5} q 16 -9 34 0`} fill="none" stroke="#ffffff" strokeWidth={5} strokeLinecap="round" opacity={0.75 - i * 0.15} />)}
    <ellipse cx={0} cy={38} rx={150} ry={10} fill="#0a4f78" opacity={0.35} />
    <path d="M -132 -6 L 124 -6 L 108 34 L -104 34 Z" fill="#1d3557" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <path d="M -128 2 L 121 2" stroke={HOT} strokeWidth={7} />
    <rect x={-84} y={-36} width={168} height={30} rx={5} fill="#ffffff" stroke={INK} strokeWidth={5} />
    <rect x={-56} y={-62} width={104} height={26} rx={5} fill="#f4f1e6" stroke={INK} strokeWidth={5} />
    {[-66, -40, -14, 12, 38, 64].map((wx) => <rect key={wx} x={wx - 7} y={-27} width={14} height={11} rx={2} fill="#2a7fb0" />)}
    {[-38, -14, 10, 30].map((wx) => <rect key={wx} x={wx - 6} y={-54} width={12} height={9} rx={2} fill="#2a7fb0" />)}
    <path d="M -14 -62 L -8 -96 L 20 -96 L 26 -62 Z" fill={brand.accent} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <path d="M -10 -84 L 22 -84" stroke={INK} strokeWidth={6} />
    <path d="M 4 -100 q -16 -22 -44 -20 q -22 2 -34 -14" fill="none" stroke="#ffffff" strokeWidth={12} strokeLinecap="round" opacity={0.55} />
    <line x1={-110} y1={-6} x2={-110} y2={-40} stroke={INK} strokeWidth={4} />
    <path d="M -110 -40 L -90 -33 L -110 -26 Z" fill="#ff9933" stroke={INK} strokeWidth={2} />
    <path d="M -150 34 q 12 -12 26 0 q 12 10 26 0" fill="none" stroke="#ffffff" strokeWidth={6} strokeLinecap="round" />
  </g>
);

/** A small sailing boat (a fishing dhoni). */
const Boat: React.FC<{ x: number; y: number; k?: number; flip?: boolean }> = ({ x, y, k = 1, flip }) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -k : k} ${k})`}>
    <ellipse cx={0} cy={16} rx={52} ry={6} fill="#0a4f78" opacity={0.35} />
    <path d="M -40 0 Q 0 22 44 -6 L 34 12 L -28 12 Z" fill="#8a4b2a" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    <line x1={0} y1={4} x2={0} y2={-62} stroke={INK} strokeWidth={4} />
    <path d="M 4 -60 Q 40 -30 34 -4 L 4 -4 Z" fill="#ffffff" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    <path d="M -4 -52 Q -26 -28 -26 -4 L -4 -4 Z" fill={SAND} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    <path d="M 46 14 q 12 -8 24 0" fill="none" stroke="#ffffff" strokeWidth={4} strokeLinecap="round" opacity={0.8} />
  </g>
);

const Gull: React.FC<{ x: number; y: number; k?: number }> = ({ x, y, k = 1 }) => (
  <path d={`M ${x - 22 * k} ${y - 4 * k} q ${10 * k} ${-12 * k} ${22 * k} ${4 * k} q ${12 * k} ${-16 * k} ${22 * k} ${-4 * k}`} fill="none" stroke="#ffffff" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
);

const Compass: React.FC<{ x: number; y: number; r?: number }> = ({ x, y, r = 62 }) => (
  <g transform={`translate(${x} ${y})`} opacity={0.9}>
    <circle r={r} fill="#0b5d8c" opacity={0.45} stroke="#e9f8ff" strokeWidth={3} />
    {[0, 90, 180, 270].map((a) => <path key={a} d={`M 0 ${-r * 0.92} L ${r * 0.16} 0 L ${-r * 0.16} 0 Z`} fill={a === 0 ? HOT : "#e9f8ff"} stroke={INK} strokeWidth={2} transform={`rotate(${a})`} />)}
    {[45, 135, 225, 315].map((a) => <path key={a} d={`M 0 ${-r * 0.55} L ${r * 0.1} 0 L ${-r * 0.1} 0 Z`} fill="#bfe6f5" transform={`rotate(${a})`} />)}
    <circle r={6} fill={INK} />
  </g>
);

/** Everything on the sea: drawn inside the kit's map, kept off India by a mask of the official outline. */
const Sea: React.FC = () => {
  const { path } = useMap();
  const coast = path(indiaOutline()) ?? "";
  return (
    <>
      <defs>
        <linearGradient id="nb4sea" x1="0" y1="0" x2="0.35" y2="1">
          <stop offset="0" stopColor="#1f9bcb" /><stop offset="0.5" stopColor="#1787bd" /><stop offset="1" stopColor="#0f6aa3" />
        </linearGradient>
        <radialGradient id="nb4deep"><stop offset="0" stopColor="#0a4f86" stopOpacity={0.75} /><stop offset="1" stopColor="#0a4f86" stopOpacity={0} /></radialGradient>
        <mask id="nb4off" maskUnits="userSpaceOnUse" x={0} y={0} width={W} height={H}>
          <rect width={W} height={H} fill="#fff" /><path d={coast} fill="#000" />
        </mask>
        <filter id="nb4soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation={14} /></filter>
      </defs>
      <g mask="url(#nb4off)">
        <rect width={W} height={H} fill="url(#nb4sea)" />
        {/* the deep basins, then the shelf: lighter water hugging the coast in bands */}
        <ellipse cx={640} cy={1330} rx={420} ry={330} fill="url(#nb4deep)" />
        <ellipse cx={520} cy={640} rx={300} ry={230} fill="url(#nb4deep)" opacity={0.7} />
        <ellipse cx={60} cy={1560} rx={260} ry={300} fill="url(#nb4deep)" opacity={0.6} />
        {[[640, 1330, 330, 250], [640, 1330, 220, 160], [520, 640, 220, 160]].map(([cx, cy, rx, ry], i) => (
          <ellipse key={i} cx={cx} cy={cy} rx={rx} ry={ry} fill="none" stroke="#7fd0ee" strokeWidth={2.5} strokeDasharray="14 12" opacity={0.3} transform={`rotate(-18 ${cx} ${cy})`} />
        ))}
        <path d={coast} fill="none" stroke="#3fb6dc" strokeWidth={170} strokeLinejoin="round" opacity={0.55} filter="url(#nb4soft)" />
        <path d={coast} fill="none" stroke="#5fcfe6" strokeWidth={96} strokeLinejoin="round" opacity={0.6} />
        <path d={coast} fill="none" stroke="#8fe3ea" strokeWidth={48} strokeLinejoin="round" opacity={0.75} />
        <path d={coast} fill="none" stroke="#f2fffb" strokeWidth={14} strokeLinejoin="round" opacity={0.9} />
      </g>
      <SeaRipples t={30} gap={104} top={520} color="#dff6ff" />
      {ATOLLS.map((a, i) => <Atoll key={i} a={a} i={i} />)}
      <path d={coast} fill="none" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      {LAKSHADWEEP.map((p, i) => <Islet key={i} at={p} r={9} />)}
    </>
  );
};

/** The two distances, true to the map's scale, and the three places. */
const Lines: React.FC = () => {
  return (
    <>
      {/* the long way: to Kochi */}
      <line x1={pM[0]} y1={pM[1]} x2={pK[0]} y2={pK[1]} stroke={INK} strokeWidth={16} strokeLinecap="round" opacity={0.55} />
      <line x1={pM[0]} y1={pM[1]} x2={pK[0]} y2={pK[1]} stroke="#ffffff" strokeWidth={8} strokeLinecap="round" strokeDasharray="26 18" />
      {/* the short way: to the Maldives */}
      <line x1={pM[0]} y1={pM[1]} x2={pT[0]} y2={pT[1]} stroke={INK} strokeWidth={22} strokeLinecap="round" />
      <line x1={pM[0]} y1={pM[1]} x2={pT[0]} y2={pT[1]} stroke={brand.accent} strokeWidth={12} strokeLinecap="round" />
      {/* Kochi: a port pin on the coast */}
      <circle cx={pK[0]} cy={pK[1]} r={20} fill="#ffffff" stroke={INK} strokeWidth={6} />
      <circle cx={pK[0]} cy={pK[1]} r={8} fill={INK} />
      {/* the Maldives' northern-most island */}
      <circle cx={pT[0]} cy={pT[1]} r={15} fill={brand.accent} stroke={INK} strokeWidth={6} />
      {/* Minicoy: its crescent, ringed */}
      <circle cx={pM[0]} cy={pM[1]} r={50} fill={LAGOON} opacity={0.5} />
      <circle cx={pM[0]} cy={pM[1]} r={40} fill="none" stroke="#ffffff" strokeWidth={5} strokeDasharray="10 9" />
      <circle cx={pM[0]} cy={pM[1]} r={24} fill={HOT} stroke={INK} strokeWidth={6} />
      <path d={`M ${pM[0] - 8} ${pM[1] + 11} Q ${pM[0] + 14} ${pM[1] + 6} ${pM[0] + 8} ${pM[1] - 13} Q ${pM[0] + 2} ${pM[1] + 2} ${pM[0] - 8} ${pM[1] + 11} Z`} fill={SAND} stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
    </>
  );
};

const Art: React.FC = () => (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
    <IndiaMap w={W} h={H} frame={FRAME} dim={0} sheet="#f6edd6"
      states={{ Kerala: { fill: "#7cc98a" }, Karnataka: { fill: "#f3d48b" }, "Tamil Nadu": { fill: "#f4b58c" }, Goa: { fill: "#e9a7b8" } }}>
      <Sea />
      <Compass x={905} y={1745} />
      <Ship x={770} y={1300} k={1.05} rot={-4} />
      <Boat x={585} y={640} k={0.95} />
      <Boat x={520} y={1560} k={0.8} flip />
      <Gull x={470} y={1010} /><Gull x={530} y={1048} k={0.7} /><Gull x={880} y={1440} k={0.8} /><Gull x={130} y={760} k={0.75} />
      <Lines />
    </IndiaMap>
  </svg>
);

const Pill: React.FC<{ x: number; y: number; text: string; bg?: string; fg?: string; size?: number }> = ({ x, y, text, bg = brand.paper, fg = INK, size = 44 }) => (
  <div data-text style={{ position: "absolute", left: x, top: y, transform: "translate(-50%,-50%)", whiteSpace: "nowrap", background: bg, color: fg, fontSize: size, fontWeight: 800, lineHeight: 1.25,
    padding: "8px 22px", borderRadius: 16, border: `4px solid ${INK}`, boxShadow: "0 8px 18px rgba(0,0,0,.3)" }}>{text}</div>
);

const mid = (a: [number, number], b: [number, number], k = 0.5): [number, number] => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
const mLong = mid(pM, pK, 0.52), mShort = mid(pM, pT);

const Story: React.FC = () => (
  <Slide kind={KIND} art={<Art />} bg="#1787bd">
    <Scrim top={640} color="8,40,74" />
    <Scrim bottom={470} color="6,34,62" />
    <Headline kind={KIND} y={258} size={74} accent={brand.accent}><span style={{ lineHeight: 1.4 }}>यह भारतीय द्वीप कोच्चि से ज़्यादा <b style={{ whiteSpace: "nowrap" }}>मालदीव के पास</b> है</span></Headline>
    <Pill x={pK[0] + 70} y={pK[1] - 78} text="कोच्चि" />
    <Pill x={pM[0] - 10} y={pM[1] - 92} text="मिनिकॉय" bg={HOT} fg="#ffffff" />
    <Pill x={pT[0] + 215} y={pT[1] + 120} text="मालदीव" />
    <Pill x={mLong[0]} y={mLong[1]} text="398 किमी" size={48} />
    <Pill x={mShort[0] + 205} y={mShort[1] + 6} text="लगभग 130 किमी" bg={brand.accent} size={46} />
    <div style={{ position: "absolute", left: 54, top: 1534, width: 262, height: 52, borderRadius: 12, background: "rgba(6,34,62,.78)" }} />
    <Foot kind={KIND} brand={brand} source="स्रोत: लक्षद्वीप प्रशासन" />
  </Slide>
);

const item: SocialItem = { channel: "india-maps", kind: KIND, slides: [Story] };
export default item;
