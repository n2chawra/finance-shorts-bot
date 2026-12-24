/**
 * S-20261225-wa-4 (Story, fact): Chad and Romania fly almost the same flag, vertical blue, yellow and red; Chad's blue
 * is the darker shade (CIA World Factbook). One daylight political map of Europe and Africa (Mercator, Natural Earth
 * 50m, cropped west of India), each country picked out in orange, and its flag flying large (2:3) from a pole
 * planted in its country, so the two near-twins hang one above the other with the Mediterranean and the Sahara between.
 * Colours: Romania #002B7F #FCD116 #CE1126, Chad #002664 #FECB00 #C60C30.
 */
import React from "react";

import { BRANDS, Callout, Foot, Headline, Scrim, Slide, type SocialItem } from "../kit";
import { WorldMap } from "../../flat/map";
import { INK } from "../../flat/kit";

const brand = BRANDS["geography-maps-geopolitical-mysteries"];
const KIND = "story" as const;
const W = 1080, H = 1920;

/** the map's own Mercator, so the poles and labels stand on the same points the map draws */
const CENTER: [number, number] = [22, 29.3], SCALE = 859;
const merc = (lat: number) => Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360));
const at = (lon: number, lat: number): [number, number] => [W / 2 + ((lon - CENTER[0]) * Math.PI / 180) * SCALE, H / 2 - (merc(lat) - merc(CENTER[1])) * SCALE];

const RO = { name: "Romania", cols: ["#002B7F", "#FCD116", "#CE1126"], base: at(24.9, 45.9) };
const TD = { name: "Chad", cols: ["#002664", "#FECB00", "#C60C30"], base: at(18.6, 15.3) };
const FW = 432, FH = 288;       // 2:3

/** A flag as cloth on a pole: three equal vertical stripes, a soft wave along the fly, folds, a shadow on the map. */
const PoleFlag: React.FC<{ id: string; cols: string[]; base: [number, number]; top: number }> = ({ id, cols, base, top }) => {
  const [x, by] = base;
  const wave = (yy: number) => {
    // the top and bottom edge as a gentle S, the same on both so the stripes keep their height
    const n = 24;
    let d = "";
    for (let i = 0; i <= n; i++) { const t = i / n; d += `${i ? "L" : "M"}${x + t * FW} ${yy + Math.sin(t * Math.PI * 2.2) * 9 * t}`; }
    return d;
  };
  const edge = (yy: number) => Array.from({ length: 25 }, (_, i) => { const t = i / 24; return [x + t * FW, yy + Math.sin(t * Math.PI * 2.2) * 9 * t] as const; });
  const outline = `M${edge(top).map((p) => p.join(" ")).join("L")}L${edge(top + FH).reverse().map((p) => p.join(" ")).join("L")}Z`;
  void wave;
  return (
    <g>
      <defs>
        <clipPath id={`cl${id}`}><path d={outline} /></clipPath>
        <linearGradient id={`fold${id}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#000" stopOpacity={0.16} /><stop offset="9%" stopColor="#fff" stopOpacity={0.1} />
          <stop offset="30%" stopColor="#000" stopOpacity={0.1} /><stop offset="52%" stopColor="#fff" stopOpacity={0.12} />
          <stop offset="76%" stopColor="#000" stopOpacity={0.12} /><stop offset="100%" stopColor="#fff" stopOpacity={0.06} />
        </linearGradient>
      </defs>
      {/* shadows on the map, falling to the lower right */}
      <path d={outline} fill="#1d1a2b" opacity={0.22} transform="translate(22 26)" />
      <line x1={x + 22} y1={top + 14} x2={x + 6} y2={by + 4} stroke="#1d1a2b" strokeWidth={12} opacity={0.2} strokeLinecap="round" />
      <ellipse cx={x} cy={by} rx={22} ry={9} fill="#1d1a2b" opacity={0.35} />
      {/* pole */}
      <line x1={x} y1={top - 22} x2={x} y2={by} stroke={INK} strokeWidth={18} strokeLinecap="round" />
      <line x1={x} y1={top - 22} x2={x} y2={by} stroke="#d9dde3" strokeWidth={9} strokeLinecap="round" />
      <line x1={x - 2} y1={top - 20} x2={x - 2} y2={by - 2} stroke="#ffffff" strokeWidth={3} strokeLinecap="round" opacity={0.8} />
      <circle cx={x} cy={top - 30} r={15} fill={brand.accent} stroke={INK} strokeWidth={5} />
      {/* cloth */}
      <g clipPath={`url(#cl${id})`}>
        {cols.map((c, i) => <rect key={c} x={x + (i * FW) / 3 - 1} y={top - 20} width={FW / 3 + 2} height={FH + 40} fill={c} />)}
        <rect x={x} y={top - 20} width={FW} height={FH + 40} fill={`url(#fold${id})`} />
      </g>
      <path d={outline} fill="none" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    </g>
  );
};

const RO_TOP = 292, TD_TOP = 772;

const Art: React.FC = () => (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
    <defs>
      <radialGradient id="sun25" cx="22%" cy="12%" r="95%">
        <stop offset="0%" stopColor="#fff6d6" stopOpacity={0.34} /><stop offset="55%" stopColor="#fff6d6" stopOpacity={0} />
      </radialGradient>
    </defs>
    <WorldMap w={W} h={H} kind="flat" center={CENTER} scale={SCALE} detail="50m" political={0.42} land="#efe4c8" sea="#9fd3ea" border="#6b6350"
      colors={{ Romania: { fill: "#ffb020", outline: INK }, Chad: { fill: "#ffb020", outline: INK } }} />
    <rect width={W} height={H} fill="url(#sun25)" />
    <PoleFlag id="ro" cols={RO.cols} base={RO.base} top={RO_TOP} />
    <PoleFlag id="td" cols={TD.cols} base={TD.base} top={TD_TOP} />
  </svg>
);

const Tag: React.FC<{ x: number; y: number; text: string }> = ({ x, y, text }) => (
  <div data-text style={{ position: "absolute", left: x, top: y, transform: "translate(0,-50%)", background: brand.paper, color: INK, fontSize: 46, fontWeight: 800, lineHeight: 1.15,
    padding: "10px 24px", borderRadius: 14, border: `5px solid ${INK}`, boxShadow: "0 6px 18px rgba(0,0,0,.3)", whiteSpace: "nowrap" }}>{text}</div>
);

const Story: React.FC = () => (
  <Slide kind={KIND} bg="#9fd3ea" art={<Art />}>
    <Scrim bottom={760} color="20,18,38" />
    <Tag x={RO.base[0] + 92} y={RO.base[1] + 2} text="Romania" />
    <Tag x={TD.base[0] + 100} y={TD.base[1] + 10} text="Chad" />
    <Callout kind={KIND} brand={brand} at={[TD.base[0] + FW / 6, TD_TOP + FH * 0.5]} x={236} y={TD_TOP + FH * 0.5 - 40} text="darker blue" size={42} />
    <Headline kind={KIND} y={1340} size={76} accent={brand.accent}>Two countries, <b>almost the same flag</b></Headline>
    <Foot kind={KIND} brand={brand} source="Source: CIA World Factbook" />
  </Slide>
);

const item: SocialItem = { channel: "geography-maps-geopolitical-mysteries", kind: KIND, slides: [Story] };
export default item;
