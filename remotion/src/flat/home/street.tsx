/**
 * The front of a house and its sidewalk as people know them (How Your House Works, 2026-12-31: why sidewalks have
 * lines). Flat 2D, DAYLIGHT colours, a 1080 × 1920 frame drawn 200 px past each edge; light it with `StreetLight`.
 *
 * Exports
 *   W / walkGeo   the points a beat needs: sky (bottom of the sky), wall/eave of the house, lawn, walk {top, bot}
 *                 (the sidewalk's back and front edges), curb, street, joints (x of each cut line at the walk's
 *                 middle), jointAt(i, u) (a point on joint i, u 0 back edge → 1 front edge), drive (the neighbour's
 *                 driveway polygon), door, garage, lamp (the streetlight's head).
 *   FrontWalk     { t, house? "ranch" | "garage" (a garage and its driveway crossing the walk), wet? 0..1 fresh concrete
 *                 dark and glossy, joints? 0..1 the cut lines pressed in, jointCrack? [i, k][] a crack running along
 *                 joint i from the back edge (k 0..1), stray? 0..1 a jagged crack wandering across the driveway,
 *                 lift? 0..1 its far side lifting a lip, forms? 0..1 wooden forms along the walk's edges, truck?
 *                 MixerTruck's props (drawn at the curb), peel? 0..1 the verge and the walk's front edge peel down at
 *                 `peelJoint` and show the slab cut through there (`SlabSection` behind), section? SlabSection's
 *                 props for it, glowCracks? 0..1 every joint's hidden crack shows through the top, over? nodes drawn
 *                 on the scene before the peel (people, a beat's own crack) }
 *   MixerTruck    { x, y, s?, t, drum? turn speed, chute? 0..1 swung out, pour? 0..1 concrete running down it }
 *   SlabSection   { x, y, w, h (the slab's thickness in px), t, groove? 0..1 its depth as a share of h (0.25 = a
 *                 quarter), crack? 0..1 down from the groove's bottom, gap? px the two halves pull apart, strain?
 *                 0..1 tiny lines flicker in the stone, base? true the gravel base under it, ruler? 0..1 a folding
 *                 ruler down in the groove, rulerText (params.fig), glow? 0..1 the crack lit }
 *   WalkPlan      { t, joints?, glow? 0..1 hidden cracks under the lines lit, tape? 0..1 a tape measure unrolled
 *                 from one line to the next, tapeText (params.fig), night? 0..1 streetlights on, shiver? 0..1
 *                 hairlines flicker at random along a walk with no lines, pick? 0..1 one hairline runs, pickW? its
 *                 stroke (default 7), split? 0..1 it opens into a dark gap }
 *                 the same street from straight above: roofs, lawns, the walk and its cut lines, the street.
 *   StreetLight   { night?, dawn?, dusk?, lamp? 0..1 the streetlight, open? the peel (stays lit), holes? }
 *   walkOpen(k)   the peeled region as a closed path, for a `Grade` hole; walkOpenAt(rect, k) for a FrontWalk peelRect.
 *   (FrontWalk peelRect? overrides W.peel; SlabSection crackW? / crackColor? the crack's stroke)
 */
import React from "react";
import { Glow, INK, Limb, rng, shade } from "../kit";
import { DAWN, DEEP_NIGHT, Grade, LAMP, Pool, clamp01, mix } from "./light";
import { WallPeel, peelOpen, type Rect } from "./reveal";

const CONC = "#d9d4c8", WETC = "#8d8a84", ASPH = "#4a4d55", LAWN = "#6fae55", WOOD = "#b8874f";
const VX = 540, VY = -1400;   // where the joints converge: a low three-quarter look down the walk

export const W = {
  sky: 640,
  eave: 330,
  wall: { y0: 420, y1: 700 },
  lawn: { y0: 700, y1: 1040 },
  walk: { top: 1040, bot: 1250 },
  curb: 1310,
  street: 1340,
  joints: [-140, 220, 580, 940, 1300],
  door: { x: 470, y: 470, w: 130, h: 230 } as Rect,
  garage: { x: 650, y: 450, w: 330, h: 250 } as Rect,
  drive: [[660, 700], [970, 700], [1060, 1340], [560, 1340]] as [number, number][],
  lamp: { x: 980, y: 560 },
  peel: { x: 380, y: 1040, w: 460, h: 520 } as Rect,
  peelJoint: 580,
};
export const walkGeo = W;
/** joint x at depth y (it leans toward the far vanishing point) */
const jx = (x: number, y: number) => VX + (x - VX) * ((y - VY) / (W.walk.bot - VY));
export const jointAt = (i: number, u: number): [number, number] => {
  const y = W.walk.top + (W.walk.bot - W.walk.top) * u;
  return [jx(W.joints[i] ?? 580, y), y];
};
export const walkOpen = (k: number): string => peelOpen(W.peel, k, "right");
/** the peeled region of a FrontWalk drawn with its own `peelRect`, for StreetLight's holes */
export const walkOpenAt = (r: Rect, k: number): string => peelOpen(r, k, "right");

/** a zigzag from a to b, `n` kinks of `amp` px, cut at `k` 0..1 */
function zig(a: [number, number], b: [number, number], k: number, seed: string, n = 9, amp = 14): string {
  const R = rng(seed);
  const pts: [number, number][] = [a];
  for (let i = 1; i < n; i++) {
    const u = i / n;
    pts.push([a[0] + (b[0] - a[0]) * u + (R() - 0.5) * amp * 2, a[1] + (b[1] - a[1]) * u + (R() - 0.5) * amp * 2]);
  }
  pts.push(b);
  const m = Math.max(1, Math.round(clamp01(k) * n));
  const head = clamp01(k) * n - (m - 1);
  const out = pts.slice(0, m);
  const p0 = pts[m - 1]!, p1 = pts[Math.min(m, n)]!;
  out.push([p0[0] + (p1[0] - p0[0]) * clamp01(head), p0[1] + (p1[1] - p0[1]) * clamp01(head)]);
  return "M" + out.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" L");
}

export const MixerTruck: React.FC<{ x: number; y: number; s?: number; t: number; drum?: number; chute?: number; pour?: number }> = ({ x, y, s = 1, t, drum = 1, chute = 1, pour = 0 }) => {
  const a = (t * 4 * drum) % 60;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={0} cy={6} rx={330} ry={26} fill={INK} opacity={0.28} />
      {/* chassis and wheels */}
      <rect x={-300} y={-120} width={560} height={60} rx={10} fill="#3b3f4a" stroke={INK} strokeWidth={6} />
      {[-230, -100, 180].map((wx) => (
        <g key={wx}><circle cx={wx} cy={-40} r={52} fill="#22242b" stroke={INK} strokeWidth={6} /><circle cx={wx} cy={-40} r={22} fill="#aab0ba" stroke={INK} strokeWidth={5} /></g>
      ))}
      {/* the cab */}
      <path d="M150,-120 L150,-300 L250,-300 L300,-200 L300,-120 Z" fill="#f2f2ee" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <path d="M170,-280 L240,-280 L280,-205 L170,-205 Z" fill="#9fc6e4" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <rect x={292} y={-160} width={24} height={30} rx={6} fill="#ffcf5a" stroke={INK} strokeWidth={4} />
      {/* the drum, tilted, its stripes turning */}
      <g transform="rotate(-12 -80 -230)">
        <defs><clipPath id="mx-drum"><ellipse cx={-80} cy={-230} rx={210} ry={105} /></clipPath></defs>
        <ellipse cx={-80} cy={-230} rx={210} ry={105} fill="#e6e1d6" stroke={INK} strokeWidth={6} />
        <g clipPath="url(#mx-drum)">
          {Array.from({ length: 9 }, (_, i) => { const sx = -330 + i * 60 + a; return <path key={i} d={`M${sx},-340 L${sx + 70},-120 L${sx + 100},-120 L${sx + 30},-340 Z`} fill="#e1673f" opacity={0.9} />; })}
        </g>
        <ellipse cx={-80} cy={-230} rx={210} ry={105} fill="none" stroke={INK} strokeWidth={6} />
        <ellipse cx={-300} cy={-230} rx={30} ry={60} fill="#cfc9bc" stroke={INK} strokeWidth={5} />
      </g>
      {/* the chute swung out over the forms */}
      <g transform={`rotate(${-70 + 70 * clamp01(chute)} -320 -190)`}>
        <path d="M-320,-200 L-560,-110 L-548,-84 L-312,-176 Z" fill="#aab0ba" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        {pour > 0.01 ? (
          <g>
            <path d="M-318,-196 L-552,-102" stroke={WETC} strokeWidth={18 * pour} strokeLinecap="round" />
            <path d="M-318,-196 L-552,-102" stroke="#a7a39b" strokeWidth={6 * pour} strokeDasharray="14 22" strokeDashoffset={-t * 5} strokeLinecap="round" />
            <path d={`M-552,-98 Q-570,-40 -560,${-20 + 30 * pour}`} fill="none" stroke={WETC} strokeWidth={22 * pour} strokeLinecap="round" />
          </g>
        ) : null}
      </g>
    </g>
  );
};

/** the slab cut through, side on: grey stone with stones in it, a groove at the middle of its top */
export const SlabSection: React.FC<{ x: number; y: number; w: number; h: number; t: number; groove?: number; crack?: number; gap?: number; strain?: number; base?: boolean; ruler?: number; rulerText?: string; glow?: number; seed?: string; crackW?: number; crackColor?: string }> = ({ x, y, w, h, t, groove = 0.25, crack = 0, gap = 0, strain = 0, base = true, ruler = 0, rulerText = "", glow = 0, seed = "slab", crackW = 6, crackColor }) => {
  const R = rng(seed);
  const mid = x + w / 2, gd = h * groove, gw = Math.max(18, h * 0.08);
  const stones = Array.from({ length: Math.round((w * h) / 2600) }, () => ({ x: x + R() * w, y: y + 10 + R() * (h - 20), r: 6 + R() * 16, c: R() }));
  const half = (side: -1 | 1) => {
    const off = side * gap / 2;
    const x0 = side < 0 ? x : mid, x1 = side < 0 ? mid : x + w;
    const top = side < 0
      ? `M${x0},${y} L${mid - gw / 2},${y} L${mid - gw / 4},${y + gd} L${mid},${y + gd} L${mid},${y + h} L${x0},${y + h} Z`
      : `M${mid},${y + gd} L${mid + gw / 4},${y + gd} L${mid + gw / 2},${y} L${x1},${y} L${x1},${y + h} L${mid},${y + h} Z`;
    return (
      <g transform={`translate(${off} 0)`}>
        <defs><clipPath id={`${seed}-h${side}`}><path d={top} /></clipPath></defs>
        <path d={top} fill={CONC} />
        <g clipPath={`url(#${seed}-h${side})`}>
          {stones.map((s, i) => <ellipse key={i} cx={s.x} cy={s.y} rx={s.r} ry={s.r * 0.7} fill={s.c > 0.5 ? "#b9b2a4" : "#a69f92"} stroke={shade(CONC, -0.35)} strokeWidth={2} />)}
          <rect x={x0} y={y} width={x1 - x0} height={10} fill="#ffffff" opacity={0.3} />
          {strain > 0.01 ? Array.from({ length: 10 }, (_, i) => { const sx = x0 + ((i * 97 + 13) % Math.max(1, x1 - x0)); return <path key={i} d={`M${sx},${y + 6} l${8 - (i % 3) * 6},${22 + (i % 4) * 8}`} stroke={INK} strokeWidth={2} opacity={strain * (0.25 + 0.5 * Math.abs(Math.sin(t / 5 + i)))} />; }) : null}
        </g>
        <path d={top} fill="none" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      </g>
    );
  };
  const cy0 = y + gd, cy1 = y + gd + (h - gd) * clamp01(crack);
  return (
    <g>
      {base ? (
        <g>
          <rect x={x - 200} y={y + h} width={w + 400} height={360} fill="#8f8a80" />
          {Array.from({ length: 140 }, (_, i) => { const gx = x - 200 + ((i * 53) % (w + 400)), gy = y + h + 12 + ((i * 37) % 330); return <ellipse key={i} cx={gx} cy={gy} rx={14 + (i % 5) * 4} ry={10 + (i % 3) * 3} fill={i % 3 ? "#a8a295" : "#77726a"} stroke={INK} strokeWidth={2} opacity={0.9} />; })}
          <rect x={x - 200} y={y + h} width={w + 400} height={14} fill={INK} opacity={0.25} />
        </g>
      ) : null}
      {half(-1)}{half(1)}
      {crack > 0.01 ? (
        <g>
          {glow > 0.01 ? <Glow x={mid} y={(cy0 + cy1) / 2} r={80} ry={(cy1 - cy0) / 2 + 60} color="#ffd36b" o={0.55 * glow} /> : null}
          <path d={zig([mid, cy0], [mid, y + h], crack, `${seed}-c`, 7, 7)} fill="none" stroke={crackColor ?? (glow > 0.5 ? "#ffcf4a" : INK)} strokeWidth={crackW + gap * 0.4} strokeLinejoin="round" />
        </g>
      ) : null}
      {ruler > 0.01 ? (
        <g transform={`translate(0 ${-(1 - clamp01(ruler)) * 260})`}>
          <rect x={mid - 13} y={y - 280} width={26} height={280 + gd} rx={4} fill="#f2c94c" stroke={INK} strokeWidth={4} />
          {Array.from({ length: 14 }, (_, i) => <line key={i} x1={mid - 13} y1={y + gd - i * 22} x2={mid - (i % 4 === 0 ? -2 : 4)} y2={y + gd - i * 22} stroke={INK} strokeWidth={3} />)}
          {rulerText ? (
            <g>
              <rect x={mid + 30} y={y - 210} width={230} height={96} rx={14} fill="#fff8e0" stroke={INK} strokeWidth={5} />
              <path d={`M${mid + 30},${y - 150} L${mid + 14},${y - 140} L${mid + 30},${y - 130}`} fill="#fff8e0" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
              <text x={mid + 145} y={y - 144} fontFamily="Poppins" fontWeight={800} fontSize={56} textAnchor="middle" fill={INK}>{rulerText}</text>
            </g>
          ) : null}
        </g>
      ) : null}
    </g>
  );
};

type FrontWalkProps = {
  t: number; house?: "ranch" | "garage"; wet?: number; joints?: number; jointCrack?: [number, number][]; stray?: number; lift?: number;
  forms?: number; truck?: React.ComponentProps<typeof MixerTruck>; peel?: number; section?: Partial<React.ComponentProps<typeof SlabSection>>; glowCracks?: number;
  /** the peeled region (default W.peel): a bigger one draws the cut slab bigger for a close shot; light it with
   * StreetLight holes={[walkOpenAt(rect, peel)]} */
  peelRect?: Rect;
  /** where the driveway's stray crack starts and ends (default the driveway's back left to its front right) */
  strayFrom?: [number, number]; strayTo?: [number, number];
  /** drawn on the walk inside the scene (before a peel), e.g. people, a crack of the beat's own */
  over?: React.ReactNode;
};

export const FrontWalk: React.FC<FrontWalkProps> = ({ t, house = "ranch", wet = 0, joints = 1, jointCrack = [], stray = 0, lift = 0, forms = 0, truck, peel = 0, section, glowCracks = 0, over, peelRect, strayFrom = [640, 900], strayTo = [1010, 1160] }) => {
  const R = rng(`walk-${house}`);
  const top = W.walk.top, bot = W.walk.bot;
  const conc = mix(CONC, WETC, clamp01(wet));
  const garage = house === "garage";
  const siding = garage ? "#c9d6dc" : "#e9dcc2";
  const tufts = Array.from({ length: 26 }, () => ({ x: -180 + R() * 1440, y: W.lawn.y0 + 40 + R() * (W.lawn.y1 - W.lawn.y0 - 60) }));
  const scene = (
    <g>
      {/* sky */}
      <defs><linearGradient id={`fw-sky-${house}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#77bdf2" /><stop offset="1" stopColor="#dcefff" /></linearGradient></defs>
      <rect x={-200} y={-200} width={1480} height={W.sky + 220} fill={`url(#fw-sky-${house})`} />
      {[[140, 140, 260], [760, 90, 320]].map(([cx, cy, cw], i) => <g key={i} transform={`translate(${((t * 0.4 + i * 300) % 1600) - 300} 0)`}><ellipse cx={cx} cy={cy} rx={cw! / 2} ry={36} fill="#ffffff" opacity={0.85} /><ellipse cx={cx! + 40} cy={cy! - 26} rx={cw! / 4} ry={32} fill="#ffffff" opacity={0.85} /></g>)}
      {/* trees behind the house */}
      {[[-60, 380, 170], [1080, 360, 190]].map(([x, y, r], i) => <g key={i}><rect x={x! - 18} y={y} width={36} height={300} fill="#7a5a3c" stroke={INK} strokeWidth={5} /><circle cx={x} cy={y} r={r} fill={i ? "#4f9147" : "#5a9c4c"} stroke={INK} strokeWidth={6} /><circle cx={x! - r! * 0.35} cy={y! - r! * 0.25} r={r! * 0.45} fill="#ffffff" opacity={0.1} /></g>)}
      {/* the house: a low ranch with a hip roof */}
      <path d={`M-260,${W.wall.y0} L-120,${W.eave} L${garage ? 1000 : 1200},${W.eave} L${garage ? 1100 : 1340},${W.wall.y0} Z`} fill="#6b5a55" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      {Array.from({ length: 5 }, (_, i) => <line key={i} x1={-230 + i * 6} y1={W.eave + 18 + i * 17} x2={(garage ? 1080 : 1300) - i * 6} y2={W.eave + 18 + i * 17} stroke={shade("#6b5a55", -0.3)} strokeWidth={3} />)}
      <rect x={-260} y={W.wall.y0} width={garage ? 1360 : 1600} height={W.wall.y1 - W.wall.y0} fill={siding} stroke={INK} strokeWidth={6} />
      {Array.from({ length: 9 }, (_, i) => <line key={i} x1={-260} y1={W.wall.y0 + 30 + i * 30} x2={garage ? 1100 : 1340} y2={W.wall.y0 + 30 + i * 30} stroke={shade(siding, -0.12)} strokeWidth={3} />)}
      <rect x={-260} y={W.wall.y0} width={garage ? 1360 : 1600} height={22} fill={INK} opacity={0.18} />
      {/* windows with shutters, the front door with its light */}
      {(garage ? [60] : [40, 760]).map((wx) => (
        <g key={wx}>
          <rect x={wx - 36} y={480} width={34} height={150} fill="#3f5f7a" stroke={INK} strokeWidth={5} />
          <rect x={wx + 222} y={480} width={34} height={150} fill="#3f5f7a" stroke={INK} strokeWidth={5} />
          <rect x={wx} y={480} width={220} height={150} fill="#a9cbe6" stroke={INK} strokeWidth={6} />
          <line x1={wx + 110} y1={480} x2={wx + 110} y2={630} stroke={INK} strokeWidth={5} /><line x1={wx} y1={555} x2={wx + 220} y2={555} stroke={INK} strokeWidth={5} />
          <path d={`M${wx + 20},${500} l60,0 l-50,60 z`} fill="#ffffff" opacity={0.35} />
          <rect x={wx - 10} y={630} width={240} height={16} fill="#fff" stroke={INK} strokeWidth={4} />
        </g>
      ))}
      <rect x={W.door.x} y={W.door.y} width={W.door.w} height={W.door.h} fill={garage ? "#2f6f73" : "#b4433c"} stroke={INK} strokeWidth={6} />
      <rect x={W.door.x + 20} y={W.door.y + 24} width={W.door.w - 40} height={70} rx={6} fill={shade(garage ? "#2f6f73" : "#b4433c", -0.2)} stroke={INK} strokeWidth={4} />
      <circle cx={W.door.x + W.door.w - 22} cy={W.door.y + 130} r={8} fill="#f2c94c" stroke={INK} strokeWidth={3} />
      <rect x={W.door.x - 30} y={W.door.y + 40} width={18} height={34} rx={6} fill="#ffe08a" stroke={INK} strokeWidth={4} />
      {/* the front step and the path to the walk */}
      <rect x={W.door.x - 30} y={W.wall.y1 - 6} width={W.door.w + 60} height={26} fill="#cfc8ba" stroke={INK} strokeWidth={5} />
      {garage ? (
        <g>
          <rect x={W.garage.x} y={W.garage.y} width={W.garage.w} height={W.garage.h} fill="#f0efe9" stroke={INK} strokeWidth={6} />
          {Array.from({ length: 5 }, (_, i) => <line key={i} x1={W.garage.x} y1={W.garage.y + 50 * (i + 1)} x2={W.garage.x + W.garage.w} y2={W.garage.y + 50 * (i + 1)} stroke={shade("#f0efe9", -0.18)} strokeWidth={4} />)}
          <path d={`M${W.garage.x - 20},${W.garage.y} L${W.garage.x + W.garage.w / 2},${W.garage.y - 120} L${W.garage.x + W.garage.w + 20},${W.garage.y} Z`} fill="#6b5a55" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        </g>
      ) : null}
      {/* the front lawn, with a bush bed along the house */}
      <rect x={-200} y={W.lawn.y0} width={1480} height={W.lawn.y1 - W.lawn.y0 + 10} fill={LAWN} />
      {Array.from({ length: 6 }, (_, i) => <rect key={i} x={-200} y={W.lawn.y0 + 30 + i * 56} width={1480} height={26} fill={shade(LAWN, -0.06)} />)}
      <rect x={-200} y={W.lawn.y0} width={1480} height={34} fill={INK} opacity={0.14} />
      {[[-60, 712], [140, 718], [330, 710], [720, 716], [920, 712]].filter(([bx]) => !garage || bx! < 600).map(([bx, by], i) => <g key={i}><ellipse cx={bx} cy={by! + 12} rx={90} ry={18} fill={INK} opacity={0.18} /><path d={`M${bx! - 90},${by! + 10} Q${bx! - 80},${by! - 80} ${bx},${by! - 84} Q${bx! + 82},${by! - 82} ${bx! + 90},${by! + 10} Z`} fill="#3f8a45" stroke={INK} strokeWidth={5} /></g>)}
      {tufts.map((q, i) => <path key={i} d={`M${q.x - 10},${q.y} l6,-20 l5,18 l6,-24 l5,26`} fill="none" stroke={shade(LAWN, -0.3)} strokeWidth={4} strokeLinejoin="round" />)}
      {/* the path from the step to the walk */}
      {!garage ? <path d={`M${W.door.x - 20},${W.wall.y1 + 18} L${W.door.x + W.door.w + 20},${W.wall.y1 + 18} L${jx(W.door.x + W.door.w + 60, top)},${top} L${jx(W.door.x - 60, top)},${top} Z`} fill={shade(CONC, -0.05)} stroke={INK} strokeWidth={5} strokeLinejoin="round" /> : null}
      {/* the neighbour's driveway, smooth, no lines */}
      {garage ? <path d={`M${W.drive.map(([x, y]) => `${x},${y}`).join(" L")} Z`} fill={shade(CONC, -0.02)} stroke={INK} strokeWidth={6} strokeLinejoin="round" /> : null}
      {/* the sidewalk: its top, then its front edge face */}
      <path d={`M-260,${top} L1340,${top} L1340,${bot} L-260,${bot} Z`} fill={conc} stroke={INK} strokeWidth={6} />
      {wet > 0.05 ? <path d={`M-260,${top + 20} L1340,${top + 34}`} stroke="#ffffff" strokeWidth={26} opacity={0.22 * wet} /> : null}
      {Array.from({ length: 60 }, (_, i) => <circle key={i} cx={-200 + ((i * 131) % 1460)} cy={top + 12 + ((i * 71) % (bot - top - 24))} r={2 + (i % 3)} fill={shade(conc, -0.25)} opacity={0.6} />)}
      <rect x={-260} y={bot} width={1600} height={30} fill={shade(conc, -0.18)} stroke={INK} strokeWidth={5} />
      {/* the cut lines: a shadowed groove across the walk */}
      {joints > 0.01 ? W.joints.map((x0) => (
        <g key={x0} opacity={clamp01(joints)}>
          <line x1={jx(x0, top)} y1={top} x2={jx(x0, bot)} y2={bot} stroke={shade(conc, -0.45)} strokeWidth={14} />
          <line x1={jx(x0, top) + 5} y1={top} x2={jx(x0, bot) + 6} y2={bot} stroke="#ffffff" strokeWidth={3} opacity={0.5} />
          <line x1={jx(x0, bot)} y1={bot} x2={jx(x0, bot)} y2={bot + 14} stroke={INK} strokeWidth={8} />
        </g>
      )) : null}
      {jointCrack.map(([i, k]) => {
        const [ax, ay] = jointAt(i, 0), [bx, by] = jointAt(i, 1);
        return k > 0.01 ? <path key={i} d={zig([ax, ay], [bx, by], k, `jc${i}`, 6, 3)} fill="none" stroke={INK} strokeWidth={5} /> : null;
      })}
      {glowCracks > 0.01 ? W.joints.map((x0, i) => { const [ax, ay] = jointAt(i, 0), [bx, by] = jointAt(i, 1); return <g key={i} opacity={glowCracks}><Glow x={(ax + bx) / 2} y={(ay + by) / 2} r={50} ry={130} color="#ffd36b" o={0.6} /><path d={zig([ax, ay], [bx, by], 1, `gc${i}`, 6, 3)} fill="none" stroke="#ffcf4a" strokeWidth={6} /></g>; }) : null}
      {/* the jagged crack wandering across the driveway, its far side lifting a lip */}
      {garage && stray > 0.01 ? (
        <g>
          <path d={zig(strayFrom, strayTo, stray, "stray", 11, 26)} fill="none" stroke={INK} strokeWidth={8 + 6 * lift} strokeLinejoin="round" />
          {lift > 0.01 ? <path d={zig(strayFrom, strayTo, stray, "stray", 11, 26)} fill="none" stroke="#f2efe6" strokeWidth={4} transform={`translate(0 ${-10 * lift})`} strokeLinejoin="round" /> : null}
        </g>
      ) : null}
      {/* wooden forms along both edges of the fresh walk */}
      {forms > 0.01 ? (
        <g opacity={clamp01(forms)}>
          <rect x={-260} y={top - 26} width={1600} height={26} fill={WOOD} stroke={INK} strokeWidth={5} />
          <rect x={-260} y={bot - 4} width={1600} height={40} fill={shade(WOOD, -0.08)} stroke={INK} strokeWidth={5} />
          {[-100, 300, 700, 1100].map((sx) => <rect key={sx} x={sx} y={bot + 20} width={18} height={50} fill={shade(WOOD, -0.2)} stroke={INK} strokeWidth={4} />)}
        </g>
      ) : null}
      {/* the grass verge, the curb and the street */}
      <rect x={-200} y={bot + 30} width={1480} height={W.curb - bot - 30} fill={shade(LAWN, -0.04)} />
      <rect x={-200} y={W.curb} width={1480} height={34} fill="#c8c3b8" stroke={INK} strokeWidth={5} />
      <rect x={-200} y={W.street} width={1480} height={800} fill={ASPH} />
      {Array.from({ length: 80 }, (_, i) => <circle key={i} cx={-200 + ((i * 97) % 1480)} cy={W.street + 20 + ((i * 53) % 760)} r={3} fill="#62656e" />)}
      <rect x={-200} y={W.street} width={1480} height={20} fill={INK} opacity={0.3} />
      {/* the streetlight on the verge */}
      <rect x={W.lamp.x - 10} y={W.lamp.y} width={20} height={W.curb - W.lamp.y} fill="#5b616e" stroke={INK} strokeWidth={4} />
      <path d={`M${W.lamp.x},${W.lamp.y} q0,-60 -70,-60 l-30,0`} fill="none" stroke={INK} strokeWidth={14} strokeLinecap="round" />
      <path d={`M${W.lamp.x},${W.lamp.y} q0,-60 -70,-60 l-30,0`} fill="none" stroke="#5b616e" strokeWidth={8} strokeLinecap="round" />
      <path d={`M${W.lamp.x - 130},${W.lamp.y - 60} l50,0 l-8,20 l-34,0 z`} fill="#e9e4d4" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      {truck ? <MixerTruck {...truck} /> : null}
      {over}
    </g>
  );
  if (peel <= 0.001) return scene;
  const r = peelRect ?? W.peel, cid = `fw-peel-${house}`;
  return (
    <g>
      {scene}
      <defs><clipPath id={cid}><rect x={r.x} y={r.y} width={r.w} height={r.h} /></clipPath></defs>
      <WallPeel rect={r} k={peel} front={<g clipPath={`url(#${cid})`}>{scene}</g>} back="#bdb7aa" behind={(
        <g clipPath={`url(#${cid})`}>
          <rect x={r.x - 40} y={r.y - 40} width={r.w + 80} height={r.h + 80} fill="#3a3732" />
          <SlabSection x={r.x - 60} y={r.y + 30} w={r.w + 120} h={230} t={t} crack={1} {...section} />
        </g>
      )} />
    </g>
  );
};

export const WalkPlan: React.FC<{ t: number; joints?: number; glow?: number; tape?: number; tapeText?: string; night?: number; shiver?: number; pick?: number; pickW?: number; split?: number }> = ({ t, joints = 1, glow = 0, tape = 0, tapeText = "", night = 0, shiver = 0, pick = 0, pickW = 7, split = 0 }) => {
  const R = rng("plan");
  const wy0 = 900, wy1 = 1060, step = 300;
  const lines = Array.from({ length: 9 }, (_, i) => -260 + i * step);
  const hair = Array.from({ length: 12 }, () => ({ x: -200 + R() * 1480, d: (R() - 0.5) * 40, ph: R() * 6 }));
  return (
    <g>
      <rect x={-300} y={-300} width={1680} height={2520} fill={LAWN} />
      {Array.from({ length: 16 }, (_, i) => <rect key={i} x={-300} y={-300 + i * 80} width={1680} height={36} fill={shade(LAWN, -0.05)} />)}
      {/* three houses from above: roofs with their ridges, a tree each */}
      {[[-220, 240], [200, 210], [640, 250], [1060, 230]].map(([hx, hy], i) => (
        <g key={i}>
          <rect x={hx! + 12} y={hy! + 14} width={340} height={380} fill={INK} opacity={0.2} />
          <rect x={hx} y={hy} width={340} height={380} fill={["#7a625c", "#5f6a7a", "#806a4a", "#6b5a66"][i]} stroke={INK} strokeWidth={6} />
          <line x1={hx! + 170} y1={hy! + 40} x2={hx! + 170} y2={hy! + 340} stroke={INK} strokeWidth={6} />
          <path d={`M${hx},${hy} L${hx! + 170},${hy! + 40} L${hx! + 340},${hy}`} fill="none" stroke={INK} strokeWidth={4} />
          <path d={`M${hx},${hy! + 380} L${hx! + 170},${hy! + 340} L${hx! + 340},${hy! + 380}`} fill="none" stroke={INK} strokeWidth={4} />
          <rect x={hx! + 150} y={hy! + 380} width={44} height={wy0 - hy! - 380} fill={shade(CONC, -0.05)} stroke={INK} strokeWidth={4} />
          <circle cx={hx! + 320} cy={hy! + 560} r={80} fill="#3f8a45" stroke={INK} strokeWidth={6} />
        </g>
      ))}
      {/* the walk and its cut lines */}
      <rect x={-300} y={wy0} width={1680} height={wy1 - wy0} fill={CONC} stroke={INK} strokeWidth={6} />
      {joints > 0.01 ? lines.map((x) => <line key={x} x1={x} y1={wy0} x2={x} y2={wy1} stroke={shade(CONC, -0.45)} strokeWidth={12} opacity={joints} />) : null}
      {shiver > 0.01 ? hair.map((h, i) => <path key={i} d={zig([h.x, wy0 + 10], [h.x + h.d, wy1 - 10], 0.3 + 0.7 * Math.abs(Math.sin(t / 4 + h.ph)), `hp${i}`, 5, 10)} fill="none" stroke={INK} strokeWidth={4} opacity={shiver * (0.3 + 0.7 * Math.abs(Math.sin(t / 3 + h.ph)))} />) : null}
      {pick > 0.01 ? (
        <g>
          {split > 0.01 ? <path d={zig([470, wy0], [500, wy1], 1, "pick", 8, 16)} fill="none" stroke="#2a2723" strokeWidth={pickW + 10 * split} strokeLinejoin="round" /> : null}
          <path d={zig([470, wy0], [500, wy1], pick, "pick", 8, 16)} fill="none" stroke={INK} strokeWidth={pickW} strokeLinejoin="round" strokeLinecap="round" />
          {pickW > 8 ? <path d={zig([470, wy0], [500, wy1], pick, "pick", 8, 16)} fill="none" stroke="#ffffff" strokeWidth={3} opacity={0.5} transform="translate(4 3)" strokeLinejoin="round" /> : null}
        </g>
      ) : null}
      {glow > 0.01 ? lines.map((x, i) => { const g = clamp01(glow * lines.length - i); return g > 0.01 ? <g key={x} opacity={g}><Glow x={x} y={(wy0 + wy1) / 2} r={46} ry={110} color="#ffd36b" o={0.7} /><path d={zig([x, wy0 + 4], [x, wy1 - 4], 1, `pg${i}`, 5, 3)} fill="none" stroke="#ffcf4a" strokeWidth={6} /></g> : null; }) : null}
      {/* the verge, curb and street */}
      <rect x={-300} y={wy1} width={1680} height={70} fill={shade(LAWN, -0.04)} />
      <rect x={-300} y={wy1 + 70} width={1680} height={30} fill="#c8c3b8" stroke={INK} strokeWidth={5} />
      <rect x={-300} y={wy1 + 100} width={1680} height={1200} fill={ASPH} />
      {Array.from({ length: 10 }, (_, i) => <rect key={i} x={-280 + i * 180} y={wy1 + 520} width={90} height={16} fill="#f2e6a0" />)}
      {[160, 760].map((lx) => <g key={lx}><circle cx={lx} cy={wy1 + 50} r={22} fill="#5b616e" stroke={INK} strokeWidth={4} />{night > 0.01 ? <Glow x={lx} y={wy1 + 40} r={260} color={LAMP} o={0.45 * night} /> : null}</g>)}
      {/* the tape measure from one line to the next */}
      {tape > 0.01 ? (
        <g>
          <rect x={lines[3]!} y={wy0 + 58} width={step * clamp01(tape)} height={30} fill="#f2c94c" stroke={INK} strokeWidth={4} />
          {Array.from({ length: Math.floor(10 * clamp01(tape)) }, (_, i) => <line key={i} x1={lines[3]! + i * 30} y1={wy0 + 58} x2={lines[3]! + i * 30} y2={wy0 + 74} stroke={INK} strokeWidth={3} />)}
          <g transform={`translate(${lines[3]! + step * clamp01(tape)} ${wy0 + 72})`}>
            <rect x={-6} y={-70} width={150} height={140} rx={30} fill="#e2a234" stroke={INK} strokeWidth={6} />
            <circle cx={68} cy={0} r={36} fill="#3b3f4a" stroke={INK} strokeWidth={5} />
          </g>
          {tapeText && tape > 0.95 ? (
            <g>
              <rect x={lines[3]! + step / 2 - 130} y={wy0 - 150} width={260} height={100} rx={16} fill="#fff8e0" stroke={INK} strokeWidth={5} />
              <text x={lines[3]! + step / 2} y={wy0 - 82} fontFamily="Poppins" fontWeight={800} fontSize={60} textAnchor="middle" fill={INK}>{tapeText}</text>
            </g>
          ) : null}
        </g>
      ) : null}
    </g>
  );
};

/** the hour over the street: `night` blue with the streetlight's pool, `dawn` pink-gold, `dusk` warm late afternoon */
export const StreetLight: React.FC<{ night?: number; dawn?: number; dusk?: number; lamp?: number; open?: number; holes?: string[] }> = ({ night = 0, dawn = 0, dusk = 0, lamp = 0, open = 0, holes = [] }) => {
  const hs = [...holes, ...(open > 0 ? [walkOpen(open)] : [])].filter(Boolean);
  return (
    <g data-probe="skip">
      {night > 0.01 ? <Grade color={DEEP_NIGHT} k={0.72 * night} holes={hs} /> : null}
      {dawn > 0.01 ? <Grade color={mix(DAWN, "#ffffff", 0.35)} k={0.35 * dawn} holes={hs} /> : null}
      {dusk > 0.01 ? <Grade color="#ffcf8a" k={0.3 * dusk} holes={hs} /> : null}
      {lamp > 0.01 ? (
        <g>
          <Glow x={W.lamp.x - 105} y={W.lamp.y - 40} r={60} color="#fff6d0" o={0.95 * lamp} />
          <Pool pts={[[W.lamp.x - 420, W.walk.top], [W.lamp.x + 160, W.walk.top], [W.lamp.x + 260, W.curb], [W.lamp.x - 560, W.curb]]} color={LAMP} o={0.45 * lamp} />
          <Limb a={[W.lamp.x - 105, W.lamp.y - 30]} b={[W.lamp.x - 105, W.lamp.y - 30]} w={0} color="#000" sw={0} />
        </g>
      ) : null}
    </g>
  );
};
