/**
 * S-20261219-wa-2 (post, map_puzzle): "Greenland or Mexico: which is bigger?" Both outlines as paper cut-outs on a
 * cutting mat, each drawn with an azimuthal equal-area projection centred on itself at ONE shared scale (px per km),
 * so their areas on the picture compare truly; the mat's grid is one square size for both. A small Mercator world in
 * the corner shows the usual map, where Greenland looks huge. No areas and no mark of which wins: the answer is only
 * in the caption.
 */
import React from "react";
import { geoAzimuthalEqualArea, geoCentroid, geoPath } from "d3-geo";

import { BRANDS, Foot, Headline, Slide, type SocialItem } from "../kit";
import { WorldMap, country } from "../../flat/map";
import { FlagArt } from "../../flat/flags";
import { INK, shade } from "../../flat/kit";

const brand = BRANDS["geography-maps-geopolitical-mysteries"];
const KIND = "post" as const;
const W = 1080, H = 1350;

/** One scale for both: pixels per km on the sheet. */
const PX_PER_KM = 0.26;
const R_EARTH = 6371;

/** A country drawn equal-area round its own centre at the shared scale, its centre at (x, y), north up. */
function cutout(name: string, x: number, y: number) {
  const c = country(name, "50m")!;
  const ce = geoCentroid(c);
  const p = geoAzimuthalEqualArea().rotate([-ce[0], -ce[1]]).scale(R_EARTH * PX_PER_KM).translate([x, y]);
  return { d: geoPath(p)(c) ?? "", bounds: geoPath(p).bounds(c) };
}

const GREEN = cutout("Greenland", 790, 552);
const MEX = cutout("Mexico", 480, 975);

const Piece: React.FC<{ d: string; fill: string; edge: string; tex: string }> = ({ d, fill, edge, tex }) => (
  <g>
    <path d={d} fill="#000000" opacity={0.38} transform="translate(12 16)" />
    <path d={d} fill="#fffdf6" stroke="#fffdf6" strokeWidth={12} strokeLinejoin="round" />
    <path d={d} fill={fill} />
    <path d={d} fill={`url(#${tex})`} />
    <path d={d} fill="none" stroke={edge} strokeWidth={3} strokeLinejoin="round" />
  </g>
);

/** The usual Mercator world, small, in a card. */
const Inset: React.FC = () => (
  <g transform="translate(60 290)">
    <rect x={8} y={12} width={400} height={330} rx={20} fill="#000" opacity={0.35} />
    <rect width={400} height={330} rx={20} fill="#fffaf0" stroke={INK} strokeWidth={5} />
    <svg x={14} y={14} width={372} height={302} viewBox="0 0 372 302">
      <defs><clipPath id="insetclip"><rect width={372} height={302} rx={12} /></clipPath></defs>
      <g clipPath="url(#insetclip)">
        <WorldMap w={372} h={302} kind="flat" center={[-20, 30]} scale={60} land="#d9cfb8" sea="#9cc9de" border="#8a8170"
          colors={{ Greenland: { fill: "#e9f4ff", outline: INK }, Mexico: { fill: "#e0703a", outline: INK } }} />
      </g>
    </svg>
  </g>
);

const Art: React.FC = () => (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
    <defs>
      <pattern id="ice" width={26} height={26} patternUnits="userSpaceOnUse" patternTransform="rotate(-30)">
        <rect width={26} height={26} fill="none" />
        <path d="M0 13 H26" stroke="#b7d4ec" strokeWidth={3} opacity={0.55} />
      </pattern>
      <pattern id="land" width={22} height={22} patternUnits="userSpaceOnUse">
        <circle cx={6} cy={6} r={2.6} fill="#7a3d1c" opacity={0.25} />
        <circle cx={17} cy={16} r={2.2} fill="#7a3d1c" opacity={0.2} />
      </pattern>
      <radialGradient id="mat" cx="50%" cy="45%" r="75%">
        <stop offset="0%" stopColor="#2f6b58" /><stop offset="100%" stopColor="#1c4537" />
      </radialGradient>
    </defs>
    {/* the cutting mat: one grid for both pieces, since they share a scale */}
    <rect width={W} height={H} fill="url(#mat)" />
    {Array.from({ length: 40 }, (_, i) => i * 59 - 20).map((v, i) => (
      <g key={v} stroke="#d8efe3" strokeWidth={i % 5 === 0 ? 2.4 : 1.2} opacity={i % 5 === 0 ? 0.32 : 0.16}>
        <line x1={v} y1={0} x2={v} y2={H} /><line x1={0} y1={v} x2={W} y2={v} />
      </g>
    ))}
    <Piece d={GREEN.d} fill="#eef6ff" edge="#5d7f9e" tex="ice" />
    <Piece d={MEX.d} fill="#e0703a" edge={shade("#e0703a", -0.4)} tex="land" />
    <Inset />
    {/* a flag on each piece */}
    <g>
      <rect x={GREEN.bounds[0][0] + 124 + 4} y={520 + 5} width={96} height={64} fill="#000" opacity={0.3} />
      <FlagArt name="Greenland" x={GREEN.bounds[0][0] + 124} y={520} w={96} h={64} wave={false} />
      <rect x={GREEN.bounds[0][0] + 124} y={520} width={96} height={64} fill="none" stroke={INK} strokeWidth={3} />
      <rect x={444} y={875} width={96} height={64} fill="#000" opacity={0.3} />
      <FlagArt name="Mexico" x={440} y={870} w={96} h={64} wave={false} />
      <rect x={440} y={870} width={96} height={64} fill="none" stroke={INK} strokeWidth={3} />
    </g>
  </svg>
);

const Tag: React.FC<{ x: number; y: number; text: string; bg?: string; color?: string; size?: number }> = ({ x, y, text, bg = brand.paper, color = INK, size = 40 }) => (
  <div data-text style={{ position: "absolute", left: x, top: y, background: bg, color, fontSize: size, fontWeight: 800, padding: "10px 22px", borderRadius: 14, boxShadow: "0 6px 18px rgba(0,0,0,.35)", whiteSpace: "nowrap" }}>{text}</div>
);

const Post: React.FC = () => (
  <Slide kind={KIND} bg="#1c4537" art={<Art />}>
    <Headline kind={KIND} size={76} accent={brand.accent}><b>Greenland</b> or <b>Mexico</b>: which is bigger?</Headline>
    <Tag x={90} y={590} text="On most maps" size={36} />
    <Tag x={60} y={1120} text="True size" bg={brand.accent} />
    <Tag x={GREEN.bounds[0][0] + 80} y={436} text="Greenland" />
    <Tag x={400} y={948} text="Mexico" />
    <Foot kind={KIND} brand={brand} source="Both drawn equal-area at one scale · Natural Earth" />
  </Slide>
);

const item: SocialItem = { channel: "geography-maps-geopolitical-mysteries", kind: KIND, slides: [Post] };
export default item;
