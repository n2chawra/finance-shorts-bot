/**
 * S-20261221-nb-3 (Story, quiz): how many islands are there in Andaman and Nicobar? India's official map of the Bay of
 * Bengal at dusk, close on the island chain, lit in yellow and standing large down the
 * right side; the question on the open sea at mid-height on the left, three choices under it, none marked (the answer is S-20261221-nb-5).
 */
import React from "react";

import { BRANDS, Choices, Foot, Headline, Slide, type SocialItem } from "../kit";
import { IndiaMap, SeaRipples, stateShape } from "../../flat/india";
import { useMap } from "../../flat/map";
import { INK } from "../../flat/kit";

const brand = BRANDS["india-maps"];
const KIND = "story" as const;
const W = 1080, H = 1920;
const AN = "Andaman and Nicobar";
const CHOICES = ["36", "336", "836"];

/** 180 px a degree: the chain stands down the right two-fifths, North Andaman at y ≈ 200, Great Nicobar above the foot (y ≈ 1460). */
const PX_DEG = 180;
const FRAME = { center: [91.48, 9.48] as [number, number], scale: (PX_DEG * 180) / Math.PI };

/** The chain: a soft glow round every island, then the islands in yellow, inked. */
const Islands: React.FC = () => {
  const { path } = useMap();
  const d = path(stateShape(AN)!) ?? "";
  return (
    <g>
      <path d={d} fill="none" stroke={brand.accent} strokeOpacity={0.2} strokeWidth={40} strokeLinejoin="round" />
      <path d={d} fill="none" stroke={brand.accent} strokeOpacity={0.35} strokeWidth={16} strokeLinejoin="round" />
      <path d={d} fill={INK} opacity={0.45} transform="translate(4 6)" />
      <path d={d} fill={brand.accent} stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
    </g>
  );
};

const Art: React.FC = () => (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
    <defs>
      <linearGradient id="dusk" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#ff8a5c" stopOpacity={0.26} />
        <stop offset="0.45" stopColor="#7a4d8c" stopOpacity={0.14} />
        <stop offset="1" stopColor="#0a1426" stopOpacity={0.55} />
      </linearGradient>
    </defs>
    <IndiaMap w={W} h={H} frame={FRAME} dim={0.45} sheet="#f5ead2">
      <SeaRipples t={0} gap={92} />
      <Islands />
    </IndiaMap>
    <rect width={W} height={H} fill="url(#dusk)" />
  </svg>
);

const Story: React.FC = () => (
  <Slide kind={KIND} art={<Art />} bg="#0b1724">
    <Headline kind={KIND} x={70} y={560} w={560} size={84} accent={brand.accent}><b>अंडमान और निकोबार</b> में कितने द्वीप हैं?</Headline>
    <Choices kind={KIND} brand={brand} options={CHOICES} x={70} y={1000} w={520} size={64} />
    <Foot kind={KIND} brand={brand} source="स्रोत: अंडमान-निकोबार प्रशासन, आर्थिक एवं सांख्यिकी निदेशालय" />
  </Slide>
);

const item: SocialItem = { channel: "india-maps", kind: KIND, slides: [Story] };
export default item;
