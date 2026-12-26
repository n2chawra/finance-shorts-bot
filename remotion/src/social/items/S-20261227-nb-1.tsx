/**
 * S-20261227-nb-1 (post, rank_map): milk available per person a day, 2025-26. India's official map is a clay slab lying
 * on a green pasture; the only three states above 1 kg (Punjab, Rajasthan, Haryana) are raised steel trays brimming with
 * milk, their walls as tall as their figure, filled from a tilted dairy can. Every other state and UT (Delhi and
 * Chandigarh too) is one clay tone. A Murrah buffalo and a doodhwala on his bicycle stand beside it.
 */
import React from "react";
import { geoEquirectangular, geoPath } from "d3-geo";

import { BRANDS, Foot, Headline, Line, Slide, type SocialItem } from "../kit";
import { INDIA_STATES, indiaOutline, stateShape } from "../../flat/india";
import { INK } from "../../flat/kit";

const brand = BRANDS["india-maps"];
const KIND = "post" as const;
const W = 1080, H = 1350;
const CLAY = "#eac49a";

/** px a degree, the west edge's longitude at X0, the top latitude at Y0 (the kit's own projection). */
const K = 33.6, X0 = 46, Y0 = 232, LON0 = 68.1, LAT1 = 37.1;
const at = (lon: number, lat: number): [number, number] => [X0 + (lon - LON0) * K, Y0 + (LAT1 - lat) * K];
const PATH = geoPath(geoEquirectangular().scale((K * 180) / Math.PI).center([LON0, LAT1]).translate([X0, Y0]));
const OUT = PATH(indiaOutline()) ?? "";
const shapeOf = (n: string): string => { const f = stateShape(n); if (!f) throw new Error(`no state ${n}`); return PATH(f) ?? ""; };

const ISLES = `${shapeOf("Andaman and Nicobar")} ${shapeOf("Lakshadweep")}`;

/** Wall height in px, in proportion to the figure (g a day). North to south, so the nearer tray covers the farther. */
const TRAYS = [{ s: "Punjab", g: 1327 }, { s: "Haryana", g: 1142 }, { s: "Rajasthan", g: 1239 }].map((t) => ({ ...t, d: shapeOf(t.s), up: t.g * 0.026 }));
const CITY: [string, [number, number], number][] = [["Chandigarh", at(76.78, 30.73), 31], ["Delhi", at(77.1, 28.65), 30]];

const Pasture: React.FC = () => {
  const r = (i: number, m: number) => { const v = Math.sin(i * 127.1 + m * 311.7) * 43758.5453; return v - Math.floor(v); };
  return (
    <g>
      <rect width={W} height={H} fill="url(#pGrass)" />
      {Array.from({ length: 26 }, (_, i) => <ellipse key={i} cx={r(i, 1) * W} cy={230 + r(i, 2) * 1120} rx={60 + r(i, 3) * 120} ry={16 + r(i, 4) * 26} fill={i % 2 ? "#3f9a55" : "#17603a"} opacity={0.3} />)}
      {Array.from({ length: 330 }, (_, i) => {
        const x = r(i, 5) * W, y = 230 + r(i, 6) * 1110, s = 0.7 + r(i, 7) * 0.8;
        return <path key={i} d={`M${x - 8 * s} ${y - 13 * s} L${x - 2 * s} ${y} L${x} ${y - 19 * s} L${x + 2 * s} ${y} L${x + 9 * s} ${y - 12 * s}`} fill="none" stroke={i % 3 ? "#5cb566" : "#12522f"} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" opacity={0.7} />;
      })}
    </g>
  );
};

const Tray: React.FC<{ d: string; up: number; id: string }> = ({ d, up, id }) => (
  <g>
    <path d={d} fill={INK} stroke={INK} strokeWidth={9} strokeLinejoin="round" />
    {Array.from({ length: Math.ceil(up) }, (_, i) => <path key={i} d={d} transform={`translate(0 ${-i})`} fill="none" stroke={i < 6 ? "#29475f" : i < 15 ? "#4f7691" : i < 21 ? "#a9c4d4" : "#6d93ac"} strokeWidth={5} strokeLinejoin="round" />)}
    <g transform={`translate(0 ${-up})`}>
      <path d={d} fill="url(#pMilk)" stroke={INK} strokeWidth={12} strokeLinejoin="round" />
      <clipPath id={id}><path d={d} /></clipPath>
      <g clipPath={`url(#${id})`}>
        <path d={d} fill="url(#pMilk)" />
        <path d={d} fill="none" stroke="#cddfeb" strokeWidth={15} strokeLinejoin="round" transform="translate(0 5)" />
      </g>
      <path d={d} fill="none" stroke="#e9f2f7" strokeWidth={6} strokeLinejoin="round" />
    </g>
  </g>
);

/** A dairy can lying on its side, mouth to the left at (0,0); 1 unit = 1 px. */
const Can: React.FC = () => (
  <g stroke={INK} strokeWidth={6} strokeLinejoin="round" strokeLinecap="round">
    <path d="M160 -78 C190 -112 262 -110 274 -72" fill="none" strokeWidth={20} /><path d="M160 -78 C190 -112 262 -110 274 -72" fill="none" stroke="#c4d2dc" strokeWidth={9} />
    <path d="M8 -46 L52 -42 C76 -42 84 -78 118 -80 L318 -80 Q334 -80 334 -62 L334 62 Q334 80 318 80 L118 80 C84 78 76 42 52 42 L8 46 Z" fill="url(#pSteel)" />
    <path d="M118 -80 C108 -40 108 40 118 80 M296 -80 C306 -40 306 40 296 80 M312 -80 C322 -40 322 40 312 80" fill="none" strokeWidth={4} opacity={0.75} />
    <path d="M132 -52 H286" stroke="#fff" strokeWidth={13} opacity={0.9} />
    <ellipse cx={8} cy={0} rx={19} ry={50} fill="#dbe6ed" /><ellipse cx={5} cy={0} rx={12} ry={39} fill="#51697b" strokeWidth={4} />
    <path d="M2 -4 C14 4 17 24 9 37 C1 37 -6 20 2 -4 Z" fill="#fff" stroke="none" />
  </g>
);

/** A Murrah buffalo from the side, head to the left, hooves on y = 0; about 330 wide. */
const Buffalo: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} stroke={INK} strokeWidth={5} strokeLinejoin="round" strokeLinecap="round">
    <ellipse cx={10} cy={2} rx={165} ry={17} fill="#0b2a1b" opacity={0.45} stroke="none" />
    {[[-62, 0], [92, 0]].map(([lx]) => <path key={lx} d={`M${lx! - 15} -84 L${lx! - 10} -8 L${lx! - 13} 0 H${lx! + 12} L${lx! + 10} -44 L${lx! + 18} -84 Z`} fill="#26262d" />)}
    <path d="M140 -178 C162 -160 154 -100 158 -62" fill="none" strokeWidth={13} /><path d="M140 -178 C162 -160 154 -100 158 -62" fill="none" stroke="#45454f" strokeWidth={6} />
    <path d="M151 -64 C146 -46 152 -32 160 -26 C168 -38 168 -54 164 -64 Z" fill="#f3efe6" strokeWidth={3} />
    <path d="M42 -72 C44 -40 60 -34 82 -36 C104 -38 112 -58 108 -78 Z" fill="#c98f8a" /><path d="M58 -38 L56 -24 M74 -36 L74 -21 M90 -39 L92 -26" stroke={INK} strokeWidth={12} /><path d="M58 -38 L56 -25 M74 -36 L74 -22 M90 -39 L92 -27" stroke="#c98f8a" strokeWidth={6} />
    <path d="M-112 -176 C-84 -196 -50 -186 -20 -188 C40 -182 90 -200 134 -186 C156 -176 154 -128 142 -98 C130 -72 96 -76 70 -68 C20 -56 -46 -58 -80 -74 C-108 -88 -124 -130 -112 -176 Z" fill="url(#pHide)" />
    <path d="M-40 -174 C20 -168 80 -184 124 -172" fill="none" stroke="#8b8b9b" strokeWidth={8} opacity={0.75} />
    <path d="M-44 -120 C-34 -96 -10 -84 16 -84 M106 -150 C98 -126 104 -104 118 -92" fill="none" stroke="#17171c" strokeWidth={5} opacity={0.7} />
    <path d="M-100 -86 L-92 -10 L-96 0 H-68 L-68 -46 L-56 -84 Z M112 -108 C122 -80 116 -58 122 -40 L118 0 H146 L142 -44 C150 -70 150 -96 144 -120 Z" fill="#32323b" />
    <path d="M-97 -12 H-68 M118 -12 H145" strokeWidth={9} />
    {/* neck and head */}
    <path d="M-86 -184 C-112 -196 -130 -196 -146 -188 L-150 -120 C-128 -100 -104 -96 -88 -100 Z" fill="#32323b" stroke="none" /><path d="M-86 -184 C-112 -196 -130 -196 -146 -188 M-132 -116 C-118 -102 -104 -96 -90 -92" fill="none" />
    <path d="M-128 -186 C-104 -190 -92 -178 -86 -164 C-104 -160 -120 -166 -130 -174 Z" fill="#26262d" />
    <path d="M-168 -196 C-150 -204 -130 -196 -126 -176 C-124 -150 -146 -124 -166 -104 C-176 -94 -198 -98 -200 -112 C-200 -126 -186 -146 -182 -166 C-180 -180 -178 -190 -168 -196 Z" fill="#3a3a44" />
    <path d="M-199 -118 C-190 -124 -174 -118 -167 -104 C-176 -94 -198 -98 -199 -118 Z" fill="#6b6570" strokeWidth={4} />
    <circle cx={-190} cy={-112} r={3.5} fill={INK} stroke="none" />
    <circle cx={-160} cy={-164} r={7} fill="#fff" strokeWidth={3} /><circle cx={-161} cy={-163} r={3.6} fill={INK} stroke="none" />
    {/* the tight curl of a Murrah's horn */}
    <path d="M-152 -194 C-150 -222 -116 -226 -110 -204 C-106 -186 -132 -180 -134 -198" fill="none" strokeWidth={19} /><path d="M-152 -194 C-150 -222 -116 -226 -110 -204 C-106 -186 -132 -180 -134 -198" fill="none" stroke="#a49a8d" strokeWidth={10} />
    {/* rope and a brass bell */}
    <path d="M-104 -190 C-100 -160 -112 -122 -124 -108" fill="none" stroke="#e8452f" strokeWidth={9} /><path d="M-133 -92 L-129 -112 H-117 L-111 -92 Z" fill="#ffc43d" strokeWidth={4} />
  </g>
);

/** A doodhwala riding right, two steel cans hung at the back wheel; wheels on y = 0, about 250 wide. */
const Doodhwala: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} stroke={INK} strokeWidth={5} strokeLinejoin="round" strokeLinecap="round">
    <ellipse cx={0} cy={2} rx={128} ry={13} fill="#0b2a1b" opacity={0.45} stroke="none" />
    {[-72, 76].map((cx) => (
      <g key={cx}><circle cx={cx} cy={-41} r={39} fill="none" strokeWidth={9} /><circle cx={cx} cy={-41} r={33} fill="none" stroke="#c4d2dc" strokeWidth={3} />
        {[0, 1, 2, 3, 4, 5].map((i) => <line key={i} x1={cx - 32 * Math.cos(i * 0.52)} y1={-41 - 32 * Math.sin(i * 0.52)} x2={cx + 32 * Math.cos(i * 0.52)} y2={-41 + 32 * Math.sin(i * 0.52)} stroke="#c4d2dc" strokeWidth={1.5} />)}
      </g>))}
    <path d="M-72 -41 L-2 -38 L56 -100 L-26 -98 Z M-26 -98 L-2 -38 M-72 -41 L-26 -98 M76 -41 L54 -112 L72 -122" fill="none" strokeWidth={11} /><path d="M-72 -41 L-2 -38 L56 -100 L-26 -98 Z M-26 -98 L-2 -38 M-72 -41 L-26 -98 M76 -41 L54 -112 L72 -122" fill="none" stroke="#e8452f" strokeWidth={5} />
    <path d="M-42 -108 H-10" strokeWidth={13} /><path d="M-112 -92 H-40" strokeWidth={8} />
    {/* rider: far leg, kurta, near leg, arm, head, turban */}
    <path d="M-24 -112 C4 -112 26 -98 26 -84 L6 -26" fill="none" stroke={INK} strokeWidth={25} /><path d="M-24 -112 C4 -112 26 -98 26 -84 L6 -26" fill="none" stroke="#d9dfe3" strokeWidth={16} />
    <path d="M-40 -100 C-46 -140 -34 -178 -4 -184 C18 -184 22 -160 14 -130 L12 -98 C-4 -90 -26 -90 -40 -100 Z" fill="#ffb52e" />
    <path d="M-20 -108 C12 -112 34 -96 28 -78 L-4 -14 H14" fill="none" strokeWidth={27} /><path d="M-20 -108 C12 -112 34 -96 28 -78 L-4 -16" fill="none" stroke="#f7f4ec" strokeWidth={17} /><path d="M-10 -10 H14" stroke="#8a4a26" strokeWidth={11} />
    <path d="M-2 -168 C8 -140 34 -134 68 -126" fill="none" strokeWidth={22} /><path d="M-2 -168 C8 -140 24 -136 40 -132" fill="none" stroke="#ffc85a" strokeWidth={13} /><path d="M44 -131 L68 -126" stroke="#a96a3f" strokeWidth={11} />
    <circle cx={14} cy={-206} r={23} fill="#a96a3f" />
    <path d="M22 -196 C30 -202 38 -200 42 -194 C34 -190 28 -190 22 -196 Z" fill={INK} strokeWidth={2} /><circle cx={24} cy={-209} r={3.2} fill={INK} stroke="none" />
    <path d="M-14 -208 C-20 -240 6 -250 26 -242 C44 -236 44 -222 38 -216 C20 -224 4 -218 -14 -208 Z" fill="#e8452f" /><path d="M-10 -222 C8 -238 24 -238 40 -226 M-14 -210 C-30 -206 -34 -192 -30 -180" fill="none" strokeWidth={4} />
    {/* cans */}
    {[-104, -62].map((cx) => (
      <g key={cx} transform={`translate(${cx} -28)`}><path d="M-10 -58 H10 L10 -50 C20 -46 20 -40 20 -34 V-4 Q20 0 16 0 H-16 Q-20 0 -20 -4 V-34 C-20 -40 -20 -46 -10 -50 Z" fill="url(#pSteelH)" /><rect x={-14} y={-66} width={28} height={9} rx={4} fill="#e6eef3" /><path d="M-20 -30 H20 M-20 -8 H20" strokeWidth={2.5} /></g>))}
  </g>
);

const POUR = at(75.75, 31.0), MOUTH: [number, number] = [566, 352];

const Art: React.FC = () => (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
    <defs>
      <linearGradient id="pGrass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0d4a2f" /><stop offset="0.25" stopColor="#1c7343" /><stop offset="0.8" stopColor="#2a8a4c" /><stop offset="1" stopColor="#0f4d30" /></linearGradient>
      <linearGradient id="pMilk" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ffffff" /><stop offset="1" stopColor="#f6f9fc" /></linearGradient>
      <linearGradient id="pSteel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#9fb3c1" /><stop offset="0.24" stopColor="#f4f9fc" /><stop offset="0.55" stopColor="#a5b9c7" /><stop offset="0.86" stopColor="#5d7688" /><stop offset="1" stopColor="#8ea5b5" /></linearGradient>
      <linearGradient id="pSteelH" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#8fa5b4" /><stop offset="0.35" stopColor="#f4f9fc" /><stop offset="1" stopColor="#6c8697" /></linearGradient>
      <linearGradient id="pHide" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#55555f" /><stop offset="0.45" stopColor="#34343d" /><stop offset="1" stopColor="#222228" /></linearGradient>
    </defs>
    <Pasture />
    {/* the clay slab: its shadow, its thickness, then every state and UT in the one tone */}
    <clipPath id="pMain"><path d="M0 0 H1080 V960 H800 V1350 H236 V1060 H0 Z" /></clipPath>
    <path d={ISLES} fill="#07251a" stroke="#07251a" strokeWidth={12} opacity={0.35} transform="translate(4 6)" />
    <path d={ISLES} fill={INK} stroke={INK} strokeWidth={11} strokeLinejoin="round" /><path d={ISLES} fill={CLAY} stroke={CLAY} strokeWidth={5} strokeLinejoin="round" />
    <g clipPath="url(#pMain)">
    <path d={OUT} fill="#07251a" stroke="#07251a" strokeWidth={8} opacity={0.5} transform="translate(12 24)" strokeLinejoin="round" />
    {[14, 11, 8, 5, 2].map((o) => <path key={o} d={OUT} transform={`translate(0 ${o})`} fill="#a4683c" stroke={o === 14 ? INK : "#a4683c"} strokeWidth={o === 14 ? 7 : 3} strokeLinejoin="round" />)}
    <path d={OUT} fill={CLAY} />
    {INDIA_STATES.map((n) => <path key={n} d={shapeOf(n)} fill={CLAY} stroke="#fff1dc" strokeWidth={3} strokeLinejoin="round" />)}
    <path d={OUT} fill="none" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
    </g>
    {TRAYS.map((t) => <Tray key={t.s} d={t.d} up={t.up} id={`c${t.s}`} />)}
    {CITY.map(([n, [x, y], up]) => n === "Delhi"
      ? <path key={n} d={shapeOf(n)} transform={`translate(0 ${-up})`} fill={CLAY} stroke={INK} strokeWidth={3} />
      : <circle key={n} cx={x} cy={y - up} r={5} fill={CLAY} stroke={INK} strokeWidth={3} />)}
    {/* the pour */}
    <g transform={`translate(${POUR[0]} ${POUR[1] - 30})`}>
      <ellipse rx={34} ry={12} fill="none" stroke="#a9c3d6" strokeWidth={4} /><ellipse rx={24} ry={8} fill="#fff" stroke="#8fb0c8" strokeWidth={4} />
    </g>
    <path d={`M${MOUTH[0] + 4} ${MOUTH[1] - 6} C${POUR[0] + 80} ${MOUTH[1] - 14} ${POUR[0] - 8} ${POUR[1] - 110} ${POUR[0] - 13} ${POUR[1] - 32} Q${POUR[0]} ${POUR[1] - 22} ${POUR[0] + 15} ${POUR[1] - 32} C${POUR[0] + 24} ${POUR[1] - 90} ${POUR[0] + 90} ${MOUTH[1] + 36} ${MOUTH[0] + 8} ${MOUTH[1] + 34} Z`} fill="#fff" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <path d={`M${MOUTH[0] - 16} ${MOUTH[1] + 22} C${POUR[0] + 100} ${MOUTH[1] + 24} ${POUR[0] + 22} ${POUR[1] - 100} ${POUR[0] + 8} ${POUR[1] - 38}`} fill="none" stroke="#b9cfe0" strokeWidth={6} strokeLinecap="round" />
    {[[-24, -58, 5], [36, -56, 5]].map(([dx, dy, q]) => <circle key={dx} cx={POUR[0] + dx!} cy={POUR[1] + dy!} r={q} fill="#fff" stroke={INK} strokeWidth={3} />)}
    <g transform={`translate(${MOUTH[0]} ${MOUTH[1]}) rotate(-12)`}><Can /></g>
    <Buffalo x={652} y={1226} s={0.86} />
    <Doodhwala x={124} y={1026} s={0.82} />
  </svg>
);

/** A state's name and figure in ink, on the milk or on a paper plate. */
const Tag: React.FC<{ at: [number, number]; name: string; value: string; plate?: boolean; size?: number }> = ({ at: [x, y], name, value, plate, size = 40 }) => (
  <div data-text style={{ position: "absolute", left: x, top: y, transform: "translate(-50%,-50%)", whiteSpace: "nowrap", textAlign: "center", fontSize: size, lineHeight: 1.18, fontWeight: 800, color: INK,
    ...(plate ? { background: "#fff", border: `4px solid ${INK}`, borderRadius: 18, padding: "5px 14px 5px", boxShadow: "0 6px 14px rgba(0,0,0,.35)" } : {}) }}>
    {name}<br /><span style={{ color: "#0b4fb3", fontWeight: 900 }}>{value}</span>
  </div>
);

const HR = at(76.45, 29.65);
const Post: React.FC = () => (
  <Slide kind={KIND} bg="#1c7343" art={<Art />}>
    <Headline kind={KIND} x={40} w={1000} y={26} size={82}>सिर्फ़ 3 राज्य: रोज़<br /><b>1 किलो से ज़्यादा दूध!</b></Headline>
    <Line kind={KIND} x={690} w={350} align="right" y={44} size={40}>हर व्यक्ति पर,<br />रोज़ · 2025-26</Line>
    <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
      <path d={`M${HR[0]} ${HR[1] - 28} L540 552`} stroke={INK} strokeWidth={6} /><circle cx={HR[0]} cy={HR[1] - 28} r={8} fill="#ffc43d" stroke={INK} strokeWidth={4} />
      <path d={`M200 420 L${at(74.85, 0)[0]} ${at(0, 30.6)[1] - 34}`} stroke={INK} strokeWidth={6} /><circle cx={at(74.85, 0)[0]} cy={at(0, 30.6)[1] - 34} r={8} fill="#ffc43d" stroke={INK} strokeWidth={4} />
    </svg>
    <Tag at={[130, 408]} name="पंजाब" value="1,327 ग्राम" plate />
    <Tag at={[at(73.78, 0)[0], at(0, 26.6)[1] - 30]} name="राजस्थान" value="1,239 ग्राम" size={40} />
    <Tag at={[566, 600]} name="हरियाणा" value="1,142 ग्राम" plate />
    <div data-text style={{ position: "absolute", left: 415, top: 806, transform: "translate(-50%,-50%)", textAlign: "center", whiteSpace: "nowrap", fontSize: 40, fontWeight: 800, lineHeight: 1.2, color: "#6b3b1c" }}>बाकी सब:<br />1 किलो से कम</div>
    <Line kind={KIND} x={690} w={350} align="right" y={856} size={38}>भारत का औसत<br /><span style={{ fontSize: 54, fontWeight: 900, color: "#ffd84a" }}>492 ग्राम</span></Line>
    <Foot kind={KIND} brand={brand} source="स्रोत: पशुपालन विभाग, BAHS 2026" />
  </Slide>
);

const item: SocialItem = { channel: "india-maps", kind: KIND, slides: [Post] };
export default item;
