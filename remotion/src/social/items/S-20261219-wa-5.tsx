/**
 * S-20261219-wa-5 (Story, answer to S-20261219-wa-3): the world as one wide strip (Natural Earth projection, centred
 * on 10°E so New Caledonia and Wallis and Futuna sit together on the right), striped by the nominal time zones, every
 * country dimmed but France and its overseas lands, each ringed and flying a small tricolour: French Polynesia, Clipperton,
 * the Antilles, Saint Pierre and Miquelon, French Guiana, mainland France, Mayotte, Réunion, the Kerguelen, New
 * Caledonia, Wallis and Futuna. Same question, same choices, France marked; one line of why (Guinness World Records).
 */
import React from "react";

import { BRANDS, Choices, Foot, Headline, Line, Slide, type SocialItem } from "../kit";
import { WorldMap, useAt, type Fill } from "../../flat/map";
import { FlagArt } from "../../flat/flags";
import { INK } from "../../flat/kit";
import { ZoneStripes } from "./art-20261219-wa";

const brand = BRANDS["geography-maps-geopolitical-mysteries"];
const KIND = "story" as const;
const W = 1080, H = 1920;
const MAP_Y = 430, MAP_H = 600;

const FRENCH = ["France", "Fr. Polynesia", "New Caledonia", "Wallis and Futuna Is.", "St. Pierre and Miquelon", "St-Barthélemy", "St-Martin", "Fr. S. Antarctic Lands"];
const LIT = "#ffd84a";
/** Where France has land, [lon, lat]: a ring and a little flag on each. */
const PLACES: [number, number][] = [
  [-149.5, -17.6],  // French Polynesia (Tahiti)
  [-109.2, 10.3],   // Clipperton
  [-61.4, 15.9],    // Guadeloupe and Martinique
  [-56.3, 46.9],    // Saint Pierre and Miquelon
  [-53.1, 3.9],     // French Guiana
  [2.4, 46.6],      // mainland France
  [45.1, -12.8],    // Mayotte
  [55.5, -21.1],    // Réunion
  [69.5, -49.3],    // Kerguelen
  [165.6, -21.3],   // New Caledonia
  [-176.2, -13.3],  // Wallis and Futuna
];

const Pins: React.FC = () => {
  const at = useAt();
  return (
    <g>
      {PLACES.map((p, i) => {
        const xy = at(p);
        if (!xy) return null;
        const [x, y] = xy, left = x > 960;   // near the right edge the flag flies to the left of its pole
        const fx = left ? x - 44 : x + 2;
        return (
          <g key={i}>
            <circle cx={x} cy={y} r={22} fill={LIT} opacity={0.25} />
            <circle cx={x} cy={y} r={15} fill="none" stroke={LIT} strokeWidth={5} />
            <circle cx={x} cy={y} r={5} fill={LIT} stroke={INK} strokeWidth={2} />
            <line x1={x} y1={y - 15} x2={x} y2={y - 62} stroke={INK} strokeWidth={4} />
            <rect x={fx} y={y - 62} width={42} height={28} fill="#000" opacity={0.3} transform="translate(3 3)" />
            <FlagArt name="France" x={fx} y={y - 62} w={42} h={28} wave={false} />
            <rect x={fx} y={y - 62} width={42} height={28} fill="none" stroke={INK} strokeWidth={2.5} />
          </g>
        );
      })}
    </g>
  );
};

const colors: Record<string, Fill> = Object.fromEntries(FRENCH.map((n) => [n, { fill: LIT, outline: INK }]));

const Art: React.FC = () => (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
    <defs>
      <linearGradient id="bg5" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#0d1f3a" /><stop offset="100%" stopColor="#081326" />
      </linearGradient>
    </defs>
    <rect width={W} height={H} fill="url(#bg5)" />
    {/* the zone columns carry on above and below the map */}
    {Array.from({ length: 24 }, (_, i) => i % 2 ? <rect key={i} x={-90 + i * 52} y={0} width={52} height={H} fill="#ffffff" opacity={0.035} /> : null)}
    <svg x={0} y={MAP_Y} width={W} height={MAP_H} viewBox={`0 0 ${W} ${MAP_H}`}>
      <WorldMap w={W} h={MAP_H} kind="world" lon0={10} center={[10, 4]} scale={192} detail="50m" land="#5c6878" sea="#2c5f86" border="#2c3a4c" colors={colors}>
        <ZoneStripes tint="#06122a" o={0.3} line="#cfe3ff" lineO={0.4} lat0={-85} lat1={85} />
        <Pins />
      </WorldMap>
    </svg>
    <rect x={0} y={MAP_Y} width={W} height={4} fill={LIT} opacity={0.6} />
    <rect x={0} y={MAP_Y + MAP_H - 4} width={W} height={4} fill={LIT} opacity={0.6} />
  </svg>
);

const Story: React.FC = () => (
  <Slide kind={KIND} bg="#0d1f3a" art={<Art />}>
    <Headline kind={KIND} size={64} accent={brand.accent}>Which country spans the most <b>time zones?</b></Headline>
    <Line kind={KIND} y={1046} size={40}>France: 12 time zones, thanks to its overseas territories.</Line>
    <Choices kind={KIND} brand={brand} options={["Russia", "The USA", "France"]} right={2} size={44} y={1170} />
    <Foot kind={KIND} brand={brand} source="Source: Guinness World Records" />
  </Slide>
);

const item: SocialItem = { channel: "geography-maps-geopolitical-mysteries", kind: KIND, slides: [Story] };
export default item;
