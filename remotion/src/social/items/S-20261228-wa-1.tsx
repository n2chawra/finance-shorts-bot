/**
 * S-20261228-wa-1 (post, map_puzzle): "Due south from Detroit: which foreign country is first?" Eastern North America on
 * a globe turned to downtown Detroit's meridian (83.0458 W), so due south is exactly straight down the picture and the
 * dashed line is that meridian. The answer (Canada: Windsor, across the river) stays off the picture: a cloud covers
 * the Detroit River, Windsor and the whole Ontario peninsula, and every country abroad has one colour. Nothing false
 * is drawn under it: what the cloud hides is only hidden.
 */
import React from "react";

import { BRANDS, Foot, Headline, Scrim, Slide, type SocialItem } from "../kit";
import { INK, shade } from "../../flat/kit";
import * as G from "./art-20261228-wa-1";

const brand = BRANDS["geography-maps-geopolitical-mysteries"];
const KIND = "post" as const;
const W = 1080, H = 1350;
/** Downtown Detroit on the picture; its meridian is the vertical through it. */
const DX = 620, DY = 399.6;

const RED = "#f4402f", ABROAD = "#cdb9e6", LAKE = "#4fb4dc";
const DEPTHS: [string, string][] = [[G.D200, "#2f97c4"], [G.D1000, "#2688b6"], [G.D2000, "#1f7aa8"], [G.D3000, "#196c9a"], [G.D4000, "#145e8b"], [G.D5000, "#10517b"]];

/** Four map tints, no two neighbours alike. */
const TINT = ["#ffd98a", "#f7b98b", "#c9dd95", "#f6e9c3"];
const TINTS: string[][] = [
  ["Michigan", "Kentucky", "Pennsylvania", "Iowa", "Georgia", "Arkansas", "Kansas", "Connecticut", "Vermont", "Wyoming", "North Dakota", "New Mexico"],
  ["Ohio", "Illinois", "Minnesota", "North Carolina", "Mississippi", "Nebraska", "Texas", "New York", "Maryland", "New Hampshire", "Montana", "Rhode Island", "Utah"],
  ["Indiana", "Wisconsin", "Virginia", "Alabama", "Missouri", "South Dakota", "New Jersey", "Massachusetts", "South Carolina", "Colorado", "Idaho"],
  ["Tennessee", "West Virginia", "Florida", "Louisiana", "Delaware", "Oklahoma", "Maine", "Arizona", "District of Columbia"],
];
const tint = (name: string) => TINT[Math.max(0, TINTS.findIndex((t) => t.includes(name)))]!;

const LAND = [...Object.values(G.STATES), ...Object.values(G.ABROAD)];

/** A little range of hills, drawn like the ones on an old atlas. */
const Hill: React.FC<{ x: number; y: number; k?: number }> = ({ x, y, k = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${k})`} stroke={INK} strokeWidth={2.6} strokeLinejoin="round" strokeLinecap="round">
    <path d="M-17 10L-2 -13L15 10Z" fill="#8fae5d" /><path d="M-2 -13L15 10L3 10L-4 -2Z" fill="#64843f" stroke="none" /><path d="M-17 10L-2 -13L15 10" fill="none" />
  </g>
);

/** The compass rose in the Atlantic, its south arm lit. */
const Compass: React.FC<{ x: number; y: number; r: number }> = ({ x, y, r }) => (
  <g transform={`translate(${x} ${y})`} strokeLinejoin="round">
    <circle r={r * 0.72} fill="#0d4469" fillOpacity={0.55} stroke="#fffaf0" strokeWidth={4} />
    <circle r={r * 0.6} fill="none" stroke="#fffaf0" strokeWidth={1.6} opacity={0.6} />
    {[45, 135, 225, 315].map((a) => <path key={a} transform={`rotate(${a})`} d={`M0 ${-r * 0.62}L${r * 0.11} ${-r * 0.11}L${-r * 0.11} ${-r * 0.11}Z`} fill="#d8cfb8" stroke={INK} strokeWidth={2} />)}
    {[0, 90, 180, 270].map((a) => (
      <g key={a} transform={`rotate(${a})`}>
        <path d={`M0 ${-r}L${r * 0.17} ${-r * 0.17}L0 0L${-r * 0.17} ${-r * 0.17}Z`} fill={a === 180 ? RED : "#fffaf0"} stroke={INK} strokeWidth={3.5} />
        <path d={`M0 ${-r}L${r * 0.17} ${-r * 0.17}L0 0Z`} fill={a === 180 ? shade(RED, -0.25) : "#c9bfa6"} />
      </g>
    ))}
  </g>
);

/** A container ship seen from the side. */
const Ship: React.FC<{ x: number; y: number; k: number }> = ({ x, y, k }) => (
  <g transform={`translate(${x} ${y}) scale(${k})`} stroke={INK} strokeWidth={4} strokeLinejoin="round">
    <ellipse cx={0} cy={31} rx={104} ry={8} fill="#06304f" opacity={0.4} stroke="none" />
    {[-58, -30, -2, 26].map((a, i) => [0, 1].map((r) => <rect key={`${i}${r}`} x={a} y={-14 - r * 17} width={28} height={17} strokeWidth={3} fill={["#e9eef2", "#e0a63a", "#4c9fc4", "#d8674a"][(i + r * 2) % 4]} />))}
    <path d="M-92 -44h28v48h-28z" fill="#fffaf0" /><path d="M-88 -36h20v8h-20z" fill="#29475f" strokeWidth={2} />
    <path d="M-104 3H98L82 29H-94Z" fill="#c23b2c" /><path d="M-97 20H88L82 29H-94Z" fill="#7d2018" stroke="none" />
    <path d="M-116 30q-15 -8 -30 0M-160 32q-13 -7 -26 0" fill="none" stroke="#fff" strokeWidth={4} strokeLinecap="round" opacity={0.75} />
  </g>
);

/** The cover: a cloud from the river's bank to Niagara, south past Lake Erie. */
const PUFFS: [number, number, number][] = [
  [600, 462, 48], [560, 510, 54], [578, 560, 52], [646, 576, 60], [724, 578, 60], [792, 544, 60], [806, 472, 62], [762, 408, 70], [692, 392, 62], [700, 480, 105], [630, 520, 72],
];
const Cloud: React.FC = () => (
  <g>
    <g transform="translate(10,20)" filter="url(#soft28)" opacity={0.5}>{PUFFS.map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill="#04182a" />)}</g>
    {PUFFS.map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r + 5} fill={INK} />)}
    {PUFFS.map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill="#cfdfec" />)}
    <g clipPath="url(#cloud28)">{PUFFS.map(([x, y, r], i) => <circle key={i} cx={x - 5} cy={y - 14} r={r} fill="#ffffff" />)}</g>
  </g>
);

const HEAD_Y = 800;
const arrow = `M${DX - 17} ${DY}V${HEAD_Y - 74}H${DX - 50}L${DX} ${HEAD_Y}L${DX + 50} ${HEAD_Y - 74}H${DX + 17}V${DY}Z`;

const Art: React.FC = () => (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
    <defs>
      <filter id="soft28" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation={9} /></filter>
      <clipPath id="cloud28">{PUFFS.map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} />)}</clipPath>
      <linearGradient id="arrow28" x1="0" x2="1" y1="0" y2="0"><stop offset="0.5" stopColor={RED} /><stop offset="0.5" stopColor={shade(RED, -0.18)} /></linearGradient>
      <radialGradient id="sun28" gradientUnits="userSpaceOnUse" cx={DX} cy={560} r={860}><stop offset="0.45" stopColor="#061a2c" stopOpacity={0} /><stop offset="1" stopColor="#061a2c" stopOpacity={0.42} /></radialGradient>
    </defs>
    <rect width={W} height={H} fill="#46acd2" />
    {DEPTHS.map(([d, c]) => <path key={c} d={d} fill={c} />)}
    <g transform="translate(6,11)" filter="url(#soft28)" opacity={0.5} fill="#04182a">{LAND.map((d, i) => <path key={i} d={d} />)}</g>
    <g fill={INK} stroke={INK} strokeWidth={6} strokeLinejoin="round">{LAND.map((d, i) => <path key={i} d={d} />)}</g>
    <g fill={ABROAD} stroke="#a08cbd" strokeWidth={2} strokeLinejoin="round">{Object.entries(G.ABROAD).map(([n, d]) => <path key={n} d={d} />)}</g>
    <path d={G.LAKES} fill={LAKE} stroke={INK} strokeWidth={2.6} strokeLinejoin="round" />
    <g stroke="#8a6a43" strokeWidth={2.2} strokeLinejoin="round">{Object.entries(G.STATES).map(([n, d]) => <path key={n} d={d} fill={tint(n)} />)}</g>
    <path d={G.RIVERS} fill="none" stroke="#3f9fca" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
    <path d={G.GRID} fill="none" stroke="#ffffff" strokeWidth={1.3} opacity={0.2} />
    {([[572, 668, 0.95], [556, 690, 0.95], [690, 668, 0.95], [668, 700, 0.9], [905, 372, 0.9], [925, 402, 0.8], [36, 520, 1.2], [30, 575, 1.2], [58, 610, 1.1], [40, 660, 1.1]] as [number, number, number][]).map(([x, y, k]) => <Hill key={`${x}${y}`} x={x} y={y} k={k} />)}
    <rect width={W} height={H} fill="url(#sun28)" />
    <Compass x={945} y={770} r={88} />
    <Ship x={330} y={985} k={0.72} />
    {/* the meridian on, due south, past the edge of the map */}
    <line x1={DX} x2={DX} y1={HEAD_Y + 18} y2={1240} stroke={INK} strokeWidth={13} strokeDasharray="22 18" />
    <line x1={DX} x2={DX} y1={HEAD_Y + 18} y2={1240} stroke="#fff" strokeWidth={6} strokeDasharray="22 18" />
    <Cloud />
    <path d={arrow} transform="translate(8,12)" fill="#04182a" opacity={0.3} />
    <path d={arrow} fill="url(#arrow28)" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    <circle cx={DX} cy={DY} r={25} fill="#fff" stroke={INK} strokeWidth={7} /><circle cx={DX} cy={DY} r={11} fill={RED} />
  </svg>
);

const Tag: React.FC<{ x: number; y: number; bg?: string; size?: number; children: React.ReactNode }> = ({ x, y, bg = brand.paper, size = 40, children }) => (
  <div data-text style={{ position: "absolute", left: x, top: y, transform: "translate(-50%,-50%)", background: bg, color: INK, border: `5px solid ${INK}`, borderRadius: 16, padding: "6px 18px 8px", fontSize: size, fontWeight: 800, lineHeight: 1.15, textAlign: "center", whiteSpace: "nowrap", boxShadow: "0 8px 18px rgba(0,0,0,.35)" }}>{children}</div>
);

const Post: React.FC = () => (
  <Slide kind={KIND} bg="#145e8b" art={<Art />}>
    <Scrim top={360} bottom={130} />
    <Headline kind={KIND} y={48} w={980} size={80} accent={brand.accent}>Due south from Detroit: which <b>foreign country</b> is first?</Headline>
    <div data-text style={{ position: "absolute", left: 640, top: 356, width: 190, textAlign: "center", fontSize: 230, fontWeight: 900, lineHeight: 1.05, color: RED, WebkitTextStroke: `16px ${INK}`, paintOrder: "stroke fill" }}>?</div>
    <Tag x={DX - 200} y={DY} bg={brand.accent}>Downtown<br />Detroit</Tag>
    <Tag x={134} y={1062}>Mexico?</Tag>
    <Tag x={790} y={1090}>Cuba?</Tag>
    <Foot kind={KIND} brand={brand} source="Map data: Natural Earth, US Census" />
  </Slide>
);

const item: SocialItem = { channel: "geography-maps-geopolitical-mysteries", kind: KIND, slides: [Post] };
export default item;
