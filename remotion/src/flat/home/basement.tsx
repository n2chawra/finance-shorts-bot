/**
 * An unfinished American basement as people know it (owner, 2026-12-29: the room first, then the floor opens): block
 * walls with a small window at grade, the floor joists and a trunk duct overhead with a bare bulb on its cord, wooden
 * stairs up on the left, the tank water heater (flue, cold and hot copper, relief valve and its tube), the furnace under
 * its plenum, the water main coming through the wall into its shutoff and meter, the breaker panel, a sump pit with its
 * pump and discharge pipe, a floor drain, a cracked concrete floor, steel shelves and boxes close to the viewer.
 * Drawn in daylight colours for a 1080 × 1920 frame; light it with `BasementLight` (dark by default) after the people.
 *
 *   Basement       t (story frame); bulb 0..1 the bulb's glass lit; day 0 night … 1 day outside the window; snow 0..1
 *                  the bank against the window and falling flakes; flood 0..1 water standing on the floor, its line up
 *                  the wall at `floodLine(k)` (the loose boxes float, the shelves stand in it); sump 0..1 the pit's
 *                  level; pump 0..1 the pump running (it shakes, the pit churns); heater 0..1 the water heater's
 *                  burner; furnace 0..1 the furnace's flame; seep 0..1 water coming up through the floor crack;
 *                  peel 0..1 the concrete floor peeling off what is under it (`basementOpen(k)` is the Grade's hole);
 *                  under = BasementUnder's props; behind replaces BasementUnder; bare leaves the loose things out.
 *   BasementUnder  the ground under the slab, in the room's coordinates: the slab's cut edge, the wall's footing, the
 *                  gravel bed with the perforated drain tile running to the sump, the floor drain's trap and the
 *                  sewer line falling to the street, soil and stones. t; tile 0..1 water run along the drain tile;
 *                  sewer 0..1 along the sewer line; drain 0..1 down the floor drain; table 0..1 ground water rising
 *                  from below toward the slab; flow the dashes' speed.
 *   BasementLight  night (default 0.86: a basement is dark), window (light through the window), lamp (the bulb's pool),
 *                  dawn, open (= peel), holes.
 *   M / basementGeo  the points a beat needs.
 */
import React from "react";
import { Block, Glow, INK, rng, shade } from "../kit";
import { Pipe, polyPath } from "../house";
import { COPPER, WATER } from "./pipe";
import { DAWN, DEEP_NIGHT, Grade, Grain, LAMP, MOON, Pool, Shaft, ContactShadow, mix } from "./light";
import { WallPeel, peelOpen, type Rect } from "./reveal";

export const M = {
  floor: 1250,            // where the block wall meets the slab
  sill: 260,              // the top of the wall, under the joists
  vanish: [540, 700] as [number, number],
  win: { x: 96, y: 300, w: 250, h: 124 } as Rect,
  bulb: { x: 510, y: 436 },
  stairs: { x: 270, run: 56, rise: 68, n: 10 },       // the bottom step's nose; it climbs to the left
  heater: { x: 340, y: 680, w: 170, h: 582 } as Rect,
  burner: { x: 425, y: 1204 },
  relief: { x: 510, y: 736 },
  flue: { x: 425, y: 384 },                           // where the flue enters the chimney
  coldIn: 385, hotOut: 465,                           // the heater's two nipples (x)
  furnace: { x: 560, y: 600, w: 230, h: 690 } as Rect,
  flame: { x: 675, y: 1090 },
  duct: { x: 380, y: 262, h: 80 },
  main: { x: 984, y: 930 },                           // the water main through the wall
  shutoff: { x: 946, y: 930 }, meter: { x: 880, y: 930 },
  riser: 826, coldRun: 480,                           // the cold line: up the riser, along the wall to the heater
  panel: { x: 866, y: 500, w: 140, h: 250 } as Rect,
  drain: { x: 500, y: 1400 },
  sump: { x: 940, y: 1334, rx: 112, ry: 36 },
  discharge: 1036,                                    // the sump's discharge pipe (x), out through the wall at y 330
  crack: [[330, 1252], [352, 1300], [318, 1362], [372, 1440], [340, 1530], [410, 1640], [380, 1780], [450, 1980]] as [number, number][],
  shelf: { x: -110, y: 1300, w: 320, h: 340 } as Rect,      // close to the viewer, its feet at y + h
  slab: { x: 230, y: 1250, w: 580, h: 560 } as Rect,  // the floor that peels open
  tile: 1394, sewer: 1500,                            // under the slab: the drain tile and the sewer line (y at the left)
};
export const basementGeo = M;

const BLOCKC = "#b7b2aa", CONC = "#a9a59f", WOOD = "#c99e62", GALV = "#c3cad2", TANK = "#e9e5db", PVC = "#f1f1ee", CARD = "#c79a5b", W0 = "#7aa6b4", W1 = "#2d5878";
const c01 = (v: number) => Math.max(0, Math.min(1, v));

/** The flood's line on the back wall (a y) for `flood` = k; nearer things meet it lower in the frame (`floodAt`). */
export const floodLine = (k: number): number => M.floor - 420 * c01(k);
/** Where the flood's surface is in the frame for a thing standing on the floor at `y` (its foot), for `flood` = k. */
export const floodAt = (y: number, k: number): number => y - (420 * c01(k) * (y - M.vanish[1])) / (M.floor - M.vanish[1]);
/** The outline of the opened floor (a `Grade` hole), for a basement peeled to `k`. */
export const basementOpen = (k: number): string => peelOpen(M.slab, k);

const wave = (x0: number, x1: number, y: number, t: number, amp = 5): string => {
  let d = `M${x0},${y}`;
  for (let x = x0; x <= x1; x += 60) d += ` L${x},${(y + amp * Math.sin(x / 70 + t / 11)).toFixed(1)}`;
  return `${d} L${x1},2300 L${x0},2300 Z`;
};
const Cu: React.FC<{ d: string; w?: number; color?: string }> = ({ d, w = 22, color = COPPER }) => (
  <g>
    <path d={d} fill="none" stroke={INK} strokeWidth={w + 10} strokeLinejoin="round" />
    <path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinejoin="round" />
    <path d={d} fill="none" stroke="#ffffff" strokeWidth={4} opacity={0.5} transform="translate(-4 -5)" />
  </g>
);
/** A cardboard box (taped), its foot at (x, y). */
const Box: React.FC<{ x: number; y: number; w: number; h: number; fill?: string }> = ({ x, y, w, h, fill = CARD }) => (
  <g>
    <Block x={x} y={y - h} w={w} h={h} fill={fill} sw={5} depth={0.16} />
    <rect x={x + w * 0.42} y={y - h} width={w * 0.16} height={h * 0.34} fill="#e9d9b0" opacity={0.9} /><line x1={x + 4} y1={y - h + 12} x2={x + w - 4} y2={y - h + 12} stroke={shade(fill, -0.3)} strokeWidth={4} />
  </g>
);

export const BasementUnder: React.FC<{ t: number; tile?: number; sewer?: number; drain?: number; table?: number; flow?: number }> = ({ t, tile = 0, sewer = 0, drain = 0, table = 0, flow = 1 }) => {
  const s = M.slab, R = rng("hm-under"), bot = s.y + s.h, trap: [number, number][] = [[M.drain.x, s.y + 22], [M.drain.x, 1468], [560, 1468], [560, 1428], [622, 1428], [622, M.sewer + 28]];
  const wt = bot - (bot - s.y - 44) * c01(table);
  return (
    <g>
      <defs><clipPath id="hm-under"><rect x={s.x} y={s.y} width={s.w} height={s.h} /></clipPath></defs>
      {/* soil in layers, stones in it */}
      <rect x={s.x} y={s.y} width={s.w} height={s.h} fill="#6b4a35" />
      <path d={`M${s.x},1560 q97,-26 194,0 t194,0 t194,0 L${s.x + s.w},${bot} L${s.x},${bot} Z`} fill="#573a2a" />
      <path d={`M${s.x},1700 q97,24 194,0 t194,0 t194,0 L${s.x + s.w},${bot} L${s.x},${bot} Z`} fill="#46302a" />
      <Grain x={s.x} y={1440} w={s.w} h={s.h - 190} seed="hm-soil" n={260} color="#e7c9a0" o={0.35} />
      {Array.from({ length: 16 }, (_, i) => { const x = s.x + 30 + R() * (s.w - 60), y = 1590 + R() * 200, r = 12 + R() * 24; return <ellipse key={i} cx={x} cy={y} rx={r} ry={r * 0.66} fill={i % 3 ? "#9b958c" : "#7d776f"} stroke={INK} strokeWidth={4} transform={`rotate(${R() * 50 - 25} ${x} ${y})`} />; })}
      {/* the gravel bed under the slab, the wall's footing behind its top */}
      <rect x={s.x} y={1345} width={s.w} height={98} fill="#8d8a86" />
      {Array.from({ length: 74 }, (_, i) => { const x = s.x + R() * s.w, y = 1352 + R() * 84, r = 7 + R() * 9; return <ellipse key={i} cx={x} cy={y} rx={r} ry={r * 0.74} fill={["#b9b5ae", "#9c9892", "#77736e", "#cfcac0"][i % 4]} stroke={INK} strokeWidth={2.5} />; })}
      <rect x={s.x - 10} y={1290} width={s.w + 20} height={56} fill="#c9c5bc" stroke={INK} strokeWidth={5} />
      <path d={`M${s.x},1308 h${s.w} M${s.x},1330 h${s.w}`} stroke="#a8552f" strokeWidth={5} strokeDasharray="34 12" opacity={0.75} />
      <Grain x={s.x} y={1290} w={s.w} h={56} seed="hm-foot" n={90} o={0.2} />
      {/* ground water rising from below */}
      {table > 0 ? <g clipPath="url(#hm-under)" data-probe="skip"><path d={wave(s.x - 60, s.x + s.w + 60, wt, t, 4)} fill={WATER} opacity={0.5} /><path d={wave(s.x - 60, s.x + s.w + 60, wt, t, 4).split(" L" + (s.x + s.w + 60) + ",2300")[0]} fill="none" stroke="#dff0ff" strokeWidth={4} opacity={0.8} /></g> : null}
      {/* the drain tile in the gravel, on its way to the sump; the sewer line falling to the street */}
      <Pipe points={[[s.x - 60, M.tile], [s.x + s.w + 80, M.tile + 6]]} w={48} color="#2b2f3b" empty="#14161d" k={tile} flow={flow} t={t} round={0} />
      {Array.from({ length: 20 }, (_, i) => <g key={i}><line x1={s.x + 6 + i * 30} y1={M.tile - 23} x2={s.x + 6 + i * 30} y2={M.tile + 24} stroke="#4b5466" strokeWidth={3} opacity={0.7} />{i % 2 ? <circle cx={s.x + 21 + i * 30} cy={M.tile - 16} r={4} fill="#8fd8ff" opacity={0.3 + 0.7 * c01(Math.max(table, tile))} /> : null}</g>)}
      <Pipe points={[[s.x - 60, M.sewer - 6], [s.x + s.w + 80, M.sewer + 52]]} w={62} color="#5d6470" k={sewer} flow={flow} t={t} round={0} />
      {[300, 440, 740].map((x) => <rect key={x} x={x - 9} y={M.sewer - 44 + (x - s.x + 60) * 0.08} width={18} height={76} rx={5} fill="#474d58" stroke={INK} strokeWidth={5} />)}
      {/* the floor drain through the slab: its trap (water stands in the bend) into the sewer */}
      <Pipe points={trap} w={36} color={PVC} k={drain} flow={flow} t={t} round={24} />
      <path d={polyPath(trap, 24)} pathLength={1} fill="none" stroke={WATER} strokeWidth={36 * 0.62} strokeDasharray="0 0.34 0.3 1" />
      {/* the slab's cut edge, the crack through it, the drain's grate */}
      <rect x={s.x - 10} y={s.y} width={s.w + 20} height={40} fill={CONC} stroke={INK} strokeWidth={5} />
      <Grain x={s.x} y={s.y} w={s.w} h={40} seed="hm-slabcut" n={110} o={0.25} />
      <path d="M330,1250 l10,14 l-8,12 l9,14" fill="none" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      {table > 0.85 ? <path d="M330,1250 l10,14 l-8,12 l9,14" fill="none" stroke={WATER} strokeWidth={3} /> : null}
      <rect x={M.drain.x - 44} y={s.y - 4} width={88} height={16} rx={4} fill="#5d6470" stroke={INK} strokeWidth={5} />
    </g>
  );
};

export type BasementProps = {
  t: number;
  bulb?: number; day?: number; snow?: number;
  flood?: number; sump?: number; pump?: number; heater?: number; furnace?: number; seep?: number;
  /** the concrete floor peeling off the ground under it, 0..1 (see `basementOpen` for the Grade's hole) */
  peel?: number;
  under?: Partial<React.ComponentProps<typeof BasementUnder>>;
  behind?: React.ReactNode;
  bare?: boolean;
};

export const Basement: React.FC<BasementProps> = ({ t, bulb = 0, day = 1, snow = 1, flood = 0, sump = 0.3, pump = 0, heater = 0, furnace = 0, seep = 0, peel = 0, under, behind, bare }) => {
  const [vx, vy] = M.vanish, R = rng("basement"), w = M.win, H = M.heater, F = M.furnace, P = M.panel, S = M.sump, st = M.stairs;
  const far = (x: number, y: number, k = 2.4) => `${vx + (x - vx) * k},${vy + (y - vy) * k}`;
  const fl = c01(flood), yw = floodLine(fl), shake = pump * 2 * Math.sin(t * 2.3);
  const crack = polyPath(M.crack);
  const stair = `M${st.x},${M.floor} ${Array.from({ length: st.n }, (_, i) => `L${st.x - st.run * i},${M.floor - st.rise * (i + 1)} L${st.x - st.run * (i + 1)},${M.floor - st.rise * (i + 1)}`).join(" ")} L${st.x - st.run * st.n},${M.floor - st.rise * st.n + 150} L${st.x - 124},${M.floor} Z`;
  const floor = (
    <g>
      <rect x={-700} y={M.floor} width={2480} height={1100} fill={CONC} />
      <Grain x={-100} y={M.floor} w={1280} h={700} seed="hm-floor" n={520} o={0.16} /><Grain x={-100} y={M.floor} w={1280} h={700} seed="hm-floor2" n={260} color="#ffffff" o={0.3} />
      {[-180, 300, 780, 1260].map((x) => <line key={x} x1={x} y1={M.floor} x2={vx + (x - vx) * 2.4} y2={vy + 550 * 2.4} stroke={shade(CONC, -0.2)} strokeWidth={5} />)}
      <line x1={-700} y1={1570} x2={1780} y2={1570} stroke={shade(CONC, -0.2)} strokeWidth={5} />
      {[[240, 1330, 150], [700, 1660, 210], [90, 1800, 170], [860, 1470, 120]].map(([x, y, r], i) => <ellipse key={i} cx={x} cy={y} rx={r} ry={(r ?? 0) * 0.3} fill={i % 2 ? "#ffffff" : "#3a3640"} opacity={0.1} />)}
      {/* the crack, water coming up through it, the floor drain */}
      <path d={crack} fill="none" stroke={INK} strokeWidth={6} strokeLinejoin="round" opacity={0.85} />
      <path d="M372,1440 l44,26 l30,-8 M340,1530 l-50,30" fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" opacity={0.8} />
      {seep > 0 ? <g data-probe="skip"><path d={crack} fill="none" stroke={WATER} strokeWidth={10 + 40 * seep} strokeLinejoin="round" strokeLinecap="round" opacity={0.55 * c01(seep * 2)} /><path d={crack} fill="none" stroke="#dff0ff" strokeWidth={4} strokeDasharray="18 30" strokeDashoffset={-t * 2} opacity={0.8 * c01(seep * 2)} /></g> : null}
      <ellipse cx={M.drain.x} cy={M.drain.y} rx={52} ry={17} fill="#5d6470" stroke={INK} strokeWidth={5} />
      {[-30, -15, 0, 15, 30].map((d) => <line key={d} x1={M.drain.x + d} y1={M.drain.y - 12} x2={M.drain.x + d} y2={M.drain.y + 12} stroke={INK} strokeWidth={5} strokeLinecap="round" />)}
    </g>
  );
  return (
    <g>
      {/* overhead: the subfloor, the joists running to the viewer, the rim board they sit on */}
      <rect x={-900} y={-900} width={2880} height={M.sill + 900} fill="#7a5c3c" />
      <rect x={-200} y={190} width={1480} height={70} fill="#94703f" stroke={INK} strokeWidth={5} />
      {Array.from({ length: 15 }, (_, i) => {
        const x = -270 + i * 124, side = x + 13 < vx ? x + 26 : x;
        return (
          <g key={i}>
            <polygon points={`${side},190 ${side},${M.sill} ${far(side, M.sill)} ${far(side, 190)}`} fill={shade(WOOD, -0.3)} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
            <polygon points={`${x},${M.sill} ${x + 26},${M.sill} ${far(x + 26, M.sill)} ${far(x, M.sill)}`} fill={WOOD} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
          </g>
        );
      })}
      {/* the block wall: courses, a few odd blocks, damp low down */}
      <rect x={-200} y={M.sill} width={1480} height={M.floor - M.sill} fill={BLOCKC} />
      {Array.from({ length: 22 }, (_, i) => <rect key={i} x={-200 + Math.floor(R() * 7) * 200 + (i % 2) * 100} y={M.sill + Math.floor(R() * 15) * 66} width={200} height={66} fill={i % 3 ? shade(BLOCKC, -0.1) : shade(BLOCKC, 0.16)} />)}
      <path d={Array.from({ length: 15 }, (_, j) => `M-200,${M.sill + j * 66} h1480 ` + Array.from({ length: 8 }, (_, c) => `M${-200 + c * 200 + (j % 2) * 100},${M.sill + j * 66} v66`).join(" ")).join(" ")} fill="none" stroke={shade(BLOCKC, -0.3)} strokeWidth={4} />
      <Grain x={0} y={M.sill} w={1080} h={M.floor - M.sill} seed="hm-wall" n={420} o={0.12} />
      <path d={`M-200,${M.floor} L-200,1150 q120,-40 240,-6 t260,-20 t240,24 t280,-30 t260,20 L1280,${M.floor} Z`} fill="#6f6a72" opacity={0.28} />
      <line x1={-200} y1={M.sill} x2={1280} y2={M.sill} stroke={INK} strokeWidth={6} />
      {/* the window at grade: sky, the yard, snow banked against the glass */}
      <defs><linearGradient id="hm-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={mix("#0c1440", "#8fc4ee", day)} /><stop offset="1" stopColor={mix("#33407f", "#e6f3fb", day)} /></linearGradient><clipPath id="hm-win"><rect x={w.x} y={w.y} width={w.w} height={w.h} /></clipPath></defs>
      <rect x={w.x} y={w.y} width={w.w} height={w.h} fill="url(#hm-sky)" />
      <g clipPath="url(#hm-win)" data-probe="skip">
        <path d={`M${w.x + 150},${w.y + w.h} l6,-90 m0,34 l-34,-40 m34,22 l30,-44`} fill="none" stroke={mix("#141a3c", "#4a3a34", day)} strokeWidth={8} strokeLinecap="round" />
        <path d={`M${w.x},${w.y + w.h} L${w.x},${w.y + w.h - 26 - 40 * snow} q60,-18 120,0 t130,-8 L${w.x + w.w},${w.y + w.h} Z`} fill={mix(mix("#35512f", "#6fa860", day), mix("#b9c6e6", "#f4f8ff", day), c01(snow * 3))} />
        {snow > 0 ? Array.from({ length: 12 }, (_, i) => { const u = ((t * (0.5 + (i % 4) * 0.12)) / 60 + i * 0.37) % 1; return <circle key={i} cx={w.x + ((i * 53) % w.w) + 8 * Math.sin(t / 17 + i)} cy={w.y + u * w.h} r={3.5} fill="#ffffff" opacity={0.9 * snow} />; }) : null}
      </g>
      <rect x={w.x - 12} y={w.y - 12} width={w.w + 24} height={w.h + 24} fill="none" stroke="#e9e4d8" strokeWidth={18} /><rect x={w.x - 21} y={w.y - 21} width={w.w + 42} height={w.h + 42} fill="none" stroke={INK} strokeWidth={5} /><rect x={w.x - 3} y={w.y - 3} width={w.w + 6} height={w.h + 6} fill="none" stroke={INK} strokeWidth={5} />
      <line x1={w.x + w.w / 2} y1={w.y} x2={w.x + w.w / 2} y2={w.y + w.h} stroke="#e9e4d8" strokeWidth={12} />
      {/* copper on the wall: the main through the wall, shutoff, meter, the riser, the cold run to the heater; hot up to the joists */}
      <Cu d={`M${M.hotOut},${H.y + 10} L${M.hotOut},${M.sill - 20}`} color="#e0703f" />
      <Cu d={`M${M.main.x},${M.main.y} L${M.riser},${M.main.y} L${M.riser},${M.coldRun} L${M.coldIn},${M.coldRun} L${M.coldIn},${H.y + 10}`} />
      <rect x={M.riser - 22} y={700} width={44} height={14} rx={4} fill="#8f98a3" stroke={INK} strokeWidth={4} /><rect x={540} y={M.coldRun - 22} width={14} height={44} rx={4} fill="#8f98a3" stroke={INK} strokeWidth={4} />
      <circle cx={M.main.x} cy={M.main.y} r={30} fill="#77736e" stroke={INK} strokeWidth={5} /><circle cx={M.main.x} cy={M.main.y} r={15} fill={shade(COPPER, -0.3)} stroke={INK} strokeWidth={4} />
      <rect x={M.shutoff.x - 20} y={M.shutoff.y - 22} width={40} height={44} rx={7} fill="#c9a24a" stroke={INK} strokeWidth={5} /><rect x={M.shutoff.x - 6} y={M.shutoff.y - 52} width={12} height={32} fill="#8f98a3" stroke={INK} strokeWidth={4} />
      <ellipse cx={M.shutoff.x} cy={M.shutoff.y - 58} rx={36} ry={11} fill="#e0352b" stroke={INK} strokeWidth={5} />
      <circle cx={M.meter.x} cy={M.meter.y} r={38} fill="#c9a24a" stroke={INK} strokeWidth={5} /><circle cx={M.meter.x} cy={M.meter.y - 4} r={24} fill="#fbf7ee" stroke={INK} strokeWidth={4} />
      <line x1={M.meter.x} y1={M.meter.y - 4} x2={M.meter.x + 14 * Math.cos(t / 9)} y2={M.meter.y - 4 + 14 * Math.sin(t / 9)} stroke="#e0352b" strokeWidth={4} strokeLinecap="round" /><circle cx={M.meter.x} cy={M.meter.y - 4} r={4} fill={INK} />
      {/* the trunk duct under the joists and the furnace's plenum up into it */}
      <Block x={M.duct.x} y={M.duct.y} w={1000} h={M.duct.h} fill={GALV} sw={5} shadow="bottom" depth={0.18} />
      {[540, 700, 860, 1020].map((x) => <g key={x}><line x1={x} y1={M.duct.y} x2={x} y2={M.duct.y + M.duct.h} stroke={shade(GALV, -0.3)} strokeWidth={5} /><path d={`M${x + 8},${M.duct.y + 8} L${x + 152},${M.duct.y + M.duct.h - 8} M${x + 152},${M.duct.y + 8} L${x + 8},${M.duct.y + M.duct.h - 8}`} stroke="#ffffff" strokeWidth={3} opacity={0.45} /></g>)}
      <Block x={F.x + 40} y={M.duct.y + M.duct.h} w={F.w - 80} h={F.y - M.duct.y - M.duct.h + 6} fill={GALV} sw={5} depth={0.18} />
      <path d={`M${F.x + 48},${M.duct.y + M.duct.h + 10} L${F.x + F.w - 48},${F.y - 10} M${F.x + F.w - 48},${M.duct.y + M.duct.h + 10} L${F.x + 48},${F.y - 10}`} stroke="#ffffff" strokeWidth={3} opacity={0.45} />
      {/* the furnace: two doors, louvres, the flame behind its sight glass */}
      <ContactShadow x={F.x + F.w / 2} y={F.y + F.h} rx={170} />
      <Block x={F.x} y={F.y} w={F.w} h={F.h} fill="#d5dae0" r={8} sw={6} depth={0.14} />
      <rect x={F.x + 18} y={F.y + 26} width={F.w - 36} height={270} rx={6} fill="none" stroke={shade("#d5dae0", -0.3)} strokeWidth={5} /><rect x={F.x + 18} y={F.y + 320} width={F.w - 36} height={340} rx={6} fill="none" stroke={shade("#d5dae0", -0.3)} strokeWidth={5} />
      {Array.from({ length: 7 }, (_, i) => <rect key={i} x={F.x + 44} y={F.y + 60 + i * 30} width={F.w - 88} height={12} rx={6} fill="#3b4254" stroke={INK} strokeWidth={3} />)}
      <circle cx={M.flame.x} cy={M.flame.y} r={24} fill={mix("#232735", "#ffb13b", furnace)} stroke={INK} strokeWidth={5} />
      {furnace > 0 ? <g data-probe="skip"><path d={`M${M.flame.x - 12},${M.flame.y + 14} q12,${-34 - 6 * Math.sin(t / 2)} 12,${-30} q10,10 12,30 Z`} fill="#fff1a8" opacity={furnace} /><Glow x={M.flame.x} y={M.flame.y} r={110} color="#ff9a3c" o={0.6 * furnace} /></g> : null}
      <rect x={F.x + 60} y={F.y + 560} width={F.w - 120} height={50} rx={6} fill="#f2c230" stroke={INK} strokeWidth={4} /><path d={`M${F.x + 72},${F.y + 578} h86 M${F.x + 72},${F.y + 594} h60`} stroke={INK} strokeWidth={4} opacity={0.6} />
      {/* the water heater: flue into the chimney, the tank on its base, relief valve and tube, gas control, the burner */}
      <ContactShadow x={H.x + H.w / 2} y={H.y + H.h + 16} rx={130} />
      <rect x={M.flue.x - 22} y={M.flue.y} width={44} height={H.y - M.flue.y - 36} fill={GALV} stroke={INK} strokeWidth={5} /><rect x={M.flue.x - 14} y={M.flue.y} width={7} height={H.y - M.flue.y - 40} fill="#ffffff" opacity={0.6} />
      <circle cx={M.flue.x} cy={M.flue.y} r={42} fill="#77736e" stroke={INK} strokeWidth={5} /><circle cx={M.flue.x} cy={M.flue.y} r={24} fill={GALV} stroke={INK} strokeWidth={5} />
      <path d={`M${M.flue.x - 50},${H.y - 8} L${M.flue.x - 26},${H.y - 40} L${M.flue.x + 26},${H.y - 40} L${M.flue.x + 50},${H.y - 8} Z`} fill={GALV} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <path d={`M${H.x},${H.y + 40} Q${H.x},${H.y} ${H.x + 50},${H.y - 6} L${H.x + H.w - 50},${H.y - 6} Q${H.x + H.w},${H.y} ${H.x + H.w},${H.y + 40} L${H.x + H.w},${H.y + H.h} L${H.x},${H.y + H.h} Z`} fill={TANK} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <rect x={H.x + H.w - 34} y={H.y + 30} width={30} height={H.h - 34} fill={shade(TANK, -0.14)} /><rect x={H.x + 16} y={H.y + 50} width={9} height={H.h - 190} rx={4} fill="#ffffff" />
      {[H.y + 170, H.y + 400].map((y) => <rect key={y} x={H.x - 4} y={y} width={H.w + 8} height={14} fill="#8f98a3" stroke={INK} strokeWidth={4} />)}
      <rect x={H.x + 36} y={H.y + 214} width={64} height={86} rx={4} fill="#f2c230" stroke={INK} strokeWidth={4} /><path d={`M${H.x + 46},${H.y + 234} h44 M${H.x + 46},${H.y + 252} h44 M${H.x + 46},${H.y + 270} h28`} stroke={INK} strokeWidth={4} opacity={0.6} />
      <rect x={H.x - 8} y={H.y + H.h} width={H.w + 16} height={20} rx={5} fill="#5d6470" stroke={INK} strokeWidth={5} />
      <rect x={H.x + 104} y={H.y + 430} width={54} height={58} rx={6} fill="#3b4254" stroke={INK} strokeWidth={5} /><circle cx={H.x + 131} cy={H.y + 459} r={15} fill="#e0352b" stroke={INK} strokeWidth={4} />
      <rect x={M.burner.x - 58} y={M.burner.y - 24} width={116} height={48} rx={8} fill="#2b2f3b" stroke={INK} strokeWidth={5} />
      <rect x={M.burner.x - 40} y={M.burner.y - 9} width={80} height={18} rx={6} fill={mix("#14161d", "#ff8a2b", heater)} stroke={INK} strokeWidth={3} />
      {heater > 0 ? <g data-probe="skip">{[-26, -9, 9, 26].map((d, i) => <path key={d} d={`M${M.burner.x + d - 7},${M.burner.y + 8} q7,${-18 - 4 * Math.sin(t / 2 + i * 2)} 7,-16 q6,6 7,16 Z`} fill="#8fd8ff" opacity={heater} />)}<Glow x={M.burner.x} y={M.burner.y + 30} r={170} ry={90} color="#ff9a3c" o={0.55 * heater} /></g> : null}
      <rect x={M.relief.x - 6} y={M.relief.y - 16} width={40} height={32} rx={6} fill="#c9a24a" stroke={INK} strokeWidth={5} /><rect x={M.relief.x + 4} y={M.relief.y - 30} width={44} height={12} rx={6} fill="#8f98a3" stroke={INK} strokeWidth={4} />
      <Cu d={`M${M.relief.x + 22},${M.relief.y + 16} L${M.relief.x + 22},${H.y + H.h - 60}`} w={14} />
      {[M.coldIn, M.hotOut].map((x, i) => <rect key={x} x={x - 17} y={H.y - 12} width={34} height={22} rx={5} fill={i ? "#e0352b" : "#3f7fd6"} stroke={INK} strokeWidth={4} />)}
      {/* the breaker panel and its conduit */}
      <rect x={P.x + P.w / 2 - 12} y={M.duct.y + M.duct.h} width={24} height={P.y - M.duct.y - M.duct.h} fill="#aab3bd" stroke={INK} strokeWidth={5} />
      <Block x={P.x} y={P.y} w={P.w} h={P.h} fill="#8f98a3" r={6} sw={6} depth={0.2} />
      <rect x={P.x + 14} y={P.y + 16} width={P.w - 28} height={P.h - 32} rx={4} fill="#a7b0ba" stroke={INK} strokeWidth={5} /><rect x={P.x + P.w - 36} y={P.y + P.h / 2 - 20} width={12} height={40} rx={6} fill="#3b4254" /><rect x={P.x + 28} y={P.y + 34} width={44} height={30} rx={3} fill="#fbf7ee" stroke={INK} strokeWidth={3} />
      {/* the sump's discharge pipe up the wall and out, its check valve */}
      <rect x={M.discharge - 17} y={330} width={34} height={S.y - 330} fill={PVC} stroke={INK} strokeWidth={5} /><rect x={M.discharge - 10} y={340} width={6} height={S.y - 360} fill="#ffffff" />
      <circle cx={M.discharge} cy={330} r={30} fill="#77736e" stroke={INK} strokeWidth={5} /><circle cx={M.discharge} cy={330} r={17} fill={PVC} stroke={INK} strokeWidth={5} />
      <rect x={M.discharge - 25} y={1080} width={50} height={84} rx={10} fill="#3b4254" stroke={INK} strokeWidth={5} />{[1072, 1160].map((y) => <rect key={y} x={M.discharge - 28} y={y} width={56} height={14} rx={4} fill="#aab3bd" stroke={INK} strokeWidth={4} />)}
      {/* the stairs up: a sawn carriage, treads, a post and rail */}
      <path d={stair} fill={shade(WOOD, -0.22)} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      {Array.from({ length: st.n }, (_, i) => <rect key={i} x={st.x - st.run * (i + 1) - 4} y={M.floor - st.rise * (i + 1) - 14} width={st.run + 14} height={16} rx={3} fill={WOOD} stroke={INK} strokeWidth={5} />)}
      <rect x={st.x - 30} y={M.floor - st.rise - 252} width={22} height={240} fill={WOOD} stroke={INK} strokeWidth={5} />
      <path d={`M${st.x + 4},${M.floor - st.rise - 236} L${st.x - st.run * st.n - 60},${M.floor - st.rise - 236 - ((st.run * st.n + 64) * st.rise) / st.run}`} stroke={INK} strokeWidth={28} strokeLinecap="round" /><path d={`M${st.x + 4},${M.floor - st.rise - 236} L${st.x - st.run * st.n - 60},${M.floor - st.rise - 236 - ((st.run * st.n + 64) * st.rise) / st.run}`} stroke={shade(WOOD, 0.12)} strokeWidth={17} strokeLinecap="round" />
      {/* the floor, and the ground under it where the slab is peeled */}
      {floor}
      <line x1={-400} y1={M.floor} x2={1480} y2={M.floor} stroke={INK} strokeWidth={6} />
      {peel > 0 ? <g><defs><clipPath id="hm-slab"><rect x={M.slab.x} y={M.slab.y} width={M.slab.w} height={M.slab.h} /></clipPath></defs><WallPeel rect={M.slab} k={peel} front={<g clipPath="url(#hm-slab)">{floor}</g>} behind={behind ?? <BasementUnder t={t} {...under} />} back={shade(CONC, -0.2)} /><rect x={M.slab.x} y={M.slab.y} width={M.slab.w} height={M.slab.h} fill="none" stroke={INK} strokeWidth={5} opacity={c01(peel * 4)} /></g> : null}
      {/* the sump pit: its liner, the water in it, the pump's head, the pipe going down into it */}
      <g transform={`translate(${shake} 0)`}>
        <defs><clipPath id="hm-pit"><ellipse cx={S.x} cy={S.y} rx={S.rx - 8} ry={S.ry - 4} /></clipPath></defs>
        <ellipse cx={S.x} cy={S.y} rx={S.rx + 12} ry={S.ry + 8} fill="#2b2f3b" stroke={INK} strokeWidth={5} />
        <ellipse cx={S.x} cy={S.y} rx={S.rx - 8} ry={S.ry - 4} fill="#14161d" />
        <g clipPath="url(#hm-pit)" data-probe="skip">
          <ellipse cx={S.x} cy={S.y + 34 * (1 - c01(sump))} rx={S.rx - 6} ry={S.ry - 2} fill={WATER} opacity={0.9} />
          {[0, 1, 2].map((i) => { const u = (t / (pump > 0 ? 14 : 50) + i / 3) % 1; return <ellipse key={i} cx={S.x - 30} cy={S.y + 34 * (1 - c01(sump)) + 4} rx={90 * u} ry={26 * u} fill="none" stroke="#dff0ff" strokeWidth={3} opacity={(1 - u) * (0.25 + 0.6 * pump)} />; })}
          <rect x={S.x - 66} y={S.y - 12} width={74} height={60} rx={12} fill="#2f5fa8" stroke={INK} strokeWidth={5} /><ellipse cx={S.x - 29} cy={S.y - 12} rx={37} ry={10} fill="#4f86d6" stroke={INK} strokeWidth={5} />
          <ellipse cx={S.x - 30} cy={S.y + 34 * (1 - c01(sump)) + 6} rx={S.rx} ry={S.ry} fill={WATER} opacity={0.45} />
        </g>
        <rect x={M.discharge - 17} y={S.y - 60} width={34} height={64} fill={PVC} stroke={INK} strokeWidth={5} />
      </g>
      {/* the flood: its surface from the line on the wall to the viewer, what the room throws on it */}
      <defs><linearGradient id="hm-water" gradientUnits="userSpaceOnUse" x1="0" y1={yw} x2="0" y2="1920"><stop offset="0" stopColor={W0} /><stop offset="1" stopColor={W1} /></linearGradient></defs>
      {fl > 0.005 ? <g data-probe="skip">
        <path d={wave(-700, 1780, yw, t)} fill="url(#hm-water)" />
        <path d={wave(-700, 1780, yw, t).split(" L1780,2300")[0]} fill="none" stroke="#e6f4ff" strokeWidth={5} opacity={0.9} />
        {[[H.x, H.w, TANK], [F.x, F.w, "#d5dae0"], [M.bulb.x - 16, 32, mix("#6b7a86", "#ffe9a8", bulb)]].map(([x, wd, c], i) => <rect key={i} x={(x as number) + 6 * Math.sin(t / 9 + i)} y={yw + 8} width={wd as number} height={i === 2 ? 420 : 150} fill={c as string} opacity={i === 2 ? 0.2 + 0.4 * bulb : 0.22} />)}
        {Array.from({ length: 30 }, (_, i) => { const y = yw + 20 + R() * (1900 - yw), x = R() * 1080, k = (y - yw) / 600; return <line key={i} x1={x + 12 * Math.sin(t / 14 + i)} y1={y} x2={x + 50 + 90 * k + 12 * Math.sin(t / 14 + i)} y2={y} stroke="#dff0ff" strokeWidth={3 + 3 * k} opacity={0.4} strokeLinecap="round" />; })}
      </g> : null}
      {/* close to the viewer: steel shelves with what a basement keeps, and loose things on the floor (they float) */}
      {!bare ? <g>
        {(() => {
          const s = M.shelf, foot = s.y + s.h, wy = floodAt(foot, fl);
          return (
            <g>
              {fl <= 0.005 ? <ContactShadow x={s.x + s.w / 2} y={foot} rx={230} /> : null}
              {[s.x, s.x + s.w - 22].map((x) => <rect key={x} x={x} y={s.y - 30} width={22} height={s.h + 30} fill="#5d6470" stroke={INK} strokeWidth={5} />)}
              {[0, 1, 2].map((i) => <g key={i}><rect x={s.x - 8} y={s.y + i * 160} width={s.w + 16} height={22} rx={4} fill="#8f98a3" stroke={INK} strokeWidth={5} /><rect x={s.x} y={s.y + i * 160 + 22} width={s.w} height={10} fill="#0a0a1e" opacity={0.25} /></g>)}
              <Box x={s.x + 124} y={s.y} w={110} h={96} /><Box x={s.x + 236} y={s.y} w={70} h={120} fill="#b98a5e" />
              {[0, 1].map((i) => <g key={i}><rect x={s.x + 200 + i * 54} y={s.y + 82} width={48} height={78} rx={4} fill={i ? "#e0352b" : "#3f7fd6"} stroke={INK} strokeWidth={5} /><rect x={s.x + 200 + i * 54} y={s.y + 74} width={48} height={14} rx={4} fill="#c3cad2" stroke={INK} strokeWidth={4} /></g>)}
              <rect x={s.x + 116} y={s.y + 84} width={78} height={76} rx={10} fill="#e0a13b" stroke={INK} strokeWidth={5} /><rect x={s.x + 116} y={s.y + 84} width={78} height={20} rx={8} fill={shade("#e0a13b", -0.25)} stroke={INK} strokeWidth={5} />
              <Box x={s.x + 114} y={s.y + 320} w={110} h={118} fill="#d9b47c" /><rect x={s.x + 232} y={s.y + 226} width={70} height={94} rx={12} fill="#4f9d7a" stroke={INK} strokeWidth={5} /><rect x={s.x + 250} y={s.y + 204} width={34} height={24} rx={5} fill="#f4f6fa" stroke={INK} strokeWidth={5} />
              {fl > 0.005 ? <g data-probe="skip"><defs><clipPath id="hm-shelfw"><rect x={s.x - 30} y={0} width={s.w + 60} height={2400} /></clipPath></defs><g clipPath="url(#hm-shelfw)"><path d={wave(-700, 1780, wy, t + 20)} fill="url(#hm-water)" /><path d={wave(-700, 1780, wy, t + 20).split(" L1780,2300")[0]} fill="none" stroke="#e6f4ff" strokeWidth={5} opacity={0.9} /></g></g> : null}
            </g>
          );
        })()}
        {[{ x: 880, y: 1740, w: 190, h: 150, c: CARD, a: 7 }, { x: 760, y: 1790, w: 96, h: 110, c: "#f4f6fa", a: -9 }].map((b, i) => {
          const wy = floodAt(b.y, fl), up = fl > 0.005, by = up ? wy + b.h * 0.3 + 6 * Math.sin(t / 16 + i * 2) : b.y, bx = b.x + (up ? 30 * fl * Math.sin(t / 60 + i) : 0);
          return (
            <g key={i}>
              {!up ? <ContactShadow x={b.x + b.w / 2} y={b.y} rx={b.w * 0.7} /> : null}
              <g transform={`rotate(${up ? b.a * Math.sin(t / 22 + i) : 0} ${bx + b.w / 2} ${by})`}>
                {i === 0 ? <Box x={bx} y={by} w={b.w} h={b.h} /> : <g><rect x={bx} y={by - b.h} width={b.w} height={b.h} rx={8} fill={b.c} stroke={INK} strokeWidth={5} /><rect x={bx - 4} y={by - b.h - 8} width={b.w + 8} height={18} rx={6} fill="#c3cad2" stroke={INK} strokeWidth={5} /><rect x={bx + 10} y={by - b.h + 34} width={b.w - 20} height={40} fill="#3f8f8a" /><path d={`M${bx + 6},${by - b.h + 4} q${b.w / 2 - 6},${-70} ${b.w - 12},0`} fill="none" stroke={INK} strokeWidth={5} /></g>}
              </g>
              {up ? <g data-probe="skip"><defs><clipPath id={`hm-lap${i}`}><rect x={bx - 40} y={0} width={b.w + 80} height={2400} /></clipPath></defs><g clipPath={`url(#hm-lap${i})`}><path d={wave(-700, 1780, wy, t + 40 + i * 9, 4)} fill="url(#hm-water)" /><path d={wave(-700, 1780, wy, t + 40 + i * 9, 4).split(" L1780,2300")[0]} fill="none" stroke="#e6f4ff" strokeWidth={4} opacity={0.9} /></g></g> : null}
            </g>
          );
        })}
      </g> : null}
      {/* the bare bulb on its cord from a joist, in front of everything on the wall */}
      <line x1={M.bulb.x} y1={200} x2={M.bulb.x} y2={M.bulb.y - 56} stroke={INK} strokeWidth={6} />
      <rect x={M.bulb.x - 20} y={M.bulb.y - 62} width={40} height={34} rx={6} fill="#f4f6fa" stroke={INK} strokeWidth={5} />
      <path d={`M${M.bulb.x - 14},${M.bulb.y - 28} Q${M.bulb.x - 40},${M.bulb.y + 6} ${M.bulb.x},${M.bulb.y + 34} Q${M.bulb.x + 40},${M.bulb.y + 6} ${M.bulb.x + 14},${M.bulb.y - 28} Z`} fill={mix("#dfe6ea", "#fff3b8", bulb)} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <path d={`M${M.bulb.x - 7},${M.bulb.y - 22} l4,22 l3,-14 l3,14 l4,-22`} fill="none" stroke={mix("#6b7a86", "#ff9a3c", bulb)} strokeWidth={3} />
    </g>
  );
};

/**
 * The basement's light, drawn after everything in the room. It is dark by default (`night` 0.86): the window throws a
 * patch on the wall's foot and the floor (`window`, cold by night, rose at `dawn`), the bare bulb a warm pool (`lamp`;
 * set the room's `bulb` with it). Leave `open` at the basement's `peel` so the opened floor stays lit; `holes` adds more.
 */
export const BasementLight: React.FC<{ night?: number; window?: number; lamp?: number; dawn?: number; open?: number; holes?: string[] }> = ({ night = 0.86, window = 1, lamp = 0, dawn = 0, open = 0, holes = [] }) => {
  const w = M.win, c = mix(MOON, DAWN, dawn);
  const dark = Math.max(0, night * (1 - lamp * 0.66) * (1 - dawn * 0.4));
  return (
    <g data-probe="skip">
      <Grade color={mix(DEEP_NIGHT, "#6a5a86", dawn)} k={dark} holes={[open > 0 ? basementOpen(open) : "", ...holes].filter(Boolean)} />
      <Glow x={w.x + w.w / 2} y={w.y + w.h / 2} r={260} color={c} o={0.5 * window * night} />
      <Shaft from={[[w.x, w.y + w.h], [w.x + w.w, w.y + w.h]]} to={[[w.x + 190, M.floor + 240], [w.x + w.w + 330, M.floor + 240]]} color={c} o={0.2 * window * night * (1 - lamp * 0.7)} />
      <Pool pts={[[w.x + 150, M.floor + 60], [w.x + w.w + 250, M.floor + 60], [w.x + w.w + 420, M.floor + 300], [w.x + 180, M.floor + 300]]} color={c} o={0.5 * window * night * (1 - lamp * 0.7)} bars={1} />
      {lamp > 0 ? (
        <g>
          <Glow x={M.bulb.x} y={M.bulb.y} r={130} color="#fff1c9" o={0.95 * lamp} />
          <Glow x={M.bulb.x} y={M.bulb.y + 260} r={760} ry={680} color={LAMP} o={0.36 * lamp} />
          <Pool pts={[[200, M.floor + 30], [800, M.floor + 30], [960, M.floor + 420], [60, M.floor + 420]]} color={LAMP} o={0.26 * lamp} blur={44} />
        </g>
      ) : null}
    </g>
  );
};
