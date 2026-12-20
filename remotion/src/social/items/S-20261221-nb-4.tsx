/**
 * S-20261221-nb-4 (Story, fact): India's longest land border is with Bangladesh. India's official map at night light,
 * every land border India shares drawn as a thin bright line, the India-Bangladesh border traced as a red line (its glow
 * kept inside Bangladesh); the length (Ministry of Home Affairs, from the day file) on a sign whose stem lands on the line.
 */
import React, { useId } from "react";
import type { Feature, Geometry } from "geojson";

import { BRANDS, Callout, Foot, Headline, Scrim, Slide, type SocialItem } from "../kit";
import { BorderLine, IndiaMap, Neighbour, frameOf, indiaOutline } from "../../flat/india";
import { useMap } from "../../flat/map";
import { INK } from "../../flat/kit";
import data from "../../flat/data/india.json";

const brand = BRANDS["india-maps"];
const KIND = "story" as const;
const W = 1080, H = 1920;

const BORDER_KM = "4,096.7 किमी";
const OTHERS = ["China", "Pakistan", "Nepal", "Myanmar", "Bhutan", "Afghanistan"];
const RED = "#ff5a4a";
const BD = (data as unknown as { neighbours: Feature<Geometry, { name: string }>[] }).neighbours.find((n) => n.properties.name === "Bangladesh")!;

/** The India-Bangladesh border traced: Bangladesh's outline only where it runs along India's official outline, a soft
 * glow kept inside Bangladesh, then a crisp red line with a white dashed core that reads as a measured route. */
const TracedBorder: React.FC = () => {
  const { path } = useMap();
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const bd = path(BD) ?? "", india = path(indiaOutline()) ?? "";
  return (
    <g>
      <defs>
        <mask id={`b${uid}`}><path d={india} fill="none" stroke="#fff" strokeWidth={20} strokeLinejoin="round" /></mask>
        <clipPath id={`i${uid}`}><path d={bd} /></clipPath>
      </defs>
      <g mask={`url(#b${uid})`}>
        <g clipPath={`url(#i${uid})`}><path d={bd} fill="none" stroke={RED} strokeOpacity={0.5} strokeWidth={28} strokeLinejoin="round" /></g>
        <path d={bd} fill="none" stroke={INK} strokeWidth={12} strokeLinejoin="round" />
        <path d={bd} fill="none" stroke={RED} strokeWidth={8} strokeLinejoin="round" />
        <path d={bd} fill="none" stroke="#ffffff" strokeWidth={2.5} strokeDasharray="7 7" strokeLinejoin="round" />
      </g>
    </g>
  );
};

/** India framed across the width, a little below the middle (room for the headline above). */
const base = frameOf(["India"], W, 1110, 34);
const K = (base.scale * Math.PI) / 180;           // px a degree (equirectangular)
const FRAME = { center: [base.center[0], base.center[1] + 60 / K] as [number, number], scale: base.scale };
const at = (lon: number, lat: number): [number, number] => [W / 2 + (lon - FRAME.center[0]) * K, H / 2 - (lat - FRAME.center[1]) * K];

const Art: React.FC = () => (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
    <defs>
      <radialGradient id="night" cx="72%" cy="52%" r="70%">
        <stop offset="0" stopColor="#0b1724" stopOpacity={0} />
        <stop offset="1" stopColor="#050b12" stopOpacity={0.7} />
      </radialGradient>
    </defs>
    <IndiaMap w={W} h={H} frame={FRAME} dim={0.62} sheet="#efe4cb">
      <Neighbour name="Bangladesh" fill="#f6c3bb" />
      {OTHERS.map((n) => <BorderLine key={n} name={n} k={1} color="#9fe3ff" width={4} />)}
      <TracedBorder />
    </IndiaMap>
    <rect width={W} height={H} fill="url(#night)" />
  </svg>
);

/** The sign over Tibet, its stem on the traced line where it runs along Meghalaya. */
const POINT = at(91.24, 25.2);
const SIGN: [number, number] = [POINT[0] - 90, POINT[1] - 300];

const Story: React.FC = () => (
  <Slide kind={KIND} art={<Art />} bg="#0b1724">
    <Scrim top={560} />
    <Headline kind={KIND} size={74} accent={RED}>भारत की सबसे लंबी ज़मीनी सीमा <b>बांग्लादेश</b> से</Headline>
    <Callout kind={KIND} at={POINT} x={SIGN[0]} y={SIGN[1]} text={BORDER_KM} brand={brand} size={56} />
    <Foot kind={KIND} brand={brand} source="स्रोत: गृह मंत्रालय" />
  </Slide>
);

const item: SocialItem = { channel: "india-maps", kind: KIND, slides: [Story] };
export default item;
