/**
 * S-20261219-wa-4 (Story, fact): Big Diomede (Russia) and Little Diomede (USA) in the Bering Strait, 3.8 km apart
 * (NASA Earth Observatory), the International Date Line and the border running between them. Drawn to one scale in km:
 * Big Diomede about 8.7 km north–south by 4.7 km east–west (about 29 km²), Little Diomede about 7 km², to its east-south-east;
 * the gap between their nearest shores is set by code to 3.8 km. Both are flat-topped rock with steep cliffs; the village
 * of Diomede sits on Little Diomede's west shore, facing Russia. December: snow on top, sea ice drifting in the strait.
 * An inset shows where: the tips of Chukotka and Alaska (Natural Earth), the box round the islands.
 */
import React from "react";

import { BRANDS, Foot, Headline, Slide, type SocialItem } from "../kit";
import { WorldMap, useAt } from "../../flat/map";
import { INK, rng, shade } from "../../flat/kit";

const brand = BRANDS["geography-maps-geopolitical-mysteries"];
const KIND = "story" as const;
const W = 1080, H = 1920;

type P = [number, number];
/** Natural Earth 10m outlines ([lon, lat], public domain), the islands as that data draws them. */
const BIG_LL: P[] = [[-169.0847, 65.8162], [-169.0631, 65.8281], [-169.0415, 65.8281], [-168.9947, 65.8162], [-169.0091, 65.796], [-169.0271, 65.774],
  [-169.0523, 65.7571], [-169.0775, 65.7554], [-169.0955, 65.7622], [-169.0991, 65.7791], [-169.0919, 65.7993]];
const LITTLE_LL: P[] = [[-168.9083, 65.769], [-168.9011, 65.7622], [-168.9011, 65.747], [-168.9083, 65.7402], [-168.9263, 65.7402], [-168.9407, 65.7436],
  [-168.9515, 65.7538], [-168.9443, 65.7639], [-168.9191, 65.769]];
/** to km on a local flat sheet round Big Diomede's middle */
const LON_KM = 111.32 * Math.cos((65.78 * Math.PI) / 180), LAT_KM = 110.6;
const toKm = ([lo, la]: P): P => [(lo + 169.05) * LON_KM, (la - 65.79) * LAT_KM];
/** more points along each edge, each nudged a little (under 100 m) so the coast is not a polygon */
const coast = (ps: P[], seed: string): P[] => {
  const r = rng(seed), out: P[] = [];
  ps.forEach((a, i) => {
    const b = ps[(i + 1) % ps.length]!;
    for (let j = 0; j < 3; j++) {
      const t = j / 3, x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t;
      out.push(j ? [x + (r() - 0.5) * 0.16, y + (r() - 0.5) * 0.16] : [x, y]);
    }
  });
  return out;
};
const BIG: P[] = coast(BIG_LL.map(toKm), "big");
const LITTLE0: P[] = coast(LITTLE_LL.map(toKm), "little");
const area = (ps: P[]) => Math.abs(ps.reduce((a, [x, y], i) => { const [u, v] = ps[(i + 1) % ps.length]!; return a + x * v - u * y; }, 0)) / 2;
/** shortest distance between two outlines (vertex to edge both ways) */
const segD = ([px, py]: P, [ax, ay]: P, [bx, by]: P) => {
  const dx = bx - ax, dy = by - ay, t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(px - ax - t * dx, py - ay - t * dy);
};
const gap = (a: P[], b: P[]) => {
  let m = Infinity;
  for (const [s, o] of [[a, b], [b, a]] as const) for (const p of s) o.forEach((q, i) => { m = Math.min(m, segD(p, q, o[(i + 1) % o.length]!)); });
  return m;
};
/** the 10m outlines are coarse: Little Diomede is slid east or west (a few hundred m at most) until the nearest shores
 * are exactly 3.8 km apart, as NASA gives it */
const GAP_KM = 3.8;
let ldx = 0;
for (let i = 0; i < 60; i++) ldx += GAP_KM - gap(BIG, LITTLE0.map(([x, y]) => [x + ldx, y] as P));
const LITTLE: P[] = LITTLE0.map(([x, y]) => [x + ldx, y]);
/** the nearest pair, for the measuring bar */
const nearest = (() => {
  let best = { d: Infinity, a: [0, 0] as P, b: [0, 0] as P };
  for (const p of BIG) for (const q of LITTLE) { const d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (d < best.d) best = { d, a: p, b: q }; }
  return best;
})();
void area;

const S = 95;                       // px per km
const ALL = [...BIG, ...LITTLE];
const X0 = Math.min(...ALL.map((p) => p[0])), X1 = Math.max(...ALL.map((p) => p[0])), Y1 = Math.max(...ALL.map((p) => p[1]));
const OX = 540 - ((X0 + X1) / 2) * S, OY = 580 + Y1 * S;     // the pair centred across, Big Diomede's north shore at y 580
const px = ([x, y]: P): P => [OX + x * S, OY - y * S];
const dOf = (ps: P[]) => {
  // a smooth closed curve through the points (Catmull-Rom)
  const q = ps.map(px), n = q.length;
  let d = `M${q[0]![0]} ${q[0]![1]}`;
  for (let i = 0; i < n; i++) {
    const p0 = q[(i - 1 + n) % n]!, p1 = q[i]!, p2 = q[(i + 1) % n]!, p3 = q[(i + 2) % n]!;
    d += ` C${p1[0] + (p2[0] - p0[0]) / 6} ${p1[1] + (p2[1] - p0[1]) / 6} ${p2[0] - (p3[0] - p1[0]) / 6} ${p2[1] - (p3[1] - p1[1]) / 6} ${p2[0]} ${p2[1]}`;
  }
  return d + "Z";
};
const shrink = (ps: P[], k: number): P[] => {
  const cx = ps.reduce((a, p) => a + p[0], 0) / ps.length, cy = ps.reduce((a, p) => a + p[1], 0) / ps.length;
  return ps.map(([x, y]) => [cx + (x - cx) * k, cy + (y - cy) * k]);
};
const DATE_X = (px(nearest.a)[0] + px(nearest.b)[0]) / 2;
const RU = "#e5484d", US = "#3d7bd9";

const Island: React.FC<{ ps: P[]; rim: string; id: string }> = ({ ps, rim, id }) => {
  const d = dOf(ps);
  return (
    <g>
      {/* surf, cliffs (the rock face seen to the south-east), then the snowy top with its rises */}
      <path d={d} fill="none" stroke="#e8f6ff" strokeWidth={26} opacity={0.35} strokeLinejoin="round" />
      <path d={d} fill="#3b3530" transform="translate(12 18)" />
      <path d={d} fill="#5d544b" transform="translate(6 9)" />
      <path d={d} fill={`url(#snow${id})`} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      {[0.78, 0.55, 0.32].map((k) => <path key={k} d={dOf(shrink(ps, k))} fill="none" stroke="#9aa8b5" strokeWidth={3} opacity={0.55} />)}
      <path d={d} fill="none" stroke={rim} strokeWidth={9} opacity={0.9} transform="translate(-2 -2)" strokeDasharray="1 0" style={{ mixBlendMode: "normal" }} />
      <path d={d} fill="none" stroke={INK} strokeWidth={4} />
    </g>
  );
};

/** The village of Diomede: a few houses stepped up the slope on the west shore (about 300 m across). */
const Village: React.FC = () => {
  const west = LITTLE.reduce((a, p) => (p[0] < a[0] ? p : a));
  const [x, y] = px([west[0] + 0.25, west[1] - 0.1]);
  const r = rng("diomede");
  return (
    <g>
      {Array.from({ length: 7 }, (_, i) => {
        const hx = x + (r() - 0.3) * 26 + (i % 3) * 9, hy = y + (i - 4) * 5.5 + r() * 4;
        return <g key={i}><rect x={hx} y={hy} width={8} height={6} fill="#8a6a52" stroke={INK} strokeWidth={1} /><path d={`M${hx - 1} ${hy} L${hx + 4} ${hy - 3.5} L${hx + 9} ${hy} Z`} fill="#3a3f4a" /></g>;
      })}
    </g>
  );
};

const Ice: React.FC = () => {
  const r = rng("ice-19");
  return (
    <g>
      {Array.from({ length: 34 }, (_, i) => {
        const cx = r() * W, cy = 380 + r() * 1500, s = 18 + r() * 60, n = 6;
        const pts = Array.from({ length: n }, (_, j) => { const a = (j / n) * Math.PI * 2 + r() * 0.5, rr = s * (0.6 + r() * 0.5); return `${cx + Math.cos(a) * rr},${cy + Math.sin(a) * rr * 0.7}`; }).join(" ");
        return <polygon key={i} points={pts} fill="#eef7fb" opacity={0.75} stroke="#a9cbe0" strokeWidth={2} />;
      })}
    </g>
  );
};

/** Where on Earth: the Bering Strait between Chukotka and Alaska, the box round the islands. */
const InsetMarks: React.FC = () => {
  const at = useAt();
  const a = at([-169.25, 65.9]), b = at([-168.75, 65.65]);
  if (!a || !b) return null;
  return <rect x={a[0] - 10} y={a[1] - 10} width={b[0] - a[0] + 20} height={b[1] - a[1] + 20} fill="none" stroke={brand.accent} strokeWidth={5} />;
};
const Inset: React.FC = () => (
  <g transform="translate(640 520)">
    <rect x={8} y={12} width={360} height={300} rx={20} fill="#000" opacity={0.35} />
    <svg width={360} height={300} viewBox="0 0 360 300">
      <defs><clipPath id="ins4"><rect width={360} height={300} rx={20} /></clipPath></defs>
      <g clipPath="url(#ins4)">
        <WorldMap w={360} h={300} kind="flat" lon0={-170} center={[-169, 65.9]} scale={2100} detail="50m" only={["Russia", "United States of America"]}
          land="#e9dcc1" sea="#7fb6d3" border={INK} colors={{ Russia: { fill: "#f2c4c2", outline: INK }, "United States of America": { fill: "#c4d6f2", outline: INK } }}>
          <InsetMarks />
        </WorldMap>
      </g>
      <rect width={360} height={300} rx={20} fill="none" stroke={INK} strokeWidth={6} />
    </svg>
  </g>
);

const Art: React.FC = () => {
  const [ax, ay] = px(nearest.a), [bx, by] = px(nearest.b);
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
      <defs>
        <linearGradient id="sea4" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1c4a66" /><stop offset="100%" stopColor="#0f2d44" />
        </linearGradient>
        {["b", "l"].map((id) => (
          <radialGradient key={id} id={`snow${id}`} cx="40%" cy="35%" r="70%">
            <stop offset="0%" stopColor="#ffffff" /><stop offset="70%" stopColor="#dfe8ef" /><stop offset="100%" stopColor="#b9c6d2" />
          </radialGradient>
        ))}
      </defs>
      <rect width={W} height={H} fill="url(#sea4)" />
      {/* the two sides of the line: tomorrow (Russia) a touch warmer, today (USA) a touch cooler */}
      <rect x={0} y={0} width={DATE_X} height={H} fill={RU} opacity={0.07} />
      <rect x={DATE_X} y={0} width={W - DATE_X} height={H} fill={US} opacity={0.07} />
      {Array.from({ length: 26 }, (_, i) => {
        const r = rng(`w${i}`), x = r() * W, y = 300 + r() * 1600;
        return <path key={i} d={`M${x} ${y} q 14 -8 28 0 t 28 0`} fill="none" stroke="#8fc3e0" strokeWidth={3} opacity={0.35} />;
      })}
      <Ice />
      <Island ps={BIG} rim={RU} id="b" />
      <Island ps={LITTLE} rim={US} id="l" />
      <Village />
      {/* the International Date Line, which is also the border here */}
      <line x1={DATE_X} y1={0} x2={DATE_X} y2={H} stroke="#ffffff" strokeWidth={14} opacity={0.18} />
      <line x1={DATE_X} y1={0} x2={DATE_X} y2={H} stroke={brand.accent} strokeWidth={6} strokeDasharray="26 16" />
      {/* the measuring bar between the nearest shores */}
      <g>
        <line x1={ax + 8} y1={ay} x2={bx - 8} y2={by} stroke={INK} strokeWidth={12} strokeLinecap="round" opacity={0.5} />
        <line x1={ax + 8} y1={ay} x2={bx - 8} y2={by} stroke="#ffffff" strokeWidth={6} strokeLinecap="round" />
        <circle cx={ax + 8} cy={ay} r={10} fill="#ffffff" stroke={INK} strokeWidth={4} />
        <circle cx={bx - 8} cy={by} r={10} fill="#ffffff" stroke={INK} strokeWidth={4} />
      </g>
      <Inset />
    </svg>
  );
};

const Tag: React.FC<{ x: number; y: number; text: string; color: string; size?: number; center?: boolean }> = ({ x, y, text, color, size = 40, center }) => (
  <div data-text style={{ position: "absolute", left: x, top: y, transform: center ? "translate(-50%,-50%)" : undefined, background: brand.paper, color: INK, fontSize: size, fontWeight: 800,
    padding: "10px 20px", borderRadius: 14, borderLeft: `12px solid ${color}`, boxShadow: "0 6px 18px rgba(0,0,0,.35)", whiteSpace: "nowrap" }}>{text}</div>
);

const Story: React.FC = () => {
  const [ax, ay] = px(nearest.a), [bx, by] = px(nearest.b);
  const bigS = px(BIG.reduce((a, p) => (p[1] < a[1] ? p : a))), lN = px(LITTLE.reduce((a, p) => (p[1] > a[1] ? p : a)));
  return (
    <Slide kind={KIND} bg="#1c4a66" art={<Art />}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 560, background: "linear-gradient(rgba(10,30,46,.9), rgba(10,30,46,.65) 60%, rgba(10,30,46,0))" }} />
      <Headline kind={KIND} size={80} accent={brand.accent}>Russia and the USA: just <b>3.8 km</b> apart</Headline>
      <Tag x={60} y={bigS[1] + 60} text="Big Diomede · Russia" color={RU} />
      <Tag x={W - 60 - 420} y={lN[1] - 140} text="Little Diomede · USA" color={US} size={38} />
      <div data-text style={{ position: "absolute", left: (ax + bx) / 2, top: (ay + by) / 2 + 4, transform: "translate(-50%,-50%)", background: brand.accent, color: INK, fontSize: 44, fontWeight: 900, padding: "8px 18px", borderRadius: 14, boxShadow: "0 6px 18px rgba(0,0,0,.35)" }}>3.8 km</div>
      <div data-text style={{ position: "absolute", left: DATE_X + 18, top: 870, color: "#ffffff", fontSize: 36, fontWeight: 800, lineHeight: 1.15, textShadow: "0 2px 10px rgba(0,0,0,.7)", width: 230 }}>International Date Line</div>
      <Foot kind={KIND} brand={brand} source="Source: NASA Earth Observatory" />
    </Slide>
  );
};

const item: SocialItem = { channel: "geography-maps-geopolitical-mysteries", kind: KIND, slides: [Story] };
export default item;
