/**
 * S-20261222-nb-1 (post, rank_map): children per woman by state (total fertility rate, SRS 2024, via the RBI Handbook
 * of Statistics on Indian States; values from the day file). India's official map filling the frame under a soft
 * morning light from the north-west: the six states still above the replacement level 2.1 in one warm colour, the
 * other large SRS states in one cool colour, every state and UT the SRS table leaves out in neutral grey. Two
 * figures pinned: Bihar 2.9 (highest) and Delhi 1.2 (lowest); India 1.9 in the line under the headline.
 * The headline runs across the top over the dimmed relief; the legend sits in the Bay of Bengal.
 */
import React from "react";

import { BRANDS, Foot, Headline, Slide, type SocialItem } from "../kit";
import { IndiaMap, INDIA_STATES, frameOf } from "../../flat/india";
import { INK } from "../../flat/kit";

const brand = BRANDS["india-maps"];
const KIND = "post" as const;
const W = 1080, H = 1350;

/** SRS 2024 (day file). */
const INDIA_TFR = "1.9", REPLACEMENT = "2.1";
const HIGH = { state: "Bihar", tfr: "2.9" }, LOW = { state: "Delhi", tfr: "1.2" };
const ABOVE = ["Bihar", "Uttar Pradesh", "Madhya Pradesh", "Rajasthan", "Chhattisgarh", "Jharkhand"];
const BELOW = ["Andhra Pradesh", "Assam", "Delhi", "Gujarat", "Haryana", "Himachal Pradesh", "Jammu and Kashmir", "Karnataka", "Kerala",
  "Maharashtra", "Odisha", "Punjab", "Tamil Nadu", "Telangana", "Uttarakhand", "West Bengal"];

const WARM = "#f2804a", COOL = "#5fa8c8", NONE = "#c8c4bb";
const fillOf = (n: string) => (ABOVE.includes(n) ? WARM : BELOW.includes(n) ? COOL : NONE);

/** India fills the frame below a 230 px headline band. */
const MAP_TOP = 236, MAP_H = H - MAP_TOP - 40;
const base = frameOf(["India"], W, MAP_H, 18);
const K = (base.scale * Math.PI) / 180;            // px a degree
const FRAME = { center: [base.center[0] + 0.25, base.center[1] + (MAP_TOP + MAP_H / 2 - H / 2) / K] as [number, number], scale: base.scale };
const at = (lon: number, lat: number): [number, number] => [W / 2 + (lon - FRAME.center[0]) * K, H / 2 - (lat - FRAME.center[1]) * K];

/** Where each pinned figure points (a point inside the state) and where its tag sits. */
const BIHAR_PT = at(85.6, 25.9), BIHAR_TAG: [number, number] = [BIHAR_PT[0] + 40, BIHAR_PT[1] - 150];
const DELHI_PT = at(77.1, 28.62), DELHI_TAG: [number, number] = [DELHI_PT[0] - 210, DELHI_PT[1] - 60];

const Stem: React.FC<{ from: [number, number]; to: [number, number]; color: string }> = ({ from, to, color }) => (
  <g>
    <line x1={from[0]} y1={from[1]} x2={to[0]} y2={to[1]} stroke={INK} strokeWidth={9} strokeLinecap="round" />
    <line x1={from[0]} y1={from[1]} x2={to[0]} y2={to[1]} stroke="#ffffff" strokeWidth={4} strokeLinecap="round" />
    <circle cx={to[0]} cy={to[1]} r={12} fill={color} stroke={INK} strokeWidth={4.5} />
  </g>
);

const Art: React.FC = () => (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
    <defs>
      {/* soft morning light from the north-west, cooler shade to the south-east */}
      <linearGradient id="morning" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#fff1cf" stopOpacity={0.3} />
        <stop offset="0.45" stopColor="#fff1cf" stopOpacity={0.04} />
        <stop offset="1" stopColor="#0d2338" stopOpacity={0.32} />
      </linearGradient>
      <linearGradient id="band" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#0b1724" stopOpacity={0.72} />
        <stop offset="1" stopColor="#0b1724" stopOpacity={0} />
      </linearGradient>
    </defs>
    <IndiaMap w={W} h={H} frame={FRAME} dim={0.5} sheet="#f4ecdb"
      states={Object.fromEntries(INDIA_STATES.map((n) => [n, { fill: fillOf(n), lift: ABOVE.includes(n) ? 0.6 : 0 }]))}>
      <Stem from={BIHAR_TAG} to={BIHAR_PT} color={WARM} />
      <Stem from={DELHI_TAG} to={DELHI_PT} color={COOL} />
    </IndiaMap>
    <rect width={W} height={H} fill="url(#morning)" />
    <rect width={W} height={300} fill="url(#band)" />
  </svg>
);

/** A figure tag: the state's name and its value, on the paper card, centred on `at`. */
const Tag: React.FC<{ at: [number, number]; name: string; value: string; color: string }> = ({ at: [x, y], name, value, color }) => (
  <div style={{ position: "absolute", left: x, top: y, transform: "translate(-50%,-50%)", display: "flex", alignItems: "center", gap: 14, whiteSpace: "nowrap",
    background: brand.paper, color: INK, padding: "8px 20px 8px 10px", borderRadius: 40, border: `4px solid ${INK}`, boxShadow: "0 8px 20px rgba(0,0,0,.38)" }}>
    <span data-text style={{ background: color, border: `3px solid ${INK}`, borderRadius: 30, padding: "2px 16px", fontSize: 46, fontWeight: 900, lineHeight: 1.15 }}>{value}</span>
    <span data-text style={{ fontSize: 40, fontWeight: 800, lineHeight: 1.2 }}>{name}</span>
  </div>
);

const Legend: React.FC = () => (
  <div style={{ position: "absolute", left: at(84.6, 0)[0], top: at(0, 18.6)[1], display: "flex", flexDirection: "column", gap: 10, background: "rgba(255,248,234,.94)",
    color: INK, padding: "16px 20px", borderRadius: 20, boxShadow: "0 10px 26px rgba(0,0,0,.4)" }}>
    {[[WARM, `${REPLACEMENT} से ऊपर`], [COOL, `${REPLACEMENT} से कम`], [NONE, "आँकड़ा नहीं"]].map(([c, t]) => (
      <div key={t} style={{ display: "flex", alignItems: "center", gap: 14 }}>
        <span style={{ flex: "none", width: 34, height: 34, borderRadius: 8, background: c, border: `3px solid ${INK}` }} />
        <span data-text style={{ fontSize: 36, fontWeight: 700, lineHeight: 1.2, whiteSpace: "nowrap" }}>{t}</span>
      </div>
    ))}
  </div>
);

const Post: React.FC = () => (
  <Slide kind={KIND} art={<Art />}>
    <Headline kind={KIND} y={32} size={70} accent="#ffb27f"><b>छह</b> राज्य अब भी {REPLACEMENT} से ऊपर</Headline>
    <div style={{ position: "absolute", left: 60, top: 128, display: "flex", flexDirection: "column", gap: 4 }}>
      <span data-text style={{ fontSize: 40, fontWeight: 700, color: "#ffffff", textShadow: "0 2px 10px rgba(0,0,0,.7)" }}>प्रति महिला औसत बच्चे · पूरा भारत {INDIA_TFR}</span>
      <span data-text style={{ fontSize: 38, fontWeight: 700, color: "#ffd3b3", textShadow: "0 2px 10px rgba(0,0,0,.75)" }}>{REPLACEMENT} = आबादी स्थिर रहने का स्तर</span>
    </div>
    <Tag at={BIHAR_TAG} name="बिहार" value={HIGH.tfr} color={WARM} />
    <Tag at={DELHI_TAG} name="दिल्ली" value={LOW.tfr} color={COOL} />
    <Legend />
    <Foot kind={KIND} brand={brand} source="स्रोत: SRS 2024 (RBI)" />
  </Slide>
);

const item: SocialItem = { channel: "india-maps", kind: KIND, slides: [Post] };
export default item;
