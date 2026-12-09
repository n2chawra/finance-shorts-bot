// Shared pieces for "How Mexico Got Its Borders (and Lost Half Its Map)" (long_map_history). One stage, the map of
// Mexico and the US Southwest on the channel's vintage look; the director's rings and lines come from each beat's
// params (params.geo), its colours by name below, its figures from params.fig. The small things drawn on the map
// (wagons, missions, forts, a mill, a train) are built from the flat kit's shapes.
import React from "react";
import { Ball, Block, INK, Limb, shade } from "../../flat/kit";
import { country, useMap, type Fill } from "../../flat/map";
import { ringFeature } from "../../flat/history";

export type LL = [number, number];

export const SEA = "#5f9fae";

/** Named colours: params name them, so no colour code sits in the script. */
export const COL: Record<string, string> = {
  mx: "#2f8a55", us: "#5b7fb8", tx: "#e08a2e", cede: "#c94c3c", gad: "#8e5ea2", ca: "#3a8fb0", gold: "#ffd84a",
  red: "#ff5a4a", blue: "#5b9bff", green: "#3fd27a", river: "#4fb3e8", rail: "#3b2f2a", navy: "#2c4a8a", pale: "#cfe6ff",
  cream: "#fff3c4", mint: "#c8ffd8", brown: "#7a5a3a", slate: "#3a5a7a", olive: "#5a7a3a", amber: "#e0a030", white: "#ffffff",
};
export const col = (name?: string, dflt = "#ffffff"): string => (name ? COL[name] ?? dflt : dflt);

/** Each country's own flag when a beat shows it (the flag table's names). */
export const FLAGS: Record<string, Fill> = {
  mexico: { fill: "#2f8a55", flag: "Mexico" },
  usa: { fill: "#5b7fb8", flag: "United States of America" },
  spain: { fill: "#c8102e", flag: "Spain" },
  guatemala: { fill: "#4997d0", flag: "Guatemala" },
};
export const flagOf = (name: string): string | undefined => {
  const key = name === "United States of America" ? "usa" : name.toLowerCase();
  return FLAGS[key]?.flag;
};

/** The countries drawn on this stage (a regional map at 50m detail). */
export const NEAR = ["Mexico", "United States of America", "Canada", "Guatemala", "Belize", "El Salvador", "Honduras", "Nicaragua",
  "Costa Rica", "Panama", "Cuba", "Bahamas", "Jamaica", "Haiti", "Dominican Rep.", "Colombia", "Venezuela", "Puerto Rico"];

/** Children drawn only on the land of `names` (a ring that runs out to sea paints the land alone). */
export const LandClip: React.FC<{ names: string[]; id: string; children: React.ReactNode }> = ({ names, id, children }) => {
  const { path } = useMap();
  const ds = names.map((n) => country(n, "50m")).filter(Boolean).map((c) => path(c!) ?? "");
  return (
    <g>
      <defs><clipPath id={id}>{ds.map((d, i) => <path key={i} d={d} />)}</clipPath></defs>
      <g clipPath={`url(#${id})`}>{children}</g>
    </g>
  );
};

/** A [lon, lat] ring's path on the current map. */
export const useRingPath = () => {
  const { path } = useMap();
  return (ring: LL[]) => path(ringFeature(ring)) ?? "";
};

// ------------------------------------------------------------------ small things on the map
type P = { x: number; y: number; s?: number; t?: number };

export const Wagon: React.FC<P> = ({ x, y, s = 1, t = 0 }) => {
  const r = (a: number) => (t * 6 + a) % 360;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={0} cy={4} rx={70} ry={10} fill={INK} opacity={0.25} />
      <Block x={-55} y={-48} w={110} h={30} fill="#8a5a32" />
      <path d="M-58,-48 C-58,-110 58,-110 58,-48 Z" fill="#f4ecd8" stroke={INK} strokeWidth={5} />
      <path d="M-30,-48 C-30,-96 -26,-100 -20,-102 M0,-48 L0,-104 M30,-48 C30,-96 26,-100 20,-102" stroke="#c9bfa5" strokeWidth={4} fill="none" />
      {[-35, 35].map((cx) => (
        <g key={cx} transform={`translate(${cx} -12) rotate(${r(cx)})`}>
          <circle r={18} fill="#5b3a1e" stroke={INK} strokeWidth={5} />
          <path d="M-18,0 L18,0 M0,-18 L0,18" stroke="#c9a46a" strokeWidth={3} />
        </g>
      ))}
    </g>
  );
};

export const Mission: React.FC<P> = ({ x, y, s = 1, t = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={4} rx={70} ry={10} fill={INK} opacity={0.25} />
    <Block x={-60} y={-60} w={90} h={60} fill="#f1e3c6" />
    <Block x={20} y={-110} w={40} h={110} fill="#efdcb8" />
    <path d="M16,-110 Q40,-140 64,-110 Z" fill="#c76a3a" stroke={INK} strokeWidth={4} />
    <path d="M-64,-60 L-15,-86 L34,-60 Z" fill="#c76a3a" stroke={INK} strokeWidth={4} />
    <rect x={-25} y={-36} width={22} height={36} rx={10} fill="#5b3a1e" stroke={INK} strokeWidth={3} />
    <g transform={`translate(40 -88) rotate(${Math.sin(t / 10) * 18})`}>
      <path d="M-9,0 Q-9,-14 0,-14 Q9,-14 9,0 Z" fill="#d6a43a" stroke={INK} strokeWidth={3} />
    </g>
    <Limb a={[40, -140]} b={[40, -160]} color={INK} w={4} />
    <Limb a={[33, -153]} b={[47, -153]} color={INK} w={4} />
  </g>
);

export const Fort: React.FC<P> = ({ x, y, s = 1, t = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={4} rx={80} ry={10} fill={INK} opacity={0.25} />
    <Block x={-70} y={-50} w={140} h={50} fill="#d9b98a" />
    {[-70, -35, 0, 35].map((bx) => <Block key={bx} x={bx} y={-62} w={20} h={14} fill="#d9b98a" />)}
    <rect x={-14} y={-30} width={28} height={30} fill="#5b3a1e" stroke={INK} strokeWidth={3} />
    {[-50, 40].map((wx) => <rect key={wx} x={wx} y={-34} width={12} height={10} fill="#3a2a1a" />)}
    <Limb a={[60, -50]} b={[60, -110]} color={INK} w={4} />
    <path d={`M60,-110 L95,${-102 + Math.sin(t / 8) * 3} L60,-94 Z`} fill="#e0352b" stroke={INK} strokeWidth={3} />
  </g>
);

export const Ranch: React.FC<P> = ({ x, y, s = 1, t = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={4} rx={80} ry={10} fill={INK} opacity={0.25} />
    <Block x={-50} y={-50} w={80} h={50} fill="#e8cfa6" />
    <path d="M-58,-50 L-10,-82 L38,-50 Z" fill="#9b4a2a" stroke={INK} strokeWidth={4} />
    <rect x={-20} y={-30} width={18} height={30} fill="#5b3a1e" stroke={INK} strokeWidth={3} />
    {[40, 58, 76].map((fx) => <Limb key={fx} a={[fx, 0]} b={[fx, -26]} color="#8a5a32" w={5} />)}
    <Limb a={[36, -18]} b={[82, -18]} color="#8a5a32" w={4} />
    <path d={`M-30,-82 q4,-10 0,-20 q-4,-10 0,-20`} stroke="#bbb" strokeWidth={5} fill="none" opacity={0.5 + 0.3 * Math.sin(t / 7)} />
  </g>
);

export const Tipi: React.FC<P> = ({ x, y, s = 1, t = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={4} rx={50} ry={9} fill={INK} opacity={0.25} />
    <path d="M-45,0 L0,-90 L45,0 Z" fill="#e8d2a8" stroke={INK} strokeWidth={5} />
    <path d="M-30,-30 L30,-30" stroke="#b5452e" strokeWidth={8} />
    <path d="M-12,0 L0,-26 L12,0 Z" fill="#5b3a1e" />
    <path d="M-8,-90 L-18,-112 M8,-90 L18,-112" stroke={INK} strokeWidth={5} />
    <path d={`M0,-112 q6,-10 0,-20 q-6,-10 0,-20`} stroke="#bbb" strokeWidth={5} fill="none" opacity={0.4 + 0.3 * Math.sin(t / 6)} />
  </g>
);

export const Pueblo: React.FC<P> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={4} rx={80} ry={10} fill={INK} opacity={0.25} />
    <Block x={-70} y={-40} w={140} h={40} fill="#d7a86e" />
    <Block x={-45} y={-75} w={90} h={35} fill="#dcb07a" />
    <Block x={-20} y={-105} w={45} h={30} fill="#e0b984" />
    {[-55, -15, 30].map((wx) => <rect key={wx} x={wx} y={-26} width={14} height={14} fill="#4a3020" />)}
    <Limb a={[50, -40]} b={[58, -95]} color="#8a5a32" w={4} />
    <Limb a={[62, -40]} b={[70, -95]} color="#8a5a32" w={4} />
  </g>
);

export const Gate: React.FC<P> = ({ x, y, s = 1, t = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={4} rx={70} ry={10} fill={INK} opacity={0.25} />
    <Block x={-70} y={-90} w={18} h={90} fill="#8a5a32" />
    <Block x={52} y={-90} w={18} h={90} fill="#8a5a32" />
    <g transform={`rotate(${-35 - 10 * Math.sin(t / 14)} -52 -10)`}>
      <Block x={-52} y={-60} w={100} h={12} fill="#b07a46" />
      <Block x={-52} y={-30} w={100} h={12} fill="#b07a46" />
    </g>
  </g>
);

export const Mill: React.FC<P> = ({ x, y, s = 1, t = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={4} rx={80} ry={10} fill={INK} opacity={0.25} />
    <Block x={-60} y={-70} w={100} h={70} fill="#a8743f" />
    <path d="M-68,-70 L-10,-108 L48,-70 Z" fill="#6b4a2a" stroke={INK} strokeWidth={4} />
    <g transform={`translate(58 -30) rotate(${t * 4})`}>
      <circle r={34} fill="none" stroke="#5b3a1e" strokeWidth={8} />
      {[0, 45, 90, 135].map((a) => <Limb key={a} a={[-34 * Math.cos((a * Math.PI) / 180), -34 * Math.sin((a * Math.PI) / 180)]} b={[34 * Math.cos((a * Math.PI) / 180), 34 * Math.sin((a * Math.PI) / 180)]} color="#5b3a1e" w={5} />)}
    </g>
    <path d={`M30,2 q20,${4 + 3 * Math.sin(t / 5)} 40,0 t40,0`} stroke="#8ed0f0" strokeWidth={7} fill="none" />
  </g>
);

export const Nugget: React.FC<P> = ({ x, y, s = 1, t = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-30,0 L-22,-24 L4,-32 L28,-18 L30,4 L6,14 L-20,10 Z" fill="#f2c230" stroke={INK} strokeWidth={5} />
    <path d="M-16,-14 L2,-22 L14,-12" stroke="#fff3a0" strokeWidth={5} fill="none" />
    {[0, 1, 2, 3].map((i) => {
      const a = (i * Math.PI) / 2 + t / 12;
      const r = 46 + 6 * Math.sin(t / 5 + i);
      return <path key={i} d={`M${Math.cos(a) * r},${Math.sin(a) * r - 8} l6,-14 l6,14 l-6,14 z`} fill="#fff6c0" opacity={0.85} />;
    })}
  </g>
);

export const Treaty: React.FC<P> = ({ x, y, s = 1, t = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={6} rx={90} ry={12} fill={INK} opacity={0.25} />
    <Block x={-80} y={-26} w={160} h={22} fill="#7a4a26" />
    <Limb a={[-66, -4]} b={[-66, 30]} color="#5b3a1e" w={8} />
    <Limb a={[66, -4]} b={[66, 30]} color="#5b3a1e" w={8} />
    <g transform={`rotate(${-6 + Math.sin(t / 20) * 1.5} 0 -60)`}>
      <rect x={-48} y={-112} width={96} height={86} fill="#fbf3dc" stroke={INK} strokeWidth={4} />
      {[0, 1, 2, 3, 4].map((i) => <line key={i} x1={-34} y1={-96 + i * 13} x2={i === 4 ? 4 : 34} y2={-96 + i * 13} stroke="#9b8b6a" strokeWidth={4} />)}
      <path d="M8,-42 q10,-10 18,0 t16,-4" stroke="#1d2a6b" strokeWidth={4} fill="none" />
      <circle cx={-26} cy={-40} r={10} fill="#c0392b" stroke={INK} strokeWidth={3} />
    </g>
  </g>
);

export const Paper: React.FC<P> = ({ x, y, s = 1, t = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(${-4 + Math.sin(t / 18) * 2})`}>
    <rect x={-44} y={-110} width={88} height={110} fill="#fbf3dc" stroke={INK} strokeWidth={4} />
    {[0, 1, 2, 3, 4, 5].map((i) => <line key={i} x1={-30} y1={-92 + i * 13} x2={i === 5 ? 0 : 30} y2={-92 + i * 13} stroke="#9b8b6a" strokeWidth={4} />)}
    <path d="M0,-18 q10,-10 18,0 t16,-4" stroke="#1d2a6b" strokeWidth={4} fill="none" />
  </g>
);

export const Cactus: React.FC<P> = ({ x, y, s = 1, t = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(${Math.sin(t / 25) * 2})`}>
    <ellipse cx={0} cy={4} rx={30} ry={7} fill={INK} opacity={0.25} />
    <Limb a={[0, 0]} b={[0, -80]} color="#3f8f4a" w={22} />
    <path d="M0,-40 L-22,-40 L-22,-62" stroke={INK} strokeWidth={20} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M0,-40 L-22,-40 L-22,-62" stroke="#3f8f4a" strokeWidth={12} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M0,-52 L20,-52 L20,-72" stroke={INK} strokeWidth={20} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M0,-52 L20,-52 L20,-72" stroke="#3f8f4a" strokeWidth={12} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </g>
);

export const Palm: React.FC<P> = ({ x, y, s = 1, t = 0 }) => {
  const sway = Math.sin(t / 18) * 6;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={0} cy={4} rx={30} ry={7} fill={INK} opacity={0.25} />
      <path d={`M0,0 Q6,-50 ${sway},-100`} stroke={INK} strokeWidth={16} fill="none" strokeLinecap="round" />
      <path d={`M0,0 Q6,-50 ${sway},-100`} stroke="#8a5a32" strokeWidth={9} fill="none" strokeLinecap="round" />
      {[-150, -110, -70, -30, 10].map((a, i) => (
        <path key={i} transform={`translate(${sway} -100) rotate(${a + sway})`} d="M0,0 Q30,-14 60,4 Q30,-4 0,0 Z" fill="#2f9a4a" stroke={INK} strokeWidth={4} />
      ))}
    </g>
  );
};

export const Hills: React.FC<P> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {[[-140, 110], [-40, 150], [70, 120], [160, 90]].map(([hx, hh], i) => (
      <g key={i}>
        <path d={`M${hx! - 80},0 L${hx},${-hh!} L${hx! + 80},0 Z`} fill={shade("#a0784a", -0.05 * i)} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <path d={`M${hx! - 22},${-hh! + 40} L${hx},${-hh!} L${hx! + 22},${-hh! + 40} Z`} fill="#f4efe4" />
      </g>
    ))}
  </g>
);

export const Coins: React.FC<P & { k: number }> = ({ x, y, s = 1, k }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={6} rx={70} ry={12} fill={INK} opacity={0.25 * Math.min(1, k)} />
    {[[-34, 0], [0, 0], [34, 0], [-17, -18], [17, -18], [0, -36]].map(([cx, cy], i) => {
      const kk = Math.max(0, Math.min(1, k * 6 - i));
      if (kk <= 0) return null;
      return (
        <g key={i} transform={`translate(${cx} ${cy! - (1 - kk) * 120})`}>
          <ellipse rx={26} ry={10} fill="#e8b62c" stroke={INK} strokeWidth={4} />
          <ellipse cy={-4} rx={26} ry={10} fill="#f6d04d" stroke={INK} strokeWidth={4} />
        </g>
      );
    })}
  </g>
);

export const Chest: React.FC<P & { open: number }> = ({ x, y, s = 1, open }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={6} rx={70} ry={12} fill={INK} opacity={0.25} />
    <Block x={-60} y={-60} w={120} h={60} fill="#8a5a32" />
    <rect x={-50} y={-50} width={100} height={20} fill="#3a2414" />
    <g transform={`rotate(${-70 * open} -60 -60)`}><Block x={-60} y={-84} w={120} h={24} fill="#a8743f" /></g>
    <Ball x={0} y={-30} r={8} fill="#d6a43a" />
  </g>
);

export const Skyline: React.FC<P & { k: number }> = ({ x, y, s = 1, k }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {[[-60, 70], [-30, 120], [0, 90], [30, 150], [60, 80]].map(([bx, bh], i) => {
      const h = bh! * Math.max(0, Math.min(1, k * 4 - i * 0.6));
      return h > 0 ? (
        <g key={i}>
          <rect x={bx! - 14} y={-h} width={28} height={h} fill={shade("#5c6b8a", 0.05 * i)} stroke={INK} strokeWidth={4} />
          {Array.from({ length: Math.floor(h / 22) }, (_, j) => <rect key={j} x={bx! - 7} y={-h + 8 + j * 22} width={14} height={8} fill="#ffe08a" />)}
        </g>
      ) : null;
    })}
  </g>
);

export const Train: React.FC<{ x: number; y: number; a: number; s?: number; t?: number }> = ({ x, y, a, s = 1, t = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${a}) scale(${s})`}>
    <Block x={-70} y={-40} w={90} h={36} fill="#2d2d3a" />
    <Block x={10} y={-64} w={40} h={60} fill="#3a3a4a" />
    <Block x={-60} y={-60} w={14} h={22} fill="#2d2d3a" />
    <path d="M-70,-4 L-90,6 L-70,6 Z" fill="#c0392b" stroke={INK} strokeWidth={3} />
    {[-50, -20, 20].map((wx) => <circle key={wx} cx={wx} cy={0} r={13} fill="#c0392b" stroke={INK} strokeWidth={4} />)}
    {[0, 1, 2].map((i) => <circle key={i} cx={-53 + 10 * i} cy={-74 - i * 18 - ((t * 1.5) % 18)} r={10 + i * 4} fill="#e8e8e8" opacity={0.7 - i * 0.18} />)}
  </g>
);

export const Ship: React.FC<{ x: number; y: number; s?: number; t?: number }> = ({ x, y, s = 1, t = 0 }) => (
  <g transform={`translate(${x} ${y + Math.sin(t / 8) * 3}) scale(${s})`}>
    <path d="M-60,0 L60,0 L44,24 L-44,24 Z" fill="#6b4a2a" stroke={INK} strokeWidth={5} />
    <Limb a={[0, 0]} b={[0, -90]} color={INK} w={5} />
    <path d={`M4,-86 Q${40 + Math.sin(t / 7) * 4},-50 4,-10 Z`} fill="#f4ecd8" stroke={INK} strokeWidth={4} />
    <path d={`M-4,-80 Q${-34 - Math.sin(t / 7) * 4},-50 -4,-20 Z`} fill="#f4ecd8" stroke={INK} strokeWidth={4} />
  </g>
);

/** The Republic of Texas flag (blue band with a white star; white over red), on a pole when `pole` is set. */
export const LoneStar: React.FC<{ x: number; y: number; w: number; t?: number; pole?: boolean }> = ({ x, y, w, t = 0, pole = true }) => {
  const h = (w * 2) / 3;
  const star = (cx: number, cy: number, r: number) =>
    Array.from({ length: 10 }, (_, i) => {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const rr = i % 2 ? r * 0.42 : r;
      return `${cx + Math.cos(a) * rr},${cy + Math.sin(a) * rr}`;
    }).join(" ");
  const sway = Math.sin(t / 9) * 4;
  const P = pole ? w * 1.6 : 0;
  return (
    <g transform={`translate(${x} ${y})`}>
      {pole ? <>
        <ellipse cx={0} cy={4} rx={w * 0.2} ry={w * 0.07} fill={INK} opacity={0.3} />
        <line x1={0} y1={0} x2={0} y2={-P} stroke={INK} strokeWidth={10} strokeLinecap="round" />
        <line x1={0} y1={0} x2={0} y2={-P} stroke="#d8d2c4" strokeWidth={4} />
      </> : null}
      <g transform={`translate(${pole ? 4 : -w / 2} ${pole ? -P + 4 : -h / 2}) skewY(${sway})`}>
        <rect x={0} y={0} width={w} height={h / 2} fill="#ffffff" />
        <rect x={0} y={h / 2} width={w} height={h / 2} fill="#bf0a30" />
        <rect x={0} y={0} width={w / 3} height={h} fill="#002868" />
        <polygon points={star(w / 6, h / 2, w * 0.11)} fill="#ffffff" />
        <rect x={0} y={0} width={w} height={h} fill="none" stroke={INK} strokeWidth={4} />
      </g>
    </g>
  );
};

/** Wave crests drifting on the sea, in screen space (they sit under the land, which covers them). */
export const SeaMarks: React.FC<{ t: number; o?: number }> = ({ t, o = 0.35 }) => {
  const marks: React.ReactNode[] = [];
  for (let r = 0; r < 20; r++) for (let c = 0; c < 32; c++) {
    const x = c * 64 + (r % 2) * 32 + ((t * 0.4) % 64) - 50, y = r * 58 - 30 + Math.sin((t + c * 13 + r * 7) / 18) * 3;
    marks.push(<path key={`${r}-${c}`} d={`M${x - 14},${y} q7,-7 14,0 t14,0`} />);
  }
  const { path } = useMap();
  const land = NEAR.map((n) => country(n, "50m")).filter(Boolean).map((c) => path(c!) ?? "");
  return (
    <g data-probe="skip">
      <defs><mask id="seaonly"><rect x={-500} y={-500} width={3000} height={2200} fill="#fff" />{land.map((d, i) => <path key={i} d={d} fill="#000" stroke="#000" strokeWidth={14} />)}</mask></defs>
      <g fill="none" stroke="#e8f4f2" strokeWidth={5} strokeLinecap="round" opacity={o} mask="url(#seaonly)">{marks}</g>
    </g>
  );
};

// The real ranges and rivers of the borderlands, drawn on every frame as on an old atlas (decoration only: borders
// never come from these). Approximate crest lines from Natural Earth's physical map.
const RANGES: LL[][] = [
  [[-106.2, 41.6], [-106.0, 40.6], [-105.8, 39.6], [-106.0, 38.6], [-105.6, 37.6], [-105.6, 36.6], [-105.8, 35.8]],   // Rockies
  [[-121.0, 40.2], [-120.4, 39.2], [-119.6, 38.2], [-118.8, 37.2], [-118.2, 36.2]],                                    // Sierra Nevada
  [[-111.6, 41.6], [-111.7, 40.6], [-111.9, 39.6]],                                                                       // Wasatch
  [[-108.6, 30.6], [-107.6, 29.0], [-106.6, 27.4], [-105.6, 25.8], [-104.6, 24.2], [-103.8, 22.6]],                    // Sierra Madre Occidental
  [[-101.6, 26.4], [-100.6, 25.0], [-99.9, 23.6], [-99.4, 22.2], [-98.6, 20.8]],                                        // Sierra Madre Oriental
  [[-103.0, 19.4], [-101.0, 19.2], [-99.0, 19.1], [-97.4, 19.0]],                                                       // the volcanic belt
  [[-92.6, 15.6], [-91.0, 14.8], [-89.4, 14.4], [-87.6, 14.0], [-86.0, 13.0], [-84.6, 11.6], [-83.6, 10.0]],            // Central American highlands
];
const RIVERS: LL[][] = [
  [[-105.8, 40.2], [-107.3, 39.5], [-108.6, 39.1], [-109.6, 38.6], [-110.1, 38.2], [-111.2, 37.2], [-112.1, 36.1], [-113.9, 36.0],
    [-114.4, 35.5], [-114.6, 34.0], [-114.62, 32.73], [-114.9, 31.9], [-114.8, 31.6]],                                   // Colorado
  [[-107.55, 37.8], [-106.9, 37.4], [-106.0, 36.2], [-106.65, 35.08], [-106.88, 34.06], [-107.25, 33.13], [-106.78, 32.31],
    [-106.49, 31.76], [-105.0, 30.7], [-104.5, 29.6], [-103.6, 29.2], [-103.0, 29.0], [-102.4, 29.8], [-101.4, 29.77],
    [-100.9, 29.36], [-100.5, 28.7], [-99.5, 27.5], [-99.1, 26.5], [-98.3, 26.1], [-97.15, 25.95]],                      // Rio Grande
  [[-108.6, 33.0], [-110.0, 33.0], [-111.7, 33.1], [-112.4, 33.25], [-113.6, 32.9], [-114.62, 32.73]],                   // Gila
  [[-105.0, 35.6], [-103.0, 35.2], [-101.0, 35.4], [-99.0, 35.6], [-97.4, 35.3], [-95.4, 35.4], [-94.0, 35.4]],          // Canadian
  [[-122.0, 40.6], [-121.8, 39.4], [-121.5, 38.6]],                                                                     // Sacramento
  [[-102.4, 29.8], [-101.4, 30.8], [-100.4, 31.6]],                                                                     // Pecos (lower)
];

/** Mountains (a little peak every half degree along each range) and rivers, sized to the map's zoom. */
export const Terrain: React.FC<{ scale: number }> = ({ scale }) => {
  const { proj } = useMap();
  const s = Math.max(0.55, Math.min(1.6, scale / 3200));
  const peaks: React.ReactNode[] = [];
  RANGES.forEach((r, ri) => {
    for (let i = 0; i < r.length - 1; i++) {
      const [a, b] = [r[i]!, r[i + 1]!];
      const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.5));
      for (let j = 0; j < n; j++) {
        const u = j / n, jig = ((ri * 31 + i * 7 + j * 13) % 7) / 7 - 0.5;
        const xy = proj([a[0] + (b[0] - a[0]) * u + jig * 0.35, a[1] + (b[1] - a[1]) * u - jig * 0.25]) as [number, number] | null;
        if (!xy) continue;
        const hh = (26 + ((ri + i + j) % 3) * 8) * s, ww = hh * 0.95;
        peaks.push(<g key={`${ri}-${i}-${j}`} transform={`translate(${xy[0]} ${xy[1]})`}>
          <path d={`M${-ww},0 L0,${-hh} L${ww},0 Z`} fill="#9c7a52" stroke="#4a3218" strokeWidth={3 * s} strokeLinejoin="round" opacity={0.75} />
          <path d={`M${-ww * 0.32},${-hh * 0.66} L0,${-hh} L${ww * 0.32},${-hh * 0.66} Z`} fill="#f4efe4" opacity={0.85} />
        </g>);
      }
    }
  });
  return (
    <g data-probe="skip">
      {RIVERS.map((r, i) => {
        const P = r.map((p) => proj(p) as [number, number] | null).filter(Boolean) as [number, number][];
        const d = "M" + P.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" L");
        return <path key={i} d={d} fill="none" stroke="#3f8fc0" strokeWidth={4 * s} strokeLinecap="round" strokeLinejoin="round" opacity={0.85} />;
      })}
      {peaks}
    </g>
  );
};

const THINGS: Record<string, React.FC<P>> = { wagon: Wagon, mission: Mission, fort: Fort, ranch: Ranch, tipi: Tipi, pueblo: Pueblo,
  gate: Gate, mill: Mill, nugget: Nugget, treaty: Treaty, paper: Paper, cactus: Cactus, palm: Palm };
export const thingOf = (kind: string): React.FC<P> | undefined => THINGS[kind];

/** Each chapter's light: its sea and a wash over the paper (dawn for independence, dust for Texas, river blue, the
 * treaty's late afternoon, desert heat for the railway strip, today's clear day). */
export const LOOKS = {
  hook: { sea: "#5f9fae", tint: "#fff4dc", tintO: 0.0 },
  independence: { sea: "#6aa7b0", tint: "#ffe2b0", tintO: 0.12 },
  texas: { sea: "#5a95a3", tint: "#f2c27a", tintO: 0.14 },
  rivers: { sea: "#4f8fae", tint: "#cfe2f2", tintO: 0.12 },
  treaty: { sea: "#57889c", tint: "#f0b88a", tintO: 0.14 },
  railway: { sea: "#5f9fae", tint: "#f4d08a", tintO: 0.16 },
  today: { sea: "#62a8bd", tint: "#ffffff", tintO: 0.0 },
};

/** The chapters, in order (the promise names them all). */
export const CHAPTERS = ["INDEPENDENCE", "TEXAS", "TWO RIVERS", "THE TREATY", "THE RAILWAY STRIP", "TODAY"];

/** Where the viewer is: the current chapter's name on a tab at the top, a dot per chapter (past ones filled). */
export const ChapterBar: React.FC<{ i: number; W: number; k?: number; children?: React.ReactNode }> = ({ i, W, k = 1, children }) => {
  if (k <= 0 || i < 0) return null;
  const name = CHAPTERS[i] ?? "";
  const fs = 32;
  const w = Math.max(name.length * fs * 0.66 + 60, 6 * 34 + 40);
  const x = W / 2 - w / 2, y = 26;
  return (
    <g opacity={Math.min(1, k * 2)} data-probe="skip">
      <rect x={x + 5} y={y + 6} width={w} height={96} rx={20} fill={INK} opacity={0.3} />
      <rect x={x} y={y} width={w} height={96} rx={20} fill="#fff6e2" stroke={INK} strokeWidth={5} />
      <text x={W / 2} y={y + 36} fontFamily="Poppins" fontWeight={900} fontSize={fs} textAnchor="middle" dominantBaseline="central" fill={INK}>{name}</text>
      {CHAPTERS.map((_, j) => (
        <circle key={j} cx={W / 2 + (j - 2.5) * 34} cy={y + 74} r={9} fill={j < i ? "#2f8a55" : j === i ? "#ffd84a" : "#fff6e2"} stroke={INK} strokeWidth={4} />
      ))}
      {children}
    </g>
  );
};

const props = { COL, FLAGS, NEAR, LOOKS };
export default props;
