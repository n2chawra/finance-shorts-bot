/**
 * A back yard as people know it (owner, 2026-12-29: frame 0 is the place, then it opens): the back of the house
 * (siding, the back door on its steps, the kitchen window with its flower box, the hose bib with the hose coiled on its
 * hanger, the AC condenser on its pad, the gutter and its downspout onto a splash block), a fence, the neighbour's
 * roof, a tree, a grill, and the lawn running to the viewer with a patio, stepping stones and a flower bed.
 * Drawn in DAYLIGHT colours for a 1080 × 1920 frame (200 px past each edge); light it with `YardLight` after the
 * people and the water. The lawn rolls back with `peel` on what is buried under it (`YardUnder`).
 *
 * Exports
 *   Y / yardGeo   the points a beat needs: ground (the line where wall meets lawn), eave, win, door, steps, porch (the
 *                 lamp), bib, coil, hoseEnd, condenser, downspout (its outlet), splash, tree, grill, sprinklers,
 *                 puddle, lawn (the Rect that opens), and under: footing, drain, service (where it enters the wall),
 *                 sewerDepth, joint (the sewer joint the root reaches), rootX.
 *   BackYard      { t, season? "summer" | "winter", rain? 0..1 (snow in winter; the downspout runs), hose? 0..1 water
 *                 from the hose's open end on the lawn (the bib's wheel turns), sprinkler? 0..1 the pop-up heads rise
 *                 and spray, puddle? 0..1 water pooling by the foundation, peel? 0..1 the lawn rolling back,
 *                 under? (YardUnder's props), behind? (replaces YardUnder), bare? (no grill, no flower bed) }
 *   YardUnder     { t, wet? 0..1 water seeping down the foundation into the drain tile, service? 0..1 flow in the water
 *                 service line, sewer? { k?, flow? } waste in the lateral, roots? 0..1 the tree's roots grown }
 *                 the foundation wall and footing, drain tile in gravel, the copper service line, the sewer lateral
 *                 falling to the street, roots, soil layers; in the yard's own coordinates.
 *   yardOpen(k)   the opened lawn as a closed path, for a `Grade` hole.
 *   YardLight     { night? 0..1, porch? 0..1 the porch lamp, dawn? 0..1, window? 0..1 the kitchen window lit (default
 *                 1, shows with night), open? the yard's `peel` (stays lit), holes? more lit openings }
 */
import React from "react";
import { Block, Glow, INK, Limb, rng, shade } from "../kit";
import { Pipe, Soil, Underground, specks } from "../house";
import { Rain, Tuft } from "../nature";
import { COPPER, WATER } from "./pipe";
import { DAWN, DEEP_NIGHT, Grade, LAMP, MOON, Pool, clamp01, mix } from "./light";
import { WallPeel, peelOpen, type Rect } from "./reveal";

const G = 1010;
export const Y = {
  ground: G,
  eave: 338,
  house: { x0: -200, x1: 800 },
  win: { x: 150, y: 470, w: 280, h: 260 } as Rect,
  door: { x: 520, y: 560, w: 180, h: 400 } as Rect,
  steps: { x: 470, y: 960, w: 280, h: 50 } as Rect,
  porch: { x: 476, y: 618 },
  bib: { x: 268, y: 905 },
  coil: { x: 380, y: 872, r: 58 },
  hoseEnd: { x: 300, y: 1232 },
  condenser: { x: 10, y: 850, w: 180, h: 148 } as Rect,
  downspout: { x: 836, y: 990 },
  splash: { x: 800, y: 986, w: 150 },
  tree: { x: 1010, y: G },
  grill: { x: 930, y: 1210 },
  sprinklers: [[300, 1560], [800, 1380]] as [number, number][],
  puddle: { x: 860, y: 1052 },
  lawn: { x: -200, y: G, w: 1480, h: 1110 } as Rect,
  vanish: [540, 820] as [number, number],
  under: {
    footing: { x: -200, y: G + 330, w: 1040, h: 62 } as Rect,
    drain: { x0: 330, x1: 1300, y: G + 368 },
    service: { x: 700, y: G + 236 },
    sewerDepth: 440,
    joint: { x: 866, y: G + 493 },
    rootX: 1010,
  },
};
export const yardGeo = Y;

const SIDING = "#efe3cc", TRIM = "#fbf7ee", ROOF = "#5b6072", CONC = "#b9b6ad", DOOR = "#b5483c", FENCE = "#c79a63";
const LAWN = "#6cb455", SNOW = "#f2f6fc", GLASS = "#9fd3ef", HOSE = "#3f9a5c", BRASS = "#c9a24a";

/** Round masses with one ink edge around the lot (clouds, a tree's crown, bushes, snow): [cx, cy, r] each. */
const Blob: React.FC<{ pts: [number, number, number][]; fill: string; sw?: number }> = ({ pts, fill, sw = 5 }) => (
  <g>
    {pts.map(([x, y, r], i) => <circle key={`o${i}`} cx={x} cy={y} r={r + sw} fill={INK} />)}
    {pts.map(([x, y, r], i) => <circle key={`d${i}`} cx={x} cy={y} r={r} fill={shade(fill, -0.16)} />)}
    {pts.map(([x, y, r], i) => <circle key={`l${i}`} cx={x - r * 0.1} cy={y - r * 0.14} r={r * 0.88} fill={fill} />)}
  </g>
);
/** A speckle on a big surface: one path of round dots. */
const Speck: React.FC<{ r: Rect; seed: string; n: number; color: string; w?: number; o?: number }> = ({ r, seed, n, color, w = 5, o = 0.5 }) => (
  <path d={specks(seed, n, r.x, r.y, r.w, r.h)} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} data-probe="skip" />
);
/** A line drawn twice: ink, then its colour (hoses, downspouts, branches). */
const Run: React.FC<{ d: string; w: number; color: string; sw?: number }> = ({ d, w, color, sw = 5 }) => (
  <g fill="none" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} stroke={INK} strokeWidth={w + sw * 2} /><path d={d} stroke={color} strokeWidth={w} />
  </g>
);

// ------------------------------------------------------------------ under the lawn

export type YardUnderProps = { t: number; wet?: number; service?: number; sewer?: { k?: number; flow?: number }; roots?: number };

export const YardUnder: React.FC<YardUnderProps> = ({ t, wet = 0, service = 0.4, sewer = {}, roots = 1 }) => {
  const L = Y.lawn, U = Y.under, f = U.footing, wall = shade(CONC, -0.1);
  return (
    <g>
      <Soil x={L.x} y={G} w={L.w} h={L.h} t={t} seed="yard" grass={false} wet={wet * 0.5} />
      {/* the foundation wall under the siding, block courses, standing on its wider footing */}
      <rect x={L.x} y={G} width={Y.house.x1 - L.x} height={f.y - G} fill={wall} />
      {Array.from({ length: 6 }, (_, i) => <line key={i} x1={L.x} y1={G + 55 * (i + 1)} x2={Y.house.x1} y2={G + 55 * (i + 1)} stroke={shade(wall, -0.2)} strokeWidth={4} />)}
      {Array.from({ length: 6 }, (_, i) => Array.from({ length: 9 }, (__, j) => <line key={`${i}-${j}`} x1={-170 + j * 118 + (i % 2) * 59} y1={G + 55 * i} x2={-170 + j * 118 + (i % 2) * 59} y2={G + 55 * (i + 1)} stroke={shade(wall, -0.2)} strokeWidth={4} />))}
      <Speck r={{ x: L.x, y: G, w: 1000, h: 330 }} seed="fwall" n={120} color={shade(wall, -0.3)} o={0.35} />
      <rect x={Y.house.x1 - 70} y={G} width={70} height={f.y - G} fill={INK} opacity={0.14} />
      <rect x={L.x} y={G} width={Y.house.x1 - L.x} height={f.y - G} fill="none" stroke={INK} strokeWidth={6} />
      <Block x={f.x} y={f.y} w={f.w} h={f.h} fill={shade(CONC, -0.22)} sw={6} shadow="bottom" />
      {/* water finding its way down the wall */}
      {wet > 0.01 ? (
        <g data-probe="skip">
          <path d={`M560,${G + 16} L990,${G + 16} L910,${f.y + 16} L650,${f.y + 16} Z`} fill={WATER} opacity={0.34 * wet} />
          {[620, 690, 760, 830, 900].map((x, i) => <line key={x} x1={x} y1={G + 20} x2={x + (i - 2) * -14} y2={f.y + 6} stroke="#bfe6ff" strokeWidth={6} strokeLinecap="round" strokeDasharray="16 30" strokeDashoffset={-t * 2.4 - i * 9} opacity={0.85 * wet} />)}
        </g>
      ) : null}
      {/* the drain tile: a slotted black pipe in a bed of gravel beside the footing, falling away from the house */}
      <rect x={290} y={f.y + 6} width={1010} height={66} rx={30} fill="#77716a" stroke={INK} strokeWidth={5} />
      <path d={specks("ydrain-a", 70, 310, f.y + 16, 980, 46)} fill="none" stroke="#a9a298" strokeWidth={16} strokeLinecap="round" />
      <path d={specks("ydrain-b", 60, 310, f.y + 16, 980, 46)} fill="none" stroke="#c9c2b6" strokeWidth={10} strokeLinecap="round" />
      <Pipe points={[[U.drain.x0, U.drain.y], [U.drain.x1, U.drain.y + 22]]} w={38} color="#3a4050" empty="#1c1f29" k={clamp01(wet * 1.4)} flow={wet} t={t} />
      <line x1={U.drain.x0 + 10} y1={U.drain.y - 11} x2={U.drain.x1} y2={U.drain.y + 11} stroke="#9aa3b5" strokeWidth={5} strokeDasharray="10 24" />
      {/* the water service line in from the street, through a sleeve in the wall */}
      <Pipe points={[[1300, U.service.y], [U.service.x, U.service.y]]} w={30} color={COPPER} k={1} flow={service} t={t} />
      <circle cx={U.service.x} cy={U.service.y} r={32} fill="#77716a" stroke={INK} strokeWidth={6} />
      <circle cx={U.service.x} cy={U.service.y} r={15} fill={COPPER} stroke={INK} strokeWidth={5} />
      {/* the sewer lateral falling to the street, its gravel bed, the tree's roots reaching for its joint */}
      <Underground x={L.x} y={G} w={L.w} t={t} seed="yard" sewer={{ depth: U.sewerDepth, joint: 0.72, k: sewer.k ?? 0, flow: sewer.flow ?? 0 }} gravel={{}}
        root={{ at: (U.rootX - L.x) / L.w, depth: 430, spread: 250, k: roots }} />
      {/* the turf's cut edge */}
      <rect x={L.x} y={G} width={L.w} height={16} fill={shade(LAWN, -0.2)} stroke={INK} strokeWidth={5} />
    </g>
  );
};

/** The opened lawn as a closed path (a `Grade` hole), for a yard peeled to `k`. */
export const yardOpen = (k: number): string => peelOpen(Y.lawn, k);

// ------------------------------------------------------------------ the yard

export type BackYardProps = {
  t: number; season?: "summer" | "winter";
  rain?: number; hose?: number; sprinkler?: number; puddle?: number; peel?: number;
  under?: Partial<YardUnderProps>; behind?: React.ReactNode; bare?: boolean;
};

const Tree: React.FC<{ x: number; winter: boolean; t: number }> = ({ x, winter, t }) => {
  const sway = Math.sin(t / 40) * 6;
  const limbs = [`M${x},760 Q${x - 60},660 ${x - 150 + sway},560`, `M${x},740 Q${x + 50},640 ${x + 130 + sway},530`, `M${x - 4},700 Q${x - 10},580 ${x + 10 + sway},440`, `M${x - 70},650 Q${x - 110},600 ${x - 90 + sway},500`, `M${x + 64},622 Q${x + 120},600 ${x + 190 + sway},610`];
  return (
    <g>
      {limbs.map((d, i) => <Run key={i} d={d} w={i < 3 ? 20 : 12} color="#7a5638" />)}
      <path d={`M${x - 34},${G} Q${x - 14},880 ${x - 20},720 L${x + 18},720 Q${x + 14},880 ${x + 40},${G} Z`} fill="#7a5638" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <path d={`M${x + 4},${G - 10} Q${x + 2},880 ${x + 6},740`} fill="none" stroke={shade("#7a5638", -0.25)} strokeWidth={12} strokeLinecap="round" />
      {winter
        ? limbs.map((d, i) => <path key={i} d={d} fill="none" stroke={SNOW} strokeWidth={7} strokeLinecap="round" strokeDasharray="60 40" transform="translate(0 -9)" />)
        : <Blob pts={[[x + sway, 560, 150], [x - 120 + sway, 640, 100], [x + 120 + sway, 630, 110], [x - 60 + sway, 470, 100], [x + 80 + sway, 460, 105]]} fill="#4f9a4d" sw={6} />}
    </g>
  );
};

export const BackYard: React.FC<BackYardProps> = ({ t, season = "summer", rain = 0, hose = 0, sprinkler = 0, puddle = 0, peel = 0, under, behind, bare }) => {
  const winter = season === "winter", R = rng("backyard");
  const [vx, vy] = Y.vanish;
  const w = Y.win, d = Y.door, b = Y.bib, c = Y.coil, he = Y.hoseEnd, ac = Y.condenser;
  const wetSky = clamp01(rain) * 0.8;
  const lawn = winter ? SNOW : mix(LAWN, shade(LAWN, -0.14), rain * 0.6);
  const cloud = mix("#ffffff", "#8b94a4", wetSky);
  const fan = (x: number) => vx + (x - vx) * ((G - vy) / 340);
  const tufts = Array.from({ length: winter ? 7 : 18 }, (_, i) => ({ x: R() * 1080, y: 1110 + R() * 620, i }));
  const flowers = Array.from({ length: 10 }, (_, i) => ({ x: -60 + i * 128 + R() * 50, y: 1820 + R() * 40, h: 90 + R() * 80, c: ["#f25c78", "#ffd24a", "#ffffff", "#b77bea"][i % 4]! }));
  const turf = (
    <g>
      {/* the lawn: mown stripes running to the viewer, the house's shadow along the wall */}
      <rect x={-400} y={G} width={1880} height={1110} fill={lawn} />
      {Array.from({ length: 8 }, (_, i) => { const x0 = -700 + i * 320, x1 = x0 + 160; return <polygon key={i} points={`${fan(x0)},${G} ${fan(x1)},${G} ${vx + (x1 - vx) * 2.4},2140 ${vx + (x0 - vx) * 2.4},2140`} fill={shade(lawn, winter ? -0.035 : -0.08)} />; })}
      <Speck r={{ x: -200, y: G + 20, w: 1480, h: 1090 }} seed="lawn-d" n={260} color={shade(lawn, winter ? -0.1 : -0.25)} w={6} o={0.45} />
      <Speck r={{ x: -200, y: G + 20, w: 1480, h: 1090 }} seed="lawn-l" n={200} color={shade(lawn, 0.3)} w={5} o={0.5} />
      <rect x={-400} y={G} width={1200} height={46} fill={INK} opacity={0.16} />
      <ellipse cx={Y.tree.x + 30} cy={G + 46} rx={250} ry={50} fill={INK} opacity={winter ? 0.08 : 0.16} />
      {/* the patio under the steps, stepping stones down the lawn */}
      <path d={`M440,${G + 4} L780,${G + 4} L842,${G + 132} L378,${G + 132} Z`} fill={winter ? shade(SNOW, -0.06) : "#cfc7b8"} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      {[0.33, 0.66].map((u) => <line key={u} x1={440 - 62 * u} y1={G + 4 + 128 * u} x2={780 + 62 * u} y2={G + 4 + 128 * u} stroke={shade("#cfc7b8", -0.2)} strokeWidth={4} />)}
      {[530, 610, 690].map((x) => <line key={x} x1={x} y1={G + 4} x2={vx + (x - vx) * 1.36} y2={G + 132} stroke={shade("#cfc7b8", -0.2)} strokeWidth={4} />)}
      {[[600, 1232, 72], [566, 1384, 92], [622, 1566, 114], [560, 1716, 132]].map(([x, y, r]) => (
        <g key={y}><ellipse cx={x} cy={y! + 8} rx={r} ry={r! * 0.28} fill={INK} opacity={0.2} /><ellipse cx={x} cy={y} rx={r} ry={r! * 0.28} fill={winter ? SNOW : "#bdb5a6"} stroke={INK} strokeWidth={5} /></g>
      ))}
      {/* the hose off its hanger, lying across the grass to its open end */}
      <Run d={`M${c.x - 20},${G - 6} C${c.x - 70},${G + 100} ${c.x + 90},${G + 150} ${he.x + 34},${he.y - 12}`} w={13} color={HOSE} />
      <g transform={`rotate(-24 ${he.x} ${he.y})`}>
        <rect x={he.x - 22} y={he.y - 13} width={58} height={26} rx={6} fill={BRASS} stroke={INK} strokeWidth={5} />
        <rect x={he.x - 30} y={he.y - 16} width={14} height={32} rx={4} fill={shade(BRASS, -0.2)} stroke={INK} strokeWidth={5} />
      </g>
      {hose > 0.01 ? (
        <g>
          <ellipse cx={he.x - 110} cy={he.y + 44} rx={150 * hose} ry={34 * hose} fill={WATER} stroke={INK} strokeWidth={4} opacity={0.85} />
          <Run d={`M${he.x - 28},${he.y + 12} Q${he.x - 80},${he.y - 4} ${he.x - 120},${he.y + 42}`} w={14 * hose} color={WATER} sw={3} />
          <path d={`M${he.x - 28},${he.y + 10} Q${he.x - 80},${he.y - 6} ${he.x - 120},${he.y + 40}`} fill="none" stroke="#e6f6ff" strokeWidth={4 * hose} strokeDasharray="12 18" strokeDashoffset={-t * 3} strokeLinecap="round" />
          <ellipse cx={he.x - 110} cy={he.y + 44} rx={(40 + ((t * 2) % 90)) * hose} ry={(9 + ((t * 2) % 90) * 0.22) * hose} fill="none" stroke="#e6f6ff" strokeWidth={4} opacity={0.8 * (1 - ((t * 2) % 90) / 90)} />
        </g>
      ) : null}
      {/* water pooling by the foundation */}
      {puddle > 0.01 ? (
        <g>
          <ellipse cx={Y.puddle.x} cy={Y.puddle.y + 22 * puddle} rx={250 * puddle} ry={50 * puddle} fill="#5b9fd6" stroke={INK} strokeWidth={5} opacity={0.9} />
          <path d={`M${Y.puddle.x - 150 * puddle},${Y.puddle.y + 14 * puddle} q${70 * puddle},${-22 * puddle} ${170 * puddle},${-6 * puddle}`} fill="none" stroke="#e6f6ff" strokeWidth={6} strokeLinecap="round" opacity={0.8} />
          {[0, 1, 2].map((i) => { const u = ((t + i * 13) % 40) / 40; return <ellipse key={i} cx={Y.puddle.x + (i - 1) * 120 * puddle} cy={Y.puddle.y + (20 + i * 8) * puddle} rx={(8 + 46 * u) * puddle} ry={(2 + 11 * u) * puddle} fill="none" stroke="#e6f6ff" strokeWidth={4} opacity={(rain > 0 ? 0.9 : 0.4) * (1 - u)} />; })}
        </g>
      ) : null}
      {tufts.map((q) => <Tuft key={q.i} x={q.x} y={q.y} w={44 + (q.y - G) * 0.06} h={24 + (q.y - G) * 0.05} k={1} t={t} seed={q.i + 3} color={winter ? "#a9b48c" : "#5aa446"} />)}
      {/* the pop-up sprinkler heads and their spray */}
      {Y.sprinklers.map(([sx, sy], i) => {
        const up = clamp01(sprinkler * 4) * 26, k = clamp01(sprinkler), sweep = Math.sin(t / 22 + i * 2);
        return (
          <g key={i}>
            <ellipse cx={sx} cy={sy} rx={24} ry={8} fill="#2b2f3b" stroke={INK} strokeWidth={4} />
            {up > 1 ? <rect x={sx - 9} y={sy - up} width={18} height={up} rx={4} fill="#3a4050" stroke={INK} strokeWidth={4} /> : null}
            {k > 0.05 ? [-1, -0.5, 0, 0.5, 1].map((a) => {
              const dx = (a * 150 + sweep * 190) * k, top = sy - up - (170 - Math.abs(a) * 50) * k;
              return <path key={a} d={`M${sx},${sy - up} Q${sx + dx * 0.55},${top} ${sx + dx},${sy + 20}`} fill="none" stroke="#e6f6ff" strokeWidth={6} strokeLinecap="round" strokeDasharray="5 17" strokeDashoffset={-t * 4} opacity={0.95} data-probe="skip" />;
            }) : null}
          </g>
        );
      })}
      {!bare ? (
        <g>
          {/* a kettle grill on its legs */}
          <ellipse cx={Y.grill.x} cy={Y.grill.y + 118} rx={110} ry={22} fill={INK} opacity={0.22} />
          {[-60, 0, 58].map((dx) => <Limb key={dx} a={[Y.grill.x + dx * 0.5, Y.grill.y + 30]} b={[Y.grill.x + dx, Y.grill.y + 112]} w={9} color="#aab4c0" sw={4} />)}
          <path d={`M${Y.grill.x - 86},${Y.grill.y} Q${Y.grill.x - 80},${Y.grill.y + 70} ${Y.grill.x},${Y.grill.y + 72} Q${Y.grill.x + 80},${Y.grill.y + 70} ${Y.grill.x + 86},${Y.grill.y} Z`} fill="#2f3440" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
          <path d={`M${Y.grill.x - 90},${Y.grill.y} Q${Y.grill.x - 84},${Y.grill.y - 78} ${Y.grill.x},${Y.grill.y - 80} Q${Y.grill.x + 84},${Y.grill.y - 78} ${Y.grill.x + 90},${Y.grill.y} Z`} fill={winter ? SNOW : "#c8433a"} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
          <path d={`M${Y.grill.x - 62},${Y.grill.y - 30} q14,-30 46,-36`} fill="none" stroke="#ffffff" strokeWidth={7} strokeLinecap="round" opacity={0.5} />
          <rect x={Y.grill.x - 20} y={Y.grill.y - 98} width={40} height={16} rx={8} fill="#2f3440" stroke={INK} strokeWidth={5} />
          {/* the flower bed along the near edge, stones on its border, a bush in the corner */}
          <path d={`M-220,1800 Q200,1744 540,1806 T1300,1776 L1300,2140 L-220,2140 Z`} fill={winter ? SNOW : "#6b4a34"} stroke={INK} strokeWidth={6} />
          <Speck r={{ x: -200, y: 1830, w: 1480, h: 280 }} seed="mulch" n={150} color={winter ? "#cfd8e6" : "#4a3222"} w={8} o={0.6} />
          {Array.from({ length: 13 }, (_, i) => <ellipse key={i} cx={-170 + i * 118} cy={1792 + Math.sin(i * 1.7) * 18} rx={44} ry={22} fill={winter ? SNOW : i % 2 ? "#a9a298" : "#c9c2b6"} stroke={INK} strokeWidth={5} />)}
          {flowers.map((f, i) => {
            const sw = Math.sin(t / 16 + i) * 10, hx = f.x + sw, hy = f.y - f.h;
            return (
              <g key={i}>
                <path d={`M${f.x},${f.y + 30} Q${f.x - 6},${f.y - f.h * 0.5} ${hx},${hy}`} fill="none" stroke={INK} strokeWidth={15} strokeLinecap="round" />
                <path d={`M${f.x},${f.y + 30} Q${f.x - 6},${f.y - f.h * 0.5} ${hx},${hy}`} fill="none" stroke={winter ? "#8a6a48" : "#3f8f4a"} strokeWidth={7} strokeLinecap="round" />
                {winter ? <circle cx={hx} cy={hy} r={13} fill={SNOW} stroke={INK} strokeWidth={4} /> : (
                  <g>
                    <ellipse cx={f.x + 20} cy={f.y - f.h * 0.3} rx={24} ry={10} fill="#4f9a4d" stroke={INK} strokeWidth={4} transform={`rotate(-28 ${f.x + 20} ${f.y - f.h * 0.3})`} />
                    {[0, 72, 144, 216, 288].map((a) => <circle key={a} cx={hx + 20 * Math.cos((a * Math.PI) / 180)} cy={hy + 20 * Math.sin((a * Math.PI) / 180)} r={15} fill={f.c} stroke={INK} strokeWidth={4} />)}
                    <circle cx={hx} cy={hy} r={13} fill="#f2a23a" stroke={INK} strokeWidth={4} />
                  </g>
                )}
              </g>
            );
          })}
          <Blob pts={[[-60, 1750, 120], [70, 1800, 90], [-150, 1840, 110]]} fill={winter ? SNOW : "#3f8f4a"} sw={6} />
        </g>
      ) : null}
    </g>
  );
  return (
    <g>
      {/* the sky, the sun, clouds drifting */}
      <defs><linearGradient id="hy-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={mix(winter ? "#a9c3e0" : "#6fbfff", "#7d8797", wetSky)} /><stop offset="1" stopColor={mix(winter ? "#eaf1f8" : "#d4efff", "#b4bcc6", wetSky)} /></linearGradient></defs>
      <rect x={-200} y={-200} width={1480} height={1220} fill="url(#hy-sky)" />
      {rain < 0.4 ? <g opacity={1 - rain * 2.5}><Glow x={930} y={170} r={260} color="#fff3c0" o={0.6} /><circle cx={930} cy={170} r={60} fill={winter ? "#fff6d8" : "#ffe27a"} stroke={INK} strokeWidth={5} /></g> : null}
      {[[120, 110, 300, 0.2], [700, 250, 220, 0.12], [1100, 60, 340, 0.16]].map(([x, y, cw, sp], i) => {
        const cx = ((x! + t * sp! + 400) % 1880) - 400;
        return <Blob key={i} pts={[[cx - cw! * 0.3, y!, cw! * 0.14], [cx - cw! * 0.08, y! - cw! * 0.07, cw! * 0.2], [cx + cw! * 0.18, y! - cw! * 0.03, cw! * 0.17], [cx + cw! * 0.38, y! + cw! * 0.02, cw! * 0.12]]} fill={cloud} />;
      })}
      {/* beyond the fence: the neighbour's roof; the fence; the tree */}
      <path d={`M1000,${G} L1000,650 L1130,540 L1260,650 L1260,${G} Z`} fill="#d3c2ae" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <path d={`M976,668 L1130,530 L1284,668 L1262,690 L1130,574 L998,690 Z`} fill={winter ? SNOW : "#8a5a4a"} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <rect x={1100} y={660} width={60} height={70} fill={GLASS} stroke={INK} strokeWidth={5} />
      {Array.from({ length: 9 }, (_, i) => {
        const x = 790 + i * 58;
        return (
          <g key={i}>
            <path d={`M${x},${G} L${x},790 L${x + 26},766 L${x + 52},790 L${x + 52},${G} Z`} fill={i % 2 ? FENCE : shade(FENCE, -0.08)} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
            <line x1={x + 40} y1={800} x2={x + 40} y2={G - 6} stroke={shade(FENCE, -0.22)} strokeWidth={6} />
            {winter ? <path d={`M${x + 2},792 L${x + 26},768 L${x + 50},792 Q${x + 26},776 ${x + 2},792 Z`} fill={SNOW} stroke={INK} strokeWidth={4} strokeLinejoin="round" /> : null}
          </g>
        );
      })}
      <rect x={790} y={836} width={520} height={20} fill={shade(FENCE, -0.2)} stroke={INK} strokeWidth={4} />
      <Tree x={Y.tree.x} winter={winter} t={t} />
      {/* the house: chimney, roof, siding, foundation */}
      <Block x={560} y={30} w={92} h={130} fill="#b5654a" sw={6} />
      <rect x={548} y={18} width={116} height={24} rx={4} fill={winter ? SNOW : "#8a4a36"} stroke={INK} strokeWidth={5} />
      <path d={`M-260,${Y.eave} L846,${Y.eave} L790,118 L-260,118 Z`} fill={ROOF} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      {[170, 222, 276].map((y, i) => <line key={y} x1={-260} y1={y} x2={803 + i * 13.5} y2={y} stroke={shade(ROOF, -0.25)} strokeWidth={4} />)}
      {Array.from({ length: 36 }, (_, i) => { const row = i % 4, x = -230 + Math.floor(i / 4) * 118 + (row % 2) * 59; return <line key={i} x1={x} y1={118 + row * 53} x2={x} y2={170 + row * 53} stroke={shade(ROOF, -0.25)} strokeWidth={4} />; })}
      {winter ? <path d={`M-260,118 L790,118 L836,300 Q700,322 560,298 T280,304 T0,296 T-260,306 Z`} fill={SNOW} stroke={INK} strokeWidth={5} strokeLinejoin="round" /> : <path d={`M-260,124 L786,124`} stroke="#ffffff" strokeWidth={6} opacity={0.25} />}
      <rect x={-200} y={Y.eave} width={1000} height={630} fill={SIDING} />
      {Array.from({ length: 17 }, (_, i) => <line key={i} x1={-200} y1={Y.eave + 40 + i * 36} x2={800} y2={Y.eave + 40 + i * 36} stroke={shade(SIDING, -0.16)} strokeWidth={3.5} />)}
      <Speck r={{ x: -200, y: Y.eave, w: 1000, h: 620 }} seed="siding" n={170} color={shade(SIDING, -0.3)} w={4} o={0.3} />
      <rect x={-200} y={Y.eave} width={1000} height={52} fill={INK} opacity={0.15} />
      <rect x={774} y={Y.eave} width={26} height={624} fill={TRIM} stroke={INK} strokeWidth={5} />
      <Block x={-204} y={960} w={1008} h={50} fill={CONC} sw={5} shadow="bottom" depth={0.3} />
      <rect x={60} y={972} width={70} height={26} rx={4} fill="#59606e" stroke={INK} strokeWidth={4} />
      <line x1={800} y1={Y.eave} x2={800} y2={G} stroke={INK} strokeWidth={6} />
      {/* the gutter along the eave, the downspout down the corner onto its splash block */}
      <rect x={-260} y={Y.eave - 12} width={1112} height={28} rx={9} fill={TRIM} stroke={INK} strokeWidth={5} />
      <Run d={`M787,${Y.eave + 16} L787,940 Q787,972 ${Y.downspout.x},${Y.downspout.y}`} w={24} color={TRIM} />
      {[520, 760].map((y) => <rect key={y} x={770} y={y} width={34} height={12} rx={3} fill="#c9c4b8" stroke={INK} strokeWidth={4} />)}
      <path d={`M${Y.splash.x},${G} L${Y.splash.x + 8},${Y.splash.y} L${Y.splash.x + Y.splash.w},${Y.splash.y + 10} L${Y.splash.x + Y.splash.w + 10},${G} Z`} fill={CONC} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      {rain > 0.15 ? <Run d={`M${Y.downspout.x + 4},${Y.downspout.y + 2} q${50 + Math.sin(t / 3) * 4},4 ${96},${G - Y.downspout.y + 2}`} w={12 * clamp01(rain * 1.5)} color={WATER} sw={3} /> : null}
      {/* the kitchen window: glass, frame, sill, a flower box under it */}
      <rect x={w.x} y={w.y} width={w.w} height={w.h} fill={GLASS} />
      <path d={`M${w.x},${w.y + w.h} L${w.x},${w.y + w.h * 0.55} Q${w.x + 60},${w.y + w.h * 0.3} ${w.x + 90},${w.y} L${w.x},${w.y} Z`} fill="#e9d9b8" opacity={0.75} />
      <path d={`M${w.x + w.w},${w.y + w.h} L${w.x + w.w},${w.y + w.h * 0.55} Q${w.x + w.w - 60},${w.y + w.h * 0.3} ${w.x + w.w - 90},${w.y} L${w.x + w.w},${w.y} Z`} fill="#e9d9b8" opacity={0.75} />
      <polygon points={`${w.x + 120},${w.y} ${w.x + 176},${w.y} ${w.x + 96},${w.y + w.h} ${w.x + 40},${w.y + w.h}`} fill="#ffffff" opacity={0.22} />
      <rect x={w.x - 16} y={w.y - 16} width={w.w + 32} height={w.h + 32} fill="none" stroke={TRIM} strokeWidth={24} />
      <rect x={w.x - 28} y={w.y - 28} width={w.w + 56} height={w.h + 56} fill="none" stroke={INK} strokeWidth={5} />
      <rect x={w.x - 4} y={w.y - 4} width={w.w + 8} height={w.h + 8} fill="none" stroke={INK} strokeWidth={5} />
      <line x1={w.x + w.w / 2} y1={w.y} x2={w.x + w.w / 2} y2={w.y + w.h} stroke={TRIM} strokeWidth={14} /><line x1={w.x} y1={w.y + w.h / 2} x2={w.x + w.w} y2={w.y + w.h / 2} stroke={TRIM} strokeWidth={14} />
      <Block x={w.x - 10} y={w.y + w.h + 34} w={w.w + 20} h={40} fill="#8a5a3a" r={5} sw={5} shadow="bottom" />
      {Array.from({ length: 6 }, (_, i) => { const fx = w.x + 20 + i * 48, sway = Math.sin(t / 18 + i) * 3; return winter ? <circle key={i} cx={fx} cy={w.y + w.h + 30} r={20} fill={SNOW} stroke={INK} strokeWidth={4} /> : <g key={i}><circle cx={fx + sway} cy={w.y + w.h + 22} r={22} fill="#4f9a4d" stroke={INK} strokeWidth={4} /><circle cx={fx + sway + 4} cy={w.y + w.h + 12} r={10} fill={i % 2 ? "#f25c78" : "#ffd24a"} stroke={INK} strokeWidth={3.5} /></g>; })}
      {/* the back door on its two steps, the porch lamp beside it */}
      <rect x={d.x - 14} y={d.y - 14} width={d.w + 28} height={d.h + 14} fill={TRIM} stroke={INK} strokeWidth={5} />
      <Block x={d.x} y={d.y} w={d.w} h={d.h} fill={DOOR} sw={5} depth={0.14} />
      <rect x={d.x + 24} y={d.y + 28} width={d.w - 48} height={150} fill={GLASS} stroke={INK} strokeWidth={5} />
      <line x1={d.x + d.w / 2} y1={d.y + 28} x2={d.x + d.w / 2} y2={d.y + 178} stroke={INK} strokeWidth={5} /><line x1={d.x + 24} y1={d.y + 103} x2={d.x + d.w - 24} y2={d.y + 103} stroke={INK} strokeWidth={5} />
      <rect x={d.x + 24} y={d.y + 214} width={d.w - 48} height={150} rx={4} fill="none" stroke={shade(DOOR, -0.3)} strokeWidth={5} />
      <circle cx={d.x + 26} cy={d.y + 204} r={11} fill={BRASS} stroke={INK} strokeWidth={4} />
      <Block x={Y.steps.x + 26} y={Y.steps.y} w={Y.steps.w - 52} h={26} fill={winter ? SNOW : CONC} sw={5} shadow="bottom" depth={0.3} />
      <Block x={Y.steps.x} y={Y.steps.y + 25} w={Y.steps.w} h={26} fill={winter ? SNOW : CONC} sw={5} shadow="bottom" depth={0.3} />
      <rect x={Y.porch.x - 6} y={Y.porch.y - 44} width={12} height={22} fill="#2f3a4a" stroke={INK} strokeWidth={4} />
      <path d={`M${Y.porch.x - 22},${Y.porch.y - 24} L${Y.porch.x + 22},${Y.porch.y - 24} L${Y.porch.x + 16},${Y.porch.y + 26} L${Y.porch.x - 16},${Y.porch.y + 26} Z`} fill="#ffeeba" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <rect x={Y.porch.x - 26} y={Y.porch.y - 34} width={52} height={12} rx={4} fill="#2f3a4a" stroke={INK} strokeWidth={4} />
      {/* the AC condenser on its pad, its lines into the wall */}
      <Run d={`M${ac.x + ac.w - 4},940 L222,940 L222,884`} w={9} color="#2b2f3b" sw={4} />
      <circle cx={222} cy={878} r={12} fill="#c9c4b8" stroke={INK} strokeWidth={4} />
      <rect x={ac.x - 14} y={G - 14} width={ac.w + 28} height={14} fill={CONC} stroke={INK} strokeWidth={5} />
      <Block x={ac.x} y={ac.y} w={ac.w} h={ac.h - 12} fill="#cfd4d8" r={8} sw={5} depth={0.16} />
      {Array.from({ length: 7 }, (_, i) => <line key={i} x1={ac.x + 16} y1={ac.y + 30 + i * 15} x2={ac.x + ac.w - 16} y2={ac.y + 30 + i * 15} stroke="#7d858f" strokeWidth={5} strokeLinecap="round" />)}
      <rect x={ac.x - 6} y={ac.y - 10} width={ac.w + 12} height={18} rx={6} fill={winter ? SNOW : "#aeb5bd"} stroke={INK} strokeWidth={5} />
      {/* the hose bib (its wheel turns as it opens), the hose on its hanger, the lead between them */}
      <Run d={`M${b.x},${b.y + 34} C${b.x},${b.y + 84} ${b.x + 60},${b.y + 70} ${c.x - c.r + 4},${c.y + 22}`} w={13} color={HOSE} />
      <Run d={`M${c.x + 22},${c.y + c.r - 4} C${c.x + 34},${c.y + 110} ${c.x - 8},${G - 40} ${c.x - 20},${G - 4}`} w={13} color={HOSE} />
      <rect x={c.x - 12} y={c.y - c.r - 22} width={24} height={40} rx={5} fill="#59606e" stroke={INK} strokeWidth={5} />
      {[c.r, c.r - 15, c.r - 30].map((r) => <g key={r} fill="none"><circle cx={c.x} cy={c.y} r={r} stroke={INK} strokeWidth={21} /><circle cx={c.x} cy={c.y} r={r} stroke={r === c.r - 15 ? shade(HOSE, -0.14) : HOSE} strokeWidth={12} /></g>)}
      <circle cx={b.x} cy={b.y} r={20} fill="#c9c4b8" stroke={INK} strokeWidth={5} />
      <rect x={b.x - 13} y={b.y - 12} width={26} height={30} rx={5} fill={BRASS} stroke={INK} strokeWidth={5} />
      <rect x={b.x - 10} y={b.y + 16} width={20} height={22} rx={3} fill={shade(BRASS, -0.18)} stroke={INK} strokeWidth={5} />
      <rect x={b.x - 4} y={b.y - 30} width={8} height={20} fill={BRASS} stroke={INK} strokeWidth={4} />
      <ellipse cx={b.x} cy={b.y - 32} rx={26 - 12 * Math.abs(Math.sin(hose * Math.PI * 1.5))} ry={9} fill="#e0352b" stroke={INK} strokeWidth={5} />
      {/* the lawn and everything on it, rolling back on what is buried under it */}
      <WallPeel rect={Y.lawn} k={peel} front={turf} behind={behind ?? <YardUnder t={t} wet={puddle} {...under} />} back="#6e553f" />
      <line x1={-200} y1={G} x2={1280} y2={G} stroke={INK} strokeWidth={6} />
      <Rain x={-200} y={-200} w={1480} h={2320} t={t} k={rain} snow={winter} seed={5} />
    </g>
  );
};

// ------------------------------------------------------------------ the yard's light

/** The yard's light, drawn after everything in it: the hour's `Grade` (pass the yard's `peel` as `open` so the opened
 * ground stays lit), the moon, the kitchen window lit from inside and its light thrown on the lawn, the porch lamp. */
export const YardLight: React.FC<{ night?: number; porch?: number; dawn?: number; window?: number; open?: number; holes?: string[] }> = ({ night = 0, porch = 0, dawn = 0, window = 1, open = 0, holes = [] }) => {
  const w = Y.win, p = Y.porch;
  const dark = Math.max(0, night * (1 - dawn * 0.55)), lit = window * night * (1 - dawn * 0.6), moon = night * (1 - dawn);
  return (
    <g data-probe="skip">
      <Grade color={mix(DEEP_NIGHT, "#6a5a86", dawn)} k={dark * 0.86} holes={[open > 0 ? yardOpen(open) : "", ...holes].filter(Boolean)} />
      {dawn > 0.01 ? <Glow x={1180} y={520} r={900} color={DAWN} o={0.4 * dawn} /> : null}
      {moon > 0.01 ? <g><circle cx={930} cy={170} r={66} fill="#f3f1dc" opacity={moon} /><circle cx={952} cy={156} r={56} fill={DEEP_NIGHT} opacity={moon * 0.5} /><Glow x={930} y={170} r={300} color={MOON} o={0.5 * moon} /></g> : null}
      <Pool pts={[[w.x, w.y], [w.x + w.w, w.y], [w.x + w.w, w.y + w.h], [w.x, w.y + w.h]]} color={LAMP} o={0.9 * lit} blur={5} />
      <Glow x={w.x + w.w / 2} y={w.y + w.h / 2} r={330} color={LAMP} o={0.3 * lit} />
      <Pool pts={[[w.x - 20, G + 36], [w.x + w.w + 20, G + 36], [w.x + w.w + 170, G + 340], [w.x - 170, G + 340]]} color={LAMP} o={0.3 * lit} blur={26} bars={1} />
      {porch > 0.01 ? (
        <g>
          <Glow x={p.x} y={p.y} r={90} color="#fff1c9" o={0.95 * porch} />
          <Glow x={p.x + 80} y={p.y + 230} r={520} color={LAMP} o={0.36 * porch} />
          <Pool pts={[[430, G - 50], [790, G - 50], [920, G + 240], [320, G + 240]]} color={LAMP} o={0.34 * porch} blur={36} />
        </g>
      ) : null}
    </g>
  );
};
