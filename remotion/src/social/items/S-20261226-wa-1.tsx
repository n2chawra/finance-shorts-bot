/**
 * S-20261226-wa-1 (post, map_puzzle): "Which US state is closest to Africa?". The North Atlantic on a familiar
 * Mercator map: the US coast on the left with Florida, North Carolina and Maine lit with the same weight, Africa on
 * the right in one colour (no borders inside it). Every shape and the sea's depths are Natural Earth's, projected by
 * code (art-20261226-wa-1.tsx). It is a quiz: no line, no distance, nothing that points at the answer.
 */
import React from "react";

import { BRANDS, Foot, Headline, Scrim, Slide, type SocialItem } from "../kit";
import { INK, shade } from "../../flat/kit";
import * as G from "./art-20261226-wa-1";

const brand = BRANDS["geography-maps-geopolitical-mysteries"];
const KIND = "post" as const;
const W = 1080, H = 1350;
type P = [number, number];
const at = ([lon, lat]: P): P => [(lon - G.LON0) * G.K, (G.TOP - (Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360)) * 180) / Math.PI) * G.K];

const SEA = "#1f8fbd", LAND = "#efe0bd", CANADA = "#d9c79d", SOUTH = "#cdbb93", EUROPE = "#dccba4", AFRICA = "#35a866";
const STATES = [
  { id: "A", name: "Florida", d: G.FL, fill: "#ff5a36", dot: [-80.75, 27.6] as P, y: 836 },
  { id: "B", name: "North Carolina", d: G.NC, fill: "#ffc21f", dot: [-77.3, 35.4] as P, y: 713 },
  { id: "C", name: "Maine", d: G.ME, fill: "#9a4dff", dot: [-68.7, 45.1] as P, y: 590 },
];
const TAG_X = 345;
const DEPTHS: [string, string][] = [[G.D200, "#1b83b2"], [G.D2000, "#1876a5"], [G.D3000, "#156997"], [G.D4000, "#115b88"], [G.D5000, "#0d4c77"]];

/** Land in one colour: an ink coast under it, its own colour over any border inside it. */
const Land: React.FC<{ d: string; fill: string; line?: string }> = ({ d, fill, line = fill }) => (
  <>
    <path d={d} fill={INK} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <path d={d} fill={fill} stroke={line} strokeWidth={2} strokeLinejoin="round" />
  </>
);

/** A container ship from the side, heading west or east, with its wake. */
const CargoShip: React.FC<{ x: number; y: number; k?: number }> = ({ x, y, k = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${k})`}>
    <ellipse cx={0} cy={37} rx={158} ry={11} fill="#06304f" opacity={0.45} />
    {[0, 1, 2, 3].map((i) => <path key={i} d={`M ${134 + i * 42} ${32 + (i % 2) * 6} q 16 -9 32 0`} fill="none" stroke="#fff" strokeWidth={5} strokeLinecap="round" opacity={0.8 - i * 0.17} />)}
    {[-104, -70, -36, -2, 32].map((x0, i) => [0, 1, 2].slice(0, i === 0 ? 2 : 3).map((r) => (
      <g key={`${i}${r}`}>
        <rect x={x0} y={-26 - r * 20} width={33} height={20} fill={["#e9eef2", "#d8674a", "#4c9fc4", "#e0a63a", "#5f8f6b"][(i * 2 + r * 3) % 5]} stroke={INK} strokeWidth={3} />
        {[9, 17, 25].map((q) => <line key={q} x1={x0 + q} x2={x0 + q} y1={-22 - r * 20} y2={-10 - r * 20} stroke={INK} strokeWidth={1.6} opacity={0.35} />)}
      </g>
    )))}
    <path d="M 74 -6 V -78 H 112 V -6 Z" fill="#fff" stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
    <rect x={68} y={-90} width={46} height={16} rx={3} fill="#f4f1e6" stroke={INK} strokeWidth={4} />
    <rect x={72} y={-85} width={26} height={6} fill="#24516e" />
    {[-60, -44, -28].map((q) => <rect key={q} x={80} y={q} width={24} height={6} fill="#5aa4c6" />)}
    <path d="M -142 -14 L -116 -6 L 126 -6 L 118 34 L -122 34 Z" fill="#23415c" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <path d="M -126 21 L 120 21 L 118 32 L -121 32 Z" fill="#b8452f" />
    <path d="M -156 36 q 14 -14 30 -1 q 12 9 28 0" fill="none" stroke="#fff" strokeWidth={6} strokeLinecap="round" />
  </g>
);

const Compass: React.FC<{ x: number; y: number; r: number }> = ({ x, y, r }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={r} fill="#0a3e63" opacity={0.55} />
    <circle r={r} fill="none" stroke="#fff3d6" strokeWidth={3.5} /><circle r={r * 0.86} fill="none" stroke="#fff3d6" strokeWidth={1.5} opacity={0.7} />
    {Array.from({ length: 32 }, (_, i) => <line key={i} y1={-r * 0.86} y2={-r} stroke="#fff3d6" strokeWidth={i % 4 ? 1.5 : 4} transform={`rotate(${i * 11.25})`} />)}
    {[45, 135, 225, 315, 0, 90, 180, 270].map((a) => {
      const L = a % 90 ? 0.6 : 1.12, main = a === 0 ? "#ff5a4d" : "#fff3d6";
      return <g key={a} transform={`rotate(${a})`} stroke={INK} strokeWidth={2} strokeLinejoin="round"><path d={`M0 ${-r * L}L${r * 0.17} ${-r * 0.17}L0 0Z`} fill={shade(main, -0.35)} /><path d={`M0 ${-r * L}L${-r * 0.17} ${-r * 0.17}L0 0Z`} fill={main} /></g>;
    })}
  </g>
);

/** Little wave marks on open water. */
const WAVES: P[] = [[505, 455], [655, 520], [790, 455], [720, 625], [810, 610], [715, 800], [700, 900], [330, 905], [745, 1075], [860, 1215], [800, 1290], [690, 1290], [800, 805], [720, 380]];

const Art: React.FC = () => (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
    <defs>
      <radialGradient id="sun1" gradientUnits="userSpaceOnUse" cx={600} cy={640} r={800}><stop offset="0" stopColor="#bdf0ff" stopOpacity={0.22} /><stop offset="1" stopColor="#04203a" stopOpacity={0.3} /></radialGradient>
      <linearGradient id="afr1" gradientUnits="userSpaceOnUse" x1={820} y1={640} x2={1080} y2={1200}><stop offset="0" stopColor="#43bb75" /><stop offset="1" stopColor="#23854c" /></linearGradient>
      <filter id="blur1" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation={9} /></filter>
    </defs>
    <rect width={W} height={H} fill={SEA} />
    {DEPTHS.map(([d, fill], i) => <path key={i} d={d} fill={fill} fillRule="evenodd" />)}
    <rect width={W} height={H} fill="url(#sun1)" />
    {/* the map's grid, every 15 degrees */}
    <g stroke="#d9f3ff" strokeWidth={1.4} opacity={0.17}>
      {[-75, -60, -45, -30, -15, 0].map((l) => <line key={l} x1={at([l, 0])[0]} x2={at([l, 0])[0]} y1={0} y2={H} />)}
      {[-15, 0, 15, 30, 45, 60].map((l) => <line key={l} y1={at([0, l])[1]} y2={at([0, l])[1]} x1={0} x2={W} />)}
    </g>
    {/* shallows and the land's shadow */}
    {[G.STATES, G.FL, G.NC, G.ME, G.CANADA, G.AFRICA, G.EUROPE, G.SOUTH, G.MIDDLE].map((d, i) => <path key={i} d={d} fill="none" stroke="#a8ecf2" strokeWidth={18} strokeLinejoin="round" opacity={0.28} />)}
    <g transform="translate(7,13)" filter="url(#blur1)" opacity={0.5} fill="#031726">
      {[G.STATES, G.FL, G.NC, G.ME, G.CANADA, G.AFRICA, G.EUROPE, G.SOUTH, G.MIDDLE].map((d, i) => <path key={i} d={d} />)}
    </g>
    <Land d={G.CANADA} fill={CANADA} /><Land d={G.MIDDLE} fill={SOUTH} /><Land d={G.SOUTH} fill={SOUTH} />
    <Land d={G.EUROPE} fill={EUROPE} />
    <Land d={G.AFRICA} fill="url(#afr1)" />
    <Land d={G.STATES} fill={LAND} line="#b39f74" />
    {/* the three states: same outline, same glow */}
    {STATES.map((s) => <path key={s.id} d={s.d} fill={s.fill} stroke="#ffffff" strokeWidth={13} strokeLinejoin="round" />)}
    {STATES.map((s) => <path key={s.id} d={s.d} fill={s.fill} stroke={INK} strokeWidth={4} strokeLinejoin="round" />)}
    <g fill="none" stroke="#e4f8ff" strokeWidth={4} strokeLinecap="round" opacity={0.42}>
      {WAVES.map(([x, y], i) => <path key={i} d={`M${x - 24} ${y}q12 -11 24 0q12 11 24 0${i % 2 ? `M${x - 4} ${y + 17}q12 -11 24 0` : ""}`} />)}
    </g>
    <CargoShip x={560} y={958} k={0.7} />
    <Compass x={690} y={1190} r={74} />
    {/* leaders from each state to its tag */}
    {STATES.map((s) => {
      const [x, y] = at(s.dot);
      return (
        <g key={s.id}>
          <path d={`M${x} ${y}L${TAG_X + 20} ${s.y}`} stroke={INK} strokeWidth={13} strokeLinecap="round" />
          <path d={`M${x} ${y}L${TAG_X + 20} ${s.y}`} stroke="#fff" strokeWidth={6} strokeLinecap="round" />
          <circle cx={x} cy={y} r={11} fill="#fff" stroke={INK} strokeWidth={5} />
        </g>
      );
    })}
  </svg>
);

const Post: React.FC = () => {
  const [ax, ay] = at([-3.6, 18]);
  return (
    <Slide kind={KIND} bg={SEA} art={<Art />}>
      <Scrim top={330} bottom={150} />
      <Headline kind={KIND} size={96} accent={brand.accent}>Which US state is closest to <b>Africa?</b></Headline>
      {STATES.map((s) => (
        <div key={s.id} style={{ position: "absolute", left: TAG_X, top: s.y - 47, height: 94, boxSizing: "border-box", display: "flex", alignItems: "center", background: brand.paper, border: `5px solid ${INK}`, borderRadius: 22, overflow: "hidden", boxShadow: "0 8px 20px rgba(0,0,0,.4)" }}>
          <div style={{ width: 84, alignSelf: "stretch", background: s.fill, borderRight: `5px solid ${INK}`, display: "grid", placeItems: "center" }}>
            <span data-text style={{ fontSize: 56, fontWeight: 900, lineHeight: 1, color: INK }}>{s.id}</span>
          </div>
          <span data-text style={{ fontSize: 48, fontWeight: 800, lineHeight: 1, color: INK, padding: "0 26px 0 22px", whiteSpace: "nowrap" }}>{s.name}</span>
        </div>
      ))}
      <div data-text style={{ position: "absolute", left: ax, top: ay, transform: "translate(-50%,-50%)", fontSize: 66, fontWeight: 900, color: "#fff", letterSpacing: "0.02em", WebkitTextStroke: `10px ${INK}`, paintOrder: "stroke" }}>Africa</div>
      <Foot kind={KIND} brand={brand} source="Map: Natural Earth" />
    </Slide>
  );
};

const item: SocialItem = { channel: "geography-maps-geopolitical-mysteries", kind: KIND, slides: [Post] };
export default item;
