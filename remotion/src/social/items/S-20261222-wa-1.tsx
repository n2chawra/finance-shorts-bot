/**
 * S-20261222-wa-1 (post, size_map): "Australia is wider than the Moon". Australia and its neighbours seen straight
 * down on an azimuthal equidistant map centred on the middle of Australia's east–west line (Steep Point, its
 * westernmost mainland point, to Cape Byron, its easternmost; Geoscience Australia), so distances from the centre and
 * along that line are true. The scale comes from that projection (px per km = projection radius / Earth radius), and the
 * near side of the Moon (maria at their real selenographic places) is drawn at the same scale, 3,475 km across (NASA),
 * laid over the continent with Australia's coast dashed across it. One width bar for each, dropped from the real ends.
 */
import React from "react";
import { geoAzimuthalEquidistant, geoCircle, geoDistance, geoInterpolate, geoOrthographic, geoPath } from "d3-geo";

import { BRANDS, Foot, Headline, Scrim, Slide, type SocialItem } from "../kit";
import { countries, country } from "../../flat/map";
import { INK, rng, shade } from "../../flat/kit";

const brand = BRANDS["geography-maps-geopolitical-mysteries"];
const KIND = "post" as const;
const W = 1080, H = 1350;

/** Earth's mean radius and the Moon's diameter (NASA NSSDC), km. */
const EARTH_KM = 6371.0088;
const MOON_KM = 3475;

type P = [number, number];
/** Australia's mainland extremities, [lon, lat] (Geoscience Australia, continental extremities). */
const STEEP_POINT: P = [113.155, -26.153];
const CAPE_BYRON: P = [153.639, -28.637];
const MID = geoInterpolate(STEEP_POINT, CAPE_BYRON)(0.5) as P;

/** The bar for Australia this many px long; the map's radius follows from it, the Moon from the map. */
const BAR_PX = 840;
const R = BAR_PX / geoDistance(STEEP_POINT, CAPE_BYRON);   // px per radian of Earth
const PX_PER_KM = R / EARTH_KM;
const MOON_R = (MOON_KM / 2) * PX_PER_KM;

/** The map's centre on the page. */
const CX = W / 2 + 8, CY = 752;
const proj = geoAzimuthalEquidistant().rotate([-MID[0], -MID[1]]).clipAngle(60).scale(R).translate([CX, CY]);
const path = geoPath(proj);

/** Moon centred on the middle of the continent's north–south span. */
const MOON_AT: P = [133.6, -25.3];
const [MX, MY] = proj(MOON_AT) as P;

const [SX, SY] = proj(STEEP_POINT) as P;
const [BX, BY] = proj(CAPE_BYRON) as P;
const AUS = country("Australia", "50m")!;
const AUS_D = path(AUS) ?? undefined;
const LAND = countries("50m").filter((c) => c.properties.name !== "Australia" && c.properties.name !== "Antarctica").map((c) => path(c) ?? "").filter((d) => d.length > 0);

const SEA = "#2b7fb8", SEA_DEEP = "#1b5d92", OTHER = "#e7dcc4";

/** The Moon's near side: each mare as a few overlapping circles, [lon, lat, radius°] (approximate outlines). */
const MARIA: [number, number, number][] = [
  // Oceanus Procellarum
  [-57, 20, 14], [-50, 5, 12], [-62, 32, 10], [-45, 16, 10], [-40, 28, 8], [-66, 8, 10], [-55, -5, 8],
  // Imbrium, Frigoris
  [-16, 34, 14], [-26, 41, 8], [-6, 40, 7], [-30, 55, 5], [-12, 57, 5.5], [8, 57, 5], [26, 56, 4.5], [-44, 52, 5],
  // Serenitatis, Tranquillitatis, Crisium, Fecunditatis, Nectaris
  [17.5, 28, 9], [31, 9, 10], [24, 4, 6.5], [38, 15, 6], [59, 17, 7], [51, -7, 8], [47, -1, 5.5], [35, -15, 5],
  // Nubium, Cognitum, Humorum, Insularum, Vaporum, Medii
  [-17, -21, 9], [-10, -14, 6], [-23, -10, 5], [-39, -24, 5.5], [-30, 8, 6], [4, 13, 4], [2, 2, 3.2],
];
const moonProj = geoOrthographic().rotate([0, 0]).scale(MOON_R).translate([MX, MY]).clipAngle(90);
const moonPath = geoPath(moonProj);
const MARE_D = MARIA.map(([lo, la, r], i) => {
  const ring = geoCircle().center([lo, la]).radius(r).precision(2)();
  // a wobbly edge so a mare doesn't read as a circle
  const rr = rng(`mare${i}`), ph = rr() * 6.28;
  const pts = ring.coordinates[0]!.map(([x, y], j) => {
    const n = ring.coordinates[0]!.length, a = (j / n) * Math.PI * 2;
    const w = 1 + 0.1 * Math.sin(a * 3 + ph) + 0.05 * Math.sin(a * 5 + ph * 2);
    return [lo + (x! - lo) * w, la + (y! - la) * w] as P;
  });
  return moonPath({ type: "Polygon", coordinates: [pts] }) ?? "";
});
/** Craters: Tycho and Copernicus with rays, then a seeded scatter of small ones on the highlands. */
const TYCHO = moonProj([-11.4, -43.3]) as P, COPERNICUS = moonProj([-20, 9.6]) as P, KEPLER = moonProj([-38, 8.1]) as P;
const CRATERS = (() => {
  const r = rng("wa1-craters"), out: { x: number; y: number; s: number }[] = [];
  for (let i = 0; i < 150; i++) {
    const lo = (r() * 2 - 1) * 85, la = Math.asin(r() * 2 - 1) * 57.3;
    const p = moonProj([lo, la]);
    if (!p || geoDistance([lo, la], [0, 0]) > 1.45) continue;
    out.push({ x: p[0], y: p[1], s: 2 + r() * r() * 11 });
  }
  return out;
})();

/** Shallow water along every coast and the relief inside Australia (seeded), drawn once. */
const Defs: React.FC = () => (
  <defs>
    <radialGradient id="sea1" cx="40%" cy="40%" r="80%">
      <stop offset="0%" stopColor={SEA} /><stop offset="100%" stopColor={SEA_DEEP} />
    </radialGradient>
    <radialGradient id="aus1" gradientUnits="userSpaceOnUse" cx={CX - 40} cy={CY - 30} r={470}>
      <stop offset="0%" stopColor="#c65a32" /><stop offset="45%" stopColor="#d5793f" /><stop offset="78%" stopColor="#d9a35a" /><stop offset="100%" stopColor="#8fa957" />
    </radialGradient>
    <filter id="relief1" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.018" numOctaves={5} seed={11} result="n" />
      <feDiffuseLighting in="n" surfaceScale={6} diffuseConstant={1.1} lightingColor="#ffffff" result="lit"><feDistantLight azimuth={225} elevation={45} /></feDiffuseLighting>
      <feColorMatrix in="lit" type="matrix" values="0 0 0 0 0.3  0 0 0 0 0.12  0 0 0 0 0.05  -0.5 -0.5 -0.5 0 1.2" />
    </filter>
    <clipPath id="ausClip"><path d={AUS_D} /></clipPath>
    <clipPath id="moonClip"><circle cx={MX} cy={MY} r={MOON_R} /></clipPath>
    <radialGradient id="moonLit" gradientUnits="userSpaceOnUse" cx={MX - MOON_R * 0.35} cy={MY - MOON_R * 0.4} r={MOON_R * 1.45}>
      <stop offset="0%" stopColor="#fbf8f0" /><stop offset="55%" stopColor="#d9d4ca" /><stop offset="100%" stopColor="#8f8a84" />
    </radialGradient>
    <radialGradient id="limb" gradientUnits="userSpaceOnUse" cx={MX} cy={MY} r={MOON_R}>
      <stop offset="70%" stopColor="#2a2833" stopOpacity={0} /><stop offset="100%" stopColor="#2a2833" stopOpacity={0.35} />
    </radialGradient>
    <filter id="soft1" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation={5} /></filter>
    <filter id="shadow1" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation={14} /></filter>
  </defs>
);

const Moon: React.FC = () => (
  <g>
    {/* its shadow on the map below, light from the top left */}
    <circle cx={MX + 26} cy={MY + 34} r={MOON_R} fill="#0d1a2a" opacity={0.42} filter="url(#shadow1)" />
    <circle cx={MX} cy={MY} r={MOON_R} fill="url(#moonLit)" />
    <g clipPath="url(#moonClip)">
      <g filter="url(#soft1)" opacity={0.72}>{MARE_D.map((d, i) => <path key={i} d={d} fill="#75716f" />)}</g>
      {/* Tycho's and Copernicus's rays */}
      {Array.from({ length: 18 }, (_, i) => {
        const a = (i / 18) * Math.PI * 2 + 0.2, len = MOON_R * (0.35 + ((i * 37) % 11) / 22);
        return <line key={`t${i}`} x1={TYCHO[0]} y1={TYCHO[1]} x2={TYCHO[0] + Math.cos(a) * len} y2={TYCHO[1] + Math.sin(a) * len} stroke="#fffdf6" strokeWidth={3} opacity={0.22} strokeLinecap="round" />;
      })}
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i / 12) * Math.PI * 2, len = MOON_R * (0.12 + ((i * 29) % 7) / 40);
        return <line key={`k${i}`} x1={COPERNICUS[0]} y1={COPERNICUS[1]} x2={COPERNICUS[0] + Math.cos(a) * len} y2={COPERNICUS[1] + Math.sin(a) * len} stroke="#fffdf6" strokeWidth={2.4} opacity={0.2} strokeLinecap="round" />;
      })}
      {CRATERS.map((c, i) => (
        <g key={`r${i}`}>
          <circle cx={c.x + c.s * 0.18} cy={c.y + c.s * 0.22} r={c.s} fill="#6e6a68" opacity={0.35} />
          <circle cx={c.x} cy={c.y} r={c.s * 0.82} fill="#e9e5dc" opacity={0.45} />
        </g>
      ))}
      {[TYCHO, COPERNICUS, KEPLER].map((c, i) => (
        <g key={`b${i}`}>
          <circle cx={c[0]} cy={c[1]} r={[9, 8, 5][i]} fill="#fffdf4" opacity={0.85} />
          <circle cx={c[0] + 2} cy={c[1] + 2.5} r={[9, 8, 5][i]! * 0.55} fill="#8a8580" opacity={0.6} />
        </g>
      ))}
      <circle cx={MX} cy={MY} r={MOON_R} fill="url(#limb)" />
      {/* the continent faintly through the disc */}
      <path d={AUS_D} fill="#c8693a" opacity={0.12} />
      {/* Australia's coast running on under the Moon */}
      <path d={AUS_D} fill="none" stroke={INK} strokeWidth={7} opacity={0.35} strokeLinejoin="round" />
      <path d={AUS_D} fill="none" stroke="#fff3c4" strokeWidth={3.6} strokeDasharray="14 9" strokeLinejoin="round" />
    </g>
    <circle cx={MX} cy={MY} r={MOON_R} fill="none" stroke={INK} strokeWidth={5} />
  </g>
);

/** A dimension bar between x0 and x1 at height y, with dashed drops to the points it measures. */
const Bar: React.FC<{ x0: number; x1: number; y: number; from: [P, P]; color: string }> = ({ x0, x1, y, from, color }) => (
  <g>
    {from.map(([x, yy], i) => (
      <g key={i}>
        <line x1={x} y1={yy} x2={x} y2={y} stroke={INK} strokeWidth={6} opacity={0.5} strokeDasharray="10 8" />
        <line x1={x} y1={yy} x2={x} y2={y} stroke="#ffffff" strokeWidth={3} strokeDasharray="10 8" />
        <circle cx={x} cy={yy} r={9} fill={color} stroke={INK} strokeWidth={4} />
      </g>
    ))}
    <line x1={x0} y1={y} x2={x1} y2={y} stroke={INK} strokeWidth={16} strokeLinecap="round" />
    <line x1={x0} y1={y} x2={x1} y2={y} stroke={color} strokeWidth={8} strokeLinecap="round" />
    {[x0, x1].map((x, i) => <line key={i} x1={x} y1={y - 26} x2={x} y2={y + 26} stroke={INK} strokeWidth={7} strokeLinecap="round" />)}
    {[x0, x1].map((x, i) => <line key={`w${i}`} x1={x} y1={y - 22} x2={x} y2={y + 22} stroke={color} strokeWidth={3} strokeLinecap="round" />)}
  </g>
);

const MOON_BAR_Y = MY - MOON_R - 44;
const AUS_BAR_Y = 1172;
const MOON_COL = "#e9e4d8", AUS_COL = brand.accent;

const Art: React.FC = () => (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
    <Defs />
    <rect width={W} height={H} fill="url(#sea1)" />
    {/* shallow water rings round every coast */}
    {[30, 14].map((sw, i) => (
      <g key={sw} opacity={i ? 0.35 : 0.2}>
        {LAND.map((d, j) => <path key={j} d={d} fill="none" stroke="#9fe0e4" strokeWidth={sw} strokeLinejoin="round" />)}
        <path d={AUS_D} fill="none" stroke="#9fe0e4" strokeWidth={sw} strokeLinejoin="round" />
      </g>
    ))}
    <g transform="translate(6,8)" opacity={0.35}>
      {LAND.map((d, j) => <path key={j} d={d} fill={shade(SEA, -0.45)} />)}
      <path d={AUS_D} fill={shade(SEA, -0.45)} />
    </g>
    {LAND.map((d, j) => <path key={j} d={d} fill={OTHER} stroke={INK} strokeWidth={2.6} strokeLinejoin="round" />)}
    <path d={AUS_D} fill="url(#aus1)" />
    <g clipPath="url(#ausClip)" opacity={0.8}><rect width={W} height={H} filter="url(#relief1)" /></g>
    <path d={AUS_D} fill="none" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    <Moon />
    <Bar x0={MX - MOON_R} x1={MX + MOON_R} y={MOON_BAR_Y} from={[[MX - MOON_R, MY], [MX + MOON_R, MY]]} color={MOON_COL} />
    <Bar x0={SX} x1={BX} y={AUS_BAR_Y} from={[[SX, SY], [BX, BY]]} color={AUS_COL} />
  </svg>
);

const Label: React.FC<{ x: number; y: number; color: string; children: React.ReactNode }> = ({ x, y, color, children }) => (
  <div data-text style={{ position: "absolute", left: x, top: y, transform: "translate(-50%,-50%)", whiteSpace: "nowrap", background: color, color: INK, fontSize: 40, fontWeight: 800,
    lineHeight: 1.15, padding: "8px 22px", borderRadius: 14, border: `4px solid ${INK}`, boxShadow: "0 6px 18px rgba(0,0,0,.35)" }}>{children}</div>
);

const Post: React.FC = () => (
  <Slide kind={KIND} bg={SEA_DEEP} art={<Art />}>
    <Scrim top={250} color="14,40,70" />
    <Headline kind={KIND} y={44} size={78} accent={brand.accent}>Australia is <b>wider</b> than the Moon</Headline>
    <Label x={MX} y={MOON_BAR_Y} color={MOON_COL}>Moon: 3,475 km</Label>
    <Label x={(SX + BX) / 2} y={AUS_BAR_Y} color={AUS_COL}>Australia: almost 4,000 km</Label>
    <Foot kind={KIND} brand={brand} source="Sources: Geoscience Australia, NASA · Map: Natural Earth" />
  </Slide>
);

const item: SocialItem = { channel: "geography-maps-geopolitical-mysteries", kind: KIND, slides: [Post] };
export default item;
