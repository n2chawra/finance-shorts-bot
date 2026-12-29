/**
 * A basement corner with a sump pit, as people know it (owner, 2026-12-29: the room first, then the floor opens), for a
 * 1080 × 1920 frame, drawn in daylight colours and lit with `SumpLight` after the people.
 *
 *   SumpCorner   the corner of an unfinished basement: block walls, a small high window at grade with rain on it, the
 *                tank water heater on the left, steel shelves with boxes on the right, a wall clock, a bare bulb, the
 *                white discharge pipe climbing the wall from the pit to the rim joist with its check valve, and the
 *                round plastic lid in the concrete floor. Props: t; rain 0..1 (streaks on the window); lid 0..1 how
 *                much the lid rocks and lifts on the water under it; well 0..1 water welling up round the lid's rim;
 *                peel 0..1 the floor round the lid peels back on the pit (`SumpPit`, drawn in these coordinates);
 *                pit = SumpPit's props; flood 0..1 water spilled over the floor from the pit; hours (the clock);
 *                bulb 0..1; flow 0..1 water running up the discharge pipe; bare leaves the boxes out; hit (a frame of
 *                `t`) the lid jolts up and a ring of water splashes from its rim, on a spoken word.
 *   SumpPit      the pit in section, in the room's coordinates under the lid: the ribbed plastic liner with its holes,
 *                the gravel round it, the drain-tile pipe coming in through its side, the pump on the bottom, its float
 *                ball on an arm that tips the switch on the pump's head, and the discharge pipe going up. Props: t;
 *                level 0..1 the water in the pit; inflow 0..1 water pouring in from the drain tile; pump 0..1 running
 *                (it shakes, the water churns and is pulled into the pump); float (defaults to level) the ball's
 *                height; click 0..1 the switch tipped on; valve 0..1 the check valve's flap open; size (fig text) on
 *                the liner's rim; dead (the pump never runs, its head dark); hit (a frame of `t`) the water slaps
 *                up in a ring and the float jolts, on a spoken word.
 *   SumpLight    night 0..1 (default 0.8), lamp 0..1 (the bulb), window 0..1 (the window's blue), open (the floor's
 *                peel, kept lit), holes.
 *   S / sumpGeo  the points a beat needs: floor (where the wall meets the floor), lid (the lid's centre and radii),
 *                pit (the liner's rect), pump, floatArm (its pivot), pipeX (the discharge pipe's x), valve, rim (the
 *                rim joist where the pipe leaves), win, heater, shelf, clock, slab (the Rect that peels).
 */
import React from "react";
import { Block, Glow, INK, rng, shade, Txt } from "../kit";
import { Rain } from "../nature";
import { WATER } from "./pipe";
import { ContactShadow, Grade, Grain, LAMP, MOON, NIGHT, Pool, Shaft, clamp01, mix } from "./light";
import { WallPeel, peelOpen, type Rect } from "./reveal";

const BLOCK = "#bdb6ab", CONC = "#aaa69f", PVC = "#f1f1ee", LINER = "#2d3340", CARD = "#c79a5b";

export const S = {
  floor: 760,
  lid: { x: 540, y: 1010, rx: 210, ry: 62 },
  pit: { x: 360, y: 1010, w: 360, h: 420 } as Rect,
  pump: { x: 540, y: 1340, w: 150, h: 120 },
  floatArm: { x: 590, y: 1260 },
  pipeX: 820,
  valve: { x: 820, y: 560 },
  rim: { x: 820, y: 96 },
  win: { x: 150, y: 150, w: 330, h: 150 } as Rect,
  heater: { x: 18, y: 300, w: 200, h: 560 } as Rect,
  shelf: { x: 900, y: 360, w: 260, h: 470 } as Rect,
  clock: { x: 610, y: 260, r: 52 },
  bulb: { x: 520, y: 70 },
  slab: { x: 300, y: 930, w: 480, h: 560 } as Rect,
  tile: 1150,
};
export const sumpGeo = S;
/** The opened floor as a closed path (a `Grade` hole), for a corner peeled to `k`. */
export const sumpOpen = (k: number): string => peelOpen(S.slab, k, "left");

/** The water's surface in the pit for `level` 0..1. */
export const sumpWaterY = (level: number): number => S.pit.y + S.pit.h - 40 - (S.pit.h - 90) * clamp01(level);

export type SumpPitProps = { t: number; level?: number; inflow?: number; pump?: number; float?: number; click?: number; valve?: number; size?: string; dead?: boolean; hit?: number };

export const SumpPit: React.FC<SumpPitProps> = ({ t, level = 0.4, inflow = 0, pump = 0, float, click = 0, valve = 0, size, dead = false, hit }) => {
  const P = S.pit, wy = sumpWaterY(level), fl = float ?? level;
  const slap = hit === undefined ? 0 : Math.max(0, 1 - Math.abs(t - hit - 3) / 7), ring = hit === undefined || t < hit ? -1 : (t - hit) / 18;
  const shake = dead ? 0 : pump * 3 * Math.sin(t * 2.1);
  const bx = P.x + P.w / 2, ballY = Math.min(sumpWaterY(fl) - 6, S.floatArm.y + 30);
  const ang = Math.atan2(ballY - S.floatArm.y, -130) * 180 / Math.PI;
  const armTip: [number, number] = [S.floatArm.x - 130 * Math.cos(Math.atan2(ballY - S.floatArm.y, -130) - Math.PI) * -1, ballY];
  const tipX = S.floatArm.x - 128, tipY = ballY - 14 * slap;
  return (
    <g data-probe="skip">
      {/* the hole in the slab, dark round the liner (no soil drawn: this is the room opened, not the ground) */}
      <rect x={S.slab.x} y={S.slab.y} width={S.slab.w} height={S.slab.h} fill="#23242c" />
      <rect x={S.slab.x} y={S.slab.y + 60} width={S.slab.w} height={S.slab.h - 60} fill="url(#sump-dark)" />
      {/* the slab's cut edge */}
      <rect x={S.slab.x - 6} y={S.slab.y} width={S.slab.w + 12} height={60} fill={CONC} stroke={INK} strokeWidth={5} />
      <Grain x={S.slab.x} y={S.slab.y} w={S.slab.w} h={60} seed="sump-slab" n={90} o={0.22} />
      {/* the drain tile coming in from the left through the liner's side, water pouring from it */}
      <rect x={S.slab.x - 40} y={S.tile - 26} width={P.x - S.slab.x + 54} height={52} fill="#2b2f3b" stroke={INK} strokeWidth={5} />
      {Array.from({ length: 4 }, (_, i) => <circle key={i} cx={S.slab.x + 10 + i * 18} cy={S.tile - 12} r={4} fill="#8fd8ff" opacity={0.6} />)}
      <rect x={S.slab.x - 40} y={S.tile - 4} width={P.x - S.slab.x + 54} height={18} fill={WATER} opacity={0.35 + 0.5 * clamp01(inflow * 2)} />
      {/* the liner */}
      <path d={`M${P.x},${P.y + 40} L${P.x + 18},${P.y + P.h} L${P.x + P.w - 18},${P.y + P.h} L${P.x + P.w},${P.y + 40} Z`} fill={LINER} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      {Array.from({ length: 7 }, (_, i) => <line key={i} x1={P.x + 4 + i * 1.5} y1={P.y + 90 + i * 52} x2={P.x + P.w - 4 - i * 1.5} y2={P.y + 90 + i * 52} stroke={shade(LINER, 0.25)} strokeWidth={4} />)}
      {Array.from({ length: 10 }, (_, i) => <circle key={i} cx={P.x + 30 + (i % 5) * 75} cy={P.y + 150 + Math.floor(i / 5) * 140} r={6} fill="#14161d" />)}
      {/* the water in it */}
      <defs><linearGradient id="sump-dark" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3a3b46" /><stop offset="1" stopColor="#141519" /></linearGradient><clipPath id="sump-in"><path d={`M${P.x + 8},${P.y + 40} L${P.x + 24},${P.y + P.h - 6} L${P.x + P.w - 24},${P.y + P.h - 6} L${P.x + P.w - 8},${P.y + 40} Z`} /></clipPath>
        <linearGradient id="sump-w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5fc0ff" /><stop offset="1" stopColor="#1f5f9a" /></linearGradient></defs>
      <g clipPath="url(#sump-in)">
        <path d={`M${P.x - 20},${wy} ${Array.from({ length: 9 }, (_, i) => `L${P.x + i * 50},${(wy + (3 + 5 * pump) * Math.sin(i * 1.3 + t / (pump > 0 ? 3 : 9))).toFixed(1)}`).join(" ")} L${P.x + P.w + 20},${wy} L${P.x + P.w + 20},${P.y + P.h + 20} L${P.x - 20},${P.y + P.h + 20} Z`} fill="url(#sump-w)" opacity={0.92} />
        <path d={`M${P.x},${wy} L${P.x + P.w},${wy}`} stroke="#dff0ff" strokeWidth={5} opacity={0.85} />
        {ring >= 0 && ring < 1 ? <ellipse cx={P.x + P.w / 2} cy={wy + 4} rx={60 + 160 * ring} ry={10 + 20 * ring} fill="none" stroke="#ffffff" strokeWidth={6 * (1 - ring)} opacity={1 - ring} /> : null}
        {slap > 0 ? Array.from({ length: 6 }, (_, i) => <circle key={i} cx={P.x + 80 + i * 45} cy={wy - 30 * slap * (1 + (i % 3))} r={7} fill="#dff0ff" opacity={slap} />) : null}
        {/* the inflow's stream into the water */}
        {inflow > 0 ? <g opacity={clamp01(inflow * 2)}>
          <path d={`M${P.x + 6},${S.tile - 2} q 40,${10} 52,${Math.max(30, wy - S.tile)}`} fill="none" stroke={WATER} strokeWidth={22 * clamp01(inflow + 0.3)} strokeLinecap="round" />
          <path d={`M${P.x + 6},${S.tile - 6} q 40,${10} 52,${Math.max(30, wy - S.tile)}`} fill="none" stroke="#dff0ff" strokeWidth={5} strokeDasharray="14 22" strokeDashoffset={-t * 6} />
          {[0, 1, 2].map((i) => { const u = (t / 16 + i / 3) % 1; return <ellipse key={i} cx={P.x + 60} cy={wy + 4} rx={20 + 70 * u} ry={6 + 14 * u} fill="none" stroke="#dff0ff" strokeWidth={3} opacity={1 - u} />; })}
        </g> : null}
        {/* churn when the pump pulls */}
        {pump > 0 && !dead ? Array.from({ length: 8 }, (_, i) => { const u = (t / 10 + i / 8) % 1; return <circle key={i} cx={bx - 60 + (i % 4) * 40} cy={S.pump.y + 40 - u * (S.pump.y - wy)} r={5 + 4 * (1 - u)} fill="#dff0ff" opacity={(1 - u) * 0.8 * pump} />; }) : null}
      </g>
      {/* the pump on the bottom, its head and switch box */}
      <g transform={`translate(${shake} 0)`}>
        <rect x={bx - S.pump.w / 2} y={S.pump.y} width={S.pump.w} height={S.pump.h} rx={18} fill={dead ? "#3a3f4a" : "#2f5fa8"} stroke={INK} strokeWidth={6} />
        <rect x={bx - S.pump.w / 2 + 10} y={S.pump.y + 70} width={S.pump.w - 20} height={14} fill={shade(dead ? "#3a3f4a" : "#2f5fa8", -0.3)} />
        <rect x={bx - 40} y={S.pump.y - 50} width={80} height={56} rx={10} fill={dead ? "#4a4f5a" : "#4f86d6"} stroke={INK} strokeWidth={5} />
        {/* the switch on the pump's head, tipped by the arm */}
        <rect x={bx + 34} y={S.pump.y - 46} width={34} height={44} rx={6} fill="#20242e" stroke={INK} strokeWidth={4} />
        <circle cx={bx + 51} cy={S.pump.y - 24} r={8} fill={click > 0.5 && !dead ? "#9cff7a" : "#525866"} />
        {click > 0.5 && !dead ? <Glow x={bx + 51} y={S.pump.y - 24} r={30} color="#9cff7a" o={0.7} /> : null}
        {/* the float arm from its pivot on the switch to the ball */}
        <line x1={S.floatArm.x} y1={S.floatArm.y + (S.pump.y - 30 - S.floatArm.y) * 0} x2={tipX} y2={tipY} stroke={INK} strokeWidth={14} strokeLinecap="round" />
        <line x1={S.floatArm.x} y1={S.floatArm.y} x2={tipX} y2={tipY} stroke="#dfe3ea" strokeWidth={6} strokeLinecap="round" />
        <circle cx={S.floatArm.x} cy={S.floatArm.y} r={12} fill="#20242e" stroke={INK} strokeWidth={4} />
        <line x1={S.floatArm.x} y1={S.floatArm.y} x2={bx + 51} y2={S.pump.y - 46} stroke={INK} strokeWidth={8} />
        <circle cx={tipX} cy={tipY} r={34} fill="#f2f2ee" stroke={INK} strokeWidth={6} />
        <ellipse cx={tipX - 10} cy={tipY - 12} rx={12} ry={8} fill="#ffffff" />
        <rect x={tipX - 34} y={tipY + 2} width={68} height={10} fill="#e2e2dd" opacity={0.6} />
      </g>
      {/* the discharge pipe from the pump's outlet up out of the pit */}
      <rect x={bx - 16} y={S.pit.y - 40} width={32} height={S.pump.y - 50 - S.pit.y + 40} fill={PVC} stroke={INK} strokeWidth={5} />
      {pump > 0 && !dead ? <rect x={bx - 8} y={S.pit.y - 40} width={16} height={S.pump.y - 50 - S.pit.y + 40} fill={WATER} opacity={0.4 + 0.5 * pump} /> : null}
      {size ? <Txt x={P.x + P.w / 2} y={P.y + 82} size={46} fill="#e6ebf5" weight={800}>{size}</Txt> : null}
      <g opacity={0}>{ang}{armTip[0]}{valve}</g>
    </g>
  );
};

export type SumpCornerProps = {
  t: number; rain?: number; lid?: number; well?: number; peel?: number; pit?: SumpPitProps; flood?: number; hours?: number; bulb?: number; flow?: number; bare?: boolean; hit?: number;
};

/** water standing on the floor, spread from the pit toward the viewer */
const Flood: React.FC<{ k: number; t: number }> = ({ k, t }) => {
  if (k <= 0) return null;
  const q = clamp01(k), rx = 160 + 760 * q, ry = 50 + 330 * q, cy = S.lid.y + 120 * q;
  return (
    <g data-probe="skip">
      <ellipse cx={S.lid.x + 40 * q} cy={cy} rx={rx} ry={ry} fill="#3a78b4" opacity={0.55} />
      <ellipse cx={S.lid.x + 40 * q} cy={cy} rx={rx} ry={ry} fill="none" stroke="#cfe9ff" strokeWidth={5} opacity={0.7} />
      {[0, 1, 2].map((i) => { const u = (t / 30 + i / 3) % 1; return <ellipse key={i} cx={S.lid.x} cy={S.lid.y + 10} rx={rx * u} ry={ry * u} fill="none" stroke="#e6f4ff" strokeWidth={3} opacity={(1 - u) * 0.6} />; })}
      <ellipse cx={S.lid.x - 120} cy={cy - 20} rx={rx * 0.3} ry={ry * 0.12} fill="#ffffff" opacity={0.18} />
    </g>
  );
};

export const SumpCorner: React.FC<SumpCornerProps> = ({ t, rain = 0, lid = 0, well = 0, peel = 0, pit = { t }, flood = 0, hours = 2.2, bulb = 1, flow = 0, bare = false, hit }) => {
  const jolt = hit === undefined ? 0 : Math.max(0, 1 - Math.abs(t - hit - 2) / 6), splash = hit === undefined || t < hit ? -1 : (t - hit) / 16;
  const F = S.floor, R = rng("sump-blocks"), L = S.lid, w = S.win, H = S.heater, SH = S.shelf;
  const lift = lid * (6 + 6 * Math.sin(t / 3.2)) + 18 * jolt, tilt = lid * 3 * Math.sin(t / 4.1);
  const floor = (
    <g>
      <rect x={-300} y={F} width={1680} height={1300} fill={CONC} />
      <Grain x={-100} y={F} w={1280} h={1100} seed="sump-floor" n={600} o={0.15} /><Grain x={-100} y={F} w={1280} h={1100} seed="sump-floor2" n={300} color="#ffffff" o={0.25} />
      {[-120, 260, 800, 1180].map((x) => <line key={x} x1={x} y1={F} x2={540 + (x - 540) * 2.6} y2={2100} stroke={shade(CONC, -0.18)} strokeWidth={5} />)}
      <line x1={-300} y1={1460} x2={1380} y2={1460} stroke={shade(CONC, -0.18)} strokeWidth={5} />
      <path d="M150,1300 l30,40 l-20,50 l46,70 l-10,60" fill="none" stroke={INK} strokeWidth={5} opacity={0.6} />
      {/* the lid in the floor, its rim */}
      <ellipse cx={L.x} cy={L.y + 10} rx={L.rx + 26} ry={L.ry + 12} fill={shade(CONC, -0.28)} stroke={INK} strokeWidth={5} />
    </g>
  );
  return (
    <g>
      {/* the block walls */}
      <rect x={-300} y={-400} width={1680} height={F + 400} fill={BLOCK} />
      {Array.from({ length: 16 }, (_, r) => Array.from({ length: 10 }, (_, c) => {
        const x = -300 + c * 200 + (r % 2 ? 100 : 0), y = -400 + r * 74;
        return <rect key={`${r}-${c}`} x={x} y={y} width={196} height={70} fill={shade(BLOCK, (R() - 0.5) * 0.08)} stroke={shade(BLOCK, -0.22)} strokeWidth={4} />;
      }))}
      {/* the joists and rim joist overhead */}
      <rect x={-300} y={-400} width={1680} height={470} fill="#b48a55" />
      {Array.from({ length: 10 }, (_, i) => <rect key={i} x={-280 + i * 170} y={-400} width={44} height={470} fill="#c99e62" stroke={INK} strokeWidth={4} />)}
      <rect x={-300} y={40} width={1680} height={36} fill="#a87d4a" stroke={INK} strokeWidth={5} />
      {/* the small window at grade, rain running on it */}
      <rect x={w.x - 14} y={w.y - 14} width={w.w + 28} height={w.h + 28} fill="#8b8f96" stroke={INK} strokeWidth={6} />
      <rect x={w.x} y={w.y} width={w.w} height={w.h} fill="#5a7da8" stroke={INK} strokeWidth={5} />
      <path d={`M${w.x},${w.y + w.h * 0.72} q ${w.w / 2},-26 ${w.w},0 L${w.x + w.w},${w.y + w.h} L${w.x},${w.y + w.h} Z`} fill="#3e5a3a" />
      <line x1={w.x + w.w / 2} y1={w.y} x2={w.x + w.w / 2} y2={w.y + w.h} stroke={INK} strokeWidth={6} />
      <defs><clipPath id="sump-win"><rect x={w.x} y={w.y} width={w.w} height={w.h} /></clipPath></defs>
      <g clipPath="url(#sump-win)">
        <Rain x={w.x - 40} y={w.y - 40} w={w.w + 80} h={w.h + 80} t={t} k={rain} slant={0.3} />
        {Array.from({ length: 9 }, (_, i) => { const x = w.x + 16 + i * 36, y = w.y + ((t * (3 + (i % 3)) + i * 47) % (w.h + 30)) - 20; return <path key={i} d={`M${x},${y - 30 * rain} L${x + 3},${y}`} stroke="#dff0ff" strokeWidth={4} strokeLinecap="round" opacity={0.8 * rain} />; })}
      </g>
      {/* the wall clock */}
      <circle cx={S.clock.x} cy={S.clock.y} r={S.clock.r} fill="#fbf7ee" stroke={INK} strokeWidth={6} />
      {Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2; return <line key={i} x1={S.clock.x + Math.sin(a) * 40} y1={S.clock.y - Math.cos(a) * 40} x2={S.clock.x + Math.sin(a) * 46} y2={S.clock.y - Math.cos(a) * 46} stroke={INK} strokeWidth={3} />; })}
      {(() => { const hA = (hours / 12) * Math.PI * 2, mA = (hours % 1) * Math.PI * 2; return <g><line x1={S.clock.x} y1={S.clock.y} x2={S.clock.x + Math.sin(hA) * 26} y2={S.clock.y - Math.cos(hA) * 26} stroke={INK} strokeWidth={7} strokeLinecap="round" /><line x1={S.clock.x} y1={S.clock.y} x2={S.clock.x + Math.sin(mA) * 40} y2={S.clock.y - Math.cos(mA) * 40} stroke={INK} strokeWidth={4} strokeLinecap="round" /></g>; })()}
      {/* the water heater on the left */}
      <rect x={H.x + 70} y={H.y - 180} width={60} height={190} fill="#8c929b" stroke={INK} strokeWidth={5} />
      <Block x={H.x} y={H.y} w={H.w} h={H.h - (H.y + H.h - F) + 100} fill="#e9e5db" r={30} sw={6} depth={0.12} />
      <rect x={H.x + 60} y={H.y + 360} width={80} height={36} rx={6} fill="#6b7280" stroke={INK} strokeWidth={4} />
      <ContactShadow x={H.x + H.w / 2} y={F + 96} rx={120} />
      {/* the shelves and boxes on the right */}
      {[0, 1, 2].map((i) => <rect key={i} x={SH.x} y={SH.y + i * 170} width={SH.w} height={14} fill="#8f969f" stroke={INK} strokeWidth={4} />)}
      <rect x={SH.x} y={SH.y} width={14} height={SH.h + 40} fill="#8f969f" stroke={INK} strokeWidth={4} />
      {!bare ? <g>
        <Block x={SH.x + 30} y={SH.y - 110} w={130} h={110} fill={CARD} sw={5} depth={0.14} />
        <Block x={SH.x + 40} y={SH.y + 70} w={160} h={100} fill={shade(CARD, 0.08)} sw={5} depth={0.14} />
        <Block x={SH.x + 20} y={SH.y + 240} w={120} h={100} fill="#d24a3a" sw={5} depth={0.14} />
      </g> : null}
      {/* the discharge pipe up the wall, its check valve, out through the rim joist */}
      <rect x={S.pipeX - 18} y={S.rim.y} width={36} height={L.y - 40 - S.rim.y} fill={PVC} stroke={INK} strokeWidth={5} />
      {flow > 0 ? <g data-probe="skip"><rect x={S.pipeX - 9} y={S.rim.y} width={18} height={L.y - 40 - S.rim.y} fill={WATER} opacity={0.35 + 0.5 * flow} />
        {Array.from({ length: 8 }, (_, i) => <rect key={i} x={S.pipeX - 6} y={L.y - 60 - ((t * 14 + i * 110) % (L.y - 60 - S.rim.y))} width={12} height={40} rx={6} fill="#dff0ff" opacity={0.8 * flow} />)}</g> : null}
      <rect x={S.valve.x - 30} y={S.valve.y - 46} width={60} height={92} rx={12} fill="#3b4254" stroke={INK} strokeWidth={5} />
      {[S.valve.y - 52, S.valve.y + 38].map((y) => <rect key={y} x={S.valve.x - 34} y={y} width={68} height={14} rx={4} fill="#9aa1ad" stroke={INK} strokeWidth={4} />)}
      <circle cx={S.rim.x} cy={S.rim.y + 6} r={30} fill="#77736e" stroke={INK} strokeWidth={5} />
      {/* the pipe from the pit to the wall, low */}
      <path d={`M${L.x},${L.y - 30} L${L.x},${L.y - 70} L${S.pipeX},${L.y - 70} L${S.pipeX},${L.y - 40}`} fill="none" stroke={INK} strokeWidth={46} strokeLinejoin="round" />
      <path d={`M${L.x},${L.y - 30} L${L.x},${L.y - 70} L${S.pipeX},${L.y - 70} L${S.pipeX},${L.y - 40}`} fill="none" stroke={PVC} strokeWidth={34} strokeLinejoin="round" />
      {flow > 0 ? <path d={`M${L.x},${L.y - 30} L${L.x},${L.y - 70} L${S.pipeX},${L.y - 70}`} fill="none" stroke={WATER} strokeWidth={16} opacity={0.4 + 0.5 * flow} /> : null}
      {/* the floor, peeled around the lid on the pit */}
      <line x1={-300} y1={F} x2={1380} y2={F} stroke={INK} strokeWidth={6} />
      {floor}
      {peel > 0 ? <g>
        <defs><clipPath id="sump-slab"><rect x={S.slab.x} y={S.slab.y} width={S.slab.w} height={S.slab.h} /></clipPath></defs>
        <WallPeel rect={S.slab} k={peel} from="left" front={<g clipPath="url(#sump-slab)">{floor}</g>} behind={<SumpPit {...pit} hit={pit.hit ?? hit} t={t} />} back={shade(CONC, -0.2)} />
      </g> : null}
      {/* the lid: rocking on the water under it, water welling round its rim */}
      <g transform={`translate(0 ${-lift}) rotate(${tilt} ${L.x} ${L.y})`} opacity={1 - clamp01((peel - 0.3) * 3)}>
        <ellipse cx={L.x} cy={L.y + 12} rx={L.rx} ry={L.ry} fill="#1e222b" />
        <ellipse cx={L.x} cy={L.y} rx={L.rx} ry={L.ry} fill="#3a3f4a" stroke={INK} strokeWidth={6} />
        <ellipse cx={L.x} cy={L.y} rx={L.rx - 40} ry={L.ry - 14} fill="none" stroke="#545a66" strokeWidth={5} />
        {Array.from({ length: 6 }, (_, i) => <circle key={i} cx={L.x - 100 + i * 40} cy={L.y + (i % 2 ? 6 : -6)} r={6} fill="#262a33" />)}
      </g>
      {well > 0 && peel < 0.5 ? <g data-probe="skip" opacity={clamp01(well * 2) * (1 - clamp01(peel * 2))}>
        <ellipse cx={L.x} cy={L.y + 10} rx={L.rx + 14 + 30 * well} ry={L.ry + 8 + 10 * well} fill="none" stroke={WATER} strokeWidth={10 + 10 * well} opacity={0.75} />
        {[0, 1, 2].map((i) => { const u = (t / 22 + i / 3) % 1; return <ellipse key={i} cx={L.x} cy={L.y + 10} rx={(L.rx + 20) * (1 + 0.4 * u * well)} ry={(L.ry + 10) * (1 + 0.4 * u * well)} fill="none" stroke="#dff0ff" strokeWidth={3} opacity={(1 - u) * well} />; })}
      </g> : null}
      {splash >= 0 && splash < 1 && peel < 0.5 ? <g data-probe="skip">{Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * Math.PI * 2, r = 1 + 0.5 * splash; return <circle key={i} cx={L.x + Math.cos(a) * L.rx * r} cy={L.y + Math.sin(a) * L.ry * r - 40 * Math.sin(Math.PI * splash)} r={9 * (1 - splash)} fill={WATER} opacity={1 - splash} />; })}</g> : null}
      <Flood k={flood} t={t} />
      {/* the bulb */}
      <line x1={S.bulb.x} y1={-200} x2={S.bulb.x} y2={S.bulb.y} stroke={INK} strokeWidth={4} />
      <circle cx={S.bulb.x} cy={S.bulb.y + 20} r={24} fill={bulb > 0 ? "#fff3c4" : "#d8d4c8"} stroke={INK} strokeWidth={4} />
    </g>
  );
};

/** the corner's light: the hour multiplied over it, the bulb's pool, the window's blue; the opened floor kept lit */
export const SumpLight: React.FC<{ night?: number; lamp?: number; window?: number; open?: number; holes?: string[]; beam?: [number, number] }> = ({ night = 0.8, lamp = 1, window = 1, open = 0, holes = [], beam }) => {
  const w = S.win;
  const hs = [...holes, ...(open > 0 ? [sumpOpen(open)] : [])];
  return (
    <g>
      <Grade color={mix(NIGHT, "#2a2f45", 0.3)} k={0.78 * night} holes={hs} />
      {lamp > 0 ? <g><Glow x={S.bulb.x} y={S.bulb.y + 20} r={120} color={LAMP} o={0.8 * lamp} /><Pool pts={[[220, S.floor], [860, S.floor], [1040, 1400], [40, 1400]]} color={LAMP} o={0.22 * lamp} blur={30} /></g> : null}
      {window > 0 ? <Shaft from={[[w.x, w.y + w.h], [w.x + w.w, w.y + w.h]]} to={[[w.x + 120, S.floor + 220], [w.x + w.w + 220, S.floor + 220]]} color={MOON} o={0.12 * window} /> : null}
      {beam ? <Glow x={beam[0]} y={beam[1]} r={160} color="#fff6d8" o={0.5} /> : null}
    </g>
  );
};
