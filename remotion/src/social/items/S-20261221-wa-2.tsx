/**
 * S-20261221-wa-2 (post, map_puzzle): "Only 2 countries are doubly landlocked. Find them." Europe, Asia and the top of
 * Africa on a globe seen from space over the Middle East, the sea and the Caspian (an enclosed lake: plain water, no
 * coast of its own) clear, every landlocked country shaded in ONE colour (the Caspian's shores counted as landlocked),
 * no names and no mark of the answer. A magnifier card of central Europe makes the microstates findable: every small
 * country in it gets the same small dot (shaded when landlocked, plain when it has a coast), none picked out.
 * India only as India's official outline (flat/india.tsx). Disputed areas in frame that the data gives to one side
 * (Crimea, Abyei, the Ilemi Triangle) are drawn neutral: dashed edge, hatched where the claimants differ.
 */
import React from "react";
import { geoOrthographic } from "d3-geo";
import type { Feature, Polygon } from "geojson";

import { BRANDS, Foot, Headline, Scrim, Slide, type SocialItem } from "../kit";
import { mesh } from "topojson-client";
import type { GeometryCollection, Topology } from "topojson-specification";
import world50 from "world-atlas/countries-50m.json";

import { WorldMap, country, useAt, useMap } from "../../flat/map";
import { IndiaOutline } from "../../flat/india";
import { disputedArea } from "../../flat/claims";
import { INK, rng, shade } from "../../flat/kit";

const brand = BRANDS["geography-maps-geopolitical-mysteries"];
const KIND = "post" as const;
const W = 1080, H = 1350;

const LAND = "#f2ead6", SEA = "#3d8dbf", SHADE = "#e4573c", LAKE = "#8fd0c4";

/** Every landlocked country of Europe, Asia and Africa (Natural Earth names), the Caspian counted as a lake. */
const LANDLOCKED = [
  // Europe
  "Andorra", "Austria", "Belarus", "Czechia", "Hungary", "Kosovo", "Liechtenstein", "Luxembourg", "Moldova", "Macedonia",
  "San Marino", "Serbia", "Slovakia", "Switzerland", "Vatican",
  // Asia
  "Afghanistan", "Armenia", "Azerbaijan", "Bhutan", "Kazakhstan", "Kyrgyzstan", "Laos", "Mongolia", "Nepal", "Tajikistan",
  "Turkmenistan", "Uzbekistan",
  // Africa
  "Mali", "Niger", "Chad", "Burkina Faso", "Central African Rep.", "S. Sudan", "Ethiopia", "Uganda", "Rwanda", "Burundi",
  "Zambia", "Malawi", "Zimbabwe", "Botswana", "Lesotho", "eSwatini",
];
const COLORS = Object.fromEntries(LANDLOCKED.map((n) => [n, { fill: SHADE, outline: INK }]));

/** The globe: the face toward us and its radius; its middle at (W/2, GLOBE_H/2). */
const FACE: [number, number] = [60, 34];
const R = 720, GLOBE_H = 1040;
const globe = geoOrthographic().rotate([-FACE[0], -FACE[1], 0]).clipAngle(90).scale(R).translate([W / 2, GLOBE_H / 2]);

/** The magnified box of central Europe, [lon, lat]. */
const BOX = { lon: [-1, 22] as [number, number], lat: [40.6, 51.4] as [number, number] };
const boxRing = (): Feature<Polygon> => {
  const r: [number, number][] = [];
  for (let lo = BOX.lon[0]; lo <= BOX.lon[1]; lo += 1) r.push([lo, BOX.lat[0]]);
  for (let la = BOX.lat[0]; la <= BOX.lat[1]; la += 0.5) r.push([BOX.lon[1], la]);
  for (let lo = BOX.lon[1]; lo >= BOX.lon[0]; lo -= 1) r.push([lo, BOX.lat[1]]);
  for (let la = BOX.lat[1]; la >= BOX.lat[0]; la -= 0.5) r.push([BOX.lon[0], la]);
  r.push(r[0]!);
  // wound clockwise as d3 wants for a small ring
  return { type: "Feature", properties: {}, geometry: { type: "Polygon", coordinates: [r.slice().reverse()] } };
};

/** The magnifier card: where it sits, and its map's Mercator fitted to the box. */
const CARD = { x: 40, y: 676, w: 452, h: 338 };
const PAD = 12;
const IW = CARD.w - 2 * PAD, IH = CARD.h - 2 * PAD;

/** Small countries drawn as a dot of one size (an atlas's usual way), shaded when landlocked. */
const MICRO: { name: string; at: [number, number]; locked: boolean }[] = [
  { name: "Andorra", at: [1.55, 42.55], locked: true },
  { name: "Liechtenstein", at: [9.55, 47.15], locked: true },
  { name: "San Marino", at: [12.46, 43.94], locked: true },
  { name: "Vatican", at: [12.45, 41.9], locked: true },
  { name: "Monaco", at: [7.42, 43.74], locked: false },
];

const Dots: React.FC = () => {
  const at = useAt();
  return (
    <g>
      {MICRO.map((m) => {
        const p = at(m.at);
        if (!p) return null;
        return (
          <g key={m.name}>
            <circle cx={p[0] + 1.5} cy={p[1] + 2} r={12} fill={INK} opacity={0.35} />
            <circle cx={p[0]} cy={p[1]} r={12.5} fill="#fffdf6" stroke={INK} strokeWidth={2} />
            <circle cx={p[0]} cy={p[1]} r={8} fill={m.locked ? SHADE : LAND} stroke={INK} strokeWidth={2.6} />
          </g>
        );
      })}
    </g>
  );
};


/** Borders between two shaded countries: a cream core over the ink, so they read on red; the Kosovo–Serbia line dashed
 * (Kosovo's status is disputed), the same way everywhere. */
const TOPO = world50 as unknown as Topology<{ countries: GeometryCollection<{ name: string }> }>;
const LOCKED = new Set(LANDLOCKED);
const nm = (g: unknown): string => (g as { properties: { name: string } }).properties.name;
const isKS = (a: string, b: string) => (a === "Kosovo" && b === "Serbia") || (a === "Serbia" && b === "Kosovo");
const INNER = mesh(TOPO, TOPO.objects.countries, (a, b) => a !== b && LOCKED.has(nm(a)) && LOCKED.has(nm(b)) && !isKS(nm(a), nm(b)));
const KOSOVO = mesh(TOPO, TOPO.objects.countries, (a, b) => isKS(nm(a), nm(b)));
const Borders: React.FC<{ core?: number }> = ({ core = 1.6 }) => {
  const { path } = useMap();
  return (
    <g>
      <path d={path(INNER) ?? undefined} fill="none" stroke={LAND} strokeWidth={core} strokeLinejoin="round" opacity={0.9} />
      <path d={path(KOSOVO) ?? undefined} fill="none" stroke={SHADE} strokeWidth={6} strokeLinecap="round" />
      <path d={path(KOSOVO) ?? undefined} fill="none" stroke={INK} strokeWidth={2.4} strokeDasharray="5 4" />
    </g>
  );
};

/** The Caspian as a lake: its own water tone, drawn under the countries round it, which are drawn again over it. */
const CASPIAN_BOX: Feature<Polygon> = { type: "Feature", properties: {}, geometry: { type: "Polygon", coordinates: [[[46, 36], [46, 47.8], [55.6, 47.8], [55.6, 36], [46, 36]] as [number, number][]] } };
const ROUND = ["Russia", "Kazakhstan", "Turkmenistan", "Iran", "Azerbaijan", "Georgia", "Armenia", "Uzbekistan"];
const Caspian: React.FC = () => {
  const { path } = useMap();
  const box = path(CASPIAN_BOX) ?? undefined;
  const shapes = ROUND.map((n) => path(country(n, "50m")!) ?? undefined);
  return (
    <g>
      <defs>
        {/* water only: the box less the land round it (and the coast's ink line) */}
        <mask id="casp" maskUnits="userSpaceOnUse" x={0} y={0} width={W} height={H}>
          <path d={box} fill="#ffffff" />
          {shapes.map((d, i) => <path key={i} d={d} fill="#000000" stroke="#000000" strokeWidth={2.4} />)}
        </mask>
      </defs>
      <g mask="url(#casp)">
        <path d={box} fill={LAKE} />
        <g transform="translate(6,8)" opacity={0.35}>{shapes.map((d, i) => <path key={i} d={d} fill={shade(LAKE, -0.45)} />)}</g>
      </g>
    </g>
  );
};

/** Disputed areas the data gives to one side, drawn neutral: a dashed edge; hatched in both tones where one claimant is
 * landlocked and the other is not. */
const NEUTRAL: { id: string; hatch: boolean }[] = [{ id: "B89", hatch: false }, { id: "B13", hatch: true }, { id: "B17", hatch: true }];
const Disputed: React.FC<{ width?: number }> = ({ width = 1.6 }) => {
  const { path } = useMap();
  return (
    <g>
      <defs>
        <pattern id="dsp" width={7} height={7} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width={7} height={7} fill={LAND} /><rect width={3.5} height={7} fill={SHADE} />
        </pattern>
      </defs>
      {NEUTRAL.map(({ id, hatch }) => {
        const f = disputedArea(id);
        const d = f ? path(f) ?? undefined : undefined;
        if (!d) return null;
        return (
          <g key={id}>
            <path d={d} fill={hatch ? "url(#dsp)" : LAND} />
            <path d={d} fill="none" stroke={INK} strokeWidth={width} strokeDasharray="3 3" />
          </g>
        );
      })}
    </g>
  );
};

/** The box on the globe. */
const BoxOnGlobe: React.FC = () => {
  const { path } = useMap();
  const d = path(boxRing()) ?? undefined;
  return (
    <g>
      <path d={d} fill="none" stroke={INK} strokeWidth={7} opacity={0.5} strokeLinejoin="round" />
      <path d={d} fill="none" stroke="#ffffff" strokeWidth={3.2} strokeLinejoin="round" />
    </g>
  );
};

const Stars: React.FC = () => {
  const r = rng("wa-2-stars");
  return (
    <g>
      {Array.from({ length: 160 }, (_, i) => {
        const x = r() * W, y = r() * H, s = r();
        return <circle key={i} cx={x} cy={y} r={0.6 + s * 1.8} fill="#ffffff" opacity={0.25 + s * 0.6} />;
      })}
    </g>
  );
};

const Art: React.FC = () => {
  // the box's corners on the globe, for the two lines to the card
  const c0 = globe([BOX.lon[0], BOX.lat[0]])!, c1 = globe([BOX.lon[1], BOX.lat[0]])!;
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
      <defs>
        <radialGradient id="space" cx="30%" cy="20%" r="95%">
          <stop offset="0%" stopColor="#1b2b4d" /><stop offset="60%" stopColor="#0c1429" /><stop offset="100%" stopColor="#060a16" />
        </radialGradient>
        <radialGradient id="dawn" cx="100%" cy="70%" r="70%">
          <stop offset="0%" stopColor="#ffb36b" stopOpacity={0.35} /><stop offset="100%" stopColor="#ffb36b" stopOpacity={0} />
        </radialGradient>
        <clipPath id="card"><rect x={PAD} y={PAD} width={IW} height={IH} rx={14} /></clipPath>
      </defs>
      <rect width={W} height={H} fill="url(#space)" />
      <Stars />
      <rect width={W} height={H} fill="url(#dawn)" />
      <WorldMap w={W} h={GLOBE_H} kind="globe" center={FACE} scale={R} detail="50m" land={LAND} sea={SEA} border={INK}
        colors={COLORS} hide={["India", "Siachen Glacier"]}>
        <Caspian />
        <IndiaOutline sheet={LAND} lines={false} />
        <Borders />
        <Disputed />
        <BoxOnGlobe />
      </WorldMap>
      {/* lines from the box to the card */}
      <g stroke="#ffffff" strokeWidth={3} opacity={0.85}>
        <line x1={c0[0]} y1={c0[1]} x2={CARD.x + 20} y2={CARD.y} />
        <line x1={c1[0]} y1={c1[1]} x2={CARD.x + CARD.w - 20} y2={CARD.y} />
      </g>
      <g transform={`translate(${CARD.x} ${CARD.y})`}>
        <rect x={8} y={12} width={CARD.w} height={CARD.h} rx={22} fill="#000" opacity={0.45} />
        <rect width={CARD.w} height={CARD.h} rx={22} fill="#ffffff" stroke={INK} strokeWidth={5} />
        <g clipPath="url(#card)">
          <svg x={PAD} y={PAD} width={IW} height={IH} viewBox={`0 0 ${IW} ${IH}`}>
            <WorldMap w={IW} h={IH} kind="flat" center={[(BOX.lon[0] + BOX.lon[1]) / 2, 46.15]} scale={IW / (((BOX.lon[1] - BOX.lon[0]) * Math.PI) / 180)}
              detail="50m" land={LAND} sea={SEA} border={INK} colors={COLORS}>
              <Borders core={2.2} />
              <Dots />
            </WorldMap>
          </svg>
        </g>
        <rect x={PAD} y={PAD} width={IW} height={IH} rx={14} fill="none" stroke={INK} strokeWidth={3} />
      </g>
    </svg>
  );
};

const Row: React.FC<{ color: string; children: React.ReactNode }> = ({ color, children }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
    <span style={{ flex: "none", width: 44, height: 44, borderRadius: 10, background: color, border: `4px solid ${INK}`, boxShadow: "0 3px 10px rgba(0,0,0,.4)" }} />
    <span data-text style={{ fontSize: 36, fontWeight: 700, color: "#ffffff", textShadow: "0 2px 10px rgba(0,0,0,.7)", lineHeight: 1.12, maxWidth: 420 }}>{children}</span>
  </div>
);
const Key: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <div style={{ position: "absolute", left: x, top: y, display: "flex", flexDirection: "column", gap: 12, padding: "12px 24px 12px 18px", borderRadius: 18, background: "rgba(8,20,40,.6)" }}>
    <Row color={SHADE}>Shaded:<br />landlocked countries</Row>
    <Row color={LAKE}>Caspian Sea<br />counted as a lake</Row>
  </div>
);

const Post: React.FC = () => (
  <Slide kind={KIND} bg="#0c1429" art={<Art />}>
    <Scrim bottom={330} color="6,10,22" />
    <Key x={540} y={832} />
    <Headline kind={KIND} y={1052} size={62} accent={brand.accent}>Only 2 countries are <b>doubly landlocked.</b> Find them.</Headline>
    <div data-text style={{ position: "absolute", left: 60, top: 1210, width: 960, fontSize: 38, fontWeight: 600, lineHeight: 1.2, color: "#ffffff", opacity: 0.92, textShadow: "0 2px 10px rgba(0,0,0,.7)" }}>Doubly = every neighbour landlocked too</div>
    <Foot kind={KIND} brand={brand} source="Source: Guinness World Records · Map: Natural Earth" />
  </Slide>
);

const item: SocialItem = { channel: "geography-maps-geopolitical-mysteries", kind: KIND, slides: [Post] };
export default item;
