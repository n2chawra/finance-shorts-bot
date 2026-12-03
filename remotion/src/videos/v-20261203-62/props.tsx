// Shared pieces for "Mumbai-Ahmedabad bullet train kin states se guzregi?": the Mumbai-Ahmedabad high-speed line drawn up
// India's west coast station by station (Maharashtra, a sliver of Dadra and Nagar Haveli, Gujarat), the bullet train
// riding its tip, the undersea tunnel under Thane Creek. Device: the route line on India's official map
// (flat/india.tsx, flat/map.tsx). Every figure comes from params.fig.
import React from "react";
import { INK, STROKE, Txt } from "../../flat/kit";
import { IndiaMap, SeaRipples, frameOf, type StateFx } from "../../flat/india";
import { MapRoute, useAt } from "../../flat/map";

export type Frame = { center: [number, number]; scale: number };
const DEG = 180 / Math.PI;

export const fit = (names: string[], zoom = 1, pad = 150, lift = 260): Frame => {
  const f = frameOf(names, 1080, 1250, pad);
  const scale = f.scale * zoom;
  return { center: [f.center[0], f.center[1] - (lift / scale) * DEG], scale };
};
/** A frame centred on [lon, lat] (shown `lift` px above the middle) at `scale`. */
export const on = (lon: number, lat: number, scale: number, lift = 200): Frame => ({ center: [lon, lat - (lift / scale) * DEG], scale });
export const lerpF = (a: Frame, b: Frame, k: number): Frame => {
  const q = Math.max(0, Math.min(1, k));
  return { center: [a.center[0] + (b.center[0] - a.center[0]) * q, a.center[1] + (b.center[1] - a.center[1]) * q],
    scale: Math.exp(Math.log(a.scale) + (Math.log(b.scale) - Math.log(a.scale)) * q) };
};

export const MH = "Maharashtra", GJ = "Gujarat", DNH = "Dadra and Nagar Haveli and Daman and Diu";
export const COL: Record<string, string> = { [MH]: "#f08a3c", [GJ]: "#5ab0e8", [DNH]: "#2fb3a0" };

/** The twelve stations, south to north, with their Devanagari names ([lon, lat] approximate). */
export const STN: { name: string; at: [number, number]; side: 1 | -1 }[] = [
  { name: "मुंबई", at: [72.865, 19.065], side: 1 },
  { name: "ठाणे", at: [73.04, 19.18], side: 1 },
  { name: "विरार", at: [72.85, 19.46], side: -1 },
  { name: "बोईसर", at: [72.78, 19.8], side: 1 },
  { name: "वापी", at: [72.93, 20.37], side: 1 },
  { name: "बिलिमोरा", at: [72.97, 20.77], side: -1 },
  { name: "सूरत", at: [72.85, 21.17], side: 1 },
  { name: "भरूच", at: [73.0, 21.7], side: -1 },
  { name: "वडोदरा", at: [73.18, 22.3], side: 1 },
  { name: "आणंद", at: [72.95, 22.56], side: -1 },
  { name: "अहमदाबाद", at: [72.6, 23.0], side: 1 },
  { name: "साबरमती", at: [72.58, 23.09], side: -1 },
];
/** The line through every station, with the creek crossing between Mumbai and Thane. */
export const VIA: [number, number][] = [STN[0]!.at, [72.97, 19.1], ...STN.slice(1).map((s) => s.at)];
/** The share of VIA's drawn length at each station (VIA has a creek point after Mumbai). */
export const AT_STN = STN.map((_, i) => (i === 0 ? 0 : (i + 1) / (VIA.length - 1)));

export const SCALE = { far: frameOf(["India"], 1080, 1250, 60).scale, coast: frameOf([MH, GJ], 1080, 1250, 150).scale };

/** The map with these states painted; `cur` adds the beat's own effects on top. */
export const MapWith: React.FC<{ f: Frame; done: string[]; cur?: Record<string, StateFx>; t: number; dim?: number; children?: React.ReactNode }> = ({ f, done, cur = {}, t, dim = 0.45, children }) => {
  const states: Record<string, StateFx> = {};
  for (const s of done) states[s] = { fill: COL[s] ?? "#f5c542", lift: 0.25 };
  return (
    <IndiaMap w={1080} h={1920} frame={f} states={{ ...states, ...cur }} dim={dim} sheet="#f1e6cf">
      <SeaRipples t={t} k={0.8} />
      {children}
    </IndiaMap>
  );
};

/** A side-on bullet train (white with a long nose and a red stripe), its nose at (0, 0) pointing right, length 300·s. */
export const BulletTrain: React.FC<{ s?: number; lights?: number; t?: number }> = ({ s = 1, lights = 0.5, t = 0 }) => (
  <g transform={`scale(${s})`}>
    <ellipse cx={-150} cy={30} rx={160} ry={10} fill={INK} opacity={0.25} />
    <path d="M -300 -38 L -110 -38 Q -20 -36 0 10 L 0 22 L -300 22 Z" fill="#f7f9fb" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <path d="M -300 4 L -40 4 Q -14 6 -4 14 L -300 14 Z" fill="#e8453c" />
    <path d="M -100 -32 Q -50 -30 -32 -6 L -100 -6 Z" fill="#1d2a3d" stroke={INK} strokeWidth={3} />
    {[-280, -240, -200, -160].map((x) => <rect key={x} x={x} y={-28} width={28} height={16} rx={4} fill="#1d2a3d" />)}
    <circle cx={-12} cy={8} r={6} fill="#fff6a8" opacity={0.6 + 0.4 * lights} />
    {lights > 0.3 ? <path d={`M -6 8 L 70 ${-10 + Math.sin(t / 4) * 2} L 70 26 Z`} fill="#fff6c8" opacity={0.35 * lights} data-probe="skip" /> : null}
    {[-270, -230, -60].map((x) => <circle key={x} cx={x} cy={22} r={8} fill={INK} />)}
  </g>
);

/** The route up to `k` (0..1) with the train riding its tip, scaled `ts`. */
export const Route: React.FC<{ k: number; ts?: number; t: number; gold?: number; lights?: number }> = ({ k, ts = 0.4, t, gold = 0, lights = 0.6 }) => (
  <MapRoute via={VIA} k={Math.max(0.02, k)} width={12} dash={gold < 0.5} color={gold > 0.5 ? "#ffd84a" : "#ffffff"}
    mover={(x, y, a) => (ts > 0 ? <g transform={`translate(${x} ${y}) rotate(${a})`}><BulletTrain s={ts} lights={lights} t={t} /></g> : null)} />
);

/** A station board for station i: a pin and a hanging name sign beside it; `k` pops it, `flash` brightens it. */
export const Board: React.FC<{ i: number; k: number; flash?: number; size?: number }> = ({ i, k, flash = 0, size = 48 }) => {
  const st = STN[i]!;
  const xy = useAt()(st.at);
  if (!xy || k <= 0) return null;
  const q = Math.min(1, k), W = st.name.length * size * 0.62 + 50, H = size * 1.4;
  const bx = Math.min(Math.max(xy[0] + st.side * (W / 2 + 40), W / 2 + 40), 1080 - 170 - W / 2);
  return (
    <g opacity={Math.min(1, k * 2)}>
      <line x1={xy[0]} y1={xy[1]} x2={bx} y2={xy[1] - 10} stroke={INK} strokeWidth={4} />
      <circle cx={xy[0]} cy={xy[1]} r={14 * q} fill="#ffffff" stroke={INK} strokeWidth={5} />
      <g transform={`translate(${bx} ${xy[1] - 10}) scale(${0.6 + 0.4 * q})`}>
        <rect x={-W / 2 + 6} y={-H / 2 + 8} width={W} height={H} rx={12} fill={INK} opacity={0.35} />
        <rect x={-W / 2} y={-H / 2} width={W} height={H} rx={12} fill={flash > 0.3 ? "#ffe07a" : "#fff4dc"} stroke={INK} strokeWidth={STROKE * 0.8} />
        <Txt x={0} y={2} size={size} fill={INK} weight={800}>{st.name}</Txt>
      </g>
    </g>
  );
};

/** A tag with a figure and a unit at (x, y) on screen. */
export const Tag: React.FC<{ x: number; y: number; k: number; value: string; unit: string; fill?: string; size?: number; rot?: number }> = ({ x, y, k, value, unit, fill = "#ffc43d", size = 84, rot = -3 }) => {
  if (k <= 0) return null;
  const q = Math.min(1, k), text = `${value} ${unit}`, W = text.length * size * 0.55 + 70, H = size * 1.5;
  const cx = Math.min(Math.max(x, W / 2 + 50), 1080 - 170 - W / 2);
  return (
    <g transform={`translate(${cx} ${y}) rotate(${rot}) scale(${0.5 + 0.5 * q + 0.1 * Math.sin(q * Math.PI)})`} opacity={Math.min(1, k * 2)}>
      <rect x={-W / 2 + 8} y={-H / 2 + 10} width={W} height={H} rx={20} fill={INK} opacity={0.38} />
      <rect x={-W / 2} y={-H / 2} width={W} height={H} rx={20} fill={fill} stroke={INK} strokeWidth={STROKE} />
      <Txt x={0} y={3} size={size} fill={INK} weight={900}>{text}</Txt>
    </g>
  );
};

export const Star: React.FC<{ x: number; y: number; r: number }> = ({ x, y, r }) => {
  if (r <= 0) return null;
  const pts = Array.from({ length: 10 }, (_, i) => {
    const a = (Math.PI / 5) * i - Math.PI / 2, rr = i % 2 ? r * 0.45 : r;
    return `${x + rr * Math.cos(a)},${y + rr * Math.sin(a)}`;
  }).join(" ");
  return <polygon points={pts} fill="#ffd84a" stroke={INK} strokeWidth={5} strokeLinejoin="round" />;
};

const props = { COL, STN };
export default props;

/** Mumbai's towers standing on the map just inland of its pin, `k` raising them; windows flicker with `t`. */
export const Skyline: React.FC<{ k: number; t: number; at?: [number, number]; s?: number }> = ({ k, t, at = [72.92, 19.12], s = 1 }) => {
  const xy = useAt()(at);
  if (!xy || k <= 0) return null;
  const H = [150, 230, 190, 280, 170, 240, 130, 200];
  return (
    <g transform={`translate(${xy[0] + 40} ${xy[1] + 60}) scale(${s})`} opacity={Math.min(1, k * 2)}>
      <ellipse cx={260} cy={6} rx={300} ry={22} fill={INK} opacity={0.28} />
      {H.map((h, i) => {
        const hh = h * Math.min(1, k), x = i * 66;
        return (
          <g key={i}>
            <rect x={x} y={-hh} width={56} height={hh} fill={i % 2 ? "#6f87a8" : "#8aa0bf"} stroke={INK} strokeWidth={4} />
            {Array.from({ length: Math.floor(hh / 34) }, (_, r) => [0, 1].map((c) => (
              <rect key={`${r}-${c}`} x={x + 10 + c * 22} y={-hh + 12 + r * 34} width={14} height={18} fill={Math.sin(t / 9 + i * 3 + r * 7 + c) > 0.3 ? "#ffe07a" : "#3b4a63"} />
            )))}
          </g>
        );
      })}
    </g>
  );
};
