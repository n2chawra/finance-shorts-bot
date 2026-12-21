// Promise: "Its walls sit inside Rome: {fact1}." Close in Rome from the first frame: the walled Vatican already big in
// the middle of the city's blocks, the Tiber curving past on the right. On "walls" a stone wall builds round it and the
// camera dives in; on "sit" St Peter's dome and its colonnade rise inside; on "inside" Rome's blocks rise round the
// walls in a wave outward and a EUROPE stamp slams in; on "Rome" the ROME label lands as the Vatican paints in its flag
// and its area counts up on a sign; its chip flies to the shelf and a white ring draws round the walled city.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, SourceLine, Stage, rng, shade } from "../../flat/kit";
import { MapLabel, country, useAt, useMap } from "../../flat/map";
import { Ring, Stamp } from "../../flat/life";
import { On, SEA, Spot, type Frame, type LL, type M } from "./props";

const VC: LL = [12.4343, 41.9021];        // Natural Earth's Vatican (its outline's middle)
const ppdOf = (f: Frame) => (f.scale * Math.PI) / 180;

// Rome's blocks round the walls, in lon/lat (the walled patch and the river left clear)
const BLOCKS: { at: LL; w: number; h: number; c: string; d: number }[] = (() => {
  const r = rng("rome-blocks");
  const out: { at: LL; w: number; h: number; c: string; d: number }[] = [];
  const tones = ["#d9a66b", "#c98f5a", "#e2b77f", "#cf9a63", "#b97e4f"];
  for (let i = -9; i <= 9; i++) for (let j = -7; j <= 7; j++) {
    const lon = VC[0] + i * 0.0034 + (j % 2) * 0.0012, lat = VC[1] + j * 0.0026;
    if (Math.abs(lon - VC[0]) < 0.0082 && Math.abs(lat - VC[1]) < 0.0068) continue;      // the walls and a road round them
    const river = 12.466 + 0.006 * Math.sin((lat - 41.88) * 160);
    if (Math.abs(lon - river) < 0.0032) continue;
    out.push({ at: [lon, lat], w: 0.0022 + r() * 0.0008, h: 0.0016 + r() * 0.0006, c: tones[Math.floor(r() * tones.length)]!, d: Math.hypot((lon - VC[0]) / 0.0034, (lat - VC[1]) / 0.0026) });
  }
  return out;
})();
const RIVER: LL[] = Array.from({ length: 24 }, (_, i) => { const lat = 41.86 + i * 0.0035; return [12.466 + 0.006 * Math.sin((lat - 41.88) * 160), lat]; });

/** The city: flat pale blocks from the first frame that rise (taller, warmer, a shadow) in a wave from the walls. */
const Rome: React.FC<{ m: M; f: Frame; rise: number }> = ({ m, f, rise }) => {
  const at = useAt();
  const ppd = ppdOf(f);
  const river = RIVER.map((p) => at(p)).filter((p): p is [number, number] => !!p);
  return (
    <g>
      <path d={`M${river.map((p) => p.join(",")).join(" L")}`} fill="none" stroke={shade(SEA, -0.25)} strokeWidth={0.0042 * ppd} strokeLinecap="round" strokeLinejoin="round" />
      <path d={`M${river.map((p) => p.join(",")).join(" L")}`} fill="none" stroke="#6fb3c2" strokeWidth={0.0032 * ppd} strokeLinecap="round" strokeLinejoin="round" />
      <path d={`M${river.map((p) => p.join(",")).join(" L")}`} fill="none" stroke="#e8f4f2" strokeWidth={0.00035 * ppd} strokeDasharray={`${0.0012 * ppd} ${0.002 * ppd}`} strokeDashoffset={-m.t * 3} opacity={0.6} />
      {BLOCKS.map((b, i) => {
        const xy = at(b.at);
        if (!xy) return null;
        const k = m.lerp([rise + b.d * 2.2, rise + b.d * 2.2 + 10], [0, 1]);
        const up = k * 0.0006 * ppd, w = b.w * ppd, h = b.h * ppd * 1.3;
        return (
          <g key={i}>
            <rect x={xy[0] - w / 2 + up * 0.6} y={xy[1] - h / 2 + up * 0.4} width={w} height={h} rx={w * 0.08} fill={INK} opacity={0.22 * k} />
            <rect x={xy[0] - w / 2} y={xy[1] - h / 2 - up} width={w} height={h} rx={w * 0.08} fill={k > 0 ? b.c : "#e2cfa4"} opacity={0.55 + 0.45 * k} stroke={INK} strokeWidth={Math.max(2, 0.00008 * ppd)} />
            {k > 0.5 ? <rect x={xy[0] - w / 2} y={xy[1] - h / 2 - up} width={w} height={h * 0.28} rx={w * 0.08} fill={shade(b.c, 0.18)} opacity={k} /> : null}
          </g>
        );
      })}
    </g>
  );
};

/** The stone wall round the Vatican's outline: a thick crenellated band that builds round as `k` goes 0 -> 1. */
const Wall: React.FC<{ k: number; f: Frame }> = ({ k, f }) => {
  const { path } = useMap();
  const c = country("Vatican");
  const d = c ? path(c) ?? undefined : undefined;
  if (!d || k <= 0) return null;
  const ppd = ppdOf(f), w = 0.00055 * ppd;
  return (
    <g>
      <path d={d} fill="none" stroke={INK} strokeWidth={w + 10} pathLength={1} strokeDasharray={`${k} 1`} strokeLinejoin="round" />
      <path d={d} fill="none" stroke="#d8c29a" strokeWidth={w} pathLength={1} strokeDasharray={`${k} 1`} strokeLinejoin="round" />
      <path d={d} fill="none" stroke="#a88d62" strokeWidth={w * 0.55} strokeDasharray={`${w * 0.5} ${w * 0.5}`} opacity={k >= 1 ? 1 : 0} strokeLinejoin="round" />
    </g>
  );
};

/** St Peter's dome and the oval colonnade of its square, rising inside the walls on `k`. */
const Basilica: React.FC<{ k: number; f: Frame; t: number }> = ({ k, f, t }) => (
  <On at={[VC[0] + 0.0004, VC[1] + 0.0006]} draw={(x, y) => {
    if (k <= 0) return null;
    const u = (0.0011 * ppdOf(f)) / 40;                // one unit of drawing at this zoom
    const s = Math.min(1.1, k) * u;
    const sq = 1 + 0.03 * Math.sin(t / 14);
    return (
      <g transform={`translate(${x} ${y}) scale(${s})`}>
        <ellipse cx={95} cy={18} rx={70} ry={46 * sq} fill="#efe3c6" stroke={INK} strokeWidth={6} />
        <ellipse cx={95} cy={18} rx={52} ry={32 * sq} fill="none" stroke="#b89a6a" strokeWidth={5} strokeDasharray="6 7" />
        <circle cx={95} cy={18} r={6} fill={INK} />
        <ellipse cx={4} cy={40} rx={58} ry={12} fill={INK} opacity={0.28} />
        <rect x={-52} y={0} width={104} height={40} rx={6} fill="#e9dcc0" stroke={INK} strokeWidth={6} />
        <path d="M-40,0 A40,44 0 0 1 40,0 Z" fill="#9fb6c4" stroke={INK} strokeWidth={6} />
        <path d="M-22,-8 A22,26 0 0 1 2,-38" fill="none" stroke="#ffffff" strokeWidth={5} opacity={0.6} strokeLinecap="round" />
        <rect x={-8} y={-58} width={16} height={18} fill="#e9dcc0" stroke={INK} strokeWidth={5} />
        <line x1={0} y1={-58} x2={0} y2={-74} stroke={INK} strokeWidth={5} />
        <line x1={-7} y1={-68} x2={7} y2={-68} stroke={INK} strokeWidth={5} />
      </g>
    );
  }} />
);

const Vatican: React.FC<SceneProps> = (p) => (
  <Stage p={p} bg={SEA} vignette={0.3}>
    <Spot p={p} c={{
      from: { center: [12.442, 41.9015], scale: 1250000 }, to: { center: [VC[0] + 0.0008, VC[1] - 0.0004], scale: 1950000 }, zoomAt: "walls", zoomDur: 36, early: true,
      name: "Vatican", flag: "Vatican", fill: "#ffe000", nameAt: "walls", contAt: "sit", cont: ["Italy"], contFill: "#d9a441",
      mid: VC, label: "VATICAN CITY", labelAt: [VC[0], VC[1] - 0.0036], signX: 330, signY: 640, chipAt: "chip", shelf: [],
      under: (m, f) => <Rome m={m} f={f} rise={m.at("inside", 30) - 4} />,
      extra: (m, f) => {
        const wl = m.at("walls", 14), st = m.at("sit", 22), rg = m.at("ring", 100), ro = m.at("rome", 20);
        return (
          <g>
            <Wall k={m.lerp([wl, wl + 22], [0, 1])} f={f} />
            <Basilica k={m.pop(st)} f={f} t={m.t} />
            <On at={VC} draw={(x, y) => <Ring x={x} y={y} r={300} k={m.lerp([rg, rg + 14], [0, 1])} hit={rg + 10} color="#ffffff" width={10} seed="vt" />} />
            <MapLabel at={[12.4425, 41.8935]} text="ROME" size={78} k={m.pop(ro)} hit={ro + 6} dy={0} />
          </g>
        );
      },
      over: (m) => <Stamp x={800} y={520} text="EUROPE" size={64} k={m.pop(m.at("inside", 30))} hit={m.at("rome", 40)} rot={-6} color="#2f6fb5" />,
    }} />
    <SourceLine p={p} />
  </Stage>
);
export default Vatican;
