/**
 * S-20261225-nb-1 (post, rank_map): tigers by state (All India Tiger Estimation 2022, NTCA via PIB; values from the
 * day file). India's official map on a night-forest green, every state in one of four tiger-orange bands (deepest =
 * most tigers), states without a count in one neutral grey-green. The top five carry their number on a paper tag.
 * The question sits in a dark band at the bottom, a tiger looks over the band's edge from the Bay of Bengal, the
 * legend sits top right over the dimmed Himalaya.
 */
import React from "react";
import { geoEquirectangular, geoPath } from "d3-geo";

import { BRANDS, Foot, Headline, Slide, type SocialItem } from "../kit";
import { IndiaMap, INDIA_STATES, frameOf, indiaOutline, stateShape } from "../../flat/india";
import { INK } from "../../flat/kit";

const brand = BRANDS["india-maps"];
const KIND = "post" as const;
const W = 1080, H = 1350;

/** Tiger estimation 2022 (day file). */
const TOTAL = "3,682";
const TOP: { state: string; hi: string; n: string }[] = [
  { state: "Madhya Pradesh", hi: "मध्य प्रदेश", n: "785" },
  { state: "Karnataka", hi: "कर्नाटक", n: "563" },
  { state: "Uttarakhand", hi: "उत्तराखंड", n: "560" },
  { state: "Maharashtra", hi: "महाराष्ट्र", n: "444" },
  { state: "Tamil Nadu", hi: "तमिलनाडु", n: "306" },
];
const BANDS: { fill: string; label: string; states: string[] }[] = [
  { fill: "#b5390b", label: "500 से ज़्यादा", states: ["Madhya Pradesh", "Karnataka", "Uttarakhand"] },
  { fill: "#ee7a1c", label: "200 से 499", states: ["Maharashtra", "Tamil Nadu", "Kerala", "Uttar Pradesh", "Assam"] },
  { fill: "#f8b451", label: "50 से 199", states: ["West Bengal", "Rajasthan", "Andhra Pradesh", "Bihar"] },
  { fill: "#fde6ad", label: "1 से 49", states: ["Telangana", "Odisha", "Chhattisgarh", "Arunachal Pradesh", "Goa", "Jharkhand"] },
];
const NONE = "#b9c2b4";
const fillOf = (n: string) => BANDS.find((b) => b.states.includes(n))?.fill ?? NONE;

const FOREST = "#0f2a1c", NIGHT = "#0a1d14", ORANGE = "#f28a2a";

/** India sits above the question band. */
const BAND_TOP = 1078, MAP_TOP = 50, MAP_H = BAND_TOP - MAP_TOP - 14;
const base = frameOf(["India"], W, MAP_H, 6);
const K = (base.scale * Math.PI) / 180;            // px a degree
const FRAME = { center: [base.center[0], base.center[1] + (MAP_TOP + MAP_H / 2 - H / 2) / K] as [number, number], scale: base.scale };
const at = (lon: number, lat: number): [number, number] => [W / 2 + (lon - FRAME.center[0]) * K, H / 2 - (lat - FRAME.center[1]) * K];
const PATH = geoPath(geoEquirectangular().scale(FRAME.scale).center(FRAME.center).translate([W / 2, H / 2]));
const OUTLINE = PATH(indiaOutline()) ?? "";
/** The island groups are smaller than their ink line, so they are drawn again in the neutral colour over it. */
const ISLANDS = ["Andaman and Nicobar", "Lakshadweep"].map((n) => { const f = stateShape(n); return f ? PATH(f) ?? "" : ""; });

/** Each tag's middle and, when it stands off its state, the point inside the state it points at. */
const TAGS: Record<string, { tag: [number, number]; pt?: [number, number] }> = {
  "Madhya Pradesh": { tag: [905, 660], pt: at(78.4, 23.3) },
  "Maharashtra": { tag: [146, 648], pt: at(75.6, 19.3) },
  "Karnataka": { tag: [at(70.9, 0)[0], at(0, 15.2)[1]], pt: at(75.6, 14.6) },
  "Tamil Nadu": { tag: [at(84.3, 0)[0], at(0, 14.3)[1]], pt: at(78.9, 11.0) },
  "Uttarakhand": { tag: [at(84.6, 0)[0], at(0, 29.3)[1]], pt: at(79.4, 30.1) },
};

/** The tiger looking over the band's edge: head middle at (x, y), `r` its half width. */
const Tiger: React.FC<{ x: number; y: number; r: number }> = ({ x, y, r }) => {
  const s = r / 100, O = "#f28a2a", D = "#1c1410", C = "#fff3dc";
  const stripe = (d: string) => <path d={d} fill={D} />;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} strokeLinejoin="round" strokeLinecap="round">
      {/* shoulders, sinking behind the band */}
      <path d="M-118 150 C-118 70 -70 50 0 50 C70 50 118 70 118 150 Z" fill={O} stroke={D} strokeWidth={7} />
      {/* ears */}
      {[-1, 1].map((m) => (
        <g key={m} transform={`scale(${m} 1)`}>
          <circle cx={70} cy={-74} r={34} fill={O} stroke={D} strokeWidth={7} />
          <circle cx={71} cy={-72} r={17} fill={D} />
          <circle cx={74} cy={-68} r={8} fill={C} />
        </g>
      ))}
      {/* head */}
      <path d="M0 -98 C62 -98 104 -58 104 0 C104 30 96 52 78 70 C58 90 30 98 0 98 C-30 98 -58 90 -78 70 C-96 52 -104 30 -104 0 C-104 -58 -62 -98 0 -98 Z" fill={O} stroke={D} strokeWidth={7} />
      {/* cheeks and muzzle */}
      <path d="M-98 22 C-92 62 -64 88 -28 94 C-52 70 -60 44 -52 14 C-70 24 -86 26 -98 22 Z" fill={C} />
      <path d="M98 22 C92 62 64 88 28 94 C52 70 60 44 52 14 C70 24 86 26 98 22 Z" fill={C} />
      <ellipse cx={0} cy={52} rx={44} ry={38} fill={C} />
      {/* brow patches */}
      <ellipse cx={-42} cy={-30} rx={20} ry={12} fill={C} transform="rotate(-14 -42 -30)" />
      <ellipse cx={42} cy={-30} rx={20} ry={12} fill={C} transform="rotate(14 42 -30)" />
      {/* stripes: forehead, then the cheeks */}
      {stripe("M0 -94 L9 -60 L0 -40 L-9 -60 Z")}
      {stripe("M-30 -90 L-18 -62 L-27 -50 L-38 -74 Z")}
      {stripe("M30 -90 L18 -62 L27 -50 L38 -74 Z")}
      {[-1, 1].map((m) => (
        <g key={m} transform={`scale(${m} 1)`}>
          {stripe("M103 -14 L66 -4 L60 6 L102 2 Z")}
          {stripe("M100 26 L64 26 L60 36 L94 44 Z")}
          {stripe("M84 62 L56 52 L54 62 L74 74 Z")}
          {stripe("M-112 96 L-84 86 L-80 98 L-108 112 Z")}
          {stripe("M-116 124 L-86 116 L-82 128 L-114 140 Z")}
        </g>
      ))}
      {/* eyes */}
      {[-1, 1].map((m) => (
        <g key={m}>
          <ellipse cx={m * 42} cy={-4} rx={17} ry={15} fill="#ffd84a" stroke={D} strokeWidth={6} />
          <ellipse cx={m * 42} cy={-4} rx={6} ry={10} fill={D} />
          <circle cx={m * 42 + 4} cy={-9} r={3.5} fill="#fff" />
        </g>
      ))}
      {/* nose, mouth, whiskers */}
      <path d="M-17 30 L17 30 C17 42 6 50 0 52 C-6 50 -17 42 -17 30 Z" fill="#d8576a" stroke={D} strokeWidth={5} />
      <path d="M0 52 L0 64 M0 64 C-6 76 -22 78 -30 68 M0 64 C6 76 22 78 30 68" fill="none" stroke={D} strokeWidth={5.5} />
      {[-1, 1].map((m) => (
        <g key={m} stroke={D} strokeWidth={3.5} opacity={0.75}>
          <line x1={m * 50} y1={52} x2={m * 112} y2={44} /><line x1={m * 50} y1={62} x2={m * 114} y2={66} />
        </g>
      ))}
    </g>
  );
};

/** A paw hooked over the band's edge. */
const Paw: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} strokeLinejoin="round" strokeLinecap="round">
    <path d="M-34 -22 C-34 -42 34 -42 34 -22 L34 14 C34 34 -34 34 -34 14 Z" fill="#f28a2a" stroke="#1c1410" strokeWidth={7} />
    <path d="M-30 8 C-30 30 30 30 30 8 Z" fill="#fff3dc" />
    <path d="M-11 12 L-11 28 M11 12 L11 28" stroke="#1c1410" strokeWidth={5} fill="none" />
    <path d="M-33 -18 L-12 -12 L-33 -6 Z M33 -18 L12 -12 L33 -6 Z" fill="#1c1410" />
  </g>
);

const TIGER: [number, number] = [at(87.4, 0)[0], BAND_TOP - 84];

const Art: React.FC = () => (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
    <defs>
      <mask id="tgOut">
        <rect width={W} height={H} fill="#fff" />
        <path d={OUTLINE} fill="#000" />
      </mask>
      {/* night forest: a glow behind India, darker to the corners */}
      <radialGradient id="tgForest" cx="0.46" cy="0.42" r="0.78">
        <stop offset="0" stopColor="#2f6b46" />
        <stop offset="0.55" stopColor="#1a4a31" />
        <stop offset="1" stopColor="#0c2618" />
      </radialGradient>
      {/* low warm light from the south-east, where the tiger sits */}
      <linearGradient id="tgGlow" x1="1" y1="1" x2="0.2" y2="0.1">
        <stop offset="0" stopColor="#ffb347" stopOpacity={0.2} />
        <stop offset="0.5" stopColor="#ffb347" stopOpacity={0.03} />
        <stop offset="1" stopColor="#06140d" stopOpacity={0.2} />
      </linearGradient>
      <pattern id="tgStripes" width={120} height={40} patternUnits="userSpaceOnUse" patternTransform="rotate(-12)">
        <path d="M4 20 C30 6 60 30 116 14 C70 26 40 34 4 20 Z" fill="#000" opacity={0.2} />
      </pattern>
    </defs>
    <IndiaMap w={W} h={H} frame={FRAME} dim={0.3} sheet="#f4ecdb"
      states={Object.fromEntries(INDIA_STATES.map((n) => [n, { fill: fillOf(n), lift: TOP.some((t) => t.state === n) ? 0.35 : 0 }]))}>
      <rect width={W} height={H} fill="url(#tgForest)" opacity={0.86} mask="url(#tgOut)" />
      <path d={OUTLINE} fill="none" stroke={NIGHT} strokeOpacity={0.5} strokeWidth={16} strokeLinejoin="round" mask="url(#tgOut)" />
      <path d={OUTLINE} fill="none" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      {ISLANDS.map((d, i) => <path key={i} d={d} fill={NONE} stroke={NONE} strokeWidth={3} strokeLinejoin="round" />)}
      {TOP.map((t) => {
        const p = TAGS[t.state]!;
        return p.pt ? (
          <g key={t.state}>
            <line x1={p.tag[0]} y1={p.tag[1]} x2={p.pt[0]} y2={p.pt[1]} stroke={INK} strokeWidth={10} strokeLinecap="round" />
            <line x1={p.tag[0]} y1={p.tag[1]} x2={p.pt[0]} y2={p.pt[1]} stroke="#fff8ea" strokeWidth={4.5} strokeLinecap="round" />
            <circle cx={p.pt[0]} cy={p.pt[1]} r={11} fill="#fff8ea" stroke={INK} strokeWidth={4.5} />
          </g>
        ) : null;
      })}
    </IndiaMap>
    <rect width={W} height={H} fill="url(#tgGlow)" />
    <Tiger x={TIGER[0]} y={TIGER[1]} r={104} />
    {/* the question band, a tiger-orange edge on top */}
    <rect x={0} y={BAND_TOP} width={W} height={H - BAND_TOP} fill={FOREST} />
    <rect x={0} y={BAND_TOP} width={W} height={H - BAND_TOP} fill="url(#tgStripes)" />
    <rect x={0} y={BAND_TOP - 5} width={W} height={10} fill={ORANGE} />
    <Paw x={TIGER[0] - 74} y={BAND_TOP - 2} s={1.02} />
    <Paw x={TIGER[0] + 74} y={BAND_TOP - 2} s={1.02} />
  </svg>
);

/** A figure tag: the number big, the state's name under it, on a paper card centred on `at`. */
const Tag: React.FC<{ at: [number, number]; name: string; value: string }> = ({ at: [x, y], name, value }) => (
  <div style={{ position: "absolute", left: x, top: y, transform: "translate(-50%,-50%)", display: "flex", flexDirection: "column", alignItems: "center", whiteSpace: "nowrap",
    background: brand.paper, color: INK, padding: "4px 18px 8px", borderRadius: 22, border: `4px solid ${INK}`, boxShadow: "0 8px 18px rgba(0,0,0,.4)" }}>
    <span data-text style={{ fontSize: 54, fontWeight: 900, lineHeight: 1.08, color: "#b5390b" }}>{value}</span>
    <span data-text style={{ fontSize: 36, fontWeight: 800, lineHeight: 1.25 }}>{name}</span>
  </div>
);

const Legend: React.FC = () => (
  <div style={{ position: "absolute", right: 28, top: 30, display: "flex", flexDirection: "column", gap: 5, background: "rgba(10,29,20,.82)",
    color: "#fff8ea", padding: "12px 20px 12px 16px", borderRadius: 20, border: "3px solid rgba(255,248,234,.35)" }}>
    {[...BANDS.map((b) => [b.fill, b.label]), [NONE, "0 या आँकड़ा नहीं"]].map(([c, t]) => (
      <div key={t} style={{ display: "flex", alignItems: "center", gap: 14 }}>
        <span style={{ flex: "none", width: 34, height: 34, borderRadius: 8, background: c, border: "3px solid #fff8ea" }} />
        <span data-text style={{ fontSize: 36, fontWeight: 700, lineHeight: 1.2, whiteSpace: "nowrap" }}>{t}</span>
      </div>
    ))}
  </div>
);

const Post: React.FC = () => (
  <Slide kind={KIND} bg={NIGHT} art={<Art />}>
    {TOP.map((t) => <Tag key={t.state} at={TAGS[t.state]!.tag} name={t.hi} value={t.n} />)}
    <Legend />
    <Headline kind={KIND} y={BAND_TOP + 16} w={640} size={70} accent={ORANGE} shadow={false}>किस राज्य में सबसे ज़्यादा <b>बाघ?</b></Headline>
    <div style={{ position: "absolute", right: 60, top: BAND_TOP + 30, display: "flex", flexDirection: "column", alignItems: "flex-end" }}>
      <span data-text style={{ fontSize: 36, fontWeight: 700, lineHeight: 1.2, color: "#fff8ea" }}>पूरे भारत में</span>
      <span data-text style={{ fontSize: 84, fontWeight: 900, lineHeight: 1.1, color: ORANGE }}>{TOTAL}</span>
    </div>
    <Foot kind={KIND} brand={brand} source="स्रोत: NTCA, बाघ गणना 2022 (PIB)" />
  </Slide>
);

const item: SocialItem = { channel: "india-maps", kind: KIND, slides: [Post] };
export default item;
