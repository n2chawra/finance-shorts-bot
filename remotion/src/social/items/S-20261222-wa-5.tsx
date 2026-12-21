/**
 * S-20261222-wa-5 (Story, answer to S-20261222-wa-3): Sweden on a Mercator map at dusk, its neighbours dark, its sea
 * coast lit in gold and its archipelagos sparkling: Bohuslän and Gothenburg's on the west coast, Stockholm's, the
 * Östergötland and Småland skerries, Blekinge, the High Coast and Luleå's in the far north. Each sparkle is a point of
 * sea within a few km of Sweden's coast inside those archipelagos (seeded), a picture of "many islands", never a count.
 * Same question, same choices in the same order, Sweden marked; one line from Statistics Sweden (2013).
 */
import React from "react";
import { geoContains } from "d3-geo";
import { mesh } from "topojson-client";
import type { GeometryCollection, Topology } from "topojson-specification";
import world50 from "world-atlas/countries-50m.json";

import { BRANDS, Choices, Foot, Headline, Line, Slide, type SocialItem } from "../kit";
import { WorldMap, country, useMap } from "../../flat/map";
import { INK, rng } from "../../flat/kit";
import { OPTIONS, RIGHT } from "./art-20261222-wa";

const brand = BRANDS["geography-maps-geopolitical-mysteries"];
const KIND = "story" as const;
const W = 1080, H = 1920;

const SEA = "#0f2440", DIM = "#33495e", SWEDEN = "#f3e6c4", GOLD = "#ffd84a";
const NEIGHBOURS = ["Norway", "Finland", "Denmark", "Estonia", "Latvia", "Lithuania", "Russia", "Germany", "Poland", "Åland"];
const COLORS = Object.fromEntries([
  ["Sweden", { fill: SWEDEN, outline: INK, lift: 1 }],
  ...NEIGHBOURS.map((n) => [n, { fill: DIM, outline: "#0d1a2b" }]),
]);

type P = [number, number];
const TOPO = world50 as unknown as Topology<{ countries: GeometryCollection<{ name: string }> }>;
const nm = (g: unknown): string => (g as { properties: { name: string } }).properties.name;
/** Sweden's sea coast: the arcs of its outline that no other country shares */
const COAST = mesh(TOPO, TOPO.objects.countries, (a, b) => a === b && nm(a) === "Sweden");
const COAST_PTS: P[] = COAST.coordinates.flat() as P[];

/** The archipelagos, [lon0, lon1, lat0, lat1], and how far out (km) their islands reach. */
const ZONES: { box: [number, number, number, number]; km: number; n: number }[] = [
  { box: [10.6, 12.3, 57.3, 59.15], km: 14, n: 1300 },  // Bohuslän and the Gothenburg archipelago
  { box: [17.9, 19.7, 58.7, 60.4], km: 34, n: 1500 },   // Stockholm archipelago
  { box: [16.2, 17.2, 57.4, 58.75], km: 14, n: 700 },   // Östergötland and Småland skerries (St. Anna, Gryt, Tjust)
  { box: [14.4, 16.1, 55.95, 56.3], km: 9, n: 500 },    // Blekinge
  { box: [17.2, 19.6, 62.2, 63.6], km: 12, n: 600 },    // the High Coast
  { box: [21.0, 24.0, 64.9, 66.0], km: 22, n: 1000 },   // Luleå archipelago
  { box: [16.8, 21.5, 60.4, 64.9], km: 5, n: 500 },     // the rest of the Bothnian coast
];
const LAND = ["Sweden", "Norway", "Finland", "Denmark", "Åland", "Estonia"].map((n) => country(n, "50m")).filter((c): c is NonNullable<typeof c> => !!c);
const kmTo = (a: P, b: P) => Math.hypot((a[0] - b[0]) * 111.32 * Math.cos((a[1] * Math.PI) / 180), (a[1] - b[1]) * 110.6);
const SPARKS: { at: P; s: number }[] = (() => {
  const r = rng("wa5-isles"), out: { at: P; s: number }[] = [];
  for (const z of ZONES) {
    const [x0, x1, y0, y1] = z.box;
    const near = COAST_PTS.filter(([lo, la]) => lo > x0 - 1 && lo < x1 + 1 && la > y0 - 0.5 && la < y1 + 0.5);
    for (let i = 0; i < z.n; i++) {
      const at: P = [x0 + r() * (x1 - x0), y0 + r() * (y1 - y0)];
      const s = r();
      if (LAND.some((c) => geoContains(c, at))) continue;
      const d = Math.min(...near.map((p) => kmTo(at, p)));
      if (d > z.km * (0.35 + 0.65 * r())) continue;
      out.push({ at, s });
    }
  }
  return out;
})();

/** Sweden's two great lakes, Vänern and Vättern (rough outlines, [lon, lat]) */
const LAKES: P[][] = [
  [[12.33, 58.38], [12.6, 58.42], [12.9, 58.46], [13.16, 58.52], [13.45, 58.6], [13.83, 58.72], [14.0, 58.95], [14.12, 59.25], [13.85, 59.33], [13.5, 59.36],
    [13.2, 59.28], [13.05, 59.2], [12.97, 59.1], [12.87, 59.17], [12.65, 59.1], [12.45, 58.9], [12.38, 58.65], [12.33, 58.38]],
  [[14.16, 57.78], [14.3, 57.82], [14.47, 58.02], [14.65, 58.25], [14.85, 58.45], [15.05, 58.54], [14.95, 58.75], [14.9, 58.88], [14.75, 58.75], [14.55, 58.5],
    [14.3, 58.3], [14.18, 58.05], [14.1, 57.85], [14.16, 57.78]],
]
const SWE = country("Sweden", "50m")!;

/** relief inside Sweden: the mountains along the Norwegian border lit from the south-west */
const Relief: React.FC = () => {
  const { path } = useMap();
  return (
    <g data-probe="skip">
      <defs>
        <clipPath id="swe5"><path d={path(SWE) ?? undefined} transform="translate(0 -18)" /></clipPath>
        <filter id="relief5" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.02" numOctaves={5} seed={5} result="n" />
          <feDiffuseLighting in="n" surfaceScale={5} diffuseConstant={1.1} lightingColor="#ffffff" result="lit"><feDistantLight azimuth={225} elevation={48} /></feDiffuseLighting>
          <feColorMatrix in="lit" type="matrix" values="0 0 0 0 0.35  0 0 0 0 0.25  0 0 0 0 0.12  -0.5 -0.5 -0.5 0 1.15" />
        </filter>
      </defs>
      <g clipPath="url(#swe5)">
        <rect width={W} height={H} filter="url(#relief5)" opacity={0.55} />
        <g transform="translate(0 -18)">
          {LAKES.map((l, i) => <path key={i} d={path({ type: "Polygon", coordinates: [l.slice().reverse()] }) ?? undefined} fill="#3c6f96" stroke={INK} strokeWidth={2} strokeLinejoin="round" />)}
        </g>
      </g>
    </g>
  );
};

const Lit: React.FC = () => {
  const { path, proj } = useMap();
  const d = path(COAST) ?? undefined;
  return (
    <g data-probe="skip" transform="translate(0 -18)">
      <defs>
        <filter id="glow5" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation={9} /></filter>
        <filter id="glow5s" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation={3} /></filter>
      </defs>
      <path d={d} fill="none" stroke={GOLD} strokeWidth={22} opacity={0.35} filter="url(#glow5)" strokeLinejoin="round" />
      <g filter="url(#glow5)" opacity={0.7}>
        {SPARKS.map((p, i) => { const xy = proj(p.at); return xy ? <circle key={i} cx={xy[0]} cy={xy[1]} r={7 + p.s * 7} fill={GOLD} /> : null; })}
      </g>
      <path d={d} fill="none" stroke="#fff2b0" strokeWidth={5} strokeLinejoin="round" />
      {SPARKS.map((p, i) => {
        const xy = proj(p.at);
        return xy ? <circle key={`s${i}`} cx={xy[0]} cy={xy[1]} r={2.2 + p.s * 3} fill={p.s > 0.75 ? "#ffffff" : "#ffe98a"} stroke="#8a5a00" strokeWidth={0.8} /> : null;
      })}
    </g>
  );
};

/** a soft dusk light from the south-west over the sea */
const Sky: React.FC = () => (
  <g data-probe="skip">
    <defs>
      <radialGradient id="dusk5" cx="0%" cy="100%" r="90%">
        <stop offset="0%" stopColor="#e9935d" stopOpacity={0.35} /><stop offset="60%" stopColor="#e9935d" stopOpacity={0} />
      </radialGradient>
      <linearGradient id="top5" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#081424" stopOpacity={0.75} /><stop offset="100%" stopColor="#081424" stopOpacity={0} />
      </linearGradient>
    </defs>
    <rect width={W} height={H} fill="url(#dusk5)" />
    <rect width={W} height={460} fill="url(#top5)" />
  </g>
);

const Art: React.FC = () => (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
    <WorldMap w={W} h={H} kind="flat" center={[19.2, 61.75]} scale={2480} detail="50m" land={DIM} sea={SEA} border="#0d1a2b"
      only={["Sweden", ...NEIGHBOURS, "Belarus"]} colors={COLORS}>
      <Relief />
      <Lit />
    </WorldMap>
    <Sky />
  </svg>
);

const Story: React.FC = () => (
  <Slide kind={KIND} bg={SEA} art={<Art />}>
    <Headline kind={KIND} y={252} w={540} size={66} accent={brand.accent}>Which country has the <b>most islands?</b></Headline>
    <Choices kind={KIND} brand={brand} options={OPTIONS} right={RIGHT} x={610} y={760} w={420} size={40} />
    <Line kind={KIND} x={610} y={1150} w={420} size={40} bg="rgba(8,20,36,.78)"><b style={{ color: GOLD }}>267,570 islands</b> by its national count</Line>
    <Foot kind={KIND} brand={brand} source="Source: Statistics Sweden (SCB), 2013" />
  </Slide>
);

const item: SocialItem = { channel: "geography-maps-geopolitical-mysteries", kind: KIND, slides: [Story] };
export default item;
