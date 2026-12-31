/**
 * Ice dams (How Your House Works, 2027-01-01, v-20270101-92: why water runs down a bedroom wall on a dry winter day).
 * Flat 2D, DAYLIGHT colours, a 1080 × 1920 frame drawn 200 px past each edge; light it with `Wash` / `Grade` after.
 *
 * Exports
 *   I / iceGeo     the points a beat needs: ceil (the ceiling line), floor, wall (x of the outside wall), win (the
 *                  bedroom window Rect), streak (x of the wet streak), bed {x, y, w}, eave (the roof edge's tip), ridge
 *                  (where the dam builds), roofAt(x) (the roof's top surface y at x), therm (the outdoor thermometer).
 *   IceRoom        { t, clear? 0..1 the ceiling and the side wall go clear on the attic and the roof above, streak?
 *                  0..1 the wet streak down the wall, soak? 0..1 the whole wall soaked, bubbles? 0..1 the paint swells,
 *                  sag? 0..1 a ceiling seam sags and drips (CeilingStain), puddle? 0..1, bed? px the bed is dragged left,
 *                  heat? 0..1 warmth rising into the attic, melt? 0..1 the blue melt layer under the roof's snow,
 *                  freeze? 0..1 melt turning white at the cold edge, drop? 0..1 one drop's way down the roof to the
 *                  overhang, dam? 0..1 the ice ridge, icicles? 0..1, pool? 0..1 water pooled behind the dam, backup?
 *                  0..1 it works under the shingles and drips into the attic, wallFlow? 0..1 it runs down inside the
 *                  wall, therm? 0..1 the outdoor thermometer's column (0 hides it), sun? 0..1, over? people }
 *                  the upstairs bedroom of a two-story house with its attic and roof above, in one set of coordinates.
 *   EaveClose      { t, drops? 0..1 drops arriving and freezing, ridge? 0..1 the ridge thickening, icicles? 0..1 }
 *                  the roof's edge, close: shingle tabs, the drip edge, the gutter, ice building.
 *   WallInside     { t, seep? 0..1 water under the shingles darkening the board, drip? 0..1 off a nail onto the
 *                  insulation, run? 0..1 the trickle down the back of the drywall } the inside of the wall, close.
 *   SnowyHouse     { t, drop? 0..1 one blue drop sliding from the upper roof to the eave, icicles? 0..1, glow? 0..1
 *                  the warm part of the roof glowing through the snow, garage? true an attached garage with bare
 *                  eaves, x?, s? } a two-story house in snow, front on, seen from the yard.
 *   IcicleStreet   { t, glow? 0..1, drip? 0..1, over? } a sunny street of snowy houses: icicles over the warm rooms,
 *                  bare eaves over the garages.
 *   GrandmaWindow  { t, sparkle? 0..1, drip? 0..1 a drip forming at an icicle's tip and falling, over? } a kitchen
 *                  window from inside, icicles past the glass, a teapot and a plant on the sill.
 *   iceOpen(k)     the cleared ceiling as a closed path, for a `Grade` hole.
 */
import React from "react";
import { Glow, INK, rng, shade } from "../kit";
import { Thermometer } from "./stakes";
import { CeilingStain, Drops, FloorWater, Steam } from "./effects";
import { Shaft, clamp01, mix } from "./light";
import type { Rect } from "./reveal";

const SNOW = "#f2f6fc", SNOW_SH = "#c9d6ea", ICE = "#e3f3ff", ICE_EDGE = "#7fb6e0", WATERC = "#3fa9f5", WARM = "#ff9a3c";
/** where the soaked part of the wall is centred (left of the wet corner) */
const WET = 760;
const WALLP = "#efe3cf", SHINGLE = "#6b6f7c", BOARD = "#c9a36b", INSUL = "#f0c6c0";

export const I = {
  ceil: 720,
  floor: 1460,
  wall: 900,
  win: { x: 330, y: 860, w: 280, h: 320 } as Rect,
  streak: 860,
  bed: { x: 150, y: 1460, w: 420 },
  eave: { x: 1110, y: 690 },
  ridge: 1010,
  therm: { x: 1040, y: 900 },
};
export const iceGeo = I;
/** the roof's top surface: from the ridge off the top left down to the eave's tip */
export const roofAt = (x: number): number => 200 + (x + 200) * ((I.eave.y - 200) / (I.eave.x + 200));
export const iceOpen = (k: number): string => `M-200,${-200} L${I.wall + 400 * k},-200 L${I.wall + 400 * k},${I.ceil} L-200,${I.ceil} Z`;

function cap(x0: number, x1: number, y: number, h: number, seed: string): string {
  const R = rng(seed), n = Math.max(3, Math.round((x1 - x0) / 60));
  let d = `M${x0 - 8},${y + 4}`;
  for (let i = 0; i <= n; i++) {
    const x = x0 + ((x1 - x0) * i) / n;
    d += ` Q${(x - (x1 - x0) / n / 2).toFixed(1)},${(y - h * (0.7 + 0.5 * R())).toFixed(1)} ${x.toFixed(1)},${(y - h * (0.4 + 0.3 * R())).toFixed(1)}`;
  }
  return d + ` L${x1 + 8},${y + 6} Q${(x0 + x1) / 2},${y + 10} ${x0 - 8},${y + 4} Z`;
}

/** a row of icicles hanging from y between x0 and x1, grown to k */
export const Icicles: React.FC<{ x0: number; x1: number; y: number; k: number; t: number; seed?: string; len?: number; drip?: number }> = ({ x0, x1, y, k, t, seed = "icl", len = 120, drip = 0 }) => {
  if (k <= 0) return null;
  const R = rng(seed), n = Math.max(3, Math.round((x1 - x0) / 36));
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const x = x0 + ((x1 - x0) * (i + 0.5)) / n, l = len * (0.35 + 0.65 * R()) * clamp01(k), w = 10 + R() * 10;
        const ph = R() * 60;
        const dy = ((t + ph) * 3) % 140;
        return (
          <g key={i}>
            <path d={`M${x - w},${y} Q${x - w * 0.3},${y + l * 0.6} ${x},${y + l} Q${x + w * 0.3},${y + l * 0.6} ${x + w},${y} Z`} fill={ICE} stroke={ICE_EDGE} strokeWidth={3} />
            <path d={`M${x - w * 0.4},${y + 6} L${x - w * 0.1},${y + l * 0.7}`} stroke="#ffffff" strokeWidth={3} opacity={0.8} />
            {drip > 0 && i % 3 === 0 ? <ellipse cx={x} cy={y + l + dy} rx={4} ry={7} fill={WATERC} opacity={drip * (1 - dy / 140)} /> : null}
          </g>
        );
      })}
    </g>
  );
};

/** The wet streak on a painted wall, from (`x`, `y0`) down to `y1`: a dark soaked fan that widens as it goes, a gloss
 * on it, three rivulets with beads of water running down them (from frame 0: it is already happening). `k` 0..1 how
 * soaked (the fan's width and darkness). */
export const WetStreak: React.FC<{ x: number; y0: number; y1: number; t: number; k: number; w?: number }> = ({ x, y0, y1, t, k, w = 150 }) => {
  if (k <= 0 || y1 <= y0 + 4) return null;
  const q = clamp01(k), L = y1 - y0, hw = (w / 2) * (0.55 + 0.45 * q);
  const edge = (u: number, side: number) => x + side * hw * (0.35 + 0.65 * Math.sqrt(u)) + side * 10 * Math.sin(u * 9 + side);
  let d = `M${x - hw * 0.3},${y0}`;
  for (let i = 1; i <= 12; i++) { const u = i / 12; d += ` L${edge(u, -1).toFixed(1)},${(y0 + L * u).toFixed(1)}`; }
  for (let i = 12; i >= 0; i--) { const u = i / 12; d += ` L${edge(u, 1).toFixed(1)},${(y0 + L * u).toFixed(1)}`; }
  d += " Z";
  const riv = [-0.45, 0.05, 0.5];
  return (
    <g data-probe="skip">
      <path d={d} fill="#7a6648" opacity={0.35 + 0.3 * q} />
      <path d={d} fill="none" stroke="#5e4c34" strokeWidth={4} opacity={0.35 + 0.3 * q} />
      <path d={`M${x - hw * 0.15},${y0 + 20} Q${x - hw * 0.35},${y0 + L * 0.5} ${x - hw * 0.25},${y1 - 20}`} stroke="#ffffff" strokeWidth={7} opacity={0.35} fill="none" strokeLinecap="round" />
      {riv.map((o, i) => {
        const rx = (u: number) => x + o * hw * (0.4 + 0.6 * u) + 6 * Math.sin(u * 12 + i * 2);
        let rp = `M${rx(0)},${y0}`;
        for (let j = 1; j <= 10; j++) { const u = j / 10; rp += ` L${rx(u).toFixed(1)},${(y0 + L * u).toFixed(1)}`; }
        return (
          <g key={i}>
            <path d={rp} stroke={WATERC} strokeWidth={8} fill="none" strokeLinecap="round" opacity={0.85} />
            <path d={rp} stroke="#d6efff" strokeWidth={3} fill="none" strokeLinecap="round" opacity={0.8} strokeDasharray="18 40" strokeDashoffset={-t * 9 - i * 17} />
            {[0, 1].map((b) => { const u = (((t + i * 11 + b * 23) * 0.018) % 1); return <ellipse key={b} cx={rx(u)} cy={y0 + L * u} rx={9} ry={13} fill={WATERC} stroke={INK} strokeWidth={2.5} />; })}
          </g>
        );
      })}
    </g>
  );
};

/** Paint blistering off a wet wall: domes of paint swelling between `x0`..`x1`, `y0`..`y1` as `k` goes 0 → 1, each
 * lit from the top and shadowed under, a few weeping a drop. */
export const Blisters: React.FC<{ x0: number; x1: number; y0: number; y1: number; k: number; t: number; seed?: string; n?: number }> = ({ x0, x1, y0, y1, k, t, seed = "blister", n = 14 }) => {
  if (k <= 0) return null;
  const R = rng(seed);
  return (
    <g data-probe="skip">
      {Array.from({ length: n }, (_, i) => {
        const bx = x0 + (x1 - x0) * R(), by = y0 + (y1 - y0) * R(), sz = 16 + 20 * R(), dl = R() * 0.5;
        const g = clamp01((k - dl) / 0.45);
        if (g <= 0) return null;
        const r = sz * (0.3 + 0.7 * g) * (1 + 0.04 * Math.sin(t / 6 + i));
        return (
          <g key={i}>
            <ellipse cx={bx + 4} cy={by + r * 0.55} rx={r * 1.05} ry={r * 0.35} fill="#5e4c34" opacity={0.35} />
            <ellipse cx={bx} cy={by} rx={r} ry={r * 0.78} fill="#dccaa8" stroke="#6b5a40" strokeWidth={3} />
            <path d={`M${bx - r * 0.55},${by - r * 0.2} Q${bx - r * 0.1},${by - r * 0.75} ${bx + r * 0.4},${by - r * 0.35}`} stroke="#ffffff" strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.9} />
            {i % 3 === 0 && g > 0.6 ? <ellipse cx={bx + r * 0.2} cy={by + r * 0.8 + ((t * 2 + i * 7) % 60)} rx={6} ry={9} fill={WATERC} opacity={1 - ((t * 2 + i * 7) % 60) / 60} /> : null}
          </g>
        );
      })}
    </g>
  );
};

// ------------------------------------------------------------------ the bedroom with its attic and roof above

export type IceRoomProps = {
  t: number; clear?: number; streak?: number; soak?: number; bubbles?: number; sag?: number; puddle?: number; bed?: number;
  heat?: number; melt?: number; freeze?: number; drop?: number; dam?: number; icicles?: number; pool?: number;
  backup?: number; wallFlow?: number; therm?: number; sun?: number; over?: React.ReactNode;
  /** 0..1 the one drop turning to ice where it stops (white) */
  dropIce?: number;
  /** 0..1 warm air leaking up round the ceiling light's box (shows once the ceiling is clear) */
  leak?: number;
};

export const IceRoom: React.FC<IceRoomProps> = ({ t, clear = 0, streak = 0, soak = 0, bubbles = 0, sag = 0, puddle = 0, bed = 0, heat = 0, melt = 0, freeze = 0, drop = 0, dam = 0, icicles = 0, pool = 0, backup = 0, wallFlow = 0, therm = 0, sun = 1, over, dropIce = 0, leak = 0 }) => {
  const C = I.ceil, Fl = I.floor, Wx = I.wall;
  const ry = (x: number) => roofAt(x);
  const snowT = 72;
  const roofPoly = `M-260,${ry(-260)} L${I.eave.x},${I.eave.y} L${I.eave.x},${I.eave.y + 30} L-260,${ry(-260) + 30} Z`;
  const snowTop = (x: number) => ry(x) - snowT - (x > Wx - 60 ? 0 : melt * 10);
  let snowPath = `M-260,${ry(-260)}`;
  for (let x = -260; x <= I.eave.x - 20; x += 40) snowPath += ` L${x},${snowTop(x).toFixed(1)}`;
  snowPath += ` L${I.eave.x - 20},${ry(I.eave.x - 20)} Z`;
  const damX = I.ridge, damY = ry(damX);
  const dropX = -40 + (I.ridge - 30 + 40) * clamp01(drop), dropY = ry(dropX) - 10;
  const streakH = (Fl - C) * clamp01(streak);
  return (
    <g>
      {/* outside: sky, sun, snowy yard (seen through the window and past the wall) */}
      <rect x={-200} y={-200} width={1480} height={2320} fill="#a9cdf0" />
      <Glow x={1150} y={200} r={220} color="#fff6c8" o={0.8 * sun} />
      <rect x={Wx} y={1180} width={600} height={900} fill={SNOW} />
      {/* the attic: rafters, roof boards, shingles, snow; insulation over the ceiling */}
      <path d={`M-260,${ry(-260) + 30} L${Wx},${ry(Wx) + 30} L${Wx},${C} L-260,${C} Z`} fill="#4a3c34" />
      {Array.from({ length: 9 }, (_, i) => { const x = -160 + i * 130; return <rect key={i} x={x} y={ry(x) + 28} width={26} height={C - ry(x) - 28} fill="#8a6a46" stroke={INK} strokeWidth={4} />; })}
      <rect x={-260} y={C - 70} width={Wx + 260} height={70} fill={INSUL} stroke={INK} strokeWidth={4} />
      {Array.from({ length: 22 }, (_, i) => <path key={i} d={`M${-240 + i * 52},${C - 70} q26,-16 52,0`} stroke={shade(INSUL, -0.15)} strokeWidth={4} fill="none" />)}
      {heat > 0 ? <g opacity={clamp01(heat)}>
        {Array.from({ length: 7 }, (_, i) => {
          const x = -80 + i * 140, ph = (t * 2 + i * 30) % 120;
          return <path key={i} d={`M${x},${C - 70 - ph * 2} q20,-30 0,-60 q-20,-30 0,-60`} stroke={WARM} strokeWidth={10} fill="none" strokeLinecap="round" opacity={0.7 * (1 - ph / 120)} />;
        })}
        <path d={`M-260,${ry(-260) + 30} L${Wx},${ry(Wx) + 30} L${Wx},${ry(Wx) + 90} L-260,${ry(-260) + 90} Z`} fill={WARM} opacity={0.25 * heat} />
        <Glow x={Wx - 260} y={C - 120} r={420} ry={220} color={WARM} o={0.55 * heat} />
        {[-60, 220, 520, 780].map((x, i) => <Steam key={i} x={x} y={C - 80} t={t + i * 20} h={C - 80 - ry(x) - 30} k={heat} wind={4} color="#ffc27a" s={1.4} />)}
      </g> : null}
      {/* the ceiling light's electrical box poking up through the insulation, warm air leaking round its gap */}
      {clear > 0.3 ? <g opacity={clamp01((clear - 0.3) * 2)}>
        <rect x={270} y={C - 116} width={64} height={50} rx={6} fill="#8a8f99" stroke={INK} strokeWidth={4} />
        <path d={`M302,${C - 116} q-10,-30 6,-60`} stroke="#3b3f52" strokeWidth={6} fill="none" />
      </g> : null}
      {leak > 0 ? <g>
        <Glow x={302} y={C - 110} r={90} color={WARM} o={0.8 * leak} />
        <Steam x={302} y={C - 116} t={t} h={C - 116 - ry(302) - 30} k={leak} wind={2} color="#ffb05a" s={1.8} />
      </g> : null}
      {/* the outside wall in section and the overhang past it */}
      <rect x={Wx} y={ry(Wx) + 30} width={40} height={Fl - ry(Wx) - 30} fill="#d8c8a8" stroke={INK} strokeWidth={5} />
      {wallFlow > 0 ? <path d={`M${Wx + 20},${C - 40} L${Wx + 20},${C - 40 + (Fl - C + 40) * clamp01(wallFlow)}`} stroke={WATERC} strokeWidth={10} strokeLinecap="round" strokeDasharray="30 14" strokeDashoffset={-t * 6} /> : null}
      <path d={roofPoly} fill={BOARD} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      {heat > 0 ? <path d={`M-260,${ry(-260)} L${Wx},${ry(Wx)} L${Wx},${ry(Wx) + 30} L-260,${ry(-260) + 30} Z`} fill={WARM} opacity={0.45 * heat} /> : null}
      <path d={`M-260,${ry(-260) - 14} L${I.eave.x + 10},${I.eave.y - 14} L${I.eave.x + 10},${I.eave.y} L-260,${ry(-260)} Z`} fill={SHINGLE} stroke={INK} strokeWidth={4} />
      {Array.from({ length: 30 }, (_, i) => { const x = -240 + i * 46; return <line key={i} x1={x} y1={ry(x) - 14} x2={x + 4} y2={ry(x)} stroke={shade(SHINGLE, -0.25)} strokeWidth={3} />; })}
      <path d={snowPath} fill={SNOW} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      {melt > 0 ? (() => {
        const band = 8 + 16 * clamp01(melt), xe = Wx - 20;
        return <g opacity={clamp01(melt * 2)}>
          <path d={`M-260,${ry(-260) - 14} L${xe},${ry(xe) - 14} L${xe},${ry(xe) - 14 - band} L-260,${ry(-260) - 14 - band} Z`} fill={WATERC} stroke={INK} strokeWidth={3} />
          <path d={`M-260,${ry(-260) - 18 - band * 0.5} L${xe},${ry(xe) - 18 - band * 0.5}`} stroke="#d6efff" strokeWidth={4} strokeDasharray="26 44" strokeDashoffset={-t * 4} />
          {Array.from({ length: 6 }, (_, i) => { const u = ((t * 0.006 + i / 6) % 1), x = -200 + (xe + 200) * u; return <ellipse key={i} cx={x} cy={ry(x) - 14 - band * 0.5} rx={band * 0.6 + 4} ry={band * 0.45 + 3} fill="#7fd0ff" stroke={INK} strokeWidth={2} />; })}
        </g>;
      })() : null}
      {freeze > 0 ? <path d={`M${Wx - 20},${ry(Wx - 20) - 14} L${damX + 40},${ry(damX + 40) - 14} L${damX + 40},${ry(damX + 40) - 14 - 18 * freeze} L${Wx - 20},${ry(Wx - 20) - 14 - 12 * freeze} Z`} fill={ICE} stroke={ICE_EDGE} strokeWidth={3} opacity={clamp01(freeze * 2)} /> : null}
      {/* the dam, the water pooled behind it, the backup under the shingles */}
      {pool > 0 ? (() => {
        // the pond lies level behind the ridge: flat on top, the roof's slope under it
        const lvl = damY - 14 - 100 * clamp01(pool), slope = (I.eave.y - 200) / (I.eave.x + 200);
        const x0 = damX - (damY - 14 - lvl) / slope;
        return <g>
          <path d={`M${x0},${lvl} L${damX + 10},${lvl} L${damX + 10},${damY - 14} L${x0},${ry(x0) - 14} Z`} fill={WATERC} stroke={INK} strokeWidth={4} opacity={0.92} />
          <path d={`M${x0 + 20},${lvl + 6} L${damX - 10},${lvl + 6}`} stroke="#d6efff" strokeWidth={5} strokeDasharray="40 24" strokeDashoffset={-t * 2} />
        </g>;
      })() : null}
      {dam > 0 ? <path d={`M${damX - 30},${damY - 14} Q${damX + 30},${damY - 20 - 70 * dam} ${damX + 110},${ry(damX + 110) - 16} L${I.eave.x + 10},${I.eave.y} L${damX - 30},${damY} Z`} fill={ICE} stroke={ICE_EDGE} strokeWidth={4} /> : null}
      <Icicles x0={I.eave.x - 120} x1={I.eave.x + 6} y={I.eave.y + 4} k={icicles} t={t} seed="room-icl" len={170} drip={sun * 0.8} />
      {backup > 0 ? (() => {
        // up under the shingles from the pond's upslope edge toward the attic, a bright head leading, dripping through
        const slope = (I.eave.y - 200) / (I.eave.x + 200), x0 = damX - 100 / slope, hx = x0 - 260 * clamp01(backup);
        return <g>
          <path d={`M${hx},${ry(hx) - 4} L${x0 + 20},${ry(x0 + 20) - 4}`} stroke={WATERC} strokeWidth={14} strokeLinecap="round" />
          <path d={`M${hx},${ry(hx) - 6} L${x0},${ry(x0) - 6}`} stroke="#d6efff" strokeWidth={4} strokeDasharray="18 26" strokeDashoffset={t * 3} />
          <circle cx={hx} cy={ry(hx) - 4} r={12 + 3 * Math.sin(t / 3)} fill={WATERC} stroke={INK} strokeWidth={3} />
          {hx < Wx - 20 ? <Drops x={hx + 20} y0={ry(hx + 20) + 34} y1={C - 70} t={t} period={20} k={1} r={9} ring={44} /> : null}
        </g>;
      })() : null}
      {drop > 0 && drop < 1 ? <g>
        <ellipse cx={dropX} cy={dropY - 4} rx={17} ry={21} fill={mix(WATERC, "#ffffff", clamp01(dropIce))} stroke={dropIce > 0.5 ? ICE_EDGE : INK} strokeWidth={4} />
        <circle cx={dropX - 5} cy={dropY - 11} r={5} fill="#ffffff" />
      </g> : null}
      {therm > 0 ? <g>
        <rect x={I.therm.x - 6} y={ry(I.therm.x) + 30} width={54} height={Fl + 200 - ry(I.therm.x)} fill="#e9e1d0" stroke={INK} strokeWidth={5} />
        <Thermometer x={I.therm.x} y={I.therm.y} h={170} k={therm} snow={0} t={t} />
      </g> : null}
      {/* the bedroom: ceiling (clears), back wall, window, streak, bed, floor */}
      <rect x={-200} y={C} width={Wx + 200} height={Fl - C} fill={mix(WALLP, "#b9a58a", soak * 0.6)} />
      {Array.from({ length: 12 }, (_, i) => <line key={i} x1={-200 + i * 100} y1={C} x2={-200 + i * 100} y2={Fl} stroke={shade(WALLP, -0.05)} strokeWidth={3} />)}
      <rect x={-200} y={C} width={Wx + 200} height={24} fill="#fbf6ec" stroke={INK} strokeWidth={4} />
      <g>
        <rect x={I.win.x} y={I.win.y} width={I.win.w} height={I.win.h} fill="#bfe0ff" stroke={INK} strokeWidth={6} />
        <rect x={I.win.x} y={I.win.y + I.win.h * 0.62} width={I.win.w} height={I.win.h * 0.38} fill={SNOW} />
        {[0, 1, 2].map((i) => <path key={i} d={`M${I.win.x + 30 + i * 90},${I.win.y + I.win.h * 0.62} l40,-60 l40,60 Z`} fill="#6b8f7a" stroke={INK} strokeWidth={3} />)}
        <Icicles x0={I.win.x + 10} x1={I.win.x + I.win.w - 10} y={I.win.y + 4} k={icicles > 0 ? 1 : 0.6} t={t} seed="win-icl" len={70} drip={sun * 0.6} />
        <line x1={I.win.x + I.win.w / 2} y1={I.win.y} x2={I.win.x + I.win.w / 2} y2={I.win.y + I.win.h} stroke="#fbf6ec" strokeWidth={12} />
        <line x1={I.win.x} y1={I.win.y + I.win.h / 2} x2={I.win.x + I.win.w} y2={I.win.y + I.win.h / 2} stroke="#fbf6ec" strokeWidth={12} />
        <rect x={I.win.x - 20} y={I.win.y + I.win.h} width={I.win.w + 40} height={24} fill="#fbf6ec" stroke={INK} strokeWidth={5} />
      </g>
      {/* the sun in the window's sky, curtains either side swaying a hair, a framed picture, a baseboard */}
      <Glow x={I.win.x + I.win.w * 0.75} y={I.win.y + 70} r={70} color="#fffbe0" o={0.9 * sun} />
      <circle cx={I.win.x + I.win.w * 0.75} cy={I.win.y + 70} r={24} fill="#fff6c0" opacity={sun} />
      {[-1, 1].map((d) => {
        const x = d < 0 ? I.win.x - 70 : I.win.x + I.win.w + 10, sw = 6 * Math.sin(t / 40 + d);
        return <path key={d} d={`M${x},${I.win.y - 30} L${x + 60},${I.win.y - 30} Q${x + 70 + sw},${I.win.y + 200} ${x + 64 + sw * 1.5},${I.win.y + I.win.h + 40} L${x - 4 + sw * 1.5},${I.win.y + I.win.h + 40} Q${x - 10 + sw},${I.win.y + 200} ${x},${I.win.y - 30} Z`} fill="#e9a3a0" stroke={INK} strokeWidth={4} />;
      })}
      <rect x={I.win.x - 90} y={I.win.y - 44} width={I.win.w + 180} height={14} rx={7} fill="#8a5a3a" stroke={INK} strokeWidth={4} />
      <rect x={-120} y={900} width={170} height={130} fill="#f6efe0" stroke={INK} strokeWidth={6} />
      <path d="M-104,1014 L-40,950 L0,990 L20,970 L36,1014 Z" fill="#7fae8a" />
      <circle cx={8} cy={930} r={14} fill="#f5c542" />
      <rect x={-200} y={Fl - 30} width={Wx + 200} height={30} fill="#fbf6ec" stroke={INK} strokeWidth={4} />
      {/* sunlight on the floor */}
      <path d={`M${I.win.x},${I.win.y + I.win.h} L${I.win.x + I.win.w},${I.win.y + I.win.h} L${I.win.x + I.win.w - 120},${Fl + 300} L${I.win.x - 260},${Fl + 300} Z`} fill="#fff4c8" opacity={0.25 * sun} />
      <Shaft from={[[I.win.x, I.win.y], [I.win.x + I.win.w, I.win.y + I.win.h]]} to={[[I.bed.x - 40, Fl - 160], [I.win.x + 60, Fl + 320]]} color="#fff1b8" o={0.8 * sun} />
      {/* the wet streak from the ceiling corner, down past the sill */}
      {streak > 0 ? <WetStreak x={I.streak} y0={C + 20} y1={C + 20 + streakH} t={t} k={streak} /> : null}
      {soak > 0 ? <path d={`M${WET - 200 * soak},${C + 20} Q${WET - 260 * soak},${(C + Fl) / 2} ${WET - 160 * soak},${Fl} L${Wx},${Fl} L${Wx},${C + 20} Z`} fill="#7d6a50" opacity={0.35 * soak} /> : null}
      {soak > 0 ? Array.from({ length: 6 }, (_, i) => <path key={i} d={`M${WET - 140 + i * 70},${C + 30} L${WET - 140 + i * 70 + 4 * Math.sin(t / 5 + i)},${C + 30 + (Fl - C - 40) * clamp01(soak * 1.2 - i * 0.05)}`} stroke={WATERC} strokeWidth={5} opacity={0.7} strokeDasharray="22 14" strokeDashoffset={-t * 6} />) : null}
      {bubbles > 0 ? <Blisters x0={I.win.x + I.win.w + 50} x1={I.streak + 20} y0={C + 80} y1={Fl - 140} k={bubbles} t={t} n={11} /> : null}
      {sag > 0 ? <CeilingStain x={WET - 60} y={C + 24} w={260} k={sag} t={t} floor={Fl} /> : null}
      {/* the bed */}
      <g transform={`translate(${-bed} 0)`}>
        <rect x={I.bed.x} y={Fl - 300} width={30} height={300} fill="#8a5a3a" stroke={INK} strokeWidth={5} />
        <rect x={I.bed.x} y={Fl - 150} width={I.bed.w} height={90} rx={12} fill="#f4f0e6" stroke={INK} strokeWidth={5} />
        <rect x={I.bed.x + 40} y={Fl - 200} width={130} height={56} rx={22} fill="#ffffff" stroke={INK} strokeWidth={5} />
        <path d={`M${I.bed.x + 150},${Fl - 156} L${I.bed.x + I.bed.w},${Fl - 156} L${I.bed.x + I.bed.w + 10},${Fl - 40} L${I.bed.x + 170},${Fl - 40} Z`} fill="#5a8fd0" stroke={INK} strokeWidth={5} />
        <rect x={I.bed.x + I.bed.w - 30} y={Fl - 200} width={30} height={200} fill="#8a5a3a" stroke={INK} strokeWidth={5} />
      </g>
      {/* a nightstand with a lamp by the bed */}
      <g transform={`translate(${-bed * 0.2} 0)`}>
        <rect x={I.bed.x + I.bed.w + 20} y={Fl - 130} width={100} height={130} rx={8} fill="#a8754a" stroke={INK} strokeWidth={5} />
        <line x1={I.bed.x + I.bed.w + 30} y1={Fl - 70} x2={I.bed.x + I.bed.w + 110} y2={Fl - 70} stroke={INK} strokeWidth={4} />
        <rect x={I.bed.x + I.bed.w + 62} y={Fl - 190} width={16} height={60} fill="#6b6f7c" stroke={INK} strokeWidth={4} />
        <path d={`M${I.bed.x + I.bed.w + 36},${Fl - 190} L${I.bed.x + I.bed.w + 50},${Fl - 250} L${I.bed.x + I.bed.w + 90},${Fl - 250} L${I.bed.x + I.bed.w + 104},${Fl - 190} Z`} fill="#f4e3b8" stroke={INK} strokeWidth={4} />
      </g>
      {/* the floor running to the viewer */}
      <rect x={-200} y={Fl} width={Wx + 240} height={660} fill="#c48f5a" stroke={INK} strokeWidth={5} />
      {Array.from({ length: 10 }, (_, i) => <line key={i} x1={-200} y1={Fl + 30 + i * 60} x2={Wx + 40} y2={Fl + 30 + i * 60} stroke={shade("#c48f5a", -0.15)} strokeWidth={3} />)}
      <rect x={-140} y={Fl + 140} width={520} height={200} rx={20} fill="#c2524a" opacity={0.85} stroke={INK} strokeWidth={4} />
      <path d={`M${I.bed.x + 20},${Fl - 156} L${I.win.x + I.win.w - 20},${Fl - 156} L${I.win.x + I.win.w - 140},${Fl + 330} L${I.bed.x - 160},${Fl + 330} Z`} fill="#fff7d6" opacity={0.3 * sun} />
      {puddle > 0 ? <FloorWater x={I.streak - 60} y={Fl + 60} rx={200} ry={36} k={puddle} t={t} seed="room-pud" /> : null}
      {streak > 0.8 ? <Drops x={I.streak + 10} y0={I.win.y + I.win.h + 24} y1={Fl + 50} t={t} period={20} k={1} r={8} ring={40} /> : null}
      {/* the side wall (outside the house past the outer wall) hides the outside until clear */}
      <rect x={Wx + 40} y={-200} width={500} height={Fl + 900} fill="#e3d6bf" opacity={1 - clamp01(clear)} />
      {/* the ceiling: solid until it clears on the attic */}
      <path d={`M-260,-200 L${Wx + 40},-200 L${Wx + 40},${C} L-260,${C} Z`} fill="#f6f0e4" opacity={1 - clamp01(clear)} />
      {clear < 1 ? <g opacity={1 - clamp01(clear)}>
        <ellipse cx={300} cy={C - 30} rx={80} ry={24} fill="#fffbe9" stroke={INK} strokeWidth={4} />
        <line x1={-260} y1={C - 4} x2={Wx + 40} y2={C - 4} stroke={INK} strokeWidth={5} />
      </g> : null}
      {over}
    </g>
  );
};

// ------------------------------------------------------------------ the roof's edge, close

export const EaveClose: React.FC<{ t: number; drops?: number; ridge?: number; icicles?: number }> = ({ t, drops = 0, ridge = 0, icicles = 0 }) => {
  const y = (x: number) => 700 + x * 0.36;
  const edge = 860;
  return (
    <g>
      <rect x={-200} y={-200} width={1480} height={2320} fill="#a9cdf0" />
      <Glow x={200} y={200} r={260} color="#fff6c8" o={0.7} />
      {/* the house under the edge: the outside wall's siding, a warm upstairs window, the soffit to the fascia */}
      <rect x={-260} y={y(-260) + 100} width={edge - 160 + 260} height={1900} fill="#9db7cf" stroke={INK} strokeWidth={6} />
      {Array.from({ length: 30 }, (_, i) => <line key={i} x1={-260} y1={y(-260) + 140 + i * 56} x2={edge - 160} y2={y(-260) + 140 + i * 56} stroke={shade("#9db7cf", -0.1)} strokeWidth={4} />)}
      <rect x={60} y={y(edge) + 300} width={300} height={360} fill="#ffe3a3" stroke={INK} strokeWidth={7} />
      <line x1={210} y1={y(edge) + 300} x2={210} y2={y(edge) + 660} stroke="#fbf6ec" strokeWidth={12} />
      <path d={`M${edge - 160},${y(edge) + 140} L${edge},${y(edge) + 140} L${edge},${y(edge) + 162} L${edge - 160},${y(edge) + 162} Z`} fill="#e9e1d0" stroke={INK} strokeWidth={5} />
      {/* the shingles in close, tab by tab, the board under them, snow on top */}
      <path d={`M-260,${y(-260) + 60} L${edge},${y(edge) + 60} L${edge},${y(edge) + 140} L-260,${y(-260) + 140} Z`} fill={BOARD} stroke={INK} strokeWidth={6} />
      {Array.from({ length: 10 }, (_, i) => {
        const x = -240 + i * 120;
        return <path key={i} d={`M${x},${y(x)} L${x + 116},${y(x + 116)} L${x + 116},${y(x + 116) + 60} L${x},${y(x) + 60} Z`} fill={i % 2 ? SHINGLE : shade(SHINGLE, 0.08)} stroke={INK} strokeWidth={4} />;
      })}
      <path d={`M${edge},${y(edge) - 6} L${edge + 30},${y(edge) + 150} L${edge + 10},${y(edge) + 150} L${edge - 6},${y(edge) + 60} Z`} fill="#9aa0aa" stroke={INK} strokeWidth={4} />
      <path d={`M${edge - 10},${y(edge) + 150} L${edge + 160},${y(edge) + 150} L${edge + 150},${y(edge) + 240} L${edge},${y(edge) + 240} Z`} fill="#c9ccd3" stroke={INK} strokeWidth={5} />
      <path d={`M-260,${y(-260) - 6} L${edge - 200},${y(edge - 200) - 6} L${edge - 200},${y(edge - 200) - 90} L-260,${y(-260) - 110} Z`} fill={SNOW} stroke={INK} strokeWidth={5} />
      {/* the ridge of ice building on the edge */}
      {ridge > 0 ? <path d={`M${edge - 260},${y(edge - 260)} Q${edge - 100},${y(edge - 100) - 230 * ridge} ${edge + 20},${y(edge) - 10} L${edge + 30},${y(edge) + 60} L${edge - 260},${y(edge - 260) + 10} Z`} fill={ICE} stroke={ICE_EDGE} strokeWidth={5} /> : null}
      {ridge > 0.2 ? Array.from({ length: 6 }, (_, i) => <path key={i} d={`M${edge - 220 + i * 40},${y(edge - 220 + i * 40) - 20 * ridge} l30,${-40 * ridge}`} stroke="#ffffff" strokeWidth={4} opacity={0.7} />) : null}
      <Icicles x0={edge - 20} x1={edge + 170} y={y(edge) + 240} k={icicles} t={t} seed="close-icl" len={360} drip={0.9} />
      {/* drops arriving down the shingles and turning white where they stop */}
      {drops > 0 ? Array.from({ length: 4 }, (_, i) => {
        const ph = clamp01(drops * 4 - i);
        const x = edge - 520 + 470 * Math.min(1, ph * 1.2);
        const frozen = ph >= 0.83;
        return ph > 0 ? <ellipse key={i} cx={x - (frozen ? 30 * i : 0)} cy={y(x - (frozen ? 30 * i : 0)) - 26 - (frozen ? 22 * i : 0)} rx={32} ry={38} fill={frozen ? "#ffffff" : WATERC} stroke={frozen ? ICE_EDGE : INK} strokeWidth={4} /> : null;
      }) : null}
    </g>
  );
};

// ------------------------------------------------------------------ inside the wall, close

export const WallInside: React.FC<{ t: number; seep?: number; drip?: number; run?: number; shed?: number; creep?: number; pond?: number }> = ({ t, seep = 0, drip = 0, run = 0, shed = 0, creep = 0, pond = 0.8 }) => {
  // the roof in section along its slope (down to the right, to the eave), close: sky and snow above, shingle courses
  // on the deck, the ice ridge at the right with its pond behind it; the warm attic under the deck; the wall below
  const ry = (x: number) => 300 + 0.25 * x;
  const TH = 34;                        // a shingle's thickness at its butt
  const courses = Array.from({ length: 8 }, (_, i) => -260 + i * 210);   // each course's top end; its butt 250 on
  const shingleTop = (x: number) => ry(x) - 8 - TH * ((((x + 260) % 210) + 210) % 210) / 250;
  const iceX = 1010, lvl = ry(iceX) - 120 - 20 * (1 - pond);
  const pondX0 = (lvl + 8 - 300) / 0.25 - 40;
  const creepX = pondX0 - 320 * clamp01(creep);
  const deck = mix(BOARD, "#6e5636", clamp01(seep));
  const shedX = 330 + (pondX0 - 330) * clamp01(shed);
  return (
    <g>
      {/* outside above the roof: sky and the sun */}
      <rect x={-200} y={-200} width={1480} height={2320} fill="#a9cdf0" />
      <Glow x={140} y={-40} r={260} color="#fff6c8" o={0.8} />
      {/* the warm attic under the deck */}
      <path d={`M-220,${ry(-220) + 44} L1300,${ry(1300) + 44} L1300,2200 L-220,2200 Z`} fill="#7a5e4a" />
      <Glow x={560} y={680} r={420} color={WARM} o={0.35} />
      {[60, 520, 980].map((x) => <path key={x} d={`M${x},${ry(x) + 44} L${x + 30},${ry(x + 30) + 44} L${x + 30},760 L${x},760 Z`} fill="#8a6a46" stroke={INK} strokeWidth={4} />)}
      {/* the deck board, darkening as water soaks it */}
      <path d={`M-220,${ry(-220)} L1300,${ry(1300)} L1300,${ry(1300) + 44} L-220,${ry(-220) + 44} Z`} fill={deck} stroke={INK} strokeWidth={6} />
      {/* the shingle courses, lower ones first so each upper course's butt lies on the one below */}
      {[...courses].reverse().map((x0, i) => {
        const x1 = x0 + 250;
        const d = `M${x0},${ry(x0) - 6} L${x1},${ry(x1) - 6 - TH} L${x1},${ry(x1) - 8} L${x1 - 4},${ry(x1) - 2} L${x0},${ry(x0)} Z`;
        return <path key={i} d={d} fill={i % 2 ? SHINGLE : shade(SHINGLE, 0.1)} stroke={INK} strokeWidth={4} strokeLinejoin="round" />;
      })}
      {/* water creeping uphill under the tabs: drawn over the courses, then the courses again see-through on top, so
          it reads as under them */}
      {creep > 0 ? <g>
        <path d={`M${creepX},${ry(creepX) - 6} L${pondX0 + 40},${ry(pondX0 + 40) - 6}`} stroke={WATERC} strokeWidth={16} strokeLinecap="round" />
        <path d={`M${creepX + 10},${ry(creepX + 10) - 8} L${pondX0},${ry(pondX0) - 8}`} stroke="#d6efff" strokeWidth={4} strokeLinecap="round" strokeDasharray="22 30" strokeDashoffset={t * 3} />
        <circle cx={creepX} cy={ry(creepX) - 6} r={11 + 3 * Math.sin(t / 3)} fill={WATERC} stroke={INK} strokeWidth={3} />
        <g opacity={0.45}>{[...courses].reverse().map((x0, i) => { const x1 = x0 + 250; return <path key={i} d={`M${x0},${ry(x0) - 6} L${x1},${ry(x1) - 6 - TH} L${x1},${ry(x1) - 8} L${x1 - 4},${ry(x1) - 2} L${x0},${ry(x0)} Z`} fill={SHINGLE} stroke={INK} strokeWidth={4} />; })}</g>
      </g> : null}
      {seep > 0 ? <path d={`M${creepX},${ry(creepX) + 14} L${iceX},${ry(iceX) + 14}`} stroke="#2f5f86" strokeWidth={26} opacity={0.55 * clamp01(seep)} strokeLinecap="round" /> : null}
      {/* the pond behind the ice: level on top, the roof's slope under it */}
      {pond > 0 ? <path d={`M${pondX0},${lvl} L${iceX},${lvl} L${iceX},${shingleTop(iceX)} ${Array.from({ length: 12 }, (_, i) => { const x = iceX - ((iceX - pondX0) * (i + 1)) / 12; return `L${x.toFixed(1)},${shingleTop(x).toFixed(1)}`; }).join(" ")} Z`} fill={WATERC} opacity={0.88} stroke={INK} strokeWidth={4} /> : null}
      {pond > 0 ? <path d={`M${pondX0 + 30},${lvl + 8} L${iceX - 30},${lvl + 8}`} stroke="#d6efff" strokeWidth={5} strokeDasharray="60 30" strokeDashoffset={-t * 2} /> : null}
      {/* the ice ridge on the edge */}
      <path d={`M${iceX - 30},${lvl - 10} Q${iceX + 60},${lvl - 70} ${iceX + 200},${ry(iceX + 200) - 40} L${iceX + 260},${ry(iceX + 260) - 6} L${iceX - 30},${ry(iceX - 30) - 10} Z`} fill={ICE} stroke={ICE_EDGE} strokeWidth={5} />
      {[0, 1, 2].map((i) => <path key={i} d={`M${iceX + i * 50},${lvl - 30 + i * 18} l40,-20`} stroke="#ffffff" strokeWidth={5} strokeLinecap="round" opacity={0.8} />)}
      {/* snow on the roof upslope of the pond */}
      <path d={`M-260,${ry(-260) - 12} L160,${ry(160) - 12} Q210,${ry(160) - 60} 140,${ry(140) - 100} L-260,${ry(-260) - 110} Z`} fill={SNOW} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      {/* one drop shed down over the tabs, into the pond */}
      {shed > 0 && shed < 1 ? <g><ellipse cx={shedX} cy={shingleTop(shedX) - 14} rx={14} ry={18} fill={WATERC} stroke={INK} strokeWidth={3} /><circle cx={shedX - 4} cy={shingleTop(shedX) - 19} r={4} fill="#ffffff" /></g> : null}
      {/* a roofing nail through the deck, the drip off its tip onto the insulation */}
      <rect x={555} y={ry(560) - 10} width={12} height={110} fill="#9aa0aa" stroke={INK} strokeWidth={3} />
      <rect x={545} y={ry(560) - 16} width={32} height={10} rx={3} fill="#9aa0aa" stroke={INK} strokeWidth={3} />
      <rect x={-200} y={760} width={1480} height={130} fill={mix(INSUL, "#9a6a64", drip * 0.7)} stroke={INK} strokeWidth={5} />
      {Array.from({ length: 26 }, (_, i) => <path key={i} d={`M${-190 + i * 58},${760} q29,-18 58,0`} stroke={shade(INSUL, -0.15)} strokeWidth={4} fill="none" />)}
      {drip > 0 ? <ellipse cx={561} cy={772} rx={120 * clamp01(drip)} ry={20 * clamp01(drip)} fill="#7a4c48" opacity={0.6} /> : null}
      {drip > 0 ? <Drops x={561} y0={ry(560) + 100} y1={760} t={t} period={18} k={clamp01(drip)} r={11} ring={50} /> : null}
      {/* the wall below: its top plate, two studs, the back of the bedroom's drywall */}
      <rect x={-200} y={890} width={1480} height={60} fill="#a07a4c" stroke={INK} strokeWidth={5} />
      <rect x={-200} y={950} width={1480} height={1300} fill="#4a3a30" />
      {[120, 760].map((x) => <rect key={x} x={x} y={950} width={90} height={1200} fill="#c49a62" stroke={INK} strokeWidth={6} />)}
      <rect x={210} y={950} width={550} height={1200} fill="#e2dccf" stroke={INK} strokeWidth={5} />
      <Glow x={485} y={1300} r={300} color="#fff1c8" o={0.35} />
      {Array.from({ length: 8 }, (_, i) => <line key={i} x1={210} y1={1010 + i * 140} x2={760} y2={1010 + i * 140} stroke={shade("#d9d2c4", -0.08)} strokeWidth={3} />)}
      {run > 0 ? <g>
        <path d={`M430,960 Q410,${960 + 600 * run} 440,${960 + 1000 * clamp01(run)} L540,${960 + 1000 * clamp01(run)} Q530,${960 + 400 * run} 530,960 Z`} fill="#7d6a50" opacity={0.45} />
        <path d={`M480,950 Q470,${950 + 500 * run} 492,${950 + 1000 * clamp01(run)}`} stroke={WATERC} strokeWidth={14} fill="none" strokeLinecap="round" />
        <path d={`M480,950 Q470,${950 + 500 * run} 492,${950 + 1000 * clamp01(run)}`} stroke="#d6efff" strokeWidth={4} fill="none" strokeLinecap="round" strokeDasharray="20 50" strokeDashoffset={-t * 9} />
        <ellipse cx={486} cy={950 + 1000 * clamp01(run)} rx={13} ry={17} fill={WATERC} stroke={INK} strokeWidth={3} />
      </g> : null}
    </g>
  );
};

// ------------------------------------------------------------------ a two-story house in snow, front on

export const SnowyHouse: React.FC<{ t: number; drop?: number; icicles?: number; glow?: number; garage?: boolean; x?: number; s?: number; wall?: string; seed?: string; side?: boolean; trail?: number }> = ({ t, drop = 0, icicles = 0, glow = 0, garage = true, x = 0, s = 1, wall = "#9db7cf", seed = "sh", side = false, trail = 1 }) => {
  const H = 1300;  // ground line in the house's own coordinates
  const roofL = 160, roofR = 920, eaveY = 560, ridgeY = 300;
  const dx = roofL + (roofR - roofL) * 0.35 + 300 * clamp01(drop) * 0.0;
  const dropY = ridgeY + 40 + (eaveY - ridgeY - 50) * clamp01(drop);
  return (
    <g transform={`translate(${x} 0) scale(${s})`}>
      {garage ? <g>
        <rect x={900} y={860} width={360} height={H - 860} fill={shade(wall, -0.05)} stroke={INK} strokeWidth={6} />
        <path d={`M880,870 L1080,760 L1280,870 Z`} fill="#5d6577" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        <path d={`M886,866 L1080,762 L1274,866 L1250,876 L1080,790 L910,876 Z`} fill={SNOW} stroke={INK} strokeWidth={4} />
        <rect x={950} y={960} width={260} height={H - 960} fill="#e9e4d8" stroke={INK} strokeWidth={5} />
        {[0, 1, 2, 3].map((i) => <line key={i} x1={950} y1={1020 + i * 70} x2={1210} y2={1020 + i * 70} stroke={shade("#e9e4d8", -0.2)} strokeWidth={4} />)}
      </g> : null}
      <rect x={roofL + 40} y={eaveY} width={roofR - roofL - 80} height={H - eaveY} fill={wall} stroke={INK} strokeWidth={6} />
      {Array.from({ length: 14 }, (_, i) => <line key={i} x1={roofL + 40} y1={eaveY + 40 + i * 52} x2={roofR - 40} y2={eaveY + 40 + i * 52} stroke={shade(wall, -0.1)} strokeWidth={3} />)}
      {([[260, 640], [620, 640], [260, 960]] as [number, number][]).map(([wx, wy], i) => <g key={i}>
        <rect x={wx} y={wy} width={170} height={190} fill="#ffe3a3" stroke={INK} strokeWidth={5} />
        <line x1={wx + 85} y1={wy} x2={wx + 85} y2={wy + 190} stroke="#fbf6ec" strokeWidth={8} />
      </g>)}
      <rect x={600} y={1000} width={150} height={H - 1000} fill="#7a3b2e" stroke={INK} strokeWidth={6} />
      {side ? <g>
        {/* the long roof facing the street (side-gabled): shingles under a deep blanket of snow, a soft lip over the eave */}
        <path d={`M${roofL - 20},${eaveY + 6} L${roofL + 70},${ridgeY} L${roofR - 70},${ridgeY} L${roofR + 20},${eaveY + 6} Z`} fill="#5d6577" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        {glow > 0 ? <path d={`M${roofL + 60},${eaveY - 20} L${roofL + 110},${ridgeY + 30} L${roofR - 110},${ridgeY + 30} L${roofR - 60},${eaveY - 20} Z`} fill={WARM} opacity={0.45 * glow} /> : null}
        <path d={`${cap(roofL + 60, roofR - 60, ridgeY + 4, 26, `${seed}rs`)}`} fill={SNOW} stroke={INK} strokeWidth={4} opacity={1 - 0.3 * glow} />
        <path d={`M${roofL + 66},${ridgeY + 2} L${roofR - 66},${ridgeY + 2} L${roofR + 14},${eaveY - 6} Q${roofR + 30},${eaveY + 22} ${roofR},${eaveY + 24} L${roofL},${eaveY + 24} Q${roofL - 30},${eaveY + 22} ${roofL - 14},${eaveY - 6} Z`} fill={SNOW} stroke={INK} strokeWidth={5} strokeLinejoin="round" opacity={1 - 0.3 * glow} />
        {Array.from({ length: 5 }, (_, i) => <path key={i} d={`M${roofL + 40 + i * 150},${eaveY - 40 - (i % 2) * 70} q60,-12 120,0`} stroke={SNOW_SH} strokeWidth={5} fill="none" strokeLinecap="round" />)}
        <rect x={700} y={ridgeY - 130} width={70} height={150} fill="#9b5c48" stroke={INK} strokeWidth={5} />
        <path d={cap(696, 774, ridgeY - 128, 20, `${seed}ch2`)} fill={SNOW} stroke={INK} strokeWidth={3} />
      </g> : <g>
      <path d={`M${roofL},${eaveY} L${(roofL + roofR) / 2},${ridgeY} L${roofR},${eaveY} Z`} fill="#5d6577" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      {glow > 0 ? <path d={`M${roofL + 80},${eaveY - 30} L${(roofL + roofR) / 2},${ridgeY + 40} L${roofR - 80},${eaveY - 30} Z`} fill={WARM} opacity={0.4 * glow} /> : null}
      <path d={`M${roofL + 6},${eaveY - 6} L${(roofL + roofR) / 2},${ridgeY + 4} L${roofR - 6},${eaveY - 6} L${roofR - 30},${eaveY + 4} L${(roofL + roofR) / 2},${ridgeY + 40} L${roofL + 30},${eaveY + 4} Z`} fill={SNOW} stroke={INK} strokeWidth={4} opacity={1 - 0.25 * glow} />
      <rect x={700} y={300} width={70} height={140} fill="#9b5c48" stroke={INK} strokeWidth={5} />
      <path d={cap(696, 774, 302, 20, `${seed}ch`)} fill={SNOW} stroke={INK} strokeWidth={3} />
      </g>}
      <rect x={roofL - 10} y={eaveY - 4} width={roofR - roofL + 20} height={22} fill={ICE} stroke={ICE_EDGE} strokeWidth={3} opacity={clamp01(icicles * 2)} />
      <Icicles x0={roofL + 10} x1={roofR - 10} y={eaveY + 16} k={icicles} t={t} seed={`${seed}icl`} len={150} drip={0.8} />
      {side && drop > 0 ? (() => {
        const sx = 430, y0 = ridgeY + 30, yy = y0 + (eaveY + 10 - y0) * clamp01(drop), wob = (v: number) => sx + 12 * Math.sin((v - y0) / 40);
        let tp = `M${wob(y0)},${y0}`;
        for (let v = y0 + 10; v <= yy; v += 10) tp += ` L${wob(v).toFixed(1)},${v}`;
        return <g>
          <path d={tp} stroke="#9cc7ec" strokeWidth={34} fill="none" strokeLinecap="round" opacity={0.5 * trail} />
          <path d={tp} stroke={WATERC} strokeWidth={10} fill="none" strokeLinecap="round" opacity={0.75 * trail} />
          {drop < 1 ? <g><Glow x={wob(yy)} y={yy} r={60} color="#bfe6ff" o={0.9} /><ellipse cx={wob(yy)} cy={yy} rx={20} ry={26} fill={WATERC} stroke={INK} strokeWidth={4} /><circle cx={wob(yy) - 6} cy={yy - 8} r={6} fill="#ffffff" /></g> : null}
        </g>;
      })() : null}
      {!side && drop > 0 && drop < 1 ? <ellipse cx={dx} cy={dropY} rx={18} ry={24} fill={WATERC} stroke={INK} strokeWidth={4} /> : null}
      <rect x={-200} y={H} width={1680} height={900} fill={SNOW} />
      <path d={cap(-200, 1480, H + 20, 40, `${seed}yard`)} fill={SNOW} stroke={SNOW_SH} strokeWidth={4} />
    </g>
  );
};

// ------------------------------------------------------------------ a sunny street of snowy houses

export const IcicleStreet: React.FC<{ t: number; glow?: number; drip?: number; over?: React.ReactNode; side?: boolean; bare?: number[]; xs?: number[]; dripX?: number; dripY?: number }> = ({ t, glow = 0, drip = 0, over, side = false, bare = [], xs = [-560, 260, 1060], dripX = 420, dripY = 460 }) => {
  const walls = ["#c8b79c", "#9db7cf", "#b7c7a8"];
  return (
    <g>
      <rect x={-200} y={-200} width={1480} height={2320} fill="#a9cdf0" />
      <Glow x={900} y={180} r={200} color="#fff6c8" o={0.9} />
      {xs.map((x, i) => {
        const isBare = bare.includes(i);
        return <SnowyHouse key={i} t={t} x={x} s={0.62} icicles={isBare ? 0 : 1} glow={isBare ? 0 : glow} garage seed={`st${i + 1}`} wall={walls[i % 3]} side={side} />;
      })}
      <rect x={-200} y={880} width={1480} height={120} fill="#d9d4c8" stroke={INK} strokeWidth={5} />
      {Array.from({ length: 8 }, (_, i) => <line key={i} x1={-200 + i * 200} y1={880} x2={-220 + i * 200} y2={1000} stroke={shade("#d9d4c8", -0.2)} strokeWidth={4} />)}
      <rect x={-200} y={1000} width={1480} height={1200} fill="#4a4d55" />
      <path d={cap(-200, 1280, 1010, 40, "curbbank")} fill={SNOW} stroke={INK} strokeWidth={4} />
      {drip > 0 ? <Drops x={dripX} y0={dripY} y1={930} t={t} period={24} k={drip} r={9} ring={44} /> : null}
      {over}
    </g>
  );
};

// ------------------------------------------------------------------ grandma's kitchen window

export const GrandmaWindow: React.FC<{ t: number; sparkle?: number; drip?: number; over?: React.ReactNode }> = ({ t, sparkle = 0, drip = 0, over }) => {
  const wx = 220, wy = 420, ww = 640, wh = 640;
  return (
    <g>
      <rect x={-200} y={-200} width={1480} height={2320} fill="#f1e6cf" />
      {Array.from({ length: 30 }, (_, i) => <rect key={i} x={-200 + (i % 10) * 160} y={-200 + Math.floor(i / 10) * 160} width={150} height={150} fill="none" stroke="#e6d6b6" strokeWidth={3} />)}
      <rect x={wx - 30} y={wy - 30} width={ww + 60} height={wh + 60} fill="#fbf6ec" stroke={INK} strokeWidth={6} />
      <rect x={wx} y={wy} width={ww} height={wh} fill="#a9cdf0" stroke={INK} strokeWidth={5} />
      <Glow x={wx + ww * 0.75} y={wy + 120} r={160} color="#fff6c8" o={0.9} />
      <rect x={wx} y={wy + wh * 0.66} width={ww} height={wh * 0.34} fill={SNOW} />
      <rect x={wx} y={wy} width={ww} height={30} fill="#d8c8a8" />
      <Icicles x0={wx + 10} x1={wx + ww - 10} y={wy + 30} k={1} t={t} seed="gw-icl" len={260} drip={drip} />
      {sparkle > 0 ? Array.from({ length: 8 }, (_, i) => {
        const x = wx + 50 + i * 75, y = wy + 120 + (i % 3) * 50, s = 18 * sparkle * (0.5 + 0.5 * Math.sin(t / 4 + i));
        return <path key={i} d={`M${x - s},${y} L${x + s},${y} M${x},${y - s} L${x},${y + s}`} stroke="#ffffff" strokeWidth={5} strokeLinecap="round" />;
      }) : null}
      <line x1={wx + ww / 2} y1={wy} x2={wx + ww / 2} y2={wy + wh} stroke="#fbf6ec" strokeWidth={16} />
      <rect x={wx - 60} y={wy + wh + 20} width={ww + 120} height={40} fill="#fbf6ec" stroke={INK} strokeWidth={6} />
      <rect x={-200} y={wy + wh + 60} width={1480} height={60} fill="#c9a36b" stroke={INK} strokeWidth={6} />
      <rect x={-200} y={wy + wh + 120} width={1480} height={1000} fill="#8fae9a" stroke={INK} strokeWidth={6} />
      {[0, 1, 2].map((i) => <rect key={i} x={-120 + i * 420} y={wy + wh + 180} width={360} height={500} rx={10} fill={shade("#8fae9a", 0.06)} stroke={INK} strokeWidth={5} />)}
      <g transform={`translate(${wx + ww - 70} ${wy + wh + 20})`}>
        <rect x={-50} y={-90} width={100} height={90} rx={12} fill="#c4705a" stroke={INK} strokeWidth={5} />
        {[-30, 0, 30].map((a, i) => <path key={i} d={`M0,-90 q${a},-60 ${a * 1.6},-110`} stroke="#3e8e4a" strokeWidth={16} fill="none" strokeLinecap="round" />)}
      </g>
      {over}
    </g>
  );
};
