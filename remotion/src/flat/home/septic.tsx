/**
 * A septic tank and what works on it (2026-12-31, v-20261231-92: an emptied tank floating out of a soaked yard).
 * Daylight colours, flat 2D on the flat kit; every piece is a pure function of its props and `t`.
 *
 * Exports
 *   SepticRise    the tank as seen in a lawn (a `"lived"` view, drawn over `BackYard` or any lawn): the box's top slab
 *                 with its two round risers and green lids, its front face showing as it rises. Props { x, y (the top's
 *                 centre at grade), w, t, lift? px risen, tilt? degrees, sod? 0..1 the lawn still lying on its top
 *                 (1 buried: only the lids show), lid? 0..1 the near lid tipping up, well? 0..1 water welling round it,
 *                 open? 0..1 (and on to ~1.6) the sod in front rolling back like a rug on the dark wet pit, sheet? 0..1
 *                 water sheeting off the top, pipe? { from: [x, y] the house end, k 0..1 the trench torn open over it,
 *                 snap 0..1 }, lawn? colour, seed? }
 *   SepticLid     one riser lid in a lawn: { x, y, r, t, tilt? 0..1, well? 0..1, rock? 0..1 }
 *   SepticSection the ground cut open under the lawn (an `"under"` view): soil with the water table, the dug hole and its
 *                 backfill, the gravel bed, the tank in section (walls, top slab, two risers to grade with their lids, the
 *                 inner baffle wall, the inlet tee from the house on the left, the outlet tee to the drainfield on the
 *                 right) and what is in it. Props { x (the tank's centre), y (grade), w, t, box: Rect the ground drawn,
 *                 table? px below grade of the groundwater, level? 0..1 contents, sway? 0..1, lift? px, tilt? deg,
 *                 squeeze? 0..1 water forced in under its bottom, shiver? 0..1 the empty shell ringing, fill? "packed" |
 *                 "loose", slump? 0..1 loose fill sliding in as it rises, snap? 0..1 the inlet torn off, grass? bool,
 *                 seed? }
 *   septicGeo(x, y, w) the points a beat needs (top, bottom, risers, inlet, outlet).
 *   PumpTruck     a vacuum pump truck side on, facing left: { x (its middle), y (the ground under the wheels), s?, t, roll?
 *                 px driven (the wheels turn), bounce? 0..1 a stop on its springs, hose?: { to: [x, y], k? 0..1 paid
 *                 out, suck? 0..1 bucking } }
 *   PicnicTable   { x, y (ground, middle), s?, tilt? deg, k? 0..1 one end lifted as it is dragged }
 *   GallonJug     a gallon jug of water: { x, y (its base), s?, t, slosh? }
 *   BathScale     an analogue bathroom scale seen from above-front: { x, y (its base), w?, k 0..1 the needle, text? the
 *                 reading in its window (from params.fig), press? 0..1 }
 */
import React, { useId } from "react";
import { Block, INK, Txt, rng, shade } from "../kit";
import { Soil, specks } from "../house";
import { WATER } from "./pipe";
import { ContactShadow, clamp01, mix } from "./light";
import type { Rect } from "./reveal";

const CONC = "#bdb8ad", CONC_D = "#8f897d", LID = "#3f7d4a", MUD = "#4a3424", MUD_D = "#2e2018", PVC = "#eef0ec";
const SOD = "#5f9f4b";

/** a wobbly closed outline round (cx, cy) with radii rx, ry */
const blobPath = (cx: number, cy: number, rx: number, ry: number, seed: string, amp = 0.08, n = 40): string => {
  const R = rng(seed);
  const ph = [R() * 6, R() * 6, R() * 6];
  return Array.from({ length: n + 1 }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    const w = 1 + amp * (Math.sin(a * 3 + ph[0]!) + 0.6 * Math.sin(a * 5 + ph[1]!) + 0.4 * Math.sin(a * 7 + ph[2]!)) / 2;
    return `${i ? "L" : "M"}${(cx + Math.cos(a) * rx * w).toFixed(1)},${(cy + Math.sin(a) * ry * w).toFixed(1)}`;
  }).join(" ") + " Z";
};

// ------------------------------------------------------------------ a riser lid in a lawn

export const SepticLid: React.FC<{ x: number; y: number; r: number; t: number; tilt?: number; well?: number; rock?: number }> = ({ x, y, r, t, tilt = 0, well = 0, rock = 0 }) => {
  const ry = r * 0.42;
  const tip = clamp01(tilt) * 22 + rock * 6 * Math.sin(t / 3.2);
  const lift = clamp01(tilt) * r * 0.35 + Math.max(0, rock * 4 * Math.sin(t / 3.2));
  const wl = clamp01(well);
  return (
    <g>
      {/* the riser's rim in the turf, water welling round it */}
      {wl > 0.01 ? (
        <g data-probe="skip">
          <ellipse cx={x} cy={y + 4} rx={r * (1.15 + 0.7 * wl)} ry={ry * (1.15 + 0.7 * wl)} fill="#6f8fa0" stroke={INK} strokeWidth={4} opacity={0.9} />
          {[0, 1, 2].map((i) => { const u = ((t / 30) + i / 3) % 1; return <ellipse key={i} cx={x} cy={y + 4} rx={r * (1.05 + 0.8 * u * wl)} ry={ry * (1.05 + 0.8 * u * wl)} fill="none" stroke="#e6f6ff" strokeWidth={4} opacity={0.8 * (1 - u)} />; })}
        </g>
      ) : null}
      <ellipse cx={x} cy={y + 6} rx={r * 1.08} ry={ry * 1.1} fill="#2b2f2a" stroke={INK} strokeWidth={5} />
      <ellipse cx={x} cy={y + 4} rx={r * 0.92} ry={ry * 0.92} fill={wl > 0.2 ? "#2f5c7a" : "#1d1a14"} />
      <g transform={`translate(0 ${-lift}) rotate(${-tip} ${x - r} ${y})`}>
        <ellipse cx={x} cy={y + 10} rx={r} ry={ry} fill={shade(LID, -0.3)} stroke={INK} strokeWidth={5} />
        <ellipse cx={x} cy={y} rx={r} ry={ry} fill={LID} stroke={INK} strokeWidth={5} />
        {[0.35, 0.65].map((u) => <ellipse key={u} cx={x} cy={y} rx={r * u} ry={ry * u} fill="none" stroke={shade(LID, -0.18)} strokeWidth={4} />)}
        {[-1, 1].map((s) => <circle key={s} cx={x + s * r * 0.75} cy={y} r={4} fill="#c9ccc8" stroke={INK} strokeWidth={2} />)}
        <path d={`M${x - r * 0.6},${y - ry * 0.5} q${r * 0.4},${-ry * 0.35} ${r * 0.9},${-ry * 0.2}`} fill="none" stroke="#ffffff" strokeWidth={5} opacity={0.35} strokeLinecap="round" />
      </g>
    </g>
  );
};

// ------------------------------------------------------------------ the tank in the lawn

export type SepticRiseProps = {
  x: number; y: number; w: number; t: number;
  lift?: number; tilt?: number; sod?: number; lid?: number; well?: number; open?: number; sheet?: number;
  pipe?: { from: [number, number]; k?: number; snap?: number };
  lawn?: string; seed?: string;
};

export const SepticRise: React.FC<SepticRiseProps> = ({ x, y, w, t, lift = 0, tilt = 0, sod = 0, lid = 0, well = 0, open = 0, sheet = 0, pipe, lawn = SOD, seed = "sr" }) => {
  const D = w * 0.36, H = w * 0.56, hw = w / 2;
  const L = lift, sk = w * 0.06;              // the top's far edge is a little narrower: a lawn seen from standing height
  const tear = clamp01((1 - sod) * 1.4);
  const pit = Math.max(0, open);              // how far the sod in front has rolled back
  const lipY = y + D / 2 + 24 + 300 * Math.min(1, pit) + 120 * Math.max(0, pit - 1);
  const holeRx = hw + 30 + 60 * tear, holeTop = y - D / 2 - 22 - 26 * tear;
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const R = rng(seed);
  const chunks = Array.from({ length: 14 }, (_, i) => {
    const a = (i / 14) * Math.PI * 2 + R() * 0.3;
    return { a, r: 0.95 + R() * 0.2, s: 26 + R() * 26, rot: R() * 70 - 35, flip: R() > 0.45 };
  });
  const wl = clamp01(well);
  // the near lid (the inlet end, on the house side)
  const lids = [x - w * 0.26, x + w * 0.27];
  // the trench over the pipe from the house, torn open
  const pk = clamp01(pipe?.k ?? 0), snap = clamp01(pipe?.snap ?? 0);
  const tankWall: [number, number] = [x - w * 0.3, y - D / 2 - L];
  const front = (
    <g>
      {/* the front face, below the top's near edge: concrete, the seam of its two halves, mud, water running off */}
      <path d={`M${x - hw},${y + D / 2} L${x + hw},${y + D / 2} L${x + hw},${y + D / 2 + H} L${x - hw},${y + D / 2 + H} Z`} fill={CONC} stroke={INK} strokeWidth={6} />
      <path d={specks(`${seed}-f`, 90, x - hw + 10, y + D / 2 + 10, w - 20, H - 20)} fill="none" stroke={CONC_D} strokeWidth={6} strokeLinecap="round" opacity={0.5} />
      <line x1={x - hw} y1={y + D / 2 + H * 0.52} x2={x + hw} y2={y + D / 2 + H * 0.52} stroke={shade(CONC, -0.3)} strokeWidth={5} />
      <path d={`M${x - hw},${y + D / 2 + H * 0.3} Q${x - hw * 0.4},${y + D / 2 + H * 0.42} ${x + hw * 0.2},${y + D / 2 + H * 0.36} T${x + hw},${y + D / 2 + H * 0.4} L${x + hw},${y + D / 2 + H} L${x - hw},${y + D / 2 + H} Z`} fill={MUD} opacity={0.55} />
      <rect x={x + hw - 40} y={y + D / 2} width={40} height={H} fill={INK} opacity={0.14} />
      {sheet > 0.01 ? Array.from({ length: 9 }, (_, i) => (
        <line key={i} x1={x - hw + 30 + i * (w - 60) / 8} y1={y + D / 2 + 6} x2={x - hw + 30 + i * (w - 60) / 8 + 4} y2={y + D / 2 + H * (0.5 + 0.4 * ((i * 37) % 10) / 10)}
          stroke="#cfe9ff" strokeWidth={6} strokeLinecap="round" strokeDasharray="22 26" strokeDashoffset={-t * 5 - i * 11} opacity={0.85 * clamp01(sheet)} data-probe="skip" />
      )) : null}
    </g>
  );
  const top = (
    <g>
      {/* the top slab: lighter, wet, two risers with their lids */}
      <path d={`M${x - hw + sk},${y - D / 2} L${x + hw - sk},${y - D / 2} L${x + hw},${y + D / 2} L${x - hw},${y + D / 2} Z`} fill={shade(CONC, 0.08)} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <path d={specks(`${seed}-t`, 60, x - hw + 30, y - D / 2 + 8, w - 60, D - 16)} fill="none" stroke={CONC_D} strokeWidth={5} strokeLinecap="round" opacity={0.45} />
      <path d={blobPath(x + w * 0.05, y + D * 0.05, w * 0.3, D * 0.3, `${seed}-wet`, 0.25)} fill="#8a8a86" opacity={0.35} />
    </g>
  );
  const rise = 22 * (1 - clamp01(sod));
  const lidRow = lids.map((lx, i) => (
    <g key={i} transform={`translate(0 ${22 - rise})`}>
      <path d={`M${lx - w * 0.1},${y} L${lx - w * 0.1},${y - 22} A${w * 0.1},${w * 0.04} 0 0 1 ${lx + w * 0.1},${y - 22} L${lx + w * 0.1},${y} Z`} fill={shade(LID, -0.28)} stroke={INK} strokeWidth={5} />
      <SepticLid x={lx} y={y - 22} r={w * 0.1} t={t} tilt={i === 0 ? lid : 0} well={sod > 0.5 ? wl : 0} />
    </g>
  ));
  // the sod still lying on the top: two mats that tear apart along the middle and slide off as `sod` falls
  const mats = sod > 0.02 ? [-1, 1].map((s) => {
    const off = (1 - sod) * w * 0.32 * s, rot = (1 - sod) * 18 * s;
    const x0 = s < 0 ? x - hw - 12 : x - 4, x1 = s < 0 ? x + 4 : x + hw + 12;
    return (
      <g key={s} transform={`translate(${off} ${(1 - sod) * 20}) rotate(${rot} ${x} ${y})`} opacity={clamp01(sod * 3)}>
        <path d={`M${x0},${y - D / 2 - 14} L${x1},${y - D / 2 - 14} L${x1 + (s > 0 ? 10 : 0)},${y + D / 2 + 14} L${x0 - (s < 0 ? 10 : 0)},${y + D / 2 + 14} Z`} fill={lawn} stroke={INK} strokeWidth={5} strokeOpacity={clamp01((1 - sod) * 4)} strokeLinejoin="round" />
        <path d={specks(`${seed}-sod${s}`, 40, Math.min(x0, x1) + 10, y - D / 2 - 6, Math.abs(x1 - x0) - 20, D + 8)} fill="none" stroke={shade(lawn, -0.25)} strokeWidth={6} strokeLinecap="round" opacity={0.6} />
        {/* the torn edge shows soil */}
        <line x1={s < 0 ? x1 : x0} y1={y - D / 2 - 14} x2={s < 0 ? x1 : x0} y2={y + D / 2 + 14} stroke={MUD} strokeWidth={14 * clamp01((1 - sod) * 4)} strokeLinecap="round" />
      </g>
    );
  }) : null;
  return (
    <g>
      {/* the torn trench over the pipe from the house, the pipe in it */}
      {pipe && pk > 0.01 ? (() => {
        const [fx, fy] = pipe.from;
        const tx = tankWall[0], ty = y - D / 2;
        const mx = fx + (tx - fx) * pk, my = fy + (ty - fy) * pk;
        const gapX = (tx - fx) * 0.12 * snap, gapY = (ty - fy) * 0.12 * snap;
        return (
          <g>
            <path d={`M${fx - 34},${fy} L${fx + 34},${fy} L${mx + 44},${my + 10} L${mx - 44},${my + 10} Z`} fill={MUD} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
            <path d={`M${fx - 34},${fy} L${mx - 44},${my + 10}`} stroke={lawn} strokeWidth={16} strokeLinecap="round" />
            <path d={`M${fx + 34},${fy} L${mx + 44},${my + 10}`} stroke={lawn} strokeWidth={16} strokeLinecap="round" />
            {/* the house half of the pipe stays in the ground; the tank half rises with the tank */}
            <line x1={fx} y1={fy + 6} x2={mx - gapX} y2={my - gapY} stroke={INK} strokeWidth={30} strokeLinecap="round" />
            <line x1={fx} y1={fy + 6} x2={mx - gapX} y2={my - gapY} stroke={PVC} strokeWidth={18} strokeLinecap="round" />
            {snap > 0.05 ? (
              <g>
                <path d={`M${mx - gapX - 8},${my - gapY - 10} l8,6 l-6,6 l9,6`} fill="none" stroke={INK} strokeWidth={4} />
                {/* what is in the pipe pours out of the broken end */}
                <path d={`M${mx - gapX},${my - gapY} q${30},${-30 * snap} ${70 * snap},${10}`} fill="none" stroke="#8a6a3a" strokeWidth={16 * snap} strokeLinecap="round" opacity={0.9} data-probe="skip" />
                <ellipse cx={mx - gapX + 70 * snap} cy={my - gapY + 18} rx={60 * snap} ry={16 * snap} fill="#6a5434" stroke={INK} strokeWidth={3} opacity={0.85} />
              </g>
            ) : null}
          </g>
        );
      })() : null}
      {/* the hole round the box: dark wet ground, water welling up in it */}
      <path d={`M${x - holeRx},${holeTop} L${x + holeRx},${holeTop} L${x + holeRx + 20},${lipY} L${x - holeRx - 20},${lipY} Z`} fill={MUD_D} stroke={INK} strokeWidth={5} strokeLinejoin="round" opacity={clamp01(tear * 3 + pit)} />
      {pit > 0.01 ? (
        <g>
          {/* the pit's side walls: wet soil, roots, stones */}
          <path d={specks(`${seed}-pit`, 80, x - holeRx - 10, y + D / 2, holeRx * 2 + 20, lipY - y - D / 2)} fill="none" stroke="#6e553f" strokeWidth={9} strokeLinecap="round" opacity={0.7} />
        </g>
      ) : null}
      {/* the box: risen by `lift`, tilted */}
      <defs><clipPath id={`sr${id}`}><rect x={x - w * 2} y={y - 3000} width={w * 4} height={3000 + D / 2 + 6 * clamp01(L / 10) + (lipY - y - D / 2) * clamp01(pit)} /></clipPath></defs>
      <g clipPath={`url(#sr${id})`}>
      <g transform={`translate(0 ${-L}) rotate(${tilt} ${x} ${y + D / 2})`}>
        <ContactShadow x={x} y={y + D / 2 + H + L} rx={hw} o={0.3 * clamp01(pit)} />
        {front}
        {top}
        {/* the tank half of the house pipe, a stub out of its back wall */}
        {pipe && pk > 0.5 ? <g><line x1={x - w * 0.3} y1={y - D / 2 + 6} x2={x - w * 0.3 + (pipe.from[0] - tankWall[0]) * 0.1} y2={y - D / 2 + 6 + (pipe.from[1] - (y - D / 2)) * 0.1} stroke={INK} strokeWidth={30} strokeLinecap="round" /><line x1={x - w * 0.3} y1={y - D / 2 + 6} x2={x - w * 0.3 + (pipe.from[0] - tankWall[0]) * 0.1} y2={y - D / 2 + 6 + (pipe.from[1] - (y - D / 2)) * 0.1} stroke={PVC} strokeWidth={18} strokeLinecap="round" /></g> : null}
        {mats}
        {lidRow}
      </g>
      </g>
      {/* the water in the hole, over the foot of the box */}
      {wl > 0.01 || pit > 0.01 ? (
        <g data-probe="skip">
          <path d={`M${x - holeRx - 14},${Math.min(lipY - 6, y + D / 2 + 40)} ${Array.from({ length: 13 }, (_, i) => `L${x - holeRx - 14 + (i * (holeRx * 2 + 28)) / 12},${Math.min(lipY - 6, y + D / 2 + 40) + Math.sin(t / 6 + i) * 5}`).join(" ")} L${x + holeRx + 18},${lipY} L${x - holeRx - 18},${lipY} Z`} fill="#4d6460" opacity={0.62 * Math.max(wl, clamp01(pit))} />
          {[0, 1, 2].map((i) => { const u = ((t / 34) + i / 3) % 1; return <ellipse key={i} cx={x - hw * 0.5 + i * hw * 0.5} cy={Math.min(lipY - 6, y + D / 2 + 40) + 20} rx={20 + 80 * u} ry={5 + 12 * u} fill="none" stroke="#e6f6ff" strokeWidth={4} opacity={0.8 * (1 - u) * Math.max(wl, clamp01(pit))} />; })}
        </g>
      ) : null}
      {/* the torn sod round the rim, chunks flipped up showing their soil */}
      {tear > 0.02 ? chunks.map((c, i) => {
        const cx = x + Math.cos(c.a) * (holeRx + 10) * c.r, cy0 = Math.sin(c.a) > 0 ? lipY : holeTop;
        const cy = Math.sin(c.a) > 0 ? Math.min(cy0, y + Math.sin(c.a) * (lipY - y)) : y + Math.sin(c.a) * (y - holeTop) * c.r;
        const sz = c.s * clamp01(tear * 1.5);
        return (
          <g key={i} transform={`rotate(${c.rot * tear} ${cx} ${cy})`}>
            <rect x={cx - sz} y={cy - sz * 0.35} width={sz * 2} height={sz * 0.7} rx={6} fill={c.flip ? MUD : lawn} stroke={INK} strokeWidth={4} />
            <rect x={cx - sz} y={cy - sz * 0.35} width={sz * 2} height={sz * 0.22} rx={5} fill={c.flip ? lawn : shade(lawn, 0.12)} />
          </g>
        );
      }) : null}
      {/* the sod in front rolled back like a rug: a fat roll at the pit's near lip */}
      {pit > 0.01 ? (
        <g>
          <path d={`M${x - holeRx - 40},${lipY} Q${x},${lipY + 16} ${x + holeRx + 40},${lipY}`} fill="none" stroke={INK} strokeWidth={62} strokeLinecap="round" />
          <path d={`M${x - holeRx - 40},${lipY} Q${x},${lipY + 16} ${x + holeRx + 40},${lipY}`} fill="none" stroke={MUD} strokeWidth={50} strokeLinecap="round" />
          <path d={`M${x - holeRx - 40},${lipY - 10} Q${x},${lipY + 6} ${x + holeRx + 40},${lipY - 10}`} fill="none" stroke={lawn} strokeWidth={26} strokeLinecap="round" />
          {Array.from({ length: 8 }, (_, i) => <path key={i} d={`M${x - holeRx + i * holeRx / 3.6},${lipY + 18} q4,16 -2,30`} fill="none" stroke="#c9a878" strokeWidth={3} />)}
        </g>
      ) : null}
    </g>
  );
};

// ------------------------------------------------------------------ the ground in section

export function septicGeo(x: number, y: number, w: number) {
  const H = w * 0.62, depth = 70;                       // the tank's top sits `depth` under grade
  const top = y + depth, bottom = top + H;
  return { top, bottom, H, left: x - w / 2, right: x + w / 2, risers: [x - w * 0.27, x + w * 0.27], inlet: top + H * 0.18, outlet: top + H * 0.24, baffle: x + w * 0.12 };
}

export type SepticSectionProps = {
  x: number; y: number; w: number; t: number; box: Rect;
  table?: number; level?: number; sway?: number; lift?: number; tilt?: number; squeeze?: number; shiver?: number;
  fill?: "packed" | "loose"; slump?: number; snap?: number; grass?: boolean; seed?: string; lids?: boolean; press?: number; waves?: number;
};

export const SepticSection: React.FC<SepticSectionProps> = ({ x, y, w, t, box, table = 160, level = 0.8, sway = 0, lift = 0, tilt = 0, squeeze = 0, shiver = 0, fill = "packed", slump = 0, snap = 0, grass = true, seed = "ss", lids = true, press = 0, waves = 0 }) => {
  const g = septicGeo(x, y, w), wall = Math.max(18, w * 0.05), hw = w / 2;
  const wy = y + table;                                  // the groundwater's surface
  const dig = { x0: x - hw - 90, x1: x + hw + 90, b0: x - hw - 30, b1: x + hw + 30 };
  const bed = g.bottom + 10;
  const loose = fill === "loose";
  const back = loose ? "#c7a26e" : "#5a3e2a";
  const sh = shiver * 3 * Math.sin(t * 2.3);
  const inner = { x: x - hw + wall, y: g.top + wall, w: w - wall * 2, h: g.H - wall * 2 };
  const liq = inner.y + inner.h * (1 - clamp01(level));
  const sl = sway * 10 * Math.sin(t / 9);
  const R = rng(seed);
  const crumbs = Array.from({ length: 26 }, () => ({ x: R(), y: R(), r: 6 + R() * 10, s: R() }));
  return (
    <g>
      {/* the native ground, the water table through it */}
      <Soil x={box.x} y={box.y} w={box.w} h={box.h} t={t} seed={`${seed}-soil`} grass={false} wet={0.25} />
      <g data-probe="skip">
        <rect x={box.x} y={wy} width={box.w} height={box.y + box.h - wy} fill={WATER} opacity={0.34} />
        <path d={`M${box.x},${wy} ${Array.from({ length: Math.ceil(box.w / 40) + 1 }, (_, i) => `L${box.x + i * 40},${wy + Math.sin(t / 8 + i) * 4}`).join(" ")}`} fill="none" stroke="#bfe6ff" strokeWidth={5} opacity={0.8} />
        {Array.from({ length: Math.round(box.w / 90) }, (_, i) => <circle key={i} cx={box.x + ((i * 90 + t * 0.7) % box.w)} cy={wy + 40 + ((i * 131) % Math.max(40, box.y + box.h - wy - 80))} r={4} fill="#e6f6ff" opacity={0.55} />)}
      </g>
      {/* the hole that was dug, filled back round the tank */}
      <path d={`M${dig.x0},${y} L${dig.x1},${y} L${dig.b1},${bed + 40} L${dig.b0},${bed + 40} Z`} fill={back} stroke={INK} strokeWidth={4} strokeDasharray={loose ? "0" : "14 10"} opacity={0.97} />
      <path d={specks(`${seed}-back`, 90, dig.x0 + 20, y + 10, dig.x1 - dig.x0 - 40, bed - y + 20)} fill="none" stroke={loose ? "#e3c79a" : "#3c2818"} strokeWidth={loose ? 9 : 6} strokeLinecap="round" opacity={0.7} />
      {loose && slump > 0.01 ? crumbs.map((c, i) => {
        // loose fill sliding down into the gap the tank leaves, swirling in the water
        const side = c.x < 0.5 ? -1 : 1, u = ((t / 50) + c.s) % 1;
        const cx = x + side * (hw + 18 + 50 * (1 - u) * c.y), cy = g.top - lift + (g.H + 40) * u;
        return <circle key={i} cx={cx + 8 * Math.sin(t / 5 + i)} cy={cy} r={c.r * clamp01(slump)} fill="#d8b98a" stroke={INK} strokeWidth={3} opacity={0.9 * clamp01(slump)} data-probe="skip" />;
      }) : null}
      {/* groundwater in the backfill too */}
      <path d={`M${dig.x0 + (dig.b0 - dig.x0) * ((wy - y) / (bed + 40 - y))},${wy} L${dig.x1 + (dig.b1 - dig.x1) * ((wy - y) / (bed + 40 - y))},${wy} L${dig.b1},${bed + 40} L${dig.b0},${bed + 40} Z`} fill={WATER} opacity={0.34} />
      {/* the groundwater pressing in on the walls and the floor: streaks of water drifting toward the tank */}
      {press > 0.01 ? (
        <g data-probe="skip">
          {Array.from({ length: 14 }, (_, i) => {
            const side = i % 2 ? 1 : -1, row = Math.floor(i / 2), u = ((t / 24) + row * 0.13) % 1;
            const yy = Math.max(wy + 30, g.top - lift) + ((g.bottom - Math.max(wy + 30, g.top - lift)) * (row + 0.5)) / 7;
            const x0 = x + side * (hw + 200 - 170 * u);
            return <line key={i} x1={x0} y1={yy} x2={x0 + side * 46} y2={yy} stroke="#dff2ff" strokeWidth={6} strokeLinecap="round" opacity={clamp01(press) * Math.sin(u * Math.PI)} />;
          })}
          {Array.from({ length: 5 }, (_, i) => { const u = ((t / 24) + i * 0.2) % 1, xx = x - hw + 40 + i * (w - 80) / 4; return <line key={`b${i}`} x1={xx} y1={bed + 140 - 90 * u} x2={xx} y2={bed + 186 - 90 * u} stroke="#dff2ff" strokeWidth={6} strokeLinecap="round" opacity={clamp01(press) * Math.sin(u * Math.PI)} />; })}
        </g>
      ) : null}
      {waves > 0.01 ? (
        <path d={`M${box.x},${wy} ${Array.from({ length: Math.ceil(box.w / 30) + 1 }, (_, i) => `L${box.x + i * 30},${wy + Math.sin(t / 4 + i * 0.7) * 9 * waves}`).join(" ")}`} fill="none" stroke="#e6f6ff" strokeWidth={6} opacity={0.9} data-probe="skip" />
      ) : null}
      {/* the gravel bed it was set on */}
      <rect x={x - hw - 40} y={bed} width={w + 80} height={40} rx={10} fill="#8f8a82" stroke={INK} strokeWidth={4} />
      <path d={specks(`${seed}-bed`, 50, x - hw - 30, bed + 6, w + 60, 28)} fill="none" stroke="#c9c2b6" strokeWidth={12} strokeLinecap="round" />
      {/* the gap that opens under it as it lifts, water pushing in from both sides */}
      {lift > 1 ? (
        <g data-probe="skip">
          <rect x={x - hw - 4} y={bed - lift} width={w + 8} height={lift + 2} fill="#2d6fae" opacity={0.85} />
          {Array.from({ length: 8 }, (_, i) => { const s = i % 2 ? 1 : -1, u = ((t / 16) + i / 8) % 1; return <line key={i} x1={x + s * (hw + 30 - u * hw * 0.9)} y1={bed - lift * (0.3 + 0.4 * ((i * 7) % 5) / 5)} x2={x + s * (hw + 30 - u * hw * 0.9 - 40)} y2={bed - lift * (0.3 + 0.4 * ((i * 7) % 5) / 5)} stroke="#e6f6ff" strokeWidth={5} strokeLinecap="round" opacity={clamp01(squeeze) * (1 - u)} />; })}
        </g>
      ) : null}
      {/* the inlet pipe from the house (left) and the outlet to the drainfield (right) */}
      {(() => {
        const iy = g.inlet - lift, oy = g.outlet - lift;
        const gap = 70 * clamp01(snap);
        return (
          <g>
            <line x1={box.x - 20} y1={g.inlet - 18} x2={x - hw - 6 - gap} y2={g.inlet + (snap > 0 ? 0 : -lift) } stroke={INK} strokeWidth={34} strokeLinecap="round" />
            <line x1={box.x - 20} y1={g.inlet - 18} x2={x - hw - 6 - gap} y2={g.inlet + (snap > 0 ? 0 : -lift)} stroke={PVC} strokeWidth={22} strokeLinecap="round" />
            {snap > 0.05 ? <path d={`M${x - hw - gap - 6},${g.inlet} q${gap * 0.5},${10} ${gap * 0.8},${30}`} fill="none" stroke="#8a6a3a" strokeWidth={12} strokeLinecap="round" opacity={clamp01(snap)} /> : null}
            <line x1={x + hw + 6} y1={oy} x2={box.x + box.w + 20} y2={g.outlet + 22} stroke={INK} strokeWidth={34} strokeLinecap="round" />
            <line x1={x + hw + 6} y1={oy} x2={box.x + box.w + 20} y2={g.outlet + 22} stroke={PVC} strokeWidth={22} strokeLinecap="round" />
            {snap > 0 ? null : <rect x={x - hw - 14} y={iy - 20} width={22} height={40} rx={4} fill={PVC} stroke={INK} strokeWidth={4} />}
          </g>
        );
      })()}
      {/* the tank */}
      <g transform={`translate(${sh} ${-lift}) rotate(${tilt} ${x} ${g.bottom})`}>
        <rect x={x - hw} y={g.top} width={w} height={g.H} rx={8} fill={CONC} stroke={INK} strokeWidth={6} />
        <path d={specks(`${seed}-wall`, 60, x - hw + 4, g.top + 4, w - 8, g.H - 8)} fill="none" stroke={CONC_D} strokeWidth={5} strokeLinecap="round" opacity={0.5} />
        {/* inside: empty air above, the contents below (scum, liquid, sludge) */}
        <rect x={inner.x} y={inner.y} width={inner.w} height={inner.h} fill="#4f4943" />
        <rect x={inner.x} y={inner.y} width={inner.w} height={inner.h} fill="none" stroke={shade(CONC, -0.35)} strokeWidth={4} />
        {level > 0.01 ? (
          <g>
            <path d={`M${inner.x},${liq + sl} Q${inner.x + inner.w / 2},${liq - sl * 0.4} ${inner.x + inner.w},${liq - sl} L${inner.x + inner.w},${inner.y + inner.h} L${inner.x},${inner.y + inner.h} Z`} fill="#7c7a45" />
            <path d={`M${inner.x},${liq + sl} Q${inner.x + inner.w / 2},${liq - sl * 0.4} ${inner.x + inner.w},${liq - sl}`} fill="none" stroke="#b4ad6a" strokeWidth={10} />
            <rect x={inner.x} y={inner.y + inner.h - inner.h * 0.16 * clamp01(level * 1.6)} width={inner.w} height={inner.h * 0.16 * clamp01(level * 1.6)} fill="#4d3b25" />
            {Array.from({ length: 6 }, (_, i) => <circle key={i} cx={inner.x + 30 + ((i * 97 + t * 0.6) % (inner.w - 60))} cy={liq + 30 + ((i * 41) % Math.max(20, inner.y + inner.h - liq - 60))} r={5} fill="#d6cf8a" opacity={0.55} />)}
          </g>
        ) : (
          <g>
            {/* bare concrete floor, a last puddle, drips off the lid */}
            <ellipse cx={x - w * 0.1} cy={inner.y + inner.h - 8} rx={inner.w * 0.3} ry={7} fill="#5c5a3a" />
            {[0, 1].map((i) => { const u = ((t / 22) + i * 0.5) % 1; return <circle key={i} cx={x - w * 0.27 + i * w * 0.54} cy={inner.y + 10 + u * (inner.h - 20)} r={6} fill="#b4ad6a" opacity={0.8} />; })}
          </g>
        )}
        {/* the baffle wall, open under its foot */}
        <rect x={g.baffle - wall / 2} y={inner.y} width={wall} height={inner.h * 0.72} fill={CONC} stroke={INK} strokeWidth={4} />
        {/* the inlet and outlet tees */}
        <rect x={inner.x + 6} y={g.inlet - 16} width={22} height={inner.h * 0.42} fill={PVC} stroke={INK} strokeWidth={4} />
        <rect x={inner.x + inner.w - 28} y={g.outlet - 16} width={22} height={inner.h * 0.46} fill={PVC} stroke={INK} strokeWidth={4} />
        {/* the two risers up to grade, their lids */}
        {lids ? g.risers.map((rx, i) => (
          <g key={i}>
            <rect x={rx - w * 0.09} y={y - 8} width={w * 0.18} height={g.top - y + 10} fill={shade(LID, -0.22)} stroke={INK} strokeWidth={5} />
            <rect x={rx - w * 0.11} y={y - 22} width={w * 0.22} height={18} rx={6} fill={LID} stroke={INK} strokeWidth={5} />
          </g>
        )) : null}
      </g>
      {/* the turf on top, cut at the section's edge */}
      {grass ? <g>
        <rect x={box.x} y={y - 6} width={box.w} height={22} fill={SOD} stroke={INK} strokeWidth={5} />
        {Array.from({ length: Math.round(box.w / 26) }, (_, i) => <path key={i} d={`M${box.x + 8 + i * 26},${y - 4} l-5,-16 M${box.x + 14 + i * 26},${y - 4} l4,-14`} stroke={shade(SOD, -0.25)} strokeWidth={4} strokeLinecap="round" />)}
      </g> : null}
    </g>
  );
};

// ------------------------------------------------------------------ the pump truck

export const PumpTruck: React.FC<{ x: number; y: number; s?: number; t: number; roll?: number; bounce?: number; hose?: { to: [number, number]; k?: number; suck?: number } }> = ({ x, y, s = 1, t, roll = 0, bounce = 0, hose }) => {
  const by = -6 * Math.sin(clamp01(bounce) * Math.PI * 3) * (1 - clamp01(bounce));
  const wheel = (wx: number) => (
    <g key={wx}>
      <circle cx={wx} cy={-58} r={58} fill="#25262c" stroke={INK} strokeWidth={6} />
      <circle cx={wx} cy={-58} r={30} fill="#9aa0a8" stroke={INK} strokeWidth={5} />
      <g transform={`rotate(${(roll / (2 * Math.PI * 58)) * 360} ${wx} -58)`}>
        {[0, 72, 144, 216, 288].map((a) => <circle key={a} cx={wx + 18 * Math.cos((a * Math.PI) / 180)} cy={-58 + 18 * Math.sin((a * Math.PI) / 180)} r={5} fill={INK} />)}
      </g>
    </g>
  );
  const TANKC = "#e8e4da", CAB = "#c8433a";
  const suck = clamp01(hose?.suck ?? 0);
  const rear: [number, number] = [x + 380 * s, y - 150 * s];
  return (
    <g>
      <g transform={`translate(${x} ${y}) scale(${s})`}>
        <ellipse cx={0} cy={0} rx={430} ry={22} fill={INK} opacity={0.25} />
        <g transform={`translate(0 ${by})`}>
          {/* the frame, the cab, the vacuum tank on the back */}
          <rect x={-400} y={-120} width={800} height={34} fill="#2f3440" stroke={INK} strokeWidth={5} />
          <path d="M-410,-120 L-410,-300 Q-410,-330 -380,-330 L-250,-330 L-200,-250 L-200,-120 Z" fill={CAB} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
          <path d="M-390,-310 L-270,-310 L-228,-250 L-390,-250 Z" fill="#9fd3ef" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
          <polygon points="-370,-305 -335,-305 -370,-255" fill="#ffffff" opacity={0.35} />
          <rect x={-420} y={-160} width={30} height={30} rx={6} fill="#ffe6a0" stroke={INK} strokeWidth={4} />
          <line x1={-300} y1={-210} x2={-240} y2={-210} stroke={INK} strokeWidth={6} />
          <rect x={-190} y={-310} width={570} height={190} rx={95} fill={TANKC} stroke={INK} strokeWidth={6} />
          <rect x={-190} y={-250} width={570} height={22} fill="#3f7d4a" />
          <rect x={-190} y={-310} width={570} height={190} rx={95} fill="none" stroke={INK} strokeWidth={6} />
          <path d="M-120,-292 L320,-292" stroke="#ffffff" strokeWidth={10} opacity={0.5} strokeLinecap="round" />
          {[-60, 120, 280].map((bx) => <rect key={bx} x={bx} y={-316} width={14} height={200} fill={shade(TANKC, -0.2)} stroke={INK} strokeWidth={3} />)}
          {/* the pump and its valve at the rear, where the hose leaves */}
          <rect x={340} y={-180} width={60} height={60} rx={8} fill="#59606e" stroke={INK} strokeWidth={5} />
          <circle cx={370} cy={-150} r={18} fill="#c9a24a" stroke={INK} strokeWidth={4} />
          {wheel(-310)}{wheel(170)}{wheel(290)}
        </g>
      </g>
      {hose ? (() => {
        const [hx, hy] = hose.to, k = clamp01(hose.k ?? 1);
        const ex = rear[0] + (hx - rear[0]) * k, ey = rear[1] + (hy - rear[1]) * k;
        const buck = suck * 18 * Math.sin(t / 2.2);
        const mx = (rear[0] + ex) / 2, my = Math.max(rear[1], ey) + 60 + buck;
        const d = `M${rear[0]},${rear[1]} Q${mx},${my} ${ex},${ey}`;
        return (
          <g fill="none" strokeLinecap="round">
            <path d={d} stroke={INK} strokeWidth={44} />
            <path d={d} stroke="#2f3440" strokeWidth={32} />
            <path d={d} stroke="#6b7280" strokeWidth={6} strokeDasharray="4 22" strokeDashoffset={-t * 3 * suck} />
          </g>
        );
      })() : null}
    </g>
  );
};

// ------------------------------------------------------------------ yard and porch things

export const PicnicTable: React.FC<{ x: number; y: number; s?: number; tilt?: number; k?: number }> = ({ x, y, s = 1, tilt = 0, k = 0 }) => {
  const WOOD = "#b07a48";
  return (
    <g transform={`translate(${x} ${y}) rotate(${tilt + k * -4}) scale(${s})`}>
      <ellipse cx={0} cy={6} rx={200} ry={20} fill={INK} opacity={0.22} />
      {[-1, 1].map((sd) => (
        <g key={sd}>
          <line x1={sd * 120} y1={-170} x2={sd * 170} y2={0} stroke={INK} strokeWidth={30} strokeLinecap="round" />
          <line x1={sd * 120} y1={-170} x2={sd * 170} y2={0} stroke={shade(WOOD, -0.15)} strokeWidth={18} strokeLinecap="round" />
          <line x1={sd * 120} y1={-170} x2={sd * 70} y2={0} stroke={INK} strokeWidth={30} strokeLinecap="round" />
          <line x1={sd * 120} y1={-170} x2={sd * 70} y2={0} stroke={shade(WOOD, -0.15)} strokeWidth={18} strokeLinecap="round" />
        </g>
      ))}
      <Block x={-230} y={-96} w={460} h={26} fill={shade(WOOD, -0.05)} sw={5} />
      <Block x={-200} y={-200} w={400} h={34} fill={WOOD} sw={5} shadow="bottom" />
      {[-100, 0, 100].map((bx) => <line key={bx} x1={bx} y1={-198} x2={bx} y2={-168} stroke={shade(WOOD, -0.3)} strokeWidth={4} />)}
    </g>
  );
};

export const GallonJug: React.FC<{ x: number; y: number; s?: number; t: number; slosh?: number }> = ({ x, y, s = 1, t, slosh = 0 }) => {
  const sw = slosh * 10 * Math.sin(t / 3);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-90,0 L-90,-200 Q-90,-240 -50,-260 L-30,-270 L-30,-310 L30,-310 L30,-270 L50,-260 Q90,-240 90,-200 L90,0 Z" fill="#eaf4fb" stroke={INK} strokeWidth={6} strokeLinejoin="round" opacity={0.95} />
      <path d={`M-84,${-210 + sw} Q0,${-216 - sw} 84,${-210 - sw} L84,-6 L-84,-6 Z`} fill="#9fd3ef" opacity={0.75} />
      <path d={`M-84,${-210 + sw} Q0,${-216 - sw} 84,${-210 - sw}`} fill="none" stroke="#e6f6ff" strokeWidth={6} />
      {/* the handle loop, the cap */}
      <path d="M40,-250 Q100,-260 96,-180 Q90,-150 60,-160" fill="none" stroke={INK} strokeWidth={20} strokeLinecap="round" />
      <path d="M40,-250 Q100,-260 96,-180 Q90,-150 60,-160" fill="none" stroke="#eaf4fb" strokeWidth={9} strokeLinecap="round" />
      <rect x={-36} y={-336} width={72} height={34} rx={8} fill="#3f8fd6" stroke={INK} strokeWidth={5} />
      <rect x={-56} y={-150} width={112} height={80} rx={8} fill="#ffffff" stroke={INK} strokeWidth={4} opacity={0.9} />
      <rect x={-40} y={-130} width={80} height={14} rx={4} fill="#3f8fd6" />
      <rect x={-40} y={-104} width={60} height={10} rx={4} fill="#b9c2cc" />
      <path d="M-70,-190 L-70,-30" stroke="#ffffff" strokeWidth={10} opacity={0.6} strokeLinecap="round" />
    </g>
  );
};

export const BathScale: React.FC<{ x: number; y: number; w?: number; k: number; text?: string; press?: number }> = ({ x, y, w = 420, k, text, press = 0 }) => {
  const h = w * 0.27, top = w * 0.22;
  const dy = clamp01(press) * 6;
  const a = -120 + 240 * clamp01(k);
  return (
    <g>
      <ellipse cx={x} cy={y + 4} rx={w * 0.55} ry={16} fill={INK} opacity={0.25} />
      {/* the deck, seen a little from above, the front face, the dial window */}
      <path d={`M${x - w / 2},${y - h} L${x + w / 2},${y - h} L${x + w / 2},${y} L${x - w / 2},${y} Z`} fill="#d7dde4" stroke={INK} strokeWidth={6} />
      <path d={`M${x - w / 2 + 30},${y - h - top + dy} L${x + w / 2 - 30},${y - h - top + dy} L${x + w / 2},${y - h + dy} L${x - w / 2},${y - h + dy} Z`} fill="#f2f4f7" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      {/* the dial on its face */}
      <rect x={x - w * 0.3} y={y - h + 10} width={w * 0.6} height={h - 20} rx={12} fill="#fbfaf2" stroke={INK} strokeWidth={5} />
      <g>
        <defs><clipPath id={`bs${Math.round(x)}`}><rect x={x - w * 0.3 + 4} y={y - h + 14} width={w * 0.6 - 8} height={h - 28} rx={10} /></clipPath></defs>
        <g clipPath={`url(#bs${Math.round(x)})`}>
          {Array.from({ length: 21 }, (_, i) => { const xx = x + (i - 10) * w * 0.05 - (clamp01(k) - 0.5) * w * 0.4; return <line key={i} x1={xx} y1={y - h + 14} x2={xx} y2={y - h + 14 + (i % 5 === 0 ? 30 : 16)} stroke={INK} strokeWidth={i % 5 === 0 ? 5 : 3} />; })}
        </g>
      </g>
      <line x1={x} y1={y - h + 10} x2={x} y2={y - 10} stroke="#d23a2e" strokeWidth={6} transform={`rotate(${a * 0.02} ${x} ${y - 10})`} />
      {text ? <g><rect x={x - w * 0.22} y={y - h + 18} width={w * 0.44} height={h - 36} rx={8} fill="#fbfaf2" opacity={0.92} /><Txt x={x} y={y - h / 2} size={Math.round(w * 0.125)} fill="#1d1a2b" weight={800}>{text}</Txt></g> : null}
    </g>
  );
};

export const septicColours = { CONC, LID, MUD, PVC, SOD, mixMud: (k: number) => mix(SOD, MUD, k) };

// ------------------------------------------------------------------ flung clods and gushing water (2026-12-31, v-20261231-92)

/**
 * Clods of sod and mud thrown up from round (x, y) on arcs, falling back under gravity and bouncing once: `p` 0..1 the
 * throw's progress (0 before it, done at 1), `n` clods, `spread` px sideways, `height` px of the arc's top, `s` size.
 */
export const Clods: React.FC<{ x: number; y: number; p: number; n?: number; spread?: number; height?: number; s?: number; lawn?: string; seed?: string }> = ({ x, y, p, n = 9, spread = 280, height = 220, s = 1, lawn = SOD, seed = "cl" }) => {
  if (p <= 0) return null;
  const R = rng(seed);
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const dir = (i % 2 ? 1 : -1) * (0.35 + 0.65 * R());
        const hh = height * (0.55 + 0.45 * R()), sz = (16 + 18 * R()) * s, spin = (R() - 0.5) * 540, delay = R() * 0.18;
        const jit = 18 * R(), flip = R() > 0.5;
        const u = clamp01((p - delay) / (1 - delay));
        if (u <= 0) return null;
        // the arc lands at u = 0.8, then a small bounce to 1
        const a = Math.min(1, u / 0.8), b = clamp01((u - 0.8) / 0.2);
        const cx = x + dir * spread * (a + 0.12 * b);
        const cy = y - hh * 4 * a * (1 - a) - hh * 0.12 * 4 * b * (1 - b) + jit;
        return (
          <g key={i} transform={`rotate(${spin * a} ${cx} ${cy})`}>
            {u >= 0.8 ? <ellipse cx={cx} cy={cy + sz * 0.5} rx={sz * 1.1} ry={sz * 0.25} fill={INK} opacity={0.2} /> : null}
            <rect x={cx - sz} y={cy - sz * 0.4} width={sz * 2} height={sz * 0.8} rx={sz * 0.3} fill={flip ? MUD : lawn} stroke={INK} strokeWidth={4} />
            <rect x={cx - sz} y={cy - sz * 0.4} width={sz * 2} height={sz * 0.26} rx={sz * 0.2} fill={flip ? lawn : shade(lawn, 0.12)} />
          </g>
        );
      })}
    </g>
  );
};

/**
 * Water gushing out of (x, y): `k` 0..1 how hard, jets on falling arcs that spread `spread` px to each side and land
 * `drop` px lower, foam where they land; `color` the water (muddy by default).
 */
export const Gush: React.FC<{ x: number; y: number; k: number; t: number; spread?: number; drop?: number; up?: number; color?: string; jets?: number }> = ({ x, y, k, t, spread = 120, drop = 40, up = 60, color = "#7f8f7a", jets = 6 }) => {
  const q = clamp01(k);
  if (q <= 0.01) return null;
  return (
    <g data-probe="skip">
      {Array.from({ length: jets }, (_, i) => {
        const sd = (i / (jets - 1)) * 2 - 1, wob = Math.sin(t / 3 + i * 1.7) * 6;
        const ex = x + sd * spread * q + wob, ey = y + drop, mx = x + sd * spread * 0.45 * q, my = y - up * q * (1 - 0.5 * Math.abs(sd));
        const d = `M${x + sd * 8},${y} Q${mx},${my} ${ex},${ey}`;
        return (
          <g key={i}>
            <path d={d} fill="none" stroke={INK} strokeWidth={14 * q + 4} strokeLinecap="round" opacity={0.5} />
            <path d={d} fill="none" stroke={color} strokeWidth={12 * q} strokeLinecap="round" />
            <path d={d} fill="none" stroke="#e6f6ff" strokeWidth={3} strokeLinecap="round" strokeDasharray="10 18" strokeDashoffset={-t * 6} opacity={0.8} />
            <ellipse cx={ex} cy={ey + 4} rx={18 * q + 6 * Math.sin(t / 2 + i)} ry={6 * q} fill="#e6f6ff" opacity={0.7} />
          </g>
        );
      })}
    </g>
  );
};

/**
 * Tyre ruts pressed into a wet lawn by a truck: two dark grooves from `from` to `to`, drawn on as `k` goes 0 → 1, water
 * glinting in them.
 */
export const Ruts: React.FC<{ from: [number, number]; to: [number, number]; k: number; t: number; gap?: number; width?: number }> = ({ from, to, k, t, gap = 120, width = 40 }) => {
  const q = clamp01(k);
  if (q <= 0.01) return null;
  const [fx, fy] = from, [tx, ty] = to;
  const ex = fx + (tx - fx) * q, ey = fy + (ty - fy) * q;
  const len = Math.hypot(tx - fx, ty - fy) || 1, nx = -(ty - fy) / len, ny = (tx - fx) / len;
  return (
    <g>
      {[-1, 1].map((s) => {
        const ox = nx * gap * 0.5 * s, oy = ny * gap * 0.5 * s;
        return (
          <g key={s}>
            <line x1={fx + ox} y1={fy + oy} x2={ex + ox} y2={ey + oy} stroke={INK} strokeWidth={width + 8} strokeLinecap="round" opacity={0.8} />
            <line x1={fx + ox} y1={fy + oy} x2={ex + ox} y2={ey + oy} stroke={MUD} strokeWidth={width} strokeLinecap="round" />
            <line x1={fx + ox} y1={fy + oy} x2={ex + ox} y2={ey + oy} stroke="#7f98a6" strokeWidth={width * 0.4} strokeLinecap="round" strokeDasharray="30 40" strokeDashoffset={-t * 0.6} opacity={0.85} />
          </g>
        );
      })}
    </g>
  );
};
