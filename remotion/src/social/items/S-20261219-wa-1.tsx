/**
 * S-20261219-wa-1 (post, size_map): Africa with today's borders (Natural Earth, as controlled); the 17 countries that
 * became independent in 1960 (UN Africa Renewal; list copied from the day file) lit, each its own colour, the rest of
 * Africa muted grey, the world beyond darker still. Somaliland is drawn as Natural Earth draws it, its own outline,
 * in Somalia's colour: the whole territory became independent in 1960, and its own line stays. Western Sahara stays
 * muted with its own outline.
 */
import React from "react";

import { BRANDS, Foot, Headline, Scrim, Slide, type SocialItem } from "../kit";
import { WorldMap, type Fill } from "../../flat/map";
import { INK } from "../../flat/kit";

const brand = BRANDS["geography-maps-geopolitical-mysteries"];
const KIND = "post" as const;
const W = 1080, H = 1350;

/** The 17, in the day file's order, Natural Earth names. */
const LIT = ["Cameroon", "Togo", "Madagascar", "Dem. Rep. Congo", "Somalia", "Benin", "Niger", "Burkina Faso", "Côte d'Ivoire", "Chad",
  "Central African Rep.", "Congo", "Gabon", "Senegal", "Mali", "Nigeria", "Mauritania"];
/** Bright, neighbours told apart. */
const COLOR: Record<string, string> = {
  Mauritania: "#ffb703", Senegal: "#2ec4b6", Mali: "#ef476f", "Burkina Faso": "#06d6a0", "Côte d'Ivoire": "#ff8c42", Niger: "#4cc9f0",
  Togo: "#f72585", Benin: "#ffd166", Nigeria: "#7bd389", Chad: "#ff6b6b", Cameroon: "#ffd23f", "Central African Rep.": "#3dd6d0",
  Gabon: "#ff9f1c", Congo: "#c77dff", "Dem. Rep. Congo": "#ffcf56", Somalia: "#5ec8ff", Madagascar: "#ff7aa2",
};
const REST = ["Morocco", "W. Sahara", "Algeria", "Tunisia", "Libya", "Egypt", "Sudan", "S. Sudan", "Eritrea", "Ethiopia", "Djibouti", "Kenya",
  "Uganda", "Rwanda", "Burundi", "Tanzania", "Mozambique", "Malawi", "Zambia", "Zimbabwe", "Botswana", "Namibia", "South Africa", "Lesotho",
  "eSwatini", "Angola", "Eq. Guinea", "São Tomé and Principe", "Ghana", "Liberia", "Sierra Leone", "Guinea", "Guinea-Bissau", "Gambia",
  "Cabo Verde", "Comoros", "Mauritius", "Seychelles"];

const colors: Record<string, Fill> = {
  ...Object.fromEntries(REST.map((n) => [n, { fill: "#9a968e", outline: "#4b4a52" }])),
  ...Object.fromEntries(LIT.map((n) => [n, { fill: COLOR[n]!, outline: INK, lift: 0.35 }])),
  Somaliland: { fill: COLOR.Somalia!, outline: INK, lift: 0.35 },
};

const MAP_TOP = 175;
const Art: React.FC = () => (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
    <rect width={W} height={H} fill="#16324a" />
    <g transform={`translate(0 ${MAP_TOP})`}>
      <WorldMap w={W} h={H - MAP_TOP} kind="world" detail="50m" pad={36} fit={["Morocco", "Tunisia", "Egypt", "Somalia", "South Africa", "Senegal", "Madagascar"]}
        land="#3d4a5c" sea="#16324a" border="#16324a" colors={colors} />
    </g>
  </svg>
);

const Legend: React.FC = () => (
  <div style={{ position: "absolute", left: 60, top: 930, width: 300, display: "flex", flexDirection: "column", gap: 18, background: "rgba(10,24,38,.82)", padding: "22px 24px", borderRadius: 22, boxShadow: "0 10px 30px rgba(0,0,0,.4)" }}>
    <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
      <svg width={60} height={44} style={{ flex: "none" }}>
        {["#ffb703", "#ef476f", "#2ec4b6", "#4cc9f0"].map((c, i) => <rect key={c} x={i * 15} y={0} width={15} height={44} fill={c} />)}
        <rect x={1.5} y={1.5} width={57} height={41} fill="none" stroke={INK} strokeWidth={3} />
      </svg>
      <span data-text style={{ fontSize: 36, fontWeight: 800, color: "#ffffff", lineHeight: 1.15 }}>Independent in 1960</span>
    </div>
    <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
      <svg width={60} height={44} style={{ flex: "none" }}><rect x={1.5} y={1.5} width={57} height={41} fill="#9a968e" stroke={INK} strokeWidth={3} /></svg>
      <span data-text style={{ fontSize: 36, fontWeight: 700, color: "#d9dde3", lineHeight: 1.15 }}>The rest</span>
    </div>
  </div>
);

const Post: React.FC = () => (
  <Slide kind={KIND} bg="#16324a" art={<Art />}>
    <Scrim top={300} color="12,26,40" />
    <Headline kind={KIND} size={70} accent={brand.accent}><b>1960:</b> 17 African countries became independent in one year</Headline>
    <Legend />
    <Foot kind={KIND} brand={brand} source="Data: UN Africa Renewal · borders: Natural Earth" />
  </Slide>
);

const item: SocialItem = { channel: "geography-maps-geopolitical-mysteries", kind: KIND, slides: [Post] };
export default item;
