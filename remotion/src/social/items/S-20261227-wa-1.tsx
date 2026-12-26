/**
 * S-20261227-wa-1 (post, size_map): "From Brazil's top, Canada is nearer than Brazil's bottom". The Americas on an azimuthal
 * equidistant map centred on Monte Caburaí: every distance from the centre is true, so the two straight lines compare
 * by eye. The ring runs through Brazil's southern tip; Nova Scotia falls just inside it. Distances are geodesics on
 * WGS84: 4,256 km (2,645 miles) to Cape Sable Island, 4,378 km (2,721 miles) to the southern tip, IBGE's own figure.
 */
import React from "react";
import { geoArea, geoAzimuthalEquidistant, geoGraticule, geoPath } from "d3-geo";

import { BRANDS, Foot, Headline, Scrim, Slide, type SocialItem } from "../kit";
import { countries, country } from "../../flat/map";
import { INK } from "../../flat/kit";
import { LAKES } from "./art-20261227-wa-1";

const brand = BRANDS["geography-maps-geopolitical-mysteries"];
const KIND = "post" as const;
const W = 1080, H = 1350;
type P = [number, number];

const TOP: P = [-60.2125, 5.272], NOVA: P = [-65.62, 43.39], TIP: P = [-53.3972, -33.7519];
const CX = 452, CY = 742;
const proj = geoAzimuthalEquidistant().rotate([-TOP[0], -TOP[1], 0]).scale(708).translate([CX, CY]).clipAngle(120).precision(0.2);
const path = geoPath(proj);
const at = (p: P): P => proj(p) as P;
const A = at(TOP), N = at(NOVA), T = at(TIP);
const RING = Math.hypot(T[0] - A[0], T[1] - A[1]);
const MILE = RING / 2721;

const BRA_D = path(country("Brazil")!) ?? "", CAN_D = path(country("Canada")!) ?? "";
const QUIET = countries("50m").filter((c) => !["Brazil", "Canada"].includes(c.properties.name)).map((c) => path(c) ?? "").filter(Boolean);
const LAKE_D = LAKES.map((ring) => {
  const poly = { type: "Polygon" as const, coordinates: [ring.slice()] };
  if (geoArea(poly) > 2 * Math.PI) poly.coordinates[0]!.reverse();
  return path(poly) ?? "";
});
const GRAT_D = path(geoGraticule().step([10, 10])()) ?? "";

const GREEN = "#2fbf62", RED = "#f0523f", GOLD = brand.accent, SEA = "#17618c", LAND = "#d9caa6";

/** A small airliner from above, nose along the line. */
const Plane: React.FC<{ to: P; k: number }> = ({ to, k }) => {
  const x = A[0] + (to[0] - A[0]) * k, y = A[1] + (to[1] - A[1]) * k;
  const turn = (Math.atan2(to[1] - A[1], to[0] - A[0]) * 180) / Math.PI + 90;
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn}) scale(1.25)`}>
      <path transform="translate(9,12)" opacity={0.3} fill="#04121e" d="M0 -40q6 8 6 20l34 26v8l-34 -10v20l12 10v6l-18 -5l-18 5v-6l12 -10v-20l-34 10v-8l34 -26q0 -12 6 -20z" />
      <path fill="#fff" stroke={INK} strokeWidth={3.5} strokeLinejoin="round" d="M0 -40q6 8 6 20l34 26v8l-34 -10v20l12 10v6l-18 -5l-18 5v-6l12 -10v-20l-34 10v-8l34 -26q0 -12 6 -20z" />
      <path d="M-4 -26q4 -5 8 0" fill="none" stroke="#2c5a78" strokeWidth={4} />
    </g>
  );
};

const Route: React.FC<{ to: P; color: string }> = ({ to, color }) => (
  <>
    <line x1={A[0]} y1={A[1]} x2={to[0]} y2={to[1]} stroke={INK} strokeWidth={17} />
    <line x1={A[0]} y1={A[1]} x2={to[0]} y2={to[1]} stroke={color} strokeWidth={9} />
  </>
);
const Dot: React.FC<{ p: P; fill: string; r?: number }> = ({ p, fill, r = 14 }) => <circle cx={p[0]} cy={p[1]} r={r} fill={fill} stroke={INK} strokeWidth={5} />;

const Art: React.FC = () => (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
    <defs>
      <radialGradient id="sea27" gradientUnits="userSpaceOnUse" cx={CX} cy={CY} r={RING}><stop offset="0" stopColor="#3fa9cf" /><stop offset="1" stopColor="#2587b4" /></radialGradient>
      <linearGradient id="bra27" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#48d079" /><stop offset="1" stopColor="#1f9a4c" /></linearGradient>
      <linearGradient id="can27" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#d93f33" /><stop offset="1" stopColor="#fb6a54" /></linearGradient>
      <filter id="soft27" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation={9} /></filter>
      <mask id="out27"><rect width={W} height={H} fill="#fff" /><circle cx={A[0]} cy={A[1]} r={RING} fill="#000" /></mask>
      {/* the ring fades where the headline crosses it */}
      <mask id="words27"><rect width={W} height={H} fill="#fff" /><rect x={725} y={325} width={300} height={330} rx={60} fill="#000" opacity={0.85} filter="url(#soft27)" /><circle cx={N[0]} cy={N[1]} r={62} fill="#000" filter="url(#soft27)" /></mask>
    </defs>
    <rect width={W} height={H} fill={SEA} />
    <circle cx={A[0]} cy={A[1]} r={RING} fill="url(#sea27)" />
    <path d={GRAT_D} fill="none" stroke="#e2f6ff" strokeWidth={1.4} opacity={0.2} />
    {[26, 12].map((sw) => <g key={sw} fill="none" stroke="#b4f0f0" strokeWidth={sw} strokeLinejoin="round" opacity={0.22}>{[...QUIET, BRA_D, CAN_D].map((d, i) => <path key={i} d={d} />)}</g>)}
    <g transform="translate(7,12)" filter="url(#soft27)" opacity={0.45} fill="#04182a">{[...QUIET, BRA_D, CAN_D].map((d, i) => <path key={i} d={d} />)}</g>
    <g fill={INK} stroke={INK} strokeWidth={5} strokeLinejoin="round">{QUIET.map((d, i) => <path key={i} d={d} />)}</g>
    <g fill={LAND} stroke="#b9a67d" strokeWidth={1.8} strokeLinejoin="round">{QUIET.map((d, i) => <path key={i} d={d} />)}</g>
    <path d={BRA_D} fill="url(#bra27)" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    {/* past the ring: farther away, a shade darker */}
    <rect width={W} height={H} fill="#071c30" opacity={0.3} mask="url(#out27)" />
    {[500, 1000, 1500, 2000, 2500].map((m) => <circle key={m} cx={A[0]} cy={A[1]} r={m * MILE} fill="none" stroke="#fff" strokeWidth={1.6} opacity={0.2} />)}
    <g mask="url(#words27)" fill="none">
      <circle cx={A[0]} cy={A[1]} r={RING} stroke={INK} strokeWidth={11} opacity={0.6} />
      <circle cx={A[0]} cy={A[1]} r={RING} stroke="#fff" strokeWidth={5} strokeDasharray="20 13" />
    </g>
    {/* Canada over the ring, a thin coast so Nova Scotia's tip stays red */}
    <path d={CAN_D} fill="url(#can27)" stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
    <g fill="#2a86b0" stroke={INK} strokeWidth={1.8}>{LAKE_D.map((d, i) => <path key={i} d={d} />)}</g>
    <Route to={N} color="#ff8a75" /><Route to={T} color={GOLD} />
    <Plane to={N} k={0.4} /><Plane to={T} k={0.4} />
    <circle cx={N[0]} cy={N[1]} r={8} fill="#fff" stroke={INK} strokeWidth={3.5} /><Dot p={T} fill="#fff" r={12} /><Dot p={A} fill={GOLD} r={19} />
  </svg>
);

const Tag: React.FC<{ x: number; y: number; bg: string; ink?: string; big?: string; right?: boolean; children: React.ReactNode }> = ({ x, y, bg, ink = INK, big, right, children }) => (
  <div style={{ position: "absolute", left: x, top: y, transform: `translate(${right ? "-100%" : "0"},-50%)`, background: bg, color: ink, border: `5px solid ${INK}`, borderRadius: 18, padding: "8px 20px 10px", boxShadow: "0 8px 20px rgba(0,0,0,.4)", whiteSpace: "nowrap" }}>
    <div data-text style={{ fontSize: 38, fontWeight: 700, lineHeight: 1.2 }}>{children}</div>
    {big ? <div data-text style={{ fontSize: 60, fontWeight: 900, lineHeight: 1.08 }}>{big}</div> : null}
  </div>
);

const Post: React.FC = () => (
  <Slide kind={KIND} bg={SEA} art={<Art />}>
    <Scrim bottom={120} />
    <Headline kind={KIND} x={532} y={345} w={520} size={64} accent={GOLD}>From Brazil’s<br />top, <b>Canada<br />is nearer</b><br />than Brazil’s<br />bottom</Headline>
    <Tag x={N[0] - 345} y={N[1] + 90} bg={RED} ink="#fff" big="2,645 miles">To Canada</Tag>
    <Tag x={A[0] - 36} y={A[1]} right bg={brand.paper}>Monte Caburaí,<br />Brazil’s north tip</Tag>
    <Tag x={T[0] + 45} y={T[1] - 70} bg={GOLD} big="2,721 miles">To Brazil’s southern tip</Tag>
    <Foot kind={KIND} brand={brand} source="Data: IBGE; distances computed" />
  </Slide>
);

const item: SocialItem = { channel: "geography-maps-geopolitical-mysteries", kind: KIND, slides: [Post] };
export default item;
