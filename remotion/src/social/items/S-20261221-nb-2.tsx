/**
 * S-20261221-nb-2 (post, guess_place): one district bigger than all of Kerala. India's official map of the west coast
 * from the Gulf of Kutch down to Kerala, the district in yellow with a question mark, Kerala in
 * green; in the Arabian Sea both shapes again, side by side on one tray at one true scale (equal-area, each drawn to
 * its official area), the district clearly the bigger. The picture never names the district or its state (the answer
 * is only in the caption). Areas from the day file: IndiaStat (district), Know India (Kerala).
 */
import React, { useId } from "react";

import { BRANDS, Foot, Headline, Slide, type SocialItem } from "../kit";
import { IndiaMap, stateShape } from "../../flat/india";
import { useMap } from "../../flat/map";
import { INK } from "../../flat/kit";
import { KUTCH, trueShape } from "./art-20261221-nb";

const brand = BRANDS["india-maps"];
const KIND = "post" as const;
const W = 1080, H = 1350;

const DISTRICT_KM2 = 45_674, KERALA_KM2 = 38_863;
const fmt = (v: number) => v.toLocaleString("en-IN");

const YELLOW = brand.accent, GREEN = "#3fb58a";

/** The map: 67.5 px a degree, the west coast on a diagonal. */
const PX_DEG = 67.5;
const FRAME = { center: [70.5, 15.3] as [number, number], scale: (PX_DEG * 180) / Math.PI };

/** The two shapes on the tray, one scale for both. */
const PX_KM = 0.98;
const KU = trueShape(KUTCH, DISTRICT_KM2, PX_KM);
const KE = trueShape(stateShape("Kerala")!, KERALA_KM2, PX_KM);
const TRAY = { x: 34, y: 380, w: 636, h: 640 };
const BASE = TRAY.y + 520;                     // both shapes stand on this line
const KU_AT = { x: TRAY.x + 30 - KU.x0, y: BASE - KU.y1 };
const KE_AT = { x: TRAY.x + TRAY.w - 40 - KE.w - KE.x0, y: BASE - KE.y1 };
const GRID = 100 * PX_KM;                       // 100 km squares

const OnMap: React.FC = () => {
  const { proj, path } = useMap();
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const ku = path(KUTCH) ?? "", ke = path(stateShape("Kerala")!) ?? "";
  const [qx, qy] = proj([67.2, 23.0])!;
  const [kx, ky] = path.centroid(stateShape("Kerala")!);
  const [cx, cy] = path.centroid(KUTCH);
  return (
    <g>
      {/* the district, lifted off the sheet */}
      <path d={ku} fill={INK} opacity={0.35} transform="translate(6 9)" />
      <path d={ku} fill={YELLOW} />
      <path d={ku} fill="none" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <path d={ke} fill={GREEN} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      {/* leaders from the places to their copies on the tray */}
      <path d={`M${qx} ${qy + 44} Q ${qx - 10} ${qy + 150} ${KU_AT.x + (KU.x0 + KU.x1) / 2} ${TRAY.y - 6}`} fill="none" stroke="#ffffff" strokeWidth={5} strokeDasharray="14 10" strokeLinecap="round" />
      <path d={`M${kx - 34} ${ky - 30} Q ${kx - 120} ${ky - 220} ${TRAY.x + TRAY.w + 4} ${TRAY.y + 300}`} fill="none" stroke="#ffffff" strokeWidth={5} strokeDasharray="14 10" strokeLinecap="round" />
      <circle cx={kx} cy={ky} r={9} fill="#ffffff" stroke={INK} strokeWidth={3} />
      <line x1={qx} y1={qy} x2={cx - 40} y2={cy} stroke="#ffffff" strokeWidth={5} strokeLinecap="round" />
      {/* the question */}
      <g transform={`translate(${qx} ${qy})`}>
        <circle r={38} fill={INK} opacity={0.35} transform="translate(5 7)" />
        <circle r={38} fill={INK} stroke="#ffffff" strokeWidth={5} />
        <text y={3} textAnchor="middle" dominantBaseline="middle" fontFamily="Poppins" fontWeight={900} fontSize={58} fill={YELLOW}>?</text>
      </g>
    </g>
  );
};

const Tray: React.FC = () => {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const { x, y, w, h } = TRAY;
  return (
    <g>
      <defs>
        <clipPath id={`c${uid}`}><rect x={x} y={y} width={w} height={h} rx={30} /></clipPath>
      </defs>
      <rect x={x} y={y} width={w} height={h} rx={30} fill="#08131e" opacity={0.4} transform="translate(8 12)" />
      <rect x={x} y={y} width={w} height={h} rx={30} fill={brand.paper} />
      <g clipPath={`url(#c${uid})`}>
        {Array.from({ length: Math.ceil(w / GRID) + 1 }, (_, i) => <line key={`v${i}`} x1={x + 30 + i * GRID} y1={y} x2={x + 30 + i * GRID} y2={y + h} stroke="#d9cdb0" strokeWidth={2} />)}
        {Array.from({ length: Math.ceil(h / GRID) + 1 }, (_, i) => <line key={`h${i}`} x1={x} y1={BASE - i * GRID} x2={x + w} y2={BASE - i * GRID} stroke="#d9cdb0" strokeWidth={2} />)}
      </g>
      <line x1={x + 20} y1={BASE} x2={x + w - 20} y2={BASE} stroke={INK} strokeWidth={4} strokeLinecap="round" />
      <g transform={`translate(${KU_AT.x} ${KU_AT.y})`}>
        <path d={KU.d()} fill={INK} opacity={0.25} transform="translate(6 8)" />
        <path d={KU.d()} fill={YELLOW} />
        <path d={KU.d()} fill="none" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      </g>
      <g transform={`translate(${KE_AT.x} ${KE_AT.y})`}>
        <path d={KE.d()} fill={INK} opacity={0.25} transform="translate(6 8)" />
        <path d={KE.d()} fill={GREEN} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      </g>
    </g>
  );
};

const Art: React.FC = () => (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
    <defs>
      {/* late-afternoon light from the north-east */}
      <linearGradient id="sun" x1="1" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#ffb347" stopOpacity={0.28} />
        <stop offset="0.55" stopColor="#ffb347" stopOpacity={0.06} />
        <stop offset="1" stopColor="#0b1724" stopOpacity={0.35} />
      </linearGradient>
    </defs>
    <IndiaMap w={W} h={H} frame={FRAME} dim={0.3} sheet="#f7eedb">
      <OnMap />
    </IndiaMap>
    <rect width={W} height={H} fill="url(#sun)" />
    <Tray />
  </svg>
);

const Figure: React.FC<{ x: number; y: number; w: number; top: string; bottom: string; color: string }> = ({ x, y, w, top, bottom, color }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, textAlign: "center", color: INK, lineHeight: 1.1 }}>
    <div data-text style={{ fontSize: 40, fontWeight: 800 }}><span style={{ display: "inline-block", width: 22, height: 22, borderRadius: 6, background: color, border: `3px solid ${INK}`, marginRight: 12, verticalAlign: "middle" }} />{top}</div>
    {bottom ? <div data-text style={{ fontSize: 48, fontWeight: 900, marginTop: 6, whiteSpace: "nowrap" }}>{bottom}</div> : null}
  </div>
);

const Post: React.FC = () => (
  <Slide kind={KIND} art={<Art />}>
    <Figure x={KU_AT.x + KU.x0 - 10} y={KU_AT.y + KU.y0 - 140} w={KU.w + 20} top="यह ज़िला" bottom={`${fmt(DISTRICT_KM2)} वर्ग किमी`} color={YELLOW} />
    <Figure x={KE_AT.x + KE.x0 - 130} y={BASE + 12} w={KE.w + 140} top="केरलम" bottom={`${fmt(KERALA_KM2)} वर्ग किमी`} color={GREEN} />
    <Headline kind={KIND} x={48} y={1068} w={600} size={66} accent={brand.accent}>यह ज़िला पूरे केरलम से <b>बड़ा</b> है। <b>कौन-सा?</b></Headline>
    <Foot kind={KIND} brand={brand} source="स्रोत: IndiaStat, Know India" />
  </Slide>
);

const item: SocialItem = { channel: "india-maps", kind: KIND, slides: [Post] };
export default item;
