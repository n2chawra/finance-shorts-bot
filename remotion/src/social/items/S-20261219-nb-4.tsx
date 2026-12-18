/**
 * S-20261219-nb-4 (Story, fact): India's eight neighbours other than China, packed together at India's own scale,
 * still smaller than India. Every shape is laid equal-area about its own middle at one scale (px per km), so areas
 * compare truly; India is only the official outline (flat/india.tsx). The share is computed here from the day
 * file's CIA World Factbook areas.
 */
import React from "react";
import { geoAzimuthalEqualArea, geoCentroid, geoPath } from "d3-geo";
import type { Feature, Geometry } from "geojson";

import { BRANDS, Callout, Foot, Headline, Line, Slide, type SocialItem } from "../kit";
import { indiaOutline, INDIA_STATES, stateShape } from "../../flat/india";
import { INK } from "../../flat/kit";
import data from "../../flat/data/india.json";

const brand = BRANDS["india-maps"];
const KIND = "story" as const;

/** Areas, km² (day file, CIA World Factbook). */
const INDIA_KM2 = 3_287_263;
const NEIGHBOURS_KM2: Record<string, number> = {
  Pakistan: 796_095, Afghanistan: 652_230, Nepal: 147_181, Bhutan: 38_394,
  Bangladesh: 148_460, Myanmar: 676_578, "Sri Lanka": 65_610, Maldives: 298,
};
const SUM_KM2 = Object.values(NEIGHBOURS_KM2).reduce((a, b) => a + b, 0);
const SHARE = Math.round((SUM_KM2 / INDIA_KM2) * 100);  // 77

const NB = (data as unknown as { neighbours: Feature<Geometry, { name: string }>[] }).neighbours;
const shapeOf = (name: string) => NB.find((n) => n.properties.name === name)!;

/** One scale for every shape: px per km. */
const S = 0.21;
const R_KM = 6371;
const GRID_KM = 500;

/** Shapes laid equal-area about one middle (`mid`, [lon, lat]), so a group keeps its real fit. */
const laidAbout = (mid: [number, number]) => geoPath(geoAzimuthalEqualArea().rotate([-mid[0], -mid[1]]).scale(R_KM * S).translate([0, 0]));
const mid = (names: string[]) => geoCentroid({ type: "FeatureCollection", features: names.map(shapeOf) } as never) as [number, number];

/** A group laid out: its path maker and its bounds (px about its own middle). */
const groupOf = (names: string[]) => {
  const path = laidAbout(mid(names));
  const [[x0, y0], [x1, y1]] = path.bounds({ type: "FeatureCollection", features: names.map(shapeOf) } as never);
  return { names, path, x0, y0, x1, y1, w: x1 - x0, h: y1 - y0 };
};
type Placed = ReturnType<typeof groupOf> & { left: number; top: number };
/** Put a group with its box's top-left at (left, top). */
const at = (names: string[], left: number, top: number): Placed => ({ ...groupOf(names), left, top });

/** India on the left, the eight stacked as one tight block on its right, everything at one scale. */
const TOP = 590, GAP = 8;
const INDIA = (() => {
  const path = laidAbout(geoCentroid(indiaOutline()) as [number, number]);
  const [[x0, y0], [x1, y1]] = path.bounds(indiaOutline());
  return { path, x0, y0, x1, y1, left: 22, top: TOP };
})();
const COL_LEFT = INDIA.left + (INDIA.x1 - INDIA.x0) + 22;
const COL_W = 1080 - 18 - COL_LEFT;
const afpk = groupOf(["Afghanistan", "Pakistan"]), nep = groupOf(["Nepal"]), bhu = groupOf(["Bhutan"]), bdmm = groupOf(["Bangladesh", "Myanmar"]);
const sl = groupOf(["Sri Lanka"]), mdv = groupOf(["Maldives"]);
const yAfpk = TOP, yRow2 = yAfpk + afpk.h + 22, yBdmm = yRow2 + Math.max(nep.h, bhu.h) + 22;  // ≥20 px between countries that share no border
const BLOCK: Placed[] = [
  at(afpk.names, COL_LEFT + (COL_W - afpk.w) / 2, yAfpk),
  at(nep.names, COL_LEFT + COL_W - nep.w - 4, yRow2),
  at(bhu.names, COL_LEFT + 6, yRow2 + (nep.h - bhu.h) / 2),
  at(bdmm.names, COL_LEFT + (COL_W - bdmm.w) / 2 + 30, yBdmm),
  // Sri Lanka and the Maldives in the bay under Bangladesh, beside Myanmar's tail
  at(sl.names, COL_LEFT + (COL_W - bdmm.w) / 2 + 30 + 56, yBdmm + bdmm.h - sl.h - 10),
  // the Maldives south-west of Sri Lanka, as in the sea, well away from Myanmar
  at(mdv.names, COL_LEFT + (COL_W - bdmm.w) / 2 + 30 + 56 - mdv.w - 46, yBdmm + bdmm.h - mdv.h - 4),
];
const BLOCK_BOX = { x0: Math.min(...BLOCK.map((b) => b.left)) - 14, y0: TOP - 14, x1: Math.max(...BLOCK.map((b) => b.left + b.w)) + 14, y1: Math.max(...BLOCK.map((b) => b.top + b.h)) + 14 };
const MDV = BLOCK[5]!;
const MALDIVES_RING = { cx: MDV.left + MDV.w / 2, cy: MDV.top + MDV.h / 2, rx: MDV.w / 2 + 18, ry: MDV.h / 2 + 14 };

const FILL: Record<string, string> = {
  Myanmar: "#7fc8a9", Pakistan: "#8fb8de", Afghanistan: "#e39b7b", Nepal: "#c9a3d9",
  Bangladesh: "#e8605a", Bhutan: "#9fd6e8", "Sri Lanka": "#f0a3b5", Maldives: "#ffffff",
};

const Art: React.FC = () => {
  const W = 1080, H = 1920, g = GRID_KM * S;
  const india = INDIA.path(indiaOutline()) ?? "";
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
      <defs>
        <radialGradient id="sea" cx="50%" cy="50%" r="75%">
          <stop offset="0" stopColor="#1f4a68" /><stop offset="1" stopColor="#0b1d2d" />
        </radialGradient>
      </defs>
      <rect width={W} height={H} fill="url(#sea)" />
      {/* graph paper: 500 km squares at the same scale as the shapes */}
      {Array.from({ length: Math.ceil(W / g) + 1 }, (_, i) => <line key={`v${i}`} x1={i * g} y1={0} x2={i * g} y2={H} stroke="#cfe6f5" strokeOpacity={0.13} strokeWidth={2} />)}
      {Array.from({ length: Math.ceil(H / g) + 1 }, (_, i) => <line key={`h${i}`} x1={0} y1={i * g} x2={W} y2={i * g} stroke="#cfe6f5" strokeOpacity={0.13} strokeWidth={2} />)}
      {/* India */}
      <g transform={`translate(${INDIA.left - INDIA.x0} ${INDIA.top - INDIA.y0})`}>
        <path d={india} fill="#050d16" opacity={0.45} transform="translate(10 14)" />
        <path d={india} fill={brand.accent} />
        {INDIA_STATES.map((n) => <path key={n} d={INDIA.path(stateShape(n)!) ?? undefined} fill="none" stroke="#fff6dc" strokeWidth={1.6} strokeLinejoin="round" opacity={0.9} />)}
        <path d={india} fill="none" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      </g>
      {/* the eight as one block: a tray under them */}
      <rect x={BLOCK_BOX.x0} y={BLOCK_BOX.y0} width={BLOCK_BOX.x1 - BLOCK_BOX.x0} height={BLOCK_BOX.y1 - BLOCK_BOX.y0} rx={26}
        fill="#ffffff" fillOpacity={0.07} stroke="#ffffff" strokeOpacity={0.55} strokeWidth={3} strokeDasharray="14 10" />
      {BLOCK.map((b) => {
        // nothing inside India's official outline is ever drawn as a neighbour (Gilgit-Baltistan, PoK, Aksai Chin stay India's)
        const mid = `nb${b.names.join("").replace(/[^a-zA-Z]/g, "")}`;
        return (
          <g key={b.names.join()} transform={`translate(${b.left - b.x0} ${b.top - b.y0})`}>
            <defs><mask id={mid}><rect x={-3000} y={-3000} width={6000} height={6000} fill="#fff" /><path d={b.path(indiaOutline()) ?? ""} fill="#000" /></mask></defs>
            <g mask={`url(#${mid})`}>
              {b.names.map((n) => <path key={`s${n}`} d={b.path(shapeOf(n)) ?? ""} fill="#050d16" opacity={0.45} transform="translate(7 10)" />)}
              {b.names.map((n) => <path key={n} d={b.path(shapeOf(n)) ?? ""} fill={FILL[n]} stroke={INK} strokeWidth={n === "Maldives" ? 1.5 : 3.5} strokeLinejoin="round" />)}
            </g>
          </g>
        );
      })}
      {/* the Maldives are a speck at this scale: a ring finds them */}
      <ellipse cx={MALDIVES_RING.cx} cy={MALDIVES_RING.cy} rx={MALDIVES_RING.rx} ry={MALDIVES_RING.ry} fill="none" stroke="#ffffff" strokeWidth={4} strokeDasharray="10 8" />
      {/* scale bar */}
      <g transform={`translate(70 ${SCALE_Y})`}>
        <rect x={0} y={0} width={g} height={14} fill="#ffffff" stroke={INK} strokeWidth={3} />
        <rect x={0} y={0} width={g / 2} height={14} fill={INK} />
      </g>
    </svg>
  );
};

const SCALE_Y = 1480;
const INDIA_BOTTOM = INDIA.top + (INDIA.y1 - INDIA.y0);

const Story: React.FC = () => (
  <Slide kind={KIND} art={<Art />} bg="#0b1d2d">
    <Headline kind={KIND} size={70} accent={brand.accent}><span style={{ display: "block", lineHeight: 1.45 }}>चीन को छोड़कर आठों पड़ोसी मिलकर भी भारत के सिर्फ़ <b>{SHARE}%</b> हैं</span></Headline>
    <Line kind={KIND} x={200} y={TOP + 230} w={300} size={52} color={INK} bg={brand.accent} weight={800}>भारत</Line>
    <Callout kind={KIND} at={[BLOCK_BOX.x0 + 6, INDIA_BOTTOM + 60]} x={300} y={INDIA_BOTTOM + 60} text="8 पड़ोसी मिलकर" brand={brand} size={40} />
    <Callout kind={KIND} at={[MALDIVES_RING.cx - MALDIVES_RING.rx * 0.8, MALDIVES_RING.cy + MALDIVES_RING.ry * 0.5]} x={MALDIVES_RING.cx - 170} y={MALDIVES_RING.cy + MALDIVES_RING.ry * 0.5 + 40} text="मालदीव" brand={brand} size={36} />
    <Line kind={KIND} x={70 + GRID_KM * S + 16} y={SCALE_Y - 20} w={240} size={36} weight={700}>500 km</Line>
    <Foot kind={KIND} brand={brand} source="स्रोत: CIA World Factbook · दिसंबर 2026" />
  </Slide>
);

const item: SocialItem = { channel: "india-maps", kind: KIND, slides: [Story] };
export default item;
