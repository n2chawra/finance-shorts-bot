/**
 * Frost heave (How Your House Works, 2027-01-01, v-20270101-91: why porch steps and fence posts rise in winter).
 * Flat 2D, DAYLIGHT colours, a 1080 × 1920 frame drawn 200 px past each edge; light it with `Grade` / `Wash` from
 * `light.tsx` after the people.
 *
 * Exports
 *   F / frostGeo    the points a beat needs: ground (where the walk meets the house), deck (porch top), steps (the
 *                   step unit's x0, x1 and its two treads), walk (its front edge y), lamp, therm (the thermometer on
 *                   the porch post), posts (the fence posts' x), lawn (the Rect that opens), pad (the steps' shallow
 *                   footing), deep (the house's footing bottom y).
 *   WinterPorch     { t, lift? px the step unit stands up off the walk (a dark frosty gap under it), tilt? degrees,
 *                   post? px fence post 1 rises out of the snow (its rails tilt), snow? 0..1 snow falling, lamp? 0..1
 *                   the porch light, therm? 0..1 the thermometer's column, peel? 0..1 the snowy lawn in front lifts
 *                   back on what is under it (`FrostGround` with `ground`), ground? FrostGround's props, over? nodes
 *                   drawn on the scene before the peel (people, a sled), top? nodes drawn over the lawn and walk }
 *   FrostGround     { t, freeze? px the frozen layer reaches below the ground line, lens? 0..1 the ice lenses' growth
 *                   (thickness), drink? 0..1 water threads climbing from the wet soil into the lenses, lift? px the
 *                   step unit's pad rides up (the soil above the lenses bulges with it), thaw? 0..1 the lenses melt
 *                   into wet pockets, post? { x, lift px, void 0..1 the empty pocket under its foot, slump 0..1 wet dirt
 *                   sliding into it }, stick? 0..1 a yardstick against a foot of frozen soil, stickText (params.fig),
 *                   swell? 0..1 the sliver that freezing alone would add }
 *                   the ground cut open under the porch (an `under` view): the frozen layer, the freezing line, ice
 *                   lenses and the wet ground under them, the house's deep footing, the steps' shallow pad.
 *   LensClose       { t, k? 0..1 the lenses thicken (the grains above ride up), drink? 0..1 water threads, glint? }
 *                   one slab of frozen silt close up (a `part` view): grains, clear ice lenses flat as window glass.
 *   ThawFence       { t, melt? 0..1 snow to puddles, settle? px the yard sinks back, rise? px post 2 stays up,
 *                   lean? degrees, drip? 0..1, mud? 0..1, over? } a side yard fence in the spring thaw.
 *   TwoStreets      { t, frost? 0..1 the north street's lawns frosting, heave? px its posts nudge up, wet? 0..1
 *                   puddles shining, split? y of the fold } a snowy northern street above a sunny sandy southern one.
 *   HeavedStreet    { t, heave? 0..1 the asphalt humps across the lane, crack? 0..1, drive? 0..1 the pickup's way
 *                   along the road, bump? 0..1 it bumps over, tube? 0..1 the frost tube's marker, tubeText, sign? 0..1
 *                   the bump sign drops in, signText, dusk? 0..1 }
 *   Sled            { x, y, s?, rot? } a kid's plastic sled with its rope.
 *   frostOpen(k)    the opened lawn as a closed path, for a `Grade` hole.
 */
import React from "react";
import { Glow, INK, rng, shade } from "../kit";
import { Txt } from "../kit";
import { Thermometer } from "./stakes";
import { WallPeel, peelOpen, type Rect } from "./reveal";
import { clamp01, mix } from "./light";

const SNOW = "#f2f6fc", SNOW_SH = "#c9d6ea", SIDING = "#9fb4c8", TRIM = "#f5f1e8", WOOD = "#b98a56", CONC = "#cfcac0";
const FROZEN = "#9aa6b4", WET = "#5a4636", DRY = "#7a6450", ICE = "#e9f6ff", WATERC = "#3fa9f5";

const G = 1180;
export const F = {
  ground: G,
  deck: 1020,
  steps: { x0: 760, x1: 930, tread1: 1073, tread2: 1126 },
  walk: G + 90,
  lamp: { x: 650, y: 830 },
  therm: { x: 404, y: 800 },
  posts: [1010, 1130, 1250],
  lawn: { x: -200, y: G, w: 1480, h: 940 } as Rect,
  pad: { x: 750, y: G, w: 190, h: 70 },
  deep: G + 620,
  door: { x: 470, y: 760, w: 130, h: 260 },
};
export const frostGeo = F;
export const frostOpen = (k: number): string => peelOpen(F.lawn, k, "right");

/** a snow cap along a top edge from x0 to x1 at y, `h` tall, lumpy by seed */
function cap(x0: number, x1: number, y: number, h: number, seed: string): string {
  const R = rng(seed), n = Math.max(3, Math.round((x1 - x0) / 60));
  let d = `M${x0 - 8},${y + 4}`;
  for (let i = 0; i <= n; i++) {
    const x = x0 + ((x1 - x0) * i) / n;
    d += ` Q${(x - (x1 - x0) / n / 2).toFixed(1)},${(y - h * (0.7 + 0.5 * R())).toFixed(1)} ${x.toFixed(1)},${(y - h * (0.4 + 0.3 * R())).toFixed(1)}`;
  }
  return d + ` L${x1 + 8},${y + 6} Q${(x0 + x1) / 2},${y + 10} ${x0 - 8},${y + 4} Z`;
}

const Flakes: React.FC<{ t: number; k: number; seed?: string; n?: number }> = ({ t, k, seed = "flakes", n = 70 }) => {
  if (k <= 0) return null;
  const R = rng(seed);
  return (
    <g opacity={clamp01(k)}>
      {Array.from({ length: n }, (_, i) => {
        const x0 = -200 + R() * 1480, sp = 1.2 + R() * 2.2, r = 3 + R() * 5, ph = R() * 2000;
        const y = ((ph + t * sp * 2.2) % 2300) - 200, x = x0 + 18 * Math.sin((t + ph) / 40);
        return <circle key={i} cx={x} cy={y} r={r} fill="#ffffff" opacity={0.85} />;
      })}
    </g>
  );
};

/** a kid's plastic sled, side on, front to the left: (x, y) its bottom middle */
export const Sled: React.FC<{ x: number; y: number; s?: number; rot?: number }> = ({ x, y, s = 1, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <ellipse cx={0} cy={6} rx={120} ry={10} fill="#000" opacity={0.18} />
    <path d="M-120,-30 Q-140,-30 -132,-8 Q-120,4 -90,4 L110,4 Q124,4 124,-12 L124,-34 L110,-34 L110,-14 L-96,-14 Q-110,-14 -112,-30 Z" fill="#e0352b" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <path d="M-100,-10 L100,-10" stroke="#ffffff" strokeWidth={5} opacity={0.5} strokeLinecap="round" />
    <path d="M-130,-22 Q-170,-10 -190,20" fill="none" stroke="#2f2836" strokeWidth={5} strokeLinecap="round" />
  </g>
);

/** a fence post with a snow cap: (x, y) where it meets the ground, h above it */
const Post: React.FC<{ x: number; y: number; h: number; w?: number; lean?: number; snow?: boolean; color?: string }> = ({ x, y, h, w = 34, lean = 0, snow = true, color = "#a77b4c" }) => (
  <g transform={`rotate(${lean} ${x} ${y})`}>
    <rect x={x - w / 2} y={y - h} width={w} height={h + 6} fill={color} stroke={INK} strokeWidth={5} />
    <line x1={x - w / 4} y1={y - h + 14} x2={x - w / 4} y2={y - 10} stroke={shade(color, -0.25)} strokeWidth={3} />
    <path d={`M${x - w / 2 - 2},${y - h} L${x},${y - h - 10} L${x + w / 2 + 2},${y - h} Z`} fill={shade(color, 0.1)} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    {snow ? <path d={cap(x - w / 2 - 4, x + w / 2 + 4, y - h - 6, 16, `pc${x}`)} fill={SNOW} stroke={INK} strokeWidth={4} /> : null}
  </g>
);

// ------------------------------------------------------------------ the porch as lived

export type FrostGroundProps = {
  t: number; freeze?: number; lens?: number; drink?: number; lift?: number; thaw?: number;
  post?: { x: number; lift?: number; void?: number; slump?: number }; stick?: number; stickText?: string; swell?: number;
};

export type WinterPorchProps = {
  t: number; lift?: number; tilt?: number; post?: number; snow?: number; lamp?: number; therm?: number;
  peel?: number; ground?: FrostGroundProps; over?: React.ReactNode;
  /** nodes drawn on top of the lawn and the walk (a sled or a puddle on the walk, people standing on it) */
  top?: React.ReactNode;
  /** false leaves the mailbox out (a close shot of the steps it would stand in front of) */
  mailbox?: boolean;
};

export const WinterPorch: React.FC<WinterPorchProps> = ({ t, lift = 0, tilt = 0, post = 0, snow = 0, lamp = 0, therm = 0.2, peel = 0, ground, over, top, mailbox = true }) => {
  const S = F.steps;
  const sx = S.x0, sy = G;
  const lawn = (
    <g>
      {/* the snowy front lawn running to the viewer, with the shoveled walk along the house */}
      <rect x={-200} y={G} width={1480} height={940} fill={SNOW} />
      <rect x={-200} y={G} width={1480} height={60} fill={SNOW_SH} opacity={0.6} />
      <path d={`M${S.x0 - 20},${G} L1280,${G} L1280,${F.walk} L${S.x0 - 60},${F.walk} Z`} fill={CONC} stroke={INK} strokeWidth={5} />
      {[1000, 1140].map((x) => <line key={x} x1={x} y1={G} x2={x - 12} y2={F.walk} stroke={shade(CONC, -0.2)} strokeWidth={4} />)}
      <path d={cap(S.x0 - 70, 1290, F.walk + 34, 34, "walkbank")} fill={SNOW} stroke={INK} strokeWidth={5} />
      {Array.from({ length: 14 }, (_, i) => {
        const R = rng(`fp${i}`), x = 80 + i * 70 + R() * 20, y = F.walk + 200 + (i % 2) * 60 + R() * 380;
        return <ellipse key={i} cx={x} cy={y} rx={22} ry={9} fill={SNOW_SH} opacity={0.8} />;
      })}
      {/* a snowed-in shrub, the mailbox on its post and a shovel stuck in the bank */}
      <g>
        <ellipse cx={120} cy={F.walk + 240} rx={170} ry={90} fill="#5f7d5a" stroke={INK} strokeWidth={5} />
        <path d={cap(-40, 280, F.walk + 190, 50, "shrub")} fill={SNOW} stroke={INK} strokeWidth={4} />
        {mailbox ? <g>
        <rect x={1040} y={F.walk + 60} width={24} height={300} fill="#6b4a33" stroke={INK} strokeWidth={4} />
        <path d={`M${990},${F.walk + 60} L${990},${F.walk + 10} Q${1052},${F.walk - 40} ${1114},${F.walk + 10} L${1114},${F.walk + 60} Z`} fill="#2f5d8a" stroke={INK} strokeWidth={5} />
        <rect x={1110} y={F.walk - 10} width={12} height={46} fill="#e0352b" stroke={INK} strokeWidth={3} />
        <path d={cap(986, 1118, F.walk - 22, 14, "mbox")} fill={SNOW} stroke={INK} strokeWidth={3} />
        </g> : null}
        <g transform={`rotate(-14 ${640} ${F.walk + 300})`}>
          <rect x={632} y={F.walk + 60} width={16} height={240} fill="#b98a56" stroke={INK} strokeWidth={4} />
          <path d={`M600,${F.walk + 290} L680,${F.walk + 290} L690,${F.walk + 380} L590,${F.walk + 380} Z`} fill="#c23b2e" stroke={INK} strokeWidth={5} />
        </g>
        <path d={cap(520, 780, F.walk + 380, 40, "bank2")} fill={SNOW} stroke={INK} strokeWidth={4} />
      </g>
      {Array.from({ length: 22 }, (_, i) => {
        const R = rng(`sp${i}`);
        return <path key={i} d={`M${-150 + R() * 1400},${F.walk + 120 + R() * 760} q30,-14 60,0`} stroke={SNOW_SH} strokeWidth={5} fill="none" strokeLinecap="round" />;
      })}
    </g>
  );
  return (
    <g>
      {/* sky and the street behind */}
      <rect x={-200} y={-200} width={1480} height={G + 200} fill="#cfe0f2" />
      <rect x={-200} y={-200} width={1480} height={500} fill="#b9d2ee" />
      {([[760, 820, 300, 200], [1060, 840, 280, 180]] as [number, number, number, number][]).map(([x, y, w, h], i) => (
        <g key={i}>
          <rect x={x} y={y} width={w} height={h} fill="#a9b5c6" stroke={INK} strokeWidth={4} />
          <path d={`M${x - 20},${y} L${x + w / 2},${y - 110} L${x + w + 20},${y} Z`} fill="#7d8798" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
          <path d={`M${x - 14},${y - 6} L${x + w / 2},${y - 108} L${x + w + 14},${y - 6} L${x + w},${y - 2} L${x + w / 2},${y - 86} L${x},${y - 2} Z`} fill={SNOW} stroke={INK} strokeWidth={3} />
          <rect x={x + 40} y={y + 60} width={60} height={60} fill="#e9d79a" stroke={INK} strokeWidth={3} />
        </g>
      ))}
      <path d={`M-200,${G - 60} Q300,${G - 110} 700,${G - 70} T1280,${G - 80} L1280,${G} L-200,${G} Z`} fill={SNOW} />
      {/* the fence along the side lot: post 1 rising out of the snow */}
      {(() => {
        const [a, b, c] = F.posts as [number, number, number];
        const yb = G - 6, h = 230;
        const by = yb - post;
        return (
          <g>
            <line x1={a} y1={yb - h * 0.75} x2={b} y2={by - h * 0.75} stroke={INK} strokeWidth={16} />
            <line x1={a} y1={yb - h * 0.75} x2={b} y2={by - h * 0.75} stroke="#a77b4c" strokeWidth={9} />
            <line x1={b} y1={by - h * 0.3} x2={c} y2={yb - h * 0.3} stroke={INK} strokeWidth={16} />
            <line x1={b} y1={by - h * 0.3} x2={c} y2={yb - h * 0.3} stroke="#a77b4c" strokeWidth={9} />
            <line x1={a} y1={yb - h * 0.3} x2={b} y2={by - h * 0.3} stroke={INK} strokeWidth={16} />
            <line x1={a} y1={yb - h * 0.3} x2={b} y2={by - h * 0.3} stroke="#a77b4c" strokeWidth={9} />
            <line x1={b} y1={by - h * 0.75} x2={c} y2={yb - h * 0.75} stroke={INK} strokeWidth={16} />
            <line x1={b} y1={by - h * 0.75} x2={c} y2={yb - h * 0.75} stroke="#a77b4c" strokeWidth={9} />
            <Post x={a} y={yb} h={h} />
            <Post x={c} y={yb} h={h} />
            <Post x={b} y={by} h={h} lean={post * 0.04} />
            {post > 2 ? <rect x={b - 20} y={by} width={40} height={post} fill="#55637a" opacity={0.6} /> : null}
          </g>
        );
      })()}
      {/* the house: siding, window, roof with snow */}
      <rect x={-200} y={420} width={900} height={G - 420} fill={SIDING} stroke={INK} strokeWidth={6} />
      {Array.from({ length: 15 }, (_, i) => <line key={i} x1={-200} y1={460 + i * 50} x2={700} y2={460 + i * 50} stroke={shade(SIDING, -0.12)} strokeWidth={3} />)}
      <path d="M-240,430 L740,430 L700,330 L-240,330 Z" fill="#5d6577" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <path d={cap(-240, 740, 334, 40, "roof")} fill={SNOW} stroke={INK} strokeWidth={5} />
      {[-150, 20, 190, 360, 530, 690].map((x, i) => <path key={i} d={`M${x},432 l10,${40 + (i * 13) % 30} l10,${-(40 + (i * 13) % 30)} Z`} fill={ICE} stroke={INK} strokeWidth={3} />)}
      <g>
        <rect x={20} y={620} width={280} height={260} fill="#ffe3a3" stroke={INK} strokeWidth={6} />
        <rect x={20} y={620} width={280} height={260} fill="#ffcf72" opacity={0.25 + 0.15 * lamp} />
        <line x1={160} y1={620} x2={160} y2={880} stroke={TRIM} strokeWidth={10} />
        <line x1={20} y1={750} x2={300} y2={750} stroke={TRIM} strokeWidth={10} />
        <rect x={8} y={876} width={304} height={22} fill={TRIM} stroke={INK} strokeWidth={5} />
        <path d={cap(8, 312, 878, 14, "sill")} fill={SNOW} stroke={INK} strokeWidth={3} />
      </g>
      {/* the porch: roof on two posts, deck, rail, lattice, door, light, thermometer */}
      <rect x={F.door.x} y={F.door.y} width={F.door.w} height={F.door.h} fill="#7a3b2e" stroke={INK} strokeWidth={6} />
      <rect x={F.door.x + 20} y={F.door.y + 24} width={90} height={80} fill="#ffe3a3" stroke={INK} strokeWidth={4} />
      <circle cx={F.door.x + 110} cy={F.door.y + 150} r={8} fill="#e6c36a" stroke={INK} strokeWidth={3} />
      <rect x={350} y={F.deck} width={420} height={34} fill={WOOD} stroke={INK} strokeWidth={6} />
      <rect x={370} y={F.deck + 34} width={380} height={G - F.deck - 34} fill="#5a4636" stroke={INK} strokeWidth={5} />
      {Array.from({ length: 9 }, (_, i) => <line key={i} x1={370 + i * 48} y1={F.deck + 34} x2={370 + i * 48 + 60} y2={G} stroke={shade(WOOD, -0.1)} strokeWidth={6} />)}
      <path d={cap(350, 770, F.deck + 2, 14, "deck")} fill={SNOW} stroke={INK} strokeWidth={4} />
      {[380, 740].map((x) => <rect key={x} x={x - 14} y={560} width={28} height={F.deck - 560} fill={TRIM} stroke={INK} strokeWidth={5} />)}
      <path d="M330,560 L790,560 L780,520 L340,520 Z" fill="#5d6577" stroke={INK} strokeWidth={5} />
      <path d={cap(334, 786, 522, 26, "porchroof")} fill={SNOW} stroke={INK} strokeWidth={4} />
      <line x1={366} y1={920} x2={740} y2={920} stroke={TRIM} strokeWidth={12} />
      {Array.from({ length: 8 }, (_, i) => <line key={i} x1={400 + i * 44} y1={920} x2={400 + i * 44} y2={F.deck} stroke={TRIM} strokeWidth={8} />)}
      <rect x={F.lamp.x - 16} y={F.lamp.y - 30} width={32} height={56} rx={8} fill={lamp > 0.3 ? "#ffe9a8" : "#e8e2cf"} stroke={INK} strokeWidth={4} />
      {lamp > 0 ? <Glow x={F.lamp.x} y={F.lamp.y} r={150} color="#ffcf72" o={0.55 * lamp} /> : null}
      <g transform={`translate(${F.therm.x - 22} ${F.therm.y})`}><Thermometer x={0} y={0} h={170} k={therm} snow={1} t={t} /></g>
      {/* the step unit: two treads and the stringer, riding up off the walk */}
      <g transform={`translate(0 ${-lift}) rotate(${tilt} ${sx} ${sy})`}>
        <path d={`M${sx},${F.deck + 34} L${sx + 85},${F.deck + 34} L${sx + 85},${S.tread2} L${S.x1},${S.tread2} L${S.x1},${G} L${sx},${G} Z`} fill={shade(WOOD, -0.18)} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        <rect x={sx - 6} y={S.tread1 - 16} width={100} height={18} fill={WOOD} stroke={INK} strokeWidth={5} />
        <rect x={sx + 80} y={S.tread2 - 16} width={S.x1 - sx - 74} height={18} fill={WOOD} stroke={INK} strokeWidth={5} />
        <path d={cap(sx - 4, sx + 92, S.tread1 - 14, 12, "t1")} fill={SNOW} stroke={INK} strokeWidth={3} />
        <path d={cap(sx + 84, S.x1 + 2, S.tread2 - 14, 12, "t2")} fill={SNOW} stroke={INK} strokeWidth={3} />
        <line x1={S.x1 - 20} y1={S.tread2 - 16} x2={S.x1 - 20} y2={S.tread1 - 150} stroke={INK} strokeWidth={14} />
        <line x1={S.x1 - 20} y1={S.tread2 - 16} x2={S.x1 - 20} y2={S.tread1 - 150} stroke={TRIM} strokeWidth={7} />
        <line x1={S.x1 - 20} y1={S.tread1 - 150} x2={760} y2={F.deck - 110} stroke={INK} strokeWidth={14} />
        <line x1={S.x1 - 20} y1={S.tread1 - 150} x2={760} y2={F.deck - 110} stroke={TRIM} strokeWidth={7} />
      </g>
      {lift > 1 ? (
        <g>
          {/* the gap under the lifted steps: dark, with needle ice standing in it and frost glittering on its edges */}
          <rect x={sx - 4} y={G - lift} width={S.x1 - sx + 8} height={lift + 4} fill="#1c2438" />
          <rect x={sx - 4} y={G - lift} width={S.x1 - sx + 8} height={Math.min(10, lift * 0.3)} fill="#0e1322" opacity={0.8} />
          {Array.from({ length: 13 }, (_, i) => {
            const Q = rng(`needle${i}`), x = sx + 6 + i * ((S.x1 - sx - 12) / 12), hh = lift * (0.55 + 0.4 * Q());
            return <path key={i} d={`M${x - 4},${G} L${x},${G - hh} L${x + 4},${G} Z`} fill="#dff1ff" stroke="#8cc4ec" strokeWidth={1.5} opacity={0.9} />;
          })}
          {Array.from({ length: 10 }, (_, i) => {
            const Q = rng(`glit${i}`), x = sx + Q() * (S.x1 - sx), y = G - lift * Q(), tw = 0.5 + 0.5 * Math.sin(t / 5 + i * 1.7);
            return <path key={`g${i}`} d={`M${x - 6},${y} L${x + 6},${y} M${x},${y - 6} L${x},${y + 6}`} stroke="#ffffff" strokeWidth={2.5} opacity={tw} />;
          })}
          <path d={`M${sx - 4},${G - lift} L${S.x1 + 4},${G - lift}`} stroke="#e9f6ff" strokeWidth={4} opacity={0.9} />
          <ellipse cx={(sx + S.x1) / 2} cy={G + 8} rx={(S.x1 - sx) / 2 + 20} ry={8} fill="#000" opacity={0.18} />
        </g>
      ) : null}
      {over}
      {ground ? (
        <WallPeel rect={F.lawn} k={peel} from="right" back={SNOW_SH} front={lawn} behind={<FrostGround {...ground} lift={ground.lift ?? lift} />} />
      ) : lawn}
      {top}
      <Flakes t={t} k={snow} />
    </g>
  );
};

// ------------------------------------------------------------------ the ground under the porch

export const FrostGround: React.FC<FrostGroundProps> = ({ t, freeze = 200, lens = 0, drink = 0, lift = 0, thaw = 0, post, stick = 0, stickText = "", swell = 0 }) => {
  const R = rng("fg-grains");
  const grains = Array.from({ length: 220 }, () => ({ x: -200 + R() * 1480, y: G + 10 + R() * 920, r: 4 + R() * 10, c: R() }));
  const fz = G + freeze;
  const lensY = [0.35, 0.55, 0.72, 0.86].map((u) => G + 40 + (freeze - 40) * u);
  const thick = (i: number) => (6 + 30 * lens) * (1 - 0.5 * (i / 4)) * (1 - thaw);
  const lensRows = lensY.map((y, i) => {
    const Q = rng(`lens${i}`);
    return Array.from({ length: 7 }, (_, j) => ({ x: -150 + j * 210 + Q() * 60, y: y + (Q() - 0.5) * 20, w: 120 + Q() * 90 }));
  });
  const wave = (x: number) => fz + 10 * Math.sin(x / 70 + t / 40);
  let edge = `M-200,${fz}`;
  for (let x = -200; x <= 1280; x += 40) edge += ` L${x},${wave(x).toFixed(1)}`;
  const px = post?.x ?? 0, pl = post?.lift ?? 0, pv = post?.void ?? 0, ps = post?.slump ?? 0;
  return (
    <g>
      <rect x={-200} y={G} width={1480} height={940} fill={WET} />
      <path d={`${edge} L1280,${G} L-200,${G} Z`} fill={mix(FROZEN, WET, thaw * 0.6)} />
      {grains.map((g, i) => <circle key={i} cx={g.x} cy={g.y} r={g.r} fill={g.y < fz ? mix("#b9c3cf", "#6e5a48", thaw * 0.7) : g.c > 0.5 ? "#4a3a2d" : "#6b5544"} opacity={0.75} />)}
      {/* water in the wet ground below the freezing line */}
      {Array.from({ length: 40 }, (_, i) => {
        const Q = rng(`wd${i}`), x = -180 + Q() * 1440, y = fz + 40 + Q() * 700;
        return <circle key={i} cx={x} cy={y} r={5 + Q() * 4} fill={WATERC} opacity={0.6 + 0.2 * Math.sin(t / 10 + i)} />;
      })}
      <path d={edge} stroke="#ffffff" strokeWidth={7} fill="none" strokeDasharray="22 14" opacity={0.9 * (1 - thaw)} />
      {/* frost crystals in the frozen layer */}
      {Array.from({ length: 50 }, (_, i) => {
        const Q = rng(`fc${i}`), x = -180 + Q() * 1440, y = G + 14 + Q() * Math.max(10, freeze - 24), s = 6 + Q() * 8;
        return <path key={i} d={`M${x - s},${y} L${x + s},${y} M${x},${y - s} L${x},${y + s} M${x - s * 0.7},${y - s * 0.7} L${x + s * 0.7},${y + s * 0.7}`} stroke="#ffffff" strokeWidth={2.5} opacity={0.8 * (1 - thaw)} />;
      })}
      {/* ice lenses: clear flat sheets, thicker as they drink */}
      {lens > 0 || thaw > 0 ? lensRows.map((row, i) => row.map((l, j) => {
        const h = thick(i);
        if (lensY[i]! > fz - 6) return null;
        return thaw > 0.05
          ? <ellipse key={`${i}-${j}`} cx={l.x + l.w / 2} cy={l.y} rx={l.w / 2 * (1 - thaw * 0.4)} ry={6 + 8 * thaw} fill={WATERC} opacity={0.7 * thaw + 0.2} stroke={INK} strokeWidth={2} />
          : <g key={`${i}-${j}`}>
            <rect x={l.x - 4} y={l.y - h / 2 - 4} width={l.w * Math.min(1, 0.3 + lens) + 8} height={h + 8} rx={h / 2 + 4} fill="#ffffff" opacity={0.18} />
            <rect x={l.x} y={l.y - h / 2} width={l.w * Math.min(1, 0.3 + lens)} height={h} rx={Math.min(h / 2, 10)} fill={ICE} stroke="#4f9ad6" strokeWidth={3.5} />
            <line x1={l.x + 10} y1={l.y - h / 4} x2={l.x + l.w * Math.min(1, 0.3 + lens) * 0.6} y2={l.y - h / 4} stroke="#ffffff" strokeWidth={3} opacity={0.95} />
            <path d={`M${l.x + l.w * 0.3 + ((t * 2 + j * 37) % 60)},${l.y - h / 2 + 2} l${Math.max(4, h * 0.5)},${h - 4}`} stroke="#ffffff" strokeWidth={4} opacity={0.5} />
          </g>;
      })) : null}
      {/* water threads climbing from the wet ground into the lenses */}
      {drink > 0 ? Array.from({ length: 10 }, (_, i) => {
        const x = -60 + i * 140, top = lensY[Math.min(3, i % 4)]!, bot = fz + 260;
        return (
          <g key={i} opacity={clamp01(drink)}>
            <path d={`M${x},${bot} C${x + 20},${(bot + top) / 2} ${x - 20},${(bot + top) / 2} ${x},${top}`} stroke={WATERC} strokeWidth={4} fill="none" opacity={0.45} />
            {[0, 1, 2, 3].map((j) => {
              // beads of water climbing the thread, faster near the lens, each one vanishing into it
              const u = ((t * 0.035 + j * 0.25 + i * 0.13) % 1), y = bot + (top - bot) * u, xx = x + 20 * Math.sin(u * Math.PI) * (u < 0.5 ? 1 : -1) * 0.4;
              return <circle key={j} cx={xx} cy={y} r={7 + 3 * (1 - u)} fill={WATERC} stroke="#1d6fb0" strokeWidth={2} />;
            })}
            <ellipse cx={x} cy={top + 6} rx={26} ry={7} fill="#bfe6ff" opacity={0.6 + 0.4 * Math.sin(t / 6 + i)} />
          </g>
        );
      }) : null}
      {/* the house's footing, deep below the freezing line; the steps' pad shallow on the frozen layer */}
      <rect x={-200} y={G} width={560} height={F.deep - G} fill="#bdb6aa" stroke={INK} strokeWidth={6} />
      <rect x={-200} y={F.deep - 60} width={620} height={60} fill="#a9a296" stroke={INK} strokeWidth={6} />
      {Array.from({ length: 8 }, (_, i) => <line key={i} x1={-200} y1={G + 60 + i * 70} x2={360} y2={G + 60 + i * 70} stroke={shade("#bdb6aa", -0.15)} strokeWidth={3} />)}
      <g transform={`translate(0 ${-lift * 0.98})`}>
        <rect x={F.pad.x} y={F.pad.y} width={F.pad.w} height={F.pad.h} fill={CONC} stroke={INK} strokeWidth={6} />
      </g>
      {lift > 1 ? <path d={`M${F.pad.x - 80},${G + F.pad.h + 20} Q${F.pad.x + F.pad.w / 2},${G + F.pad.h - lift * 0.9} ${F.pad.x + F.pad.w + 80},${G + F.pad.h + 20}`} stroke="#ffffff" strokeWidth={4} fill="none" opacity={0.6} /> : null}
      {/* a fence post in the ground: lifted, the pocket under its foot, dirt slumping in */}
      {post ? (
        <g>
          {/* the pocket under the post's foot where the ice was: as tall as the post rose */}
          {pv > 0 ? <g>
            <rect x={px - 36} y={G + 330 - pl} width={72} height={Math.max(2, pl * pv)} rx={10} fill="#1d1a2b" opacity={0.9} />
            <rect x={px - 36} y={G + 330 - pl} width={72} height={Math.max(2, pl * pv)} rx={10} fill="none" stroke="#e9f6ff" strokeWidth={3} opacity={0.5 * (1 - ps)} />
          </g> : null}
          {/* wet dirt sliding in from both sides and filling it from the bottom */}
          {ps > 0 ? <g>
            <path d={`M${px - 36},${G + 330} L${px - 36},${G + 330 - pl * Math.min(1, ps)} Q${px},${G + 330 - pl * Math.min(1, ps) - 10 * ps} ${px + 36},${G + 330 - pl * Math.min(1, ps)} L${px + 36},${G + 330} Z`} fill="#4a3a2d" stroke={INK} strokeWidth={3} />
            {Array.from({ length: 8 }, (_, i) => {
              const side = i % 2 ? 1 : -1, d = (i >> 1) * 0.22, u = clamp01((ps - d) / 0.4);
              if (u <= 0 || u >= 1) return null;
              const x = px + side * (90 - 70 * u), y = G + 300 - pl * 0.4 + (i >> 1) * 14 + 30 * u * u;
              return <circle key={i} cx={x} cy={y} r={9 + (i % 3) * 3} fill="#5a4636" stroke={INK} strokeWidth={2} />;
            })}
          </g> : null}
          <rect x={px - 20} y={G - 300 - pl} width={40} height={630} fill="#a77b4c" stroke={INK} strokeWidth={5} />
          <line x1={px - 6} y1={G - 280 - pl} x2={px - 6} y2={G + 310 - pl} stroke={shade("#a77b4c", -0.25)} strokeWidth={3} />
        </g>
      ) : null}
      {/* a yardstick against one foot of frozen soil, and the sliver freezing alone adds */}
      {stick > 0 ? (
        <g opacity={clamp01(stick * 2)}>
          <rect x={560} y={G + 10} width={150} height={Math.min(freeze - 10, 240)} fill="#c7d0db" stroke={INK} strokeWidth={5} />
          <rect x={560} y={G + 10 - 12 * swell} width={150} height={12 * swell + 2} fill="#e9f6ff" stroke="#7fb6e0" strokeWidth={3} />
          <rect x={720} y={G + 10} width={44} height={240} fill="#f2d16b" stroke={INK} strokeWidth={4} />
          {Array.from({ length: 12 }, (_, i) => <line key={i} x1={720} y1={G + 10 + i * 20} x2={720 + (i % 3 === 0 ? 24 : 14)} y2={G + 10 + i * 20} stroke={INK} strokeWidth={3} />)}
          {stickText ? <g transform={`translate(0 ${-10 * (1 - clamp01(stick))})`}>
            {/* the plate hangs under the yardstick, clear of the steps' pad above it */}
            <line x1={742} y1={G + 250} x2={742} y2={G + 282} stroke={INK} strokeWidth={4} />
            <rect x={600} y={G + 282} width={240} height={84} rx={12} fill="#fffbe9" stroke={INK} strokeWidth={5} />
            <Txt x={720} y={G + 340} size={52} fill={INK} anchor="middle" weight={800}>{`${stickText} in`}</Txt>
          </g> : null}
        </g>
      ) : null}
      <line x1={-200} y1={G} x2={1280} y2={G} stroke={INK} strokeWidth={6} />
    </g>
  );
};

// ------------------------------------------------------------------ one slab of frozen silt, close

export const LensClose: React.FC<{ t: number; k?: number; drink?: number; glint?: number }> = ({ t, k = 0, drink = 0, glint = 0 }) => {
  const R = rng("lc");
  const rows = [560, 900, 1220];
  const th = (i: number) => (10 + 120 * k) * (1 - 0.25 * i);
  const span = (i: number) => 1520 * clamp01(0.06 + 1.7 * k - 0.12 * i);
  const above = (y: number) => rows.reduce((s, ry, i) => s + (ry > y ? th(i) - 14 : 0), 0);
  const grains = Array.from({ length: 260 }, () => ({ x: -200 + R() * 1480, y: 260 + R() * 1500, r: 8 + R() * 22, c: R() }));
  return (
    <g>
      <rect x={-200} y={-200} width={1480} height={2320} fill="#6e6152" />
      {/* the step's concrete pad pressing down on top */}
      <g transform={`translate(0 ${-above(300) * 0.5})`}>
        <rect x={-200} y={-200} width={1480} height={460} fill={CONC} stroke={INK} strokeWidth={8} />
        {Array.from({ length: 30 }, (_, i) => { const Q = rng(`ag${i}`); return <circle key={i} cx={-180 + Q() * 1440} cy={-150 + Q() * 380} r={6 + Q() * 10} fill={shade(CONC, -0.15)} />; })}
      </g>
      {grains.map((g, i) => {
        const dy = -above(g.y) * 0.5;
        return <ellipse key={i} cx={g.x} cy={g.y + dy} rx={g.r} ry={g.r * 0.8} fill={g.c > 0.6 ? "#9a8a76" : g.c > 0.3 ? "#7f705f" : "#b3a48e"} stroke={INK} strokeWidth={2} opacity={0.95} />;
      })}
      {rows.map((y, i) => {
        const h = th(i), dy = -above(y - 1) * 0.5;
        return (
          <g key={i} transform={`translate(0 ${dy})`}>
            {/* a sheet of clear ice sliding out sideways through the grains: glassy, its front edge rounded */}
            <rect x={-220} y={y - h / 2} width={span(i)} height={h} rx={Math.min(h / 2, 22)} fill="#d6efff" opacity={0.95} stroke="#2f86d0" strokeWidth={7} />
            <rect x={-220} y={y - h / 2 + h * 0.55} width={span(i)} height={h * 0.3} fill="#b9defa" opacity={0.6} />
            <path d={`M-200,${y - h / 2 + 8} L${-230 + span(i)},${y - h / 2 + 8}`} stroke="#ffffff" strokeWidth={6} opacity={0.9} strokeLinecap="round" />
            <circle cx={-232 + span(i)} cy={y} r={Math.max(6, h * 0.22)} fill="#ffffff" opacity={0.5 + 0.4 * Math.sin(t / 4 + i)} />
            {Array.from({ length: 5 }, (_, j) => {
              const gx = Math.min(-240 + span(i), ((j * 260 + t * 4 * (1 + i * 0.3)) % 1700) - 200);
              return <path key={j} d={`M${gx},${y - h / 2 + 4} l60,${h - 8}`} stroke="#ffffff" strokeWidth={6} opacity={0.35 + 0.4 * glint} />;
            })}
          </g>
        );
      })}
      {drink > 0 ? Array.from({ length: 9 }, (_, i) => {
        const x = -60 + i * 150, y0 = 1800, y1 = rows[2]! + 30;
        return <path key={i} d={`M${x},${y0} C${x + 30},${(y0 + y1) / 2} ${x - 30},${(y0 + y1) / 2} ${x},${y1}`} stroke={WATERC} strokeWidth={10} fill="none" strokeLinecap="round" strokeDasharray="18 22" strokeDashoffset={t * 4} opacity={clamp01(drink)} />;
      }) : null}
    </g>
  );
};

// ------------------------------------------------------------------ the side yard in the spring thaw

export const ThawFence: React.FC<{ t: number; melt?: number; settle?: number; rise?: number; lean?: number; drip?: number; mud?: number; over?: React.ReactNode }> = ({ t, melt = 0, settle = 0, rise = 0, lean = 0, drip = 0, mud = 0, over }) => {
  const gy = 1200 + settle;
  const xs = [-60, 200, 460, 720, 980, 1240];
  const h = 300;
  const tops = xs.map((x, i) => (i === 3 ? gy - h - rise : gy - h));
  return (
    <g>
      <rect x={-200} y={-200} width={1480} height={1500} fill="#bcd6ea" />
      <rect x={-200} y={-200} width={1480} height={520} fill="#a6c7e4" />
      {/* the house's side wall and the shed */}
      <rect x={-200} y={380} width={380} height={gy - 380} fill="#e3d2b4" stroke={INK} strokeWidth={6} />
      {Array.from({ length: 14 }, (_, i) => <line key={i} x1={-200} y1={420 + i * 56} x2={180} y2={420 + i * 56} stroke={shade("#e3d2b4", -0.1)} strokeWidth={3} />)}
      <rect x={40} y={560} width={110} height={160} fill="#ffe3a3" stroke={INK} strokeWidth={5} />
      <path d="M-220,390 L200,390 L180,330 L-220,330 Z" fill="#6c5a4c" stroke={INK} strokeWidth={5} />
      {drip > 0 ? Array.from({ length: 4 }, (_, i) => { const y = 392 + ((t * 6 + i * 40) % 160); return <ellipse key={i} cx={-100 + i * 80} cy={y} rx={5} ry={9} fill={WATERC} opacity={drip} />; }) : null}
      <rect x={820} y={760} width={300} height={gy - 760 - 40} fill="#8fae7a" stroke={INK} strokeWidth={6} />
      <path d="M800,770 L970,650 L1140,770 Z" fill="#6c5a4c" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <rect x={930} y={900} width={90} height={gy - 900 - 40} fill="#6b4a33" stroke={INK} strokeWidth={5} />
      {/* the lawn: snow patches shrinking to puddles and mud */}
      <rect x={-200} y={gy - 40} width={1480} height={1000} fill={mix("#cfd9d0", "#7aa860", clamp01(melt))} />
      {Array.from({ length: 9 }, (_, i) => {
        const Q = rng(`thaw${i}`), x = -120 + Q() * 1360, y = gy + 60 + Q() * 600, r = 120 + Q() * 120;
        return <g key={i}>
          <ellipse cx={x} cy={y} rx={r * (1 - 0.8 * melt)} ry={r * 0.3 * (1 - 0.8 * melt)} fill={SNOW} stroke={INK} strokeWidth={3} />
          <ellipse cx={x + 30} cy={y + 20} rx={r * 0.7 * melt} ry={r * 0.18 * melt} fill="#7fb7e2" stroke={INK} strokeWidth={3} opacity={0.9} />
          <ellipse cx={x + 10} cy={y + 12} rx={r * 0.3 * melt} ry={4} fill="#ffffff" opacity={0.6 * melt + 0.1 * Math.sin(t / 8 + i)} />
        </g>;
      })}
      {mud > 0 ? <ellipse cx={720} cy={gy + 6} rx={120} ry={26} fill="#5a4636" opacity={mud} /> : null}
      {/* the fence: rails between the posts, post 3 standing a hand taller */}
      {xs.slice(0, -1).map((x, i) => {
        const x2 = xs[i + 1]!, y1 = tops[i]!, y2 = tops[i + 1]!;
        return <g key={i}>
          {[0.25, 0.7].map((u) => <g key={u}>
            <line x1={x} y1={y1 + h * u} x2={x2} y2={y2 + h * u} stroke={INK} strokeWidth={18} />
            <line x1={x} y1={y1 + h * u} x2={x2} y2={y2 + h * u} stroke="#a77b4c" strokeWidth={10} />
          </g>)}
        </g>;
      })}
      {xs.map((x, i) => <Post key={i} x={x} y={i === 3 ? gy - rise : gy} h={h} snow={melt < 0.6} lean={i === 3 ? lean : 0} />)}
      {rise > 2 ? <rect x={720 - 18} y={gy - rise} width={36} height={rise} fill="#3b2f26" opacity={0.7} /> : null}
      {over}
    </g>
  );
};

// ------------------------------------------------------------------ a northern street and a southern one

const RowHouse: React.FC<{ x: number; y: number; w: number; h: number; wall: string; roof: string; snow?: boolean; win?: string }> = ({ x, y, w, h, wall, roof, snow, win = "#ffe3a3" }) => (
  <g>
    <rect x={x} y={y - h} width={w} height={h} fill={wall} stroke={INK} strokeWidth={5} />
    <path d={`M${x - 24},${y - h} L${x + w / 2},${y - h - w * 0.42} L${x + w + 24},${y - h} Z`} fill={roof} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    {snow ? <path d={`M${x - 18},${y - h - 4} L${x + w / 2},${y - h - w * 0.42 + 2} L${x + w + 18},${y - h - 4} L${x + w},${y - h + 2} L${x + w / 2},${y - h - w * 0.3} L${x},${y - h + 2} Z`} fill={SNOW} stroke={INK} strokeWidth={3} /> : null}
    <rect x={x + w * 0.15} y={y - h * 0.7} width={w * 0.25} height={h * 0.3} fill={win} stroke={INK} strokeWidth={4} />
    <rect x={x + w * 0.6} y={y - h * 0.62} width={w * 0.22} height={h * 0.62} fill="#6b4a33" stroke={INK} strokeWidth={4} />
  </g>
);

export const TwoStreets: React.FC<{ t: number; frost?: number; heave?: number; wet?: number; split?: number }> = ({ t, frost = 0, heave = 0, wet = 0, split = 960 }) => {
  const ny = split - 140, sy = split + 760;
  return (
    <g>
      {/* north: grey winter sky, snowy lawns, posts nudging up */}
      <rect x={-200} y={-200} width={1480} height={split + 200} fill="#c3cfdc" />
      {[-120, 220, 560, 900].map((x, i) => <RowHouse key={i} x={x} y={ny - 120} w={260} h={220} wall={["#9fb4c8", "#c8b79c", "#b7c7a8", "#d0a9a0"][i]!} roof="#5d6577" snow />)}
      <rect x={-200} y={ny - 120} width={1480} height={split - ny + 120} fill={mix("#7aa860", SNOW, clamp01(0.4 + frost * 0.6))} />
      {Array.from({ length: 10 }, (_, i) => <ellipse key={i} cx={-100 + i * 140} cy={ny + 20 + (i % 3) * 30} rx={40} ry={8} fill="#7fb7e2" opacity={wet * 0.8} />)}
      {[-60, 140, 340, 540, 740, 940, 1140].map((x, i) => <Post key={i} x={x} y={ny - 40 - (i % 2 ? heave : heave * 0.4)} h={140} w={24} lean={(i % 2 ? 1 : -1) * heave * 0.3} />)}
      <line x1={-200} y1={ny - 10} x2={1280} y2={ny - 10} stroke={INK} strokeWidth={0} />
      <Flakes t={t} k={0.6} seed="north" n={40} />
      {/* the fold between them */}
      <rect x={-200} y={split - 8} width={1480} height={16} fill="#ffffff" stroke={INK} strokeWidth={5} />
      {/* south: warm sky, sandy yards, posts straight */}
      <rect x={-200} y={split + 8} width={1480} height={1200} fill="#ffe4b8" />
      <Glow x={900} y={split + 160} r={160} color="#fff2a8" o={0.9} />
      {[-120, 220, 560, 900].map((x, i) => <RowHouse key={i} x={x} y={sy - 160} w={260} h={220} wall={["#f2e6c9", "#f3c9a8", "#d9ecf2", "#f6d6d0"][i]!} roof="#c4705a" />)}
      <rect x={-200} y={sy - 160} width={1480} height={600} fill="#e8cf98" />
      {Array.from({ length: 40 }, (_, i) => { const Q = rng(`sand${i}`); return <circle key={i} cx={-180 + Q() * 1440} cy={sy - 140 + Q() * 400} r={3 + Q() * 3} fill="#c9ad72" />; })}
      <g transform={`translate(80 ${sy - 160})`}>
        <path d="M0,0 Q10,-160 -10,-300" stroke={INK} strokeWidth={26} fill="none" />
        <path d="M0,0 Q10,-160 -10,-300" stroke="#9a7a52" strokeWidth={16} fill="none" />
        {[-60, -20, 20, 60, 100].map((a, i) => <path key={i} d={`M-10,-300 q${Math.cos((a * Math.PI) / 180) * 80},${-40 + Math.sin((a * Math.PI) / 180) * 20 + 4 * Math.sin(t / 12 + i)} ${Math.cos((a * Math.PI) / 180) * 160},40`} stroke="#3e8e4a" strokeWidth={22} fill="none" strokeLinecap="round" />)}
      </g>
      {[-60, 140, 340, 540, 740, 940, 1140].map((x, i) => <Post key={i} x={x} y={sy - 80} h={140} w={24} snow={false} color="#c99a62" />)}
    </g>
  );
};

// ------------------------------------------------------------------ a city street heaved by frost

const Pickup: React.FC<{ x: number; y: number; s?: number; bounce?: number; t: number }> = ({ x, y, s = 1, bounce = 0, t }) => {
  const wheel = (cx: number) => (
    <g transform={`rotate(${(t * 12) % 360} ${cx} -30)`}>
      <circle cx={cx} cy={-30} r={34} fill="#2a2a33" stroke={INK} strokeWidth={5} />
      <circle cx={cx} cy={-30} r={14} fill="#9aa0aa" />
      <line x1={cx - 14} y1={-30} x2={cx + 14} y2={-30} stroke={INK} strokeWidth={4} />
    </g>
  );
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={0} cy={4} rx={190} ry={14} fill="#000" opacity={0.22} />
      <g transform={`translate(0 ${-bounce * 26}) rotate(${-bounce * 4})`}>
        <path d="M-180,-50 L-180,-110 L-40,-110 L-10,-170 L90,-170 L130,-110 L180,-100 L180,-50 Z" fill="#c23b2e" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        <path d="M0,-160 L80,-160 L112,-112 L0,-112 Z" fill="#cfe4ff" stroke={INK} strokeWidth={4} />
        <rect x={150} y={-92} width={24} height={14} fill="#ffe9a8" stroke={INK} strokeWidth={3} />
        <path d={cap(-180, -40, -112, 12, "bedsnow")} fill={SNOW} stroke={INK} strokeWidth={3} />
      </g>
      {wheel(-110)}{wheel(110)}
    </g>
  );
};

export const HeavedStreet: React.FC<{ t: number; heave?: number; crack?: number; drive?: number; bump?: number; tube?: number; tubeText?: string; sign?: number; signText?: string; dusk?: number }> = ({ t, heave = 0, crack = 0, drive = 0, bump = 0, tube = 0, tubeText = "", sign = 0, signText = "", dusk = 0 }) => {
  const top = 900, bot = 1500;   // the road's far and near edges
  const rx = 540;                // where the ridge crosses
  const hump = 90 * heave;
  const roadTop = (x: number) => {
    const d = (x - rx) / 160;
    return -hump * Math.exp(-d * d);
  };
  let road = `M-200,${bot}`;
  for (let x = -200; x <= 1280; x += 20) road += ` L${x},${(bot + roadTop(x)).toFixed(1)}`;
  road += ` L1280,${top} L-200,${top} Z`;
  return (
    <g>
      <rect x={-200} y={-200} width={1480} height={top + 220} fill={mix("#c8d6e6", "#e8a98c", dusk * 0.6)} />
      {([[-160, 260], [130, 330], [420, 280], [700, 360], [1000, 300]] as [number, number][]).map(([x, h], i) => (
        <g key={i}>
          <rect x={x} y={top - 40 - h} width={260} height={h} fill={["#b0846c", "#8c9cad", "#c9b28f", "#9aa88a", "#b98b8b"][i]} stroke={INK} strokeWidth={5} />
          <path d={cap(x - 6, x + 266, top - 40 - h + 2, 18, `bs${i}`)} fill={SNOW} stroke={INK} strokeWidth={3} />
          {[0, 1, 2].map((j) => <rect key={j} x={x + 30 + j * 75} y={top - 40 - h + 50} width={50} height={60} fill={dusk > 0.3 ? "#ffd884" : "#dfe8f2"} stroke={INK} strokeWidth={3} />)}
        </g>
      ))}
      <rect x={-200} y={top - 40} width={1480} height={40} fill={CONC} stroke={INK} strokeWidth={4} />
      <path d={cap(-200, 1280, top - 36, 30, "farbank")} fill={SNOW} stroke={INK} strokeWidth={4} />
      <path d={road} fill="#4a4d55" stroke={INK} strokeWidth={6} />
      {Array.from({ length: 7 }, (_, i) => { const x = -140 + i * 220; return <rect key={i} x={x} y={(top + bot) / 2 - 8 + roadTop(x + 50) * 0.5} width={110} height={14} fill="#f2d16b" />; })}
      {heave > 0 ? <path d={`M${rx - 220},${bot - 10} Q${rx},${bot - hump * 1.5} ${rx + 220},${bot - 10}`} stroke="#6d717b" strokeWidth={10} fill="none" opacity={0.8} /> : null}
      {crack > 0 ? <path d={`M${rx - 160},${bot + roadTop(rx - 160) - 20} L${rx - 90},${bot - hump - 40} L${rx - 20},${bot - hump - 70} L${rx + 60},${bot - hump - 30} L${rx + 160 * crack},${top + 160}`} stroke={INK} strokeWidth={7} fill="none" strokeLinejoin="round" /> : null}
      {Array.from({ length: 16 }, (_, i) => { const Q = rng(`gl${i}`); return <circle key={i} cx={rx - 300 + Q() * 600} cy={bot - 30 - Q() * 300} r={3} fill="#ffffff" opacity={0.6 * heave * (0.5 + 0.5 * Math.sin(t / 6 + i))} />; })}
      <Pickup x={-260 + drive * 1600} y={bot - 60 + roadTop(-260 + drive * 1600) * 0.6} s={0.95} bounce={bump} t={t} />
      <rect x={-200} y={bot} width={1480} height={60} fill={CONC} stroke={INK} strokeWidth={5} />
      <path d={cap(-200, 1280, bot + 70, 60, "nearbank")} fill={SNOW} stroke={INK} strokeWidth={5} />
      <rect x={-200} y={bot + 60} width={1480} height={700} fill={SNOW} />
      {/* the frost tube's marker on the curb, its depth on a plate */}
      {tube > 0 ? <g transform={`translate(160 ${bot + 40 - 40 * (1 - clamp01(tube))})`} opacity={clamp01(tube * 2)}>
        <rect x={-14} y={-300} width={28} height={300} fill="#f0f0f0" stroke={INK} strokeWidth={5} />
        <rect x={-14} y={-300 + 200 * clamp01((tube - 0.6) / 0.4)} width={28} height={40} fill="#e0352b" stroke={INK} strokeWidth={4} />
        {tubeText ? <g>
          <rect x={30} y={-260} width={250} height={80} rx={12} fill="#fffbe9" stroke={INK} strokeWidth={5} />
          <Txt x={155} y={-205} size={50} fill={INK} anchor="middle" weight={800}>{`${tubeText} in`}</Txt>
        </g> : null}
      </g> : null}
      {/* the bump sign on its pole by the ridge */}
      {sign > 0 ? <g transform={`translate(860 ${bot + 30}) rotate(${6 * Math.sin(t / 7) * (1 - clamp01(sign))}) translate(0 ${-60 * (1 - clamp01(sign))})`}>
        <rect x={-10} y={-420} width={20} height={420} fill="#9aa0aa" stroke={INK} strokeWidth={4} />
        <path d="M0,-560 L120,-440 L0,-320 L-120,-440 Z" fill="#f2c230" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        <path d="M-60,-420 Q0,-480 60,-420" stroke={INK} strokeWidth={10} fill="none" strokeLinecap="round" />
        {signText ? <g>
          <rect x={-120} y={-300} width={240} height={80} rx={10} fill="#fffbe9" stroke={INK} strokeWidth={5} />
          <Txt x={0} y={-245} size={50} fill={INK} anchor="middle" weight={800}>{`${signText} in`}</Txt>
        </g> : null}
      </g> : null}
    </g>
  );
};
