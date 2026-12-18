/**
 * S-20261219-wa-3 (Story, quiz): "Which country spans the most time zones?" The world seen from above the North Pole
 * (azimuthal equal-area, down to the equator), cut into the 24 nominal time zones like the face of a clock, the zone
 * lines running on past the rim to the edges. The three choices, no mark (the answer is S-20261219-wa-5).
 */
import React from "react";

import { BRANDS, Choices, Foot, Headline, Scrim, Slide, type SocialItem } from "../kit";
import { WorldMap } from "../../flat/map";
import { INK } from "../../flat/kit";
import { ZoneStripes } from "./art-20261219-wa";

const brand = BRANDS["geography-maps-geopolitical-mysteries"];
const KIND = "story" as const;
const W = 1080, H = 1920;
const CX = 540, CY = 840, R = 520;
const LON0 = 10;   // this meridian points down: Europe and Africa at the bottom, the Pacific at the top

const Art: React.FC = () => {
  // a zone edge at longitude lo points, on the arctic map with lon0 down, at angle (lo - LON0) from "down", turning anticlockwise as lon grows east
  const ray = (lo: number, r0: number, r1: number) => {
    const a = ((lo - LON0) * Math.PI) / 180;
    const dx = Math.sin(a), dy = Math.cos(a);
    return { x1: CX + dx * r0, y1: CY + dy * r0, x2: CX + dx * r1, y2: CY + dy * r1 };
  };
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
      <defs>
        <radialGradient id="sky" cx="50%" cy="44%" r="70%">
          <stop offset="0%" stopColor="#1d3a63" /><stop offset="100%" stopColor="#0a1426" />
        </radialGradient>
        <clipPath id="disc"><circle cx={CX} cy={CY} r={R} /></clipPath>
      </defs>
      <rect width={W} height={H} fill="url(#sky)" />
      {/* the zones carry on past the rim as alternating wedges */}
      {Array.from({ length: 24 }, (_, i) => {
        const a0 = -187.5 + i * 15, a1 = a0 + 15;
        const p0 = ray(a0, R, 2000), p1 = ray(a1, R, 2000);
        return i % 2 ? <path key={i} d={`M${p0.x1} ${p0.y1} L${p0.x2} ${p0.y2} L${p1.x2} ${p1.y2} L${p1.x1} ${p1.y1} Z`} fill="#ffffff" opacity={0.05} /> : null;
      })}
      {Array.from({ length: 24 }, (_, i) => {
        const r = ray(-172.5 + i * 15, R + 14, 2000);
        return <line key={i} {...r} stroke="#8fb6e6" strokeWidth={2} strokeDasharray="10 10" opacity={0.35} />;
      })}
      <circle cx={CX + 10} cy={CY + 16} r={R + 6} fill="#000" opacity={0.4} />
      <g clipPath="url(#disc)"><g transform={`translate(0 ${CY - H / 2})`}>
        <WorldMap w={W} h={H} kind="arctic" lon0={LON0} clip={90} center={[0, 90]} scale={R / Math.SQRT2} land="#e9dcc1" sea="#6fb3d9" border={INK}>
          <ZoneStripes tint="#0d2547" o={0.22} line="#ffffff" lineO={0.6} lat0={0} lat1={89.5} />
        </WorldMap>
      </g></g>
      <circle cx={CX} cy={CY} r={R} fill="none" stroke={INK} strokeWidth={10} />
      <circle cx={CX} cy={CY} r={R + 12} fill="none" stroke={brand.accent} strokeWidth={6} />
      {/* a clock's ticks on the rim, one per zone edge */}
      {Array.from({ length: 24 }, (_, i) => <line key={`t${i}`} {...ray(-172.5 + i * 15, R + 4, R + 40)} stroke={brand.accent} strokeWidth={8} strokeLinecap="round" />)}
    </svg>
  );
};

const Story: React.FC = () => (
  <Slide kind={KIND} bg="#0a1426" art={<Art />}>
    <Scrim top={520} bottom={760} color="8,16,34" />
    <Headline kind={KIND} size={74} accent={brand.accent}>Which country spans the most <b>time zones?</b></Headline>
    <Choices kind={KIND} brand={brand} options={["Russia", "The USA", "France"]} size={46} y={1150} />
    <Foot kind={KIND} brand={brand} source="Map: Natural Earth · nominal zones" />
  </Slide>
);

const item: SocialItem = { channel: "geography-maps-geopolitical-mysteries", kind: KIND, slides: [Story] };
export default item;
