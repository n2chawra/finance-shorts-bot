/**
 * S-20261226-nb-1 (post, guess_place): four glowing markers, one colour, far apart on both coasts of peninsular India;
 * which one union territory do they all belong to? A close crop of India's official map in full daylight: the south
 * fills the frame, the three choices float on the Bay of Bengal, the headline runs over the dimmed Deccan at the top.
 * A quiz: neither the answer nor the four places' names are marked anywhere.
 */
import React from "react";
import { geoEquirectangular, geoPath } from "d3-geo";

import { BRANDS, Foot, Headline, Slide, type SocialItem } from "../kit";
import { CoastSurf, IndiaMap, INDIA_STATES, Neighbour, SeaRipples, indiaOutline, stateColours, stateHi } from "../../flat/india";
import { INK } from "../../flat/kit";

const brand = BRANDS["india-maps"];
const KIND = "post" as const;
const W = 1080, H = 1350;

/** The crop: px a degree, the west edge's longitude, the top edge's latitude. */
const K = 101, LON0 = 73.95, LAT1 = 20.2;
const FRAME = { center: [LON0 + W / 2 / K, LAT1 - H / 2 / K] as [number, number], scale: (K * 180) / Math.PI };
const at = (lon: number, lat: number): [number, number] => [(lon - LON0) * K, (LAT1 - lat) * K];
const PATH = geoPath(geoEquirectangular().scale(FRAME.scale).center(FRAME.center).translate([W / 2, H / 2]));
const OUTLINE = PATH(indiaOutline()) ?? "";

/** The four areas at their true positions (west coast, then up the east coast). */
const SPOTS: [number, number][] = [at(75.53, 11.7), at(79.84, 10.92), at(79.83, 11.93), at(82.22, 16.73)];
const HOT = "#e5124f";

const FILL: Record<string, string> = {
  ...stateColours(["#f2cf83", "#b9d79a", "#e8b79c", "#a9cfd0"]),
  "Tamil Nadu": "#f6c667", Kerala: "#7fc48a", Karnataka: "#e9a284", "Andhra Pradesh": "#9ccfc4", Telangana: "#c9b3dd", Puducherry: HOT,
};

/** One marker: a halo of light, a white ring, the shared colour, a question mark. */
const Marker: React.FC<{ p: [number, number] }> = ({ p: [x, y] }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={45} cy={6} fill={INK} opacity={0.35} />
    <circle r={45} fill="#fff" stroke={INK} strokeWidth={5} />
    <circle r={34} fill="url(#nbHot)" />
    <text y={17} textAnchor="middle" fontFamily="Poppins" fontWeight={900} fontSize={48} fill="#fff">?</text>
  </g>
);

const Palm: React.FC<{ x: number; y: number; s?: number; flip?: boolean }> = ({ x, y, s = 1, flip }) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`} strokeLinejoin="round" strokeLinecap="round">
    <ellipse cx={3} cy={1} rx={17} ry={5} fill={INK} opacity={0.25} />
    <path d="M0 0 C3 -20 5 -34 13 -50" fill="none" stroke={INK} strokeWidth={10} />
    <path d="M0 0 C3 -20 5 -34 13 -50" fill="none" stroke="#a8703d" strokeWidth={5} />
    {["M13 -50 C0 -66 -18 -62 -25 -46 C-12 -52 -2 -50 13 -50 Z", "M13 -50 C28 -66 46 -60 51 -44 C38 -51 28 -50 13 -50 Z", "M13 -50 C4 -72 14 -84 28 -84 C24 -72 24 -62 13 -50 Z",
      "M13 -50 C-4 -46 -12 -34 -10 -22 C-2 -34 4 -40 13 -50 Z", "M13 -50 C30 -46 38 -34 36 -22 C28 -34 22 -40 13 -50 Z"].map((d) => <path key={d} d={d} fill="#2f8f4e" stroke={INK} strokeWidth={3} />)}
    <circle cx={10} cy={-46} r={4.5} fill="#7a4a22" /><circle cx={18} cy={-45} r={4.5} fill="#7a4a22" />
  </g>
);

/** A Dravidian temple gateway: tiers narrowing to a barrel roof with finials. */
const Gopuram: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} stroke={INK} strokeWidth={3} strokeLinejoin="round">
    <ellipse cx={4} cy={1} rx={46} ry={7} fill={INK} opacity={0.25} stroke="none" />
    <rect x={-38} y={-26} width={76} height={26} fill="#efe0c2" />
    <path d="M-10 0 V-16 Q0 -24 10 -16 V0 Z" fill="#6b3b24" />
    {[0, 1, 2, 3, 4].map((i) => {
      const w = 33 - i * 4.4, y0 = -26 - i * 14;
      return (
        <g key={i}>
          <path d={`M${-w} ${y0} L${-w + 3} ${y0 - 14} H${w - 3} L${w} ${y0} Z`} fill={["#d9694c", "#e9b04a", "#4f9fa6", "#d9694c", "#e9b04a"][i]} />
          {[-0.55, 0, 0.55].map((k) => <rect key={k} x={w * k - 2.6} y={y0 - 10} width={5.2} height={7} fill="#fff3d6" stroke="none" />)}
        </g>
      );
    })}
    <path d="M-15 -96 C-17 -112 17 -112 15 -96 Z" fill="#d9694c" />
    {[-8, 0, 8].map((k) => <line key={k} x1={k} y1={-107} x2={k} y2={-116} stroke="#e0a526" strokeWidth={4} strokeLinecap="round" />)}
  </g>
);

/** A wooden fishing boat with a sail, its wake behind it. */
const Boat: React.FC<{ x: number; y: number; s?: number; sail?: string }> = ({ x, y, s = 1, sail = "#fff3d6" }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} stroke={INK} strokeWidth={3.5} strokeLinejoin="round" strokeLinecap="round">
    <path d="M-74 16 Q0 34 74 16" fill="none" stroke="#e9f8ff" strokeWidth={6} opacity={0.8} />
    <line x1={2} y1={0} x2={2} y2={-88} strokeWidth={6} />
    <path d="M8 -86 C46 -62 52 -34 48 -12 L8 -12 Z" fill={sail} />
    <path d="M-4 -78 C-24 -54 -34 -32 -36 -12 L-4 -12 Z" fill="#f08a4b" />
    <path d="M-62 -10 C-50 -4 46 -4 64 -14 C60 8 46 20 30 20 L-34 20 C-50 20 -60 6 -62 -10 Z" fill="#a8552f" />
    <path d="M-58 1 C-40 7 40 7 60 -2" fill="none" stroke="#ffd98a" strokeWidth={4} />
  </g>
);

const Dolphin: React.FC<{ x: number; y: number; s?: number; r?: number }> = ({ x, y, s = 1, r = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`} stroke={INK} strokeWidth={3.5} strokeLinejoin="round" strokeLinecap="round">
    <path d="M-52 18 C-40 -20 4 -40 40 -14 C48 -12 58 -6 60 0 C50 4 42 4 36 4 C10 0 -18 6 -40 26 L-46 42 L-56 30 L-70 28 Z" fill="#6d93ab" />
    <path d="M36 4 C10 0 -18 6 -40 26 C-22 2 8 -12 44 -4 Z" fill="#e3eef2" stroke="none" />
    <path d="M-4 -29 L-14 -46 L12 -30 Z" fill="#587e97" />
    <path d="M8 2 L-2 20 L22 5 Z" fill="#587e97" />
    <circle cx={37} cy={-9} r={2.6} fill={INK} stroke="none" />
  </g>
);

const LINK = `M${SPOTS[0]!.join(" ")} Q${at(77.9, 9.9).join(" ")} ${SPOTS[1]!.join(" ")} L${SPOTS[2]!.join(" ")} Q${at(79.75, 15.3).join(" ")} ${SPOTS[3]!.join(" ")}`;

const Art: React.FC = () => (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
    <defs>
      <mask id="nbSea"><rect width={W} height={H} fill="#fff" /><path d={OUTLINE} fill="#000" /></mask>
      <linearGradient id="nbWater" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#2fa9bd" /><stop offset="0.5" stopColor="#1b86a8" /><stop offset="1" stopColor="#0f5d86" />
      </linearGradient>
      <radialGradient id="nbHalo"><stop offset="0.42" stopColor="#fff6b0" stopOpacity={1} /><stop offset="0.62" stopColor="#ffd84a" stopOpacity={0.75} /><stop offset="1" stopColor="#ff7a5c" stopOpacity={0} /></radialGradient>
      <radialGradient id="nbHot" cx="0.38" cy="0.3" r="0.8"><stop offset="0" stopColor="#ff5b86" /><stop offset="1" stopColor={HOT} /></radialGradient>
      <linearGradient id="nbTop" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#0d2338" stopOpacity={0.94} /><stop offset="0.68" stopColor="#0d2338" stopOpacity={0.82} /><stop offset="1" stopColor="#0d2338" stopOpacity={0} />
      </linearGradient>
      <linearGradient id="nbFoot" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0d2338" stopOpacity={0} /><stop offset="1" stopColor="#0d2338" stopOpacity={0.85} /></linearGradient>
    </defs>
    <IndiaMap w={W} h={H} frame={FRAME} dim={0} sheet="#f4ecdb" states={Object.fromEntries(INDIA_STATES.map((n) => [n, { fill: FILL[n]! }]))}>
      <g mask="url(#nbSea)">
        <rect width={W} height={H} fill="url(#nbWater)" opacity={0.86} />
        <CoastSurf t={20} reach={58} />
        <SeaRipples t={12} gap={92} top={260} />
      </g>
      <Neighbour name="Sri Lanka" fill="#d8cfae" />
      <path d={OUTLINE} fill="none" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <Boat x={104} y={1190} s={1} />
      <Boat x={960} y={478} s={0.72} sail="#ffe08a" />
      <Dolphin x={985} y={1130} s={0.9} r={-8} />
      <Dolphin x={862} y={1212} s={0.62} r={-2} />
      <Gopuram x={at(78.1, 0)[0]} y={at(0, 9.35)[1]} s={0.86} />
      <Palm x={at(76.62, 0)[0]} y={at(0, 9.6)[1]} s={0.8} />
      <Palm x={at(76.3, 0)[0]} y={at(0, 10.45)[1]} s={0.72} flip />
      <path d={LINK} fill="none" stroke={INK} strokeOpacity={0.55} strokeWidth={13} strokeLinecap="round" strokeDasharray="1 25" />
      <path d={LINK} fill="none" stroke="#fff" strokeWidth={8} strokeLinecap="round" strokeDasharray="1 25" />
      {SPOTS.map(([x, y], i) => <circle key={`h${i}`} cx={x} cy={y} r={108} fill="url(#nbHalo)" />)}
      {SPOTS.map((p, i) => <Marker key={i} p={p} />)}
    </IndiaMap>
    <rect width={W} height={318} fill="url(#nbTop)" />
    <rect y={H - 170} width={W} height={170} fill="url(#nbFoot)" />
  </svg>
);

/** A state's name written on the map, the clue. */
const Name: React.FC<{ p: [number, number]; text: string; size?: number }> = ({ p: [x, y], text, size = 44 }) => (
  <div data-text style={{ position: "absolute", left: x, top: y, transform: "translate(-50%,-50%)", whiteSpace: "nowrap", fontSize: size, fontWeight: 800, lineHeight: 1.2, color: INK,
    textShadow: "0 0 6px #fff8ea, 0 0 6px #fff8ea, 0 0 10px #fff8ea, 0 0 14px #fff8ea" }}>{text}</div>
);

const OPTIONS = [["लक्षद्वीप"], ["दादरा-नगर", "हवेली और", "दमन-दीव"], ["पुदुचेरी"]];

const Post: React.FC = () => (
  <Slide kind={KIND} art={<Art />}>
    <Headline kind={KIND} y={34} size={82} accent="#ff8fae">ये <b>चारों</b> किस एक<br />केंद्र शासित प्रदेश के हैं?</Headline>
    <Name p={at(78.0, 11.25)} text="तमिलनाडु" />
    <Name p={[106, at(0, 9.95)[1]]} text={stateHi("Kerala")} />
    <Name p={at(78.75, 14.9)} text="आंध्र प्रदेश" />
    <div style={{ position: "absolute", left: 678, top: 540, width: 372, display: "flex", flexDirection: "column", gap: 20 }}>
      {OPTIONS.map((o, i) => (
        <div key={i} style={{ display: "flex", alignItems: "center", gap: 18, padding: "20px 18px", borderRadius: 26, background: brand.paper, color: brand.ink, border: `4px solid ${INK}`, boxShadow: "0 10px 24px rgba(0,0,0,.35)" }}>
          <span data-text style={{ flex: "none", width: 62, height: 62, borderRadius: 31, background: brand.ink, color: brand.paper, fontSize: 38, fontWeight: 800, display: "grid", placeItems: "center" }}>{"ABC"[i]}</span>
          <span data-text style={{ fontSize: o.length > 1 ? 44 : 54, fontWeight: 800, lineHeight: 1.22, whiteSpace: "nowrap" }}>{o.map((l) => <div key={l}>{l}</div>)}</span>
        </div>
      ))}
    </div>
    <Foot kind={KIND} brand={brand} source="स्रोत: प्रदेश सरकार की वेबसाइट; नक्शा सरल किया गया" />
  </Slide>
);

const item: SocialItem = { channel: "india-maps", kind: KIND, slides: [Post] };
export default item;
