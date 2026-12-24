/**
 * S-20261225-wa-1 (post, size_map): "Portugal was only given this sliver". South America on a globe view
 * (orthographic, turned to face the continent), every country with its real border (Natural Earth 50m). The 1494
 * Treaty of Tordesillas line is a meridian placed by code through the same projection (approximate: the treaty only
 * says 370 leagues west of the Cape Verde islands, so the picture says "about here" and prints no longitude).
 * The part of the continent east of it is cut out of Brazil's own shape by that meridian: Portugal's side.
 * Today's Brazil is lit green, running far to the west of the line.
 */
import React from "react";
import { geoArea, geoGraticule, geoOrthographic, geoPath } from "d3-geo";

import { BRANDS, Foot, Headline, Slide, type SocialItem } from "../kit";
import { countries, country } from "../../flat/map";
import { INK, shade } from "../../flat/kit";

const brand = BRANDS["geography-maps-geopolitical-mysteries"];
const KIND = "post" as const;
const W = 1080, H = 1350;

type P = [number, number];
/** Where the picture puts the line (approximate; historians place it between about 42°W and 50°W). */
const LINE_LON = -46.5;

const proj = geoOrthographic().rotate([59.5, 19.5, 0]).scale(1085).translate([W / 2 - 22, H / 2 - 38]).clipAngle(90).precision(0.2);
const path = geoPath(proj);
const at = (p: P): P => proj(p) as P;

const BRA = country("Brazil", "50m")!;
const BRA_D = path(BRA) ?? "";
const OTHERS = countries("50m").filter((c) => c.properties.name !== "Brazil" && c.properties.name !== "Antarctica");

/** A quiet political colouring of the neighbours, so every border reads. */
const TINT: Record<string, string> = {
  Argentina: "#c9b79a", Chile: "#b3a58f", Uruguay: "#d8c9a8", Paraguay: "#bfae8e", Bolivia: "#d2c2a2", Peru: "#c4b292",
  Ecuador: "#d9cbb0", Colombia: "#cdbc9b", Venezuela: "#b9a98c", Guyana: "#d6c7a6", Suriname: "#c2b190", France: "#d0c0a0",
  Panama: "#c4b292", "Trinidad and Tobago": "#cdbc9b", "Falkland Is.": "#c9b79a",
};
const OTHER_D = OTHERS.map((c) => ({ d: path(c) ?? "", fill: TINT[c.properties.name as string] ?? "#c6b596" })).filter((c) => c.d.length > 0);

/** The line as a meridian, and everything east of it as a spherical polygon (to cut Brazil and to tint the sea). */
const lats = (a: number, b: number, n = 80) => Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);
const LINE_D = path({ type: "LineString", coordinates: lats(40, -34).map((la) => [LINE_LON, la]) }) ?? "";
/** South of the continent the line runs on, faint under the words. */
const LINE_FAINT_D = path({ type: "LineString", coordinates: lats(-34, -75).map((la) => [LINE_LON, la]) }) ?? "";
const eastRing = (() => {
  const ring: P[] = [...lats(40, -75).map((la) => [LINE_LON, la] as P), ...lats(-75, 40).map((la) => [LINE_LON + 60, la] as P)];
  ring.push(ring[0]!);
  const poly = { type: "Polygon" as const, coordinates: [ring] };
  if (geoArea(poly) > 2 * Math.PI) poly.coordinates[0]!.reverse();
  return poly;
})();
const EAST_D = path(eastRing) ?? "";
const GRAT_D = path(geoGraticule().step([10, 10])()) ?? "";
const DISC_D = path({ type: "Sphere" }) ?? "";

/** Points the words hang on. */
const BRAZIL_AT = at([-57.5, -10]);
const SLIVER_AT = at([-41.5, -8]);
const LINE_TOP = at([LINE_LON, 11.2]);
const SLIVER_TAG: P = [928, 232];
/** Arrows from the line out to today's western border: Brazil grew this way. */
const ARROWS: [P, P][] = [
  [[-47.6, -3.6], [-66.5, -3.4]],
  [[-47.6, -17.5], [-58.2, -17.2]],
];

const GREEN = "#2fae5c", GOLD = brand.accent, SEA = "#12324a", SEA_E = "#1c4a63";

const Art: React.FC = () => (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
    <defs>
      <radialGradient id="seaT" gradientUnits="userSpaceOnUse" cx={W * 0.82} cy={H * 0.3} r={H * 0.95}>
        <stop offset="0%" stopColor="#2a6a86" /><stop offset="45%" stopColor={SEA_E} /><stop offset="100%" stopColor="#0c2236" />
      </radialGradient>
      <linearGradient id="eastGlow" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stopColor={GOLD} stopOpacity={0.3} /><stop offset="100%" stopColor={GOLD} stopOpacity={0.06} />
      </linearGradient>
      <linearGradient id="braG" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#3cc46c" /><stop offset="100%" stopColor="#23904a" />
      </linearGradient>
      <pattern id="hatchT" width={18} height={18} patternUnits="userSpaceOnUse" patternTransform="rotate(40)">
        <rect width={18} height={18} fill={GOLD} /><rect width={6} height={18} fill="#f2a620" />
      </pattern>
      <clipPath id="braClipT"><path d={BRA_D} /></clipPath>
      <clipPath id="eastClipT"><path d={EAST_D} /></clipPath>
      <filter id="landShadeT" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation={10} /></filter>
      <marker id="headT" viewBox="0 0 12 12" refX={7} refY={6} markerWidth={4.2} markerHeight={4.2} orient="auto"><path d="M1 1 11 6 1 11z" fill="#ffffff" stroke={INK} strokeWidth={1.2} strokeLinejoin="round" /></marker>
    </defs>
    <rect width={W} height={H} fill={SEA} />
    <path d={DISC_D} fill="url(#seaT)" />
    {/* the half the treaty gave Portugal: the sea east of the line glows */}
    <path d={EAST_D} fill="url(#eastGlow)" />
    <path d={GRAT_D} fill="none" stroke="#bfe6f2" strokeWidth={1.4} opacity={0.16} />
    {/* shallow water and the land's shadow on the sea */}
    {[26, 12].map((sw, i) => (
      <g key={sw} opacity={i ? 0.3 : 0.16}>
        {OTHER_D.map((c, j) => <path key={j} d={c.d} fill="none" stroke="#9fe0e4" strokeWidth={sw} strokeLinejoin="round" />)}
        <path d={BRA_D} fill="none" stroke="#9fe0e4" strokeWidth={sw} strokeLinejoin="round" />
      </g>
    ))}
    <g transform="translate(-8,12)" opacity={0.5} filter="url(#landShadeT)">
      {OTHER_D.map((c, j) => <path key={j} d={c.d} fill="#05111c" />)}
      <path d={BRA_D} fill="#05111c" />
    </g>
    {OTHER_D.map((c, j) => <path key={j} d={c.d} fill={c.fill} stroke={shade(c.fill, -0.45)} strokeWidth={2.6} strokeLinejoin="round" />)}
    {/* today's Brazil */}
    <path d={BRA_D} fill="url(#braG)" />
    {/* Portugal's side: Brazil's own shape, cut by the line */}
    <g clipPath="url(#braClipT)"><path d={EAST_D} fill="url(#hatchT)" /></g>
    <path d={BRA_D} fill="none" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    {OTHER_D.map((c, j) => <path key={`o${j}`} d={c.d} fill="none" stroke={INK} strokeWidth={1.6} strokeLinejoin="round" opacity={0.55} />)}
    {/* Brazil grew west, past the line */}
    {ARROWS.map(([a, b], i) => {
      const [x0, y0] = at(a), [x1, y1] = at(b);
      return (
        <g key={i}>
          <line x1={x0} y1={y0} x2={x1} y2={y1} stroke={INK} strokeWidth={17} strokeLinecap="round" opacity={0.55} />
          <line x1={x0} y1={y0} x2={x1} y2={y1} stroke="#ffffff" strokeWidth={9} strokeLinecap="round" markerEnd="url(#headT)" />
        </g>
      );
    })}
    {/* the treaty line */}
    <path d={LINE_FAINT_D} fill="none" stroke="#ff5a4d" strokeWidth={6} strokeDasharray="26 16" strokeLinecap="round" opacity={0.28} />
    <path d={LINE_D} fill="none" stroke={INK} strokeWidth={14} opacity={0.6} strokeLinecap="round" />
    <path d={LINE_D} fill="none" stroke="#ff5a4d" strokeWidth={8} strokeDasharray="26 16" strokeLinecap="round" />
  </svg>
);

const Tag: React.FC<{ x: number; y: number; color: string; ink?: string; size?: number; anchor?: "middle" | "left" | "right"; children: React.ReactNode }> = ({ x, y, color, ink = INK, size = 40, anchor = "middle", children }) => (
  <div data-text style={{ position: "absolute", left: x, top: y, transform: `translate(${anchor === "middle" ? "-50%" : anchor === "left" ? "0" : "-100%"},-50%)`, whiteSpace: "nowrap", background: color, color: ink,
    fontSize: size, fontWeight: 800, lineHeight: 1.15, padding: "8px 20px", borderRadius: 14, border: `4px solid ${INK}`, boxShadow: "0 6px 18px rgba(0,0,0,.4)", textAlign: "center" }}>{children}</div>
);

const Post: React.FC = () => (
  <Slide kind={KIND} bg={SEA} art={<Art />}>
    <Tag x={LINE_TOP[0]} y={LINE_TOP[1]} color="#ff5a4d" ink="#ffffff">1494 treaty line<br />(about here)</Tag>
    <Tag x={BRAZIL_AT[0]} y={BRAZIL_AT[1]} color="#ffffff" size={44}>Brazil today</Tag>
    <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
      <line x1={SLIVER_TAG[0]} y1={SLIVER_TAG[1]} x2={SLIVER_AT[0]} y2={SLIVER_AT[1]} stroke={INK} strokeWidth={12} strokeLinecap="round" />
      <line x1={SLIVER_TAG[0]} y1={SLIVER_TAG[1]} x2={SLIVER_AT[0]} y2={SLIVER_AT[1]} stroke={GOLD} strokeWidth={5} strokeLinecap="round" />
      <circle cx={SLIVER_AT[0]} cy={SLIVER_AT[1]} r={13} fill={GOLD} stroke={INK} strokeWidth={5} />
    </svg>
    <Tag x={SLIVER_TAG[0]} y={SLIVER_TAG[1]} color={GOLD}>Portugal's<br />side</Tag>
    <Headline kind={KIND} x={560} w={470} bottom={128} size={74} align="right" accent={GOLD}>Portugal was only given <b>this sliver</b></Headline>
    <Foot kind={KIND} brand={brand} source="Source: UNESCO Memory of the World · Map: Natural Earth" />
  </Slide>
);

const item: SocialItem = { channel: "geography-maps-geopolitical-mysteries", kind: KIND, slides: [Post] };
export default item;
