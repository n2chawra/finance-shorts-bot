/**
 * S-20261221-nb-5 (Story, answer to S-20261221-nb-3): the same question and choices, 836 marked right, with one line
 * why (A&N Directorate of Economics & Statistics, from the day file). Its own picture: close in on the island chain in
 * bright midday light, the chain standing down the left side as large as the Story allows, question, choices and why in one column on the right.
 */
import React from "react";

import { BRANDS, Choices, Foot, Headline, Line, Scrim, Slide, type SocialItem } from "../kit";
import { IndiaMap, SeaRipples, stateShape } from "../../flat/india";
import { useMap } from "../../flat/map";
import { INK } from "../../flat/kit";

const brand = BRANDS["india-maps"];
const KIND = "story" as const;
const W = 1080, H = 1920;
const AN = "Andaman and Nicobar";
const CHOICES = ["36", "336", "836"];
const RIGHT = CHOICES.indexOf("836");

/** 170 px a degree: the chain down the left side, North Andaman at the top of the safe area, Great Nicobar at its foot. */
const PX_DEG = 170;
const FRAME = { center: [94.59, 9.76] as [number, number], scale: (PX_DEG * 180) / Math.PI };

/** The islands as green land on a pale shoal, each one ringed by surf. */
const Islands: React.FC = () => {
  const { path } = useMap();
  const d = path(stateShape(AN)!) ?? "";
  return (
    <g>
      <path d={d} fill="#bff3ec" stroke="#bff3ec" strokeOpacity={0.55} strokeWidth={30} strokeLinejoin="round" />
      <path d={d} fill="none" stroke="#ffffff" strokeOpacity={0.9} strokeWidth={7} strokeLinejoin="round" />
      <path d={d} fill={INK} opacity={0.35} transform="translate(5 8)" />
      <path d={d} fill="#3fae6a" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
    </g>
  );
};

const Art: React.FC = () => (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
    <defs>
      <radialGradient id="noon" cx="85%" cy="8%" r="95%">
        <stop offset="0" stopColor="#fff6c8" stopOpacity={0.55} />
        <stop offset="0.4" stopColor="#5fd4d8" stopOpacity={0.28} />
        <stop offset="1" stopColor="#1b6f8f" stopOpacity={0.3} />
      </radialGradient>
    </defs>
    <IndiaMap w={W} h={H} frame={FRAME} dim={0.35} sheet="#f5ead2">
      <rect x={-W} y={-H} width={W * 3} height={H * 3} fill="#1d8fb0" opacity={0.45} />
      <SeaRipples t={0} gap={88} />
      <Islands />
    </IndiaMap>
    <rect width={W} height={H} fill="url(#noon)" />
  </svg>
);

const Story: React.FC = () => (
  <Slide kind={KIND} art={<Art />} bg="#1b6f8f">
    <Scrim top={250} />
    <Headline kind={KIND} x={530} y={280} w={490} size={64} accent={brand.accent}><b>अंडमान और निकोबार</b> में कितने द्वीप हैं?</Headline>
    <Choices kind={KIND} brand={brand} options={CHOICES} right={RIGHT} x={500} y={620} w={510} size={60} />
    <Line kind={KIND} x={500} y={1080} w={520} size={40} color={INK} bg={brand.paper} weight={700}>836 द्वीप, टापू और चट्टानें;<br />लोग सिर्फ़ <b>31</b> पर रहते हैं</Line>
    <Foot kind={KIND} brand={brand} source="स्रोत: अंडमान-निकोबार प्रशासन, आर्थिक एवं सांख्यिकी निदेशालय" />
  </Slide>
);

const item: SocialItem = { channel: "india-maps", kind: KIND, slides: [Story] };
export default item;
