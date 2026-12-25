/**
 * S-20261226-nb-4 (Story, fact): one clock, two mornings. On 1 January 2027 the sun rises at about 5:53 at Dong
 * (Arunachal Pradesh) and about 7:38 at Guhar Moti (Kutch, Gujarat) (Business Today, from the day file). India's
 * official map (flat/india.tsx) at about 6:45 that morning: the day/night line is computed from the sun's declination
 * and the equation of time, so the lit side is the east and the south, and the twilight behind it deepens with the
 * sun's true depth below the horizon. City lights burn only where the sun is still well down.
 */
import React from "react";
import { geoEquirectangular } from "d3-geo";

import { BRANDS, Foot, Headline, Slide, type SocialItem } from "../kit";
import { IndiaMap, INDIA_STATES, indiaOutline, stateColours, stateShape } from "../../flat/india";
import { useMap } from "../../flat/map";
import { INK } from "../../flat/kit";

const brand = BRANDS["india-maps"];
const KIND = "story" as const;
const W = 1080, H = 1920;
type LL = [number, number];

// ---- the map's camera: the whole official outline, a little right of the middle (the Kutch tag sits on the sea) -------
const PX_DEG = 33.5, LON0 = 66.3, LAT_TOP = 53.45;            // the degree at x = 0 and at y = 0
const FRAME = { center: [LON0 + W / 2 / PX_DEG, LAT_TOP - H / 2 / PX_DEG] as LL, scale: (PX_DEG * 180) / Math.PI };
const P = geoEquirectangular().scale(FRAME.scale).center(FRAME.center).translate([W / 2, H / 2]) as unknown as (p: LL) => [number, number];

// ---- the sun at 06:45 IST (01:15 UT), 1 January 2027 -----------------------------------------------------------------
const RAD = Math.PI / 180, DECL = -23.0 * RAD, EOT_MIN = -3.4, UT = 6.75 - 5.5;
const SUN_LON = -15 * (UT + EOT_MIN / 60 - 12);              // where the sun stands overhead, degrees east
/** The longitude at which the sun is `alt` degrees high at this latitude, on the morning side. */
const lonAt = (lat: number, alt: number): number => {
  const c = (Math.sin(alt * RAD) - Math.sin(lat * RAD) * Math.sin(DECL)) / (Math.cos(lat * RAD) * Math.cos(DECL));
  return SUN_LON - Math.acos(Math.max(-1, Math.min(1, c))) / RAD;
};
const altAt = ([lon, lat]: LL): number =>
  Math.asin(Math.sin(lat * RAD) * Math.sin(DECL) + Math.cos(lat * RAD) * Math.cos(DECL) * Math.cos((lon - SUN_LON) * RAD)) / RAD;
const RISE = -0.833;                                         // sunrise: the disc's upper edge, with refraction
const LATS = Array.from({ length: 63 }, (_, i) => 56 - i);
const curve = (alt: number) => LATS.map((lat) => P([lonAt(lat, alt), lat]).map((v) => v.toFixed(1)).join(" ")).join(" L ");
const westOf = (alt: number) => `M -50 -50 L ${curve(alt)} L -50 ${H + 50} Z`;
const eastOf = (alt: number) => `M ${W + 50} -50 L ${curve(alt)} L ${W + 50} ${H + 50} Z`;

const DONG: LL = [97.04, 28.17], GUHAR: LL = [68.03, 23.71];
const pD = P(DONG), pG = P(GUHAR);

/** Cities whose lights show while it is still dark: lon, lat, size. */
const CITIES: [number, number, number][] = [
  [77.2, 28.6, 10], [72.85, 19.1, 10], [72.58, 23.03, 8], [75.8, 26.9, 7], [73.85, 18.52, 7], [72.83, 21.17, 6.5], [73.02, 26.28, 5.5],
  [70.8, 22.3, 5.5], [73.2, 22.3, 5.5], [75.86, 22.72, 6], [77.41, 23.26, 6], [75.86, 30.9, 6], [74.87, 31.63, 5], [76.78, 30.73, 5.5],
  [74.8, 34.08, 5], [74.86, 32.73, 4.5], [73.68, 24.58, 4.5], [75.86, 25.18, 4.5], [73.31, 28.02, 4.5], [79.09, 21.15, 6], [78.0, 27.18, 5.5],
  [78.03, 30.32, 5], [77.17, 31.1, 4], [73.79, 20.0, 5], [75.34, 19.88, 5], [78.18, 26.22, 5], [70.07, 22.47, 4.5], [69.67, 23.24, 4.5],
  [72.15, 21.77, 4.5], [77.58, 34.16, 3.5], [74.64, 26.45, 4.5], [76.13, 32.1, 3], [70.9, 26.92, 3.5], [73.83, 15.49, 4.5], [74.24, 16.7, 4.5],
  [75.92, 17.66, 4.5], [77.3, 19.15, 3.5], [79.94, 23.17, 5], [80.33, 26.46, 6], [79.42, 28.36, 4.5], [76.0, 21.0, 3.5], [71.5, 25.75, 3.5],
  [67.01, 24.86, 8], [74.35, 31.55, 8], [73.1, 33.6, 6], [68.37, 25.4, 5], [71.47, 30.2, 5.5], [66.99, 30.2, 4], [73.08, 31.42, 5.5], [68.86, 27.7, 4],
];
const rnd = (i: number, s: number) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };

const BANDS = Array.from({ length: 52 }, (_, i) => RISE - i * 0.25);

const Light: React.FC = () => {
  const { path } = useMap();
  const india = path(indiaOutline()) ?? "";
  return (
    <>
      <defs>
        <clipPath id="nb4in"><path d={india} /></clipPath>
        <clipPath id="nb4day"><path d={eastOf(RISE)} /></clipPath>
        <clipPath id="nb4night"><path d={westOf(RISE)} /></clipPath>
        <radialGradient id="nb4sun" gradientUnits="userSpaceOnUse" cx={SUN[0]} cy={SUN[1]} r={900}>
          <stop offset="0" stopColor="#fff6c8" stopOpacity={1} /><stop offset="0.16" stopColor="#ffdf7a" stopOpacity={0.85} />
          <stop offset="0.45" stopColor="#ffae3d" stopOpacity={0.42} /><stop offset="1" stopColor="#ff8a2b" stopOpacity={0.12} />
        </radialGradient>
        <clipPath id="nb4isl"><rect x={P([91.5, 14])[0]} y={P([91.5, 14.2])[1]} width={110} height={300} /></clipPath>
        <filter id="nb4b1" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={26} /></filter>
        <filter id="nb4b2" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={7} /></filter>
        <radialGradient id="nb4city"><stop offset="0" stopColor="#fff3c0" /><stop offset="0.3" stopColor="#ffd05a" stopOpacity={0.75} /><stop offset="1" stopColor="#ffb02e" stopOpacity={0} /></radialGradient>
      </defs>
      {/* the day: golden, strongest by the sun */}
      <path d={eastOf(RISE)} fill="#ffc777" opacity={0.6} />
      <path d={eastOf(RISE)} fill="url(#nb4sun)" style={{ mixBlendMode: "screen" }} opacity={0.75} />
      {/* the night: a step at the line, then deeper with the sun's depth */}
      <path d={westOf(RISE)} fill="#1a2f78" opacity={0.5} />
      {BANDS.map((a, i) => <path key={i} d={westOf(a)} fill="#071338" opacity={0.026} />)}
      {/* India stays a tone brighter than the land round it, on both sides */}
      <g clipPath="url(#nb4in)">
        <path d={westOf(RISE)} fill="#5f86ea" opacity={0.3} />
        <path d={eastOf(RISE)} fill="#ffe9a0" opacity={0.2} />
      </g>
      <g clipPath="url(#nb4night)">
        {INDIA_STATES.map((n) => { const s = stateShape(n); return s ? <path key={n} d={path(s) ?? undefined} fill="none" stroke="#a9c3ff" strokeWidth={2} strokeLinejoin="round" opacity={0.5} /> : null; })}
        <path d={india} fill="none" stroke="#7ea6ff" strokeWidth={14} opacity={0.45} filter="url(#nb4b2)" />
        <path d={india} fill="none" stroke="#cfdcff" strokeWidth={4} strokeLinejoin="round" />
      </g>
      <g clipPath="url(#nb4day)">
        <path d={india} fill="none" stroke="#5a2c0c" strokeWidth={5} strokeLinejoin="round" />
        <path d={india} fill="#ffe08a" stroke="#ffe08a" strokeWidth={3.5} strokeLinejoin="round" clipPath="url(#nb4isl)" />
        {/* sun glitter on the Bay of Bengal */}
        {Array.from({ length: 120 }, (_, i) => {
          const k = rnd(i, 5), x = SUN[0] - 120 - k * 430, y = SUN[1] + (rnd(i, 6) - 0.5) * (50 + k * 330), l = 12 + rnd(i, 7) * 26;
          const over = x < 750 + (1100 - y) * 1.15 || (x > 855 && y > 1310) || y < 1080;
          return over ? null : <path key={i} d={`M ${x} ${y} q ${l / 2} -5 ${l} 0`} fill="none" stroke="#fff4c2" strokeWidth={3.5} strokeLinecap="round" opacity={0.85 - k * 0.5} />;
        })}
      </g>
      {/* the line itself: the sunrise running across the country */}
      <path d={`M ${curve(RISE)}`} fill="none" stroke="#ff7a2b" strokeWidth={70} opacity={0.5} filter="url(#nb4b1)" />
      <path d={`M ${curve(RISE)}`} fill="none" stroke="#ffd98a" strokeWidth={16} opacity={0.85} filter="url(#nb4b2)" />
      <path d={`M ${curve(RISE)}`} fill="none" stroke="#fff3cf" strokeWidth={5} />
      {/* the lights of cities still in the dark */}
      {CITIES.map(([lon, lat, r], i) => {
        const deep = Math.min(1, Math.max(0, (RISE - altAt([lon, lat])) / 5));
        if (deep <= 0.12) return null;
        const [x, y] = P([lon, lat]);
        return (
          <g key={i} opacity={0.35 + 0.65 * deep}>
            <circle cx={x} cy={y} r={r * 2.9} fill="url(#nb4city)" />
            <circle cx={x} cy={y} r={r * 0.42} fill="#fffbe6" />
            {[0, 1, 2, 3, 4].map((j) => { const a = rnd(i, j) * 6.28, d = r * (1.3 + rnd(j, i) * 1.8); return <circle key={j} cx={x + Math.cos(a) * d} cy={y + Math.sin(a) * d} r={1.7} fill="#ffe08a" />; })}
          </g>
        );
      })}
    </>
  );
};

const SUN: [number, number] = [1062, 1190];
const Sun: React.FC = () => (
  <g>
    <circle cx={SUN[0]} cy={SUN[1]} r={190} fill="#ffe9a0" opacity={0.55} filter="url(#nb4b1)" />
    {Array.from({ length: 24 }, (_, i) => {
      const a = i * 15 * RAD, r0 = 122, r1 = i % 2 ? 158 : 190, s = 0.055;
      return <path key={i} d={`M ${SUN[0] + Math.cos(a - s) * r0} ${SUN[1] + Math.sin(a - s) * r0} L ${SUN[0] + Math.cos(a) * r1} ${SUN[1] + Math.sin(a) * r1} L ${SUN[0] + Math.cos(a + s) * r0} ${SUN[1] + Math.sin(a + s) * r0} Z`} fill="#fff0ad" />;
    })}
    <circle cx={SUN[0]} cy={SUN[1]} r={104} fill="#ffc22e" stroke="#e8761a" strokeWidth={6} />
    <circle cx={SUN[0] - 10} cy={SUN[1] - 12} r={84} fill="#ffdc5e" />
    <circle cx={SUN[0] - 24} cy={SUN[1] - 30} r={48} fill="#fff3b4" opacity={0.8} />
  </g>
);

/** Stars over the dark west, thinning out towards the dawn, off India. */
const Stars: React.FC = () => (
  <g>
    {Array.from({ length: 150 }, (_, i) => {
      const x = rnd(i, 1) * 760, y = rnd(i, 2) * H, lon = LON0 + x / PX_DEG, lat = LAT_TOP - y / PX_DEG;
      const a = altAt([lon, lat]);
      if (a > -7 || (lat < 37.5 && lat > 7 && lon > 67.6 + Math.max(0, 21 - lat) * 0.45)) return null;
      const r = 1.6 + rnd(i, 3) * 2.2, o = Math.min(1, (-a - 6) / 6);
      return i % 9 === 0
        ? <path key={i} d={`M ${x} ${y - 13} L ${x + 3} ${y - 3} L ${x + 13} ${y} L ${x + 3} ${y + 3} L ${x} ${y + 13} L ${x - 3} ${y + 3} L ${x - 13} ${y} L ${x - 3} ${y - 3} Z`} fill="#ffffff" opacity={o} />
        : <circle key={i} cx={x} cy={y} r={r} fill="#e8efff" opacity={o * 0.85} />;
    })}
  </g>
);

const Pin: React.FC<{ at: [number, number]; c: string }> = ({ at: [x, y], c }) => (
  <g transform={`translate(${x} ${y})`}>
    <ellipse cx={0} cy={2} rx={15} ry={6} fill="#000" opacity={0.4} />
    <path d="M 0 0 C -7 -20 -27 -32 -27 -54 A 27 27 0 1 1 27 -54 C 27 -32 7 -20 0 0 Z" fill={c} stroke="#ffffff" strokeWidth={5} strokeLinejoin="round" />
    <circle cx={0} cy={-54} r={10} fill="#ffffff" />
  </g>
);

/** A wall clock at h:mm. */
const Clock: React.FC<{ h: number; m: number; r: number; face: string; ink: string; rim: string }> = ({ h, m, r, face, ink, rim }) => {
  const hand = (deg: number, len: number, w: number, c: string) => <line x1={-Math.sin(deg * RAD) * 8} y1={Math.cos(deg * RAD) * 8} x2={Math.sin(deg * RAD) * len} y2={-Math.cos(deg * RAD) * len} stroke={c} strokeWidth={w} strokeLinecap="round" />;
  return (
    <svg width={r * 2 + 12} height={r * 2 + 12} viewBox={`${-r - 6} ${-r - 6} ${r * 2 + 12} ${r * 2 + 12}`} style={{ display: "block", flex: "none" }}>
      <circle r={r} fill={face} stroke={rim} strokeWidth={9} />
      {Array.from({ length: 12 }, (_, i) => <line key={i} x1={0} x2={0} y1={-r + 9} y2={-r + (i % 3 ? 15 : 21)} stroke={ink} strokeWidth={i % 3 ? 3 : 5} strokeLinecap="round" transform={`rotate(${i * 30})`} />)}
      {hand((h + m / 60) * 30, r * 0.46, 8, ink)}{hand(m * 6, r * 0.7, 5.5, "#e4482b")}
      <circle r={6} fill={ink} />
    </svg>
  );
};

const LINK = "#ffffff";
const Art: React.FC = () => (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
    <IndiaMap w={W} h={H} frame={FRAME} dim={0.3} sheet="#fbeec4"
      states={Object.fromEntries(Object.entries(stateColours(["#f7d58a", "#f3b98a", "#cfdc9a", "#f6e3a8", "#eec1a8"])).map(([n, fill]) => [n, { fill }]))}>
      <Light />
      <Sun />
      <Stars />
      <path d={`M ${pG[0]} ${pG[1]} L ${pG[0]} 1120`} stroke={LINK} strokeWidth={5} strokeDasharray="4 12" strokeLinecap="round" fill="none" />
      <Pin at={pD} c="#e4482b" /><Pin at={pG} c="#3f6df0" />
    </IndiaMap>
    <defs><linearGradient id="nb4top" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#071338" stopOpacity={0.9} /><stop offset="0.7" stopColor="#071338" stopOpacity={0.72} /><stop offset="1" stopColor="#071338" stopOpacity={0} /></linearGradient>
      <linearGradient id="nb4bot" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#071338" stopOpacity={0} /><stop offset="0.5" stopColor="#071338" stopOpacity={0.75} /><stop offset="1" stopColor="#071338" stopOpacity={0.9} /></linearGradient></defs>
    <rect width={W} height={640} fill="url(#nb4top)" /><rect y={1500} width={W} height={420} fill="url(#nb4bot)" />
  </svg>
);

const Tag: React.FC<{ x: number; y: number; place: string[]; time: string; h: number; m: number; night?: boolean; column?: boolean }> = ({ x, y, place, time, h, m, night, column }) => (
  <div style={{ position: "absolute", left: x, top: y, display: "flex", flexDirection: column ? "column" : "row", alignItems: column ? "flex-start" : "center", gap: column ? 6 : 16, ...(column ? {} : { padding: "14px 20px", borderRadius: 24, boxShadow: "0 10px 26px rgba(0,0,0,.45)", border: "4px solid #e8761a" }),
    background: column ? undefined : brand.paper, color: night ? "#ffffff" : INK, textShadow: column ? "0 2px 8px rgba(4,10,40,.95), 0 0 16px rgba(4,10,40,.8)" : undefined }}>
    <Clock h={h} m={m} r={56} face={night ? "#e6edff" : "#ffffff"} ink={INK} rim={night ? "#6f92f5" : "#ffb02e"} />
    <div style={{ whiteSpace: "nowrap", lineHeight: 1.3 }}>
      {place.map((p) => <div key={p} data-text style={{ fontSize: 38, fontWeight: 700 }}>{p}</div>)}
      <div data-text style={{ fontSize: column ? 41 : 46, fontWeight: 900, color: night ? "#ffd84a" : "#c23a16" }}>{time}</div>
    </div>
  </div>
);

const Story: React.FC = () => (
  <Slide kind={KIND} art={<Art />} bg="#071338">
    <Headline kind={KIND} y={250} size={82} accent={brand.accent}><span style={{ lineHeight: 1.36 }}>घड़ी एक, पर सुबह<br /><b style={{ whiteSpace: "nowrap" }}>1 घंटा 45 मिनट</b> अलग</span></Headline>
    <div data-text style={{ position: "absolute", left: 70, top: 484, fontSize: 42, fontWeight: 700, color: "#ffffff", textShadow: "0 2px 10px rgba(0,0,0,.6)", whiteSpace: "nowrap" }}>1 जनवरी 2027 का सूर्योदय</div>
    <Tag x={602} y={592} place={["डोंग, अरुणाचल"]} time="लगभग 5:53" h={5} m={53} />
    <Tag x={26} y={1120} place={["गुहार मोती,", "गुजरात"]} time="लगभग 7:38" h={7} m={38} night column />
    {/* the foot stops short of the Nicobar islands, so no word sits on them */}
    <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 905 }}><Foot kind={KIND} brand={brand} source="स्रोत: Business Today, अनुमानित समय" /></div>
  </Slide>
);

const item: SocialItem = { channel: "india-maps", kind: KIND, slides: [Story] };
export default item;
