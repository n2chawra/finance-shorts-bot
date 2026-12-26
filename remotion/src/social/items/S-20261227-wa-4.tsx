/**
 * S-20261227-wa-4 (Story, fact): Reno (119.8°W) is farther west than Los Angeles (118.2°W). California and Nevada fill the
 * frame as a shaded relief map (Mercator, north up, so a meridian is a true vertical); the meridian through Reno runs down
 * the sheet, out to sea past Santa Barbara, and Los Angeles sits to its right. Borders, coast and relief: art-20261227-wa-4.
 */
import React from "react";

import { BRANDS, Foot, Headline, Scrim, Slide, type SocialItem } from "../kit";
import { INK } from "../../flat/kit";
import { CA, K, LAKES, LON0, NV, OTHERS, RELIEF, TOP } from "./art-20261227-wa-4";

const brand = BRANDS["geography-maps-geopolitical-mysteries"];
const KIND = "story" as const;
const W = 1080, H = 1920;
const at = (lon: number, lat: number): [number, number] => [(lon - LON0) * K, (TOP - (Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360)) * 180) / Math.PI) * K];
const RENO = at(-119.8, 39.53), LA = at(-118.2, 34.05);
const LINE = "#ffe12e";
const ink = { stroke: INK, strokeWidth: 4, strokeLinejoin: "round", strokeLinecap: "round" } as const;

/** Reno: an arch with a neon star over the road, casino towers and sagebrush. Drawn on its foot line (y = 0). */
const Reno: React.FC<{ x: number; y: number; k: number }> = ({ x, y, k }) => (
  <g transform={`translate(${x} ${y}) scale(${k})`}>
    <ellipse cy={2} rx={196} ry={26} fill="#5b1f3a" opacity={0.4} />
    <ellipse cy={-6} rx={190} ry={24} fill="#eebd83" {...ink} />
    {/* towers */}
    <g {...ink}>
      <path d="M-138 -12V-150H-78V-12Z" fill="#5a3f8f" /><path d="M-78 -12V-196H-22V-12Z" fill="#7450b0" />
      <path d="M44 -12V-172H104V-12Z" fill="#2f6f9f" /><path d="M104 -12V-122H150V-12Z" fill="#24557f" />
      <path d="M-84 -196H-16V-212H-84Z" fill="#ff4f8b" /><path d="M38 -172H110V-188H38Z" fill="#37e0c8" />
    </g>
    {[[-138, -150, 3, 8], [-78, -196, 3, 11], [44, -172, 3, 9], [104, -122, 2, 6]].map(([a, b, c, n], q) => Array.from({ length: c! * n! }, (_, i) => (
      <rect key={`${q}${i}`} x={a! + 9 + (i % c!) * 16} y={b! + 11 + Math.floor(i / c!) * 15} width={9} height={8} fill={(i * 7 + q) % 5 ? "#ffe28a" : "#fff8dc"} opacity={(i * 5 + q) % 7 ? 1 : 0.35} />
    )))}
    {/* the road */}
    <path d="M-20 -32L20 -32L64 16L-64 16Z" fill="#4a4656" {...ink} /><path d="M0 -28V-18M0 -10V8" stroke={LINE} strokeWidth={5} />
    {/* the arch */}
    <g {...ink}>
      <path d="M-112 2V-98H-94V2ZM94 2V-98H112V2Z" fill="#c9ced8" />
      <path d="M-120 -90Q0 -156 120 -90V-58Q0 -122 -120 -58Z" fill="#c21f3f" />
    </g>
    {Array.from({ length: 15 }, (_, i) => { const t = (i + 0.5) / 15, u = 1 - t, yy = u * u * -74 + 2 * u * t * -139 + t * t * -74; return <circle key={i} cx={-120 + 240 * t} cy={yy} r={5} fill="#fff3a8" />; })}
    <circle cy={-146} r={46} fill="#ffe12e" opacity={0.35} />
    <path d="M0 -190L11 -159L44 -159L18 -139L27 -107L0 -126L-27 -107L-18 -139L-44 -159L-11 -159Z" fill={LINE} {...ink} />
    {/* sagebrush */}
    {[[-164, -2, 1], [-138, 6, 0.8], [146, 4, 0.9], [170, -4, 0.75]].map(([a, b, s], i) => (
      <g key={i} transform={`translate(${a} ${b}) scale(${s})`}><path d="M-22 0Q-26 -18 -13 -19Q-9 -32 2 -26Q15 -32 16 -18Q27 -15 22 0Z" fill="#9db07c" {...ink} /><path d="M-9 -3L-12 -13M2 -3V-19M11 -3L14 -12" stroke="#64784c" strokeWidth={3.5} strokeLinecap="round" /></g>
    ))}
  </g>
);

const Palm: React.FC<{ x: number; h: number; lean: number }> = ({ x, h, lean }) => (
  <g transform={`translate(${x} -8)`}>
    <path d={`M-6 0Q${lean * 0.2 - 5} ${-h * 0.5} ${lean - 4} ${-h}H${lean + 4}Q${lean * 0.2 + 6} ${-h * 0.5} 7 0Z`} fill="#a5703f" {...ink} strokeWidth={3.5} />
    <g transform={`translate(${lean} ${-h})`}>
      {[-168, -138, -42, -12, 18, 162, -90].map((a, i) => <path key={a} d="M0 0Q22 -20 50 -4Q58 2 62 14Q44 4 30 6Q14 8 0 5Z" transform={`rotate(${Math.abs(a) > 90 ? 180 - (180 - a) : a}) ${Math.abs(a) > 90 ? "scale(1 -1)" : ""}`} fill={i % 2 ? "#1f9a55" : "#2fb866"} {...ink} strokeWidth={3} />)}
      <circle r={6} fill="#7c4a22" />
    </g>
  </g>
);

/** Los Angeles: palms, a lifeguard hut, a parasol and a surfboard on sand. */
const Beach: React.FC<{ x: number; y: number; k: number }> = ({ x, y, k }) => (
  <g transform={`translate(${x} ${y}) scale(${k})`}>
    <ellipse cy={3} rx={186} ry={24} fill="#5b3a1a" opacity={0.35} />
    <ellipse cy={-5} rx={180} ry={22} fill="#fff0c4" {...ink} />
    <Palm x={-128} h={150} lean={-14} /><Palm x={-92} h={112} lean={16} /><Palm x={140} h={136} lean={12} />
    <g {...ink}>
      <path d="M-34 -8L-26 -52M46 -8L38 -52M6 -10V-52" fill="none" strokeWidth={6} />
      <path d="M44 -52L96 -8" fill="none" strokeWidth={7} />
      <path d="M-44 -58H56V-48H-44Z" fill="#e9f7fb" /><path d="M-30 -58V-102H40V-58Z" fill="#46b9e3" /><path d="M-42 -100L-30 -122H42L54 -100Z" fill="#ff5a4d" />
      <path d="M-18 -92H14V-72H-18Z" fill="#eafaff" /><path d="M40 -122V-154L70 -145L40 -136" fill="#ff5a4d" />
    </g>
    <path d="M-68 4Q-82 -46 -62 -86Q-42 -46 -52 4Z" fill="#ffd21f" {...ink} /><path d="M-60 2L-62 -78" stroke="#ff5a4d" strokeWidth={5} />
  </g>
);

const Whale: React.FC<{ x: number; y: number; k: number }> = ({ x, y, k }) => (
  <g transform={`translate(${x} ${y}) scale(${k})`}>
    <ellipse cx={4} cy={22} rx={168} ry={20} fill="#06304f" opacity={0.4} />
    <path d="M-62 -58Q-68 -92 -92 -96M-56 -58Q-54 -98 -30 -104M-59 -58V-112" fill="none" stroke="#e8fbff" strokeWidth={8} strokeLinecap="round" />
    <path d="M-140 12Q-144 -44 -76 -52Q10 -58 74 -14Q104 0 122 -22Q104 -40 100 -62Q126 -60 136 -40Q148 -60 174 -56Q168 -30 144 -18Q132 14 92 18Z" fill="#35577a" {...ink} strokeWidth={5} />
    <path d="M-139 -4Q-90 6 -48 0Q-20 6 -14 18L-140 16Z" fill="#dfe9ee" {...ink} /><path d="M-128 6H-40M-120 12H-30" stroke="#9fb4c2" strokeWidth={3} />
    <path d="M-34 4Q-26 34 6 38Q8 18 -8 2Z" fill="#294763" {...ink} />
    <circle cx={-92} cy={-14} r={5} fill={INK} /><circle cx={-93.5} cy={-15.5} r={1.8} fill="#fff" />
    <path d="M-164 22q16 -14 32 0q16 13 32 0q16 -14 32 0q16 13 32 0q16 -14 32 0q16 13 32 0q16 -14 32 0q16 13 32 0q16 -14 32 0q16 13 32 0" fill="none" stroke="#dff6fb" strokeWidth={7} strokeLinecap="round" />
  </g>
);

const Sail: React.FC<{ x: number; y: number; k: number }> = ({ x, y, k }) => (
  <g transform={`translate(${x} ${y}) scale(${k})`}>
    <ellipse cx={4} cy={24} rx={66} ry={9} fill="#06304f" opacity={0.4} />
    <path d="M2 0V-104Q48 -56 50 -10H2Z" fill="#fff" {...ink} /><path d="M-6 -8V-88Q-34 -48 -42 -8Z" fill="#ff7a4d" {...ink} />
    <path d="M-54 0H60Q50 24 30 24H-32Q-48 20 -54 0Z" fill="#8a3b2c" {...ink} /><path d="M58 24q16 -9 30 0M66 10q12 -7 24 0" fill="none" stroke="#fff" strokeWidth={5} strokeLinecap="round" />
  </g>
);

const Surfer: React.FC<{ x: number; y: number; k: number }> = ({ x, y, k }) => (
  <g transform={`translate(${x} ${y}) scale(${k})`}>
    <path d="M-120 40Q-90 -52 -8 -62Q46 -64 52 -26Q30 -40 10 -22Q-8 8 60 24Q90 34 120 40Z" fill="#4cc3dc" {...ink} /><path d="M-92 26Q-66 -34 -10 -42M-60 30Q-46 -8 -16 -20" fill="none" stroke="#c9f3f7" strokeWidth={6} strokeLinecap="round" /><path d="M-132 40q16 -14 32 0q16 13 33 0q16 -14 33 0q16 13 33 0q16 -14 33 0q16 13 33 0q16 -14 33 0q16 13 33 0" fill="none" stroke="#dff6fb" strokeWidth={8} strokeLinecap="round" />
    <path d="M-8 -62Q46 -64 52 -26Q38 -38 24 -32Q6 -50 -8 -62Z" fill="#fff" {...ink} />
    <g transform="translate(46 14) rotate(9)"><path d="M-46 0Q0 14 54 -4Q30 -12 -46 0Z" fill="#ffd21f" {...ink} />
      <path d="M-10 -2L-4 -22L12 -34M20 -4L20 -20L12 -34" fill="none" stroke={INK} strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" /><path d="M12 -34L16 -60" stroke="#d8303f" strokeWidth={17} strokeLinecap="round" />
      <path d="M14 -56L-12 -52M18 -56L42 -62" stroke="#b5733f" strokeWidth={8} strokeLinecap="round" /><circle cx={19} cy={-80} r={12} fill="#b5733f" {...ink} /><path d="M7 -82Q10 -96 24 -92Q32 -88 30 -82Q18 -88 7 -82Z" fill={INK} /></g>
  </g>
);

const WAVES = [[40, 1115], [190, 1180], [60, 1255], [290, 1260], [90, 1480], [300, 1470], [380, 1560], [60, 1640], [420, 1650], [160, 1790], [520, 1790], [700, 1840], [330, 1850], [30, 900]];

const Compass: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={44} fill="#0b3b60" opacity={0.7} stroke="#fff3d6" strokeWidth={4} />
    <path d="M0 -58L14 0H-14Z" fill="#ff5a4d" {...ink} /><path d="M0 40L14 0H-14Z" fill="#fff3d6" {...ink} />
  </g>
);

const Art: React.FC = () => {
  const [x] = RENO;
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
      <defs>
        <linearGradient id="fade4" gradientUnits="userSpaceOnUse" x1={0} y1={0} x2={0} y2={H}><stop offset={0.232} stopColor="#fff" stopOpacity={0} /><stop offset={0.262} stopColor="#fff" /><stop offset={0.763} stopColor="#fff" /><stop offset={0.781} stopColor="#fff" stopOpacity={0} /></linearGradient>
        <mask id="mer4" maskUnits="userSpaceOnUse" x={0} y={0} width={W} height={H}><rect width={W} height={H} fill="url(#fade4)" /></mask>
        <marker id="arr4" viewBox="0 0 10 10" refX={6} refY={5} markerWidth={3.2} markerHeight={3.2} orient="auto"><path d="M0 0L10 5L0 10Z" fill="#fff" /></marker>
      </defs>
      <image href={RELIEF} width={W} height={H} />
      <path d={OTHERS} fill="none" stroke="#81765f" strokeWidth={3} strokeLinejoin="round" />
      <clipPath id="lk4"><rect y={436} width={W} height={H} /></clipPath><path d={LAKES} clipPath="url(#lk4)" fill="#49b7d6" stroke="#1d5d80" strokeWidth={2} />
      {[CA, NV].map((d, i) => <path key={i} d={d} fill="none" stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />)}
      <g fill="none" stroke="#d5f3fb" strokeWidth={4} strokeLinecap="round" opacity={0.4}>{WAVES.map(([a, b], i) => <path key={i} d={`M${a! - 24} ${b}q12 -11 24 0q12 11 24 0`} />)}</g>
      <Compass x={112} y={1150} />
      <Sail x={250} y={1255} k={0.72} />
      <Whale x={205} y={1430} k={0.92} />
      <Surfer x={625} y={1690} k={0.85} />
      {/* the meridian through Reno: one longitude, so a true vertical on this map */}
      <g mask="url(#mer4)">
        <rect x={x - 26} y={430} width={52} height={1110} fill={LINE} opacity={0.28} />
        <rect x={x - 11} y={430} width={22} height={1110} fill={INK} /><rect x={x - 6.5} y={430} width={13} height={1110} fill={LINE} />
      </g>
      {/* from the line, east to Los Angeles */}
      <path d={`M${x + 20} ${LA[1]}H${LA[0] - 44}`} stroke={INK} strokeWidth={22} strokeLinecap="round" />
      <path d={`M${x + 20} ${LA[1]}H${LA[0] - 48}`} stroke="#fff" strokeWidth={11} strokeLinecap="round" markerEnd="url(#arr4)" />
      <Reno x={775} y={684} k={0.92} />
      <Beach x={846} y={1370} k={0.78} />
      {[RENO, LA].map(([a, b], i) => <g key={i}><circle cx={a} cy={b} r={27} fill={INK} /><circle cx={a} cy={b} r={21} fill="#fff" /><circle cx={a} cy={b} r={11} fill={i ? "#0f7fc0" : "#d8303f"} /></g>)}
    </svg>
  );
};

const City: React.FC<{ x: number; y: number; name: string; lon: string; size?: number }> = ({ x, y, name, lon, size = 54 }) => (
  <div data-text style={{ position: "absolute", left: x, top: y, transform: "translateY(-50%)", background: brand.paper, color: INK, border: `5px solid ${INK}`, borderRadius: 18, padding: "8px 22px 10px", fontSize: size, fontWeight: 900, lineHeight: 1.08, whiteSpace: "nowrap", boxShadow: "0 8px 20px rgba(0,0,0,.4)" }}>
    {name}<br /><span style={{ fontWeight: 800, fontSize: size, color: "#b3202f" }}>{lon}</span>
  </div>
);
const State: React.FC<{ x: number; y: number; children: string }> = ({ x, y, children }) => (
  <div data-text style={{ position: "absolute", left: x, top: y, transform: "translate(-50%,-50%)", fontSize: 58, fontWeight: 900, color: "#fff", letterSpacing: "0.02em", lineHeight: 1.1, WebkitTextStroke: `11px ${INK}`, paintOrder: "stroke fill" }}>{children}</div>
);

const Story: React.FC = () => (
  <Slide kind={KIND} bg="#12659a" art={<Art />}>
    <Scrim top={540} color="16,26,48" />
    <Scrim bottom={450} color="8,30,56" />
    {/* quiets the small islands behind the source lines */}
    <div style={{ position: "absolute", left: 40, top: 1512, width: 640, height: 66, borderRadius: 30, background: "#0f4a74", opacity: 0.88, filter: "blur(9px)" }} />
    <Headline kind={KIND} y={240} size={78} accent={brand.accent}><b>Reno</b> is farther west than Los Angeles</Headline>
    <State x={290} y={850}>California</State>
    <State x={840} y={960}>Nevada</State>
    <City x={528} y={RENO[1] + 14} name="Reno" lon="119.8°W" />
    <City x={LA[0] + 42} y={LA[1] - 14} name="Los Angeles" lon="118.2°W" size={49} />
    <div style={{ whiteSpace: "pre-line" }}><Foot kind={KIND} brand={brand} source={"Data: US Census Bureau, The Nevada Independent\nTerrain: USGS, NOAA (Terrain Tiles)"} /></div>
  </Slide>
);

const item: SocialItem = { channel: "geography-maps-geopolitical-mysteries", kind: KIND, slides: [Story] };
export default item;
