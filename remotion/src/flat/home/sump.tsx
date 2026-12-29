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
      {/* the pump on the bottom: a charcoal cast-iron submersible, its slotted intake base, ribbed motor, carry handle */}
      <g transform={`translate(${shake} 0)`}>
        {(() => { const X = bx - S.pump.w / 2, Y = S.pump.y, W = S.pump.w, Hh = S.pump.h, body = dead ? "#30333a" : "#353a44";
          return <g>
            <ellipse cx={bx} cy={Y + Hh + 4} rx={W * 0.62} ry={12} fill="#000000" opacity={0.35} />
            <rect x={X - 8} y={Y + Hh - 34} width={W + 16} height={36} rx={8} fill="#262a31" stroke={INK} strokeWidth={5} />
            {Array.from({ length: 7 }, (_, i) => <rect key={i} x={X + 4 + i * 22} y={Y + Hh - 28} width={9} height={22} rx={3} fill="#0f1115" />)}
            <rect x={X} y={Y - 6} width={W} height={Hh - 26} rx={22} fill={body} stroke={INK} strokeWidth={6} />
            {[18, 40, 62].map((d) => <line key={d} x1={X + 10} y1={Y + d} x2={X + W - 10} y2={Y + d} stroke={shade(body, -0.35)} strokeWidth={5} />)}
            <rect x={X + 14} y={Y + 2} width={16} height={Hh - 44} rx={8} fill="#ffffff" opacity={0.16} />
            <rect x={X} y={Y + 70} width={W} height={14} fill={dead ? "#6b4a2a" : "#e8762c"} stroke={INK} strokeWidth={3} />
          </g>; })()}
        <rect x={bx - 40} y={S.pump.y - 50} width={80} height={50} rx={10} fill={dead ? "#3d4048" : "#454b57"} stroke={INK} strokeWidth={5} />
        <path d={`M${bx - 30},${S.pump.y - 48} q 30,-34 60,0`} fill="none" stroke={INK} strokeWidth={12} strokeLinecap="round" />
        <path d={`M${bx - 30},${S.pump.y - 48} q 30,-34 60,0`} fill="none" stroke="#9aa1ad" strokeWidth={5} strokeLinecap="round" />
        {/* the hum: quick rings in the water round the running pump */}
        {pump > 0 && !dead ? [0, 1].map((i) => { const u = (t / 5 + i / 2) % 1; return <ellipse key={`h${i}`} cx={bx} cy={S.pump.y + 20} rx={(S.pump.w / 2 + 10) + 50 * u} ry={(S.pump.h / 2) + 30 * u} fill="none" stroke="#dff0ff" strokeWidth={4} opacity={(1 - u) * 0.6 * pump} />; }) : null}
        {/* the switch on the pump's head, tipped by the arm */}
        <rect x={bx + 34} y={S.pump.y - 46} width={34} height={44} rx={6} fill="#20242e" stroke={INK} strokeWidth={4} />
        <circle cx={bx + 51} cy={S.pump.y - 24} r={8} fill={click > 0.5 && !dead ? "#9cff7a" : "#525866"} />
        {click > 0.5 && !dead ? <Glow x={bx + 51} y={S.pump.y - 24} r={30} color="#9cff7a" o={0.7} /> : null}
        {/* the float arm from its pivot on the switch to the ball */}
        <line x1={S.floatArm.x} y1={S.floatArm.y + (S.pump.y - 30 - S.floatArm.y) * 0} x2={tipX} y2={tipY} stroke={INK} strokeWidth={14} strokeLinecap="round" />
        <line x1={S.floatArm.x} y1={S.floatArm.y} x2={tipX} y2={tipY} stroke="#dfe3ea" strokeWidth={6} strokeLinecap="round" />
        <circle cx={S.floatArm.x} cy={S.floatArm.y} r={12} fill="#20242e" stroke={INK} strokeWidth={4} />
        <line x1={S.floatArm.x} y1={S.floatArm.y} x2={bx + 51} y2={S.pump.y - 46} stroke={INK} strokeWidth={8} />
        {/* rings where the float rides the water */}
        {Math.abs(tipY - wy) < 44 ? [0, 1].map((i) => { const u = (t / 20 + i / 2) % 1; return <ellipse key={`fr${i}`} cx={tipX} cy={wy + 2} rx={40 + 50 * u} ry={8 + 8 * u} fill="none" stroke="#ffffff" strokeWidth={4} opacity={0.8 * (1 - u)} />; }) : null}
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
  /** 0..1 water forced up through the lid's holes in little fountains (additive, 2026-12-29) */
  spurt?: number;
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

export const SumpCorner: React.FC<SumpCornerProps> = ({ t, rain = 0, lid = 0, well = 0, peel = 0, pit = { t }, flood = 0, hours = 2.2, bulb = 1, flow = 0, bare = false, hit, spurt = 0 }) => {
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
      {spurt > 0 && peel < 0.5 ? <g data-probe="skip">
        <ellipse cx={L.x} cy={L.y + 6 - lift * 0.4} rx={L.rx * 0.98} ry={L.ry + lift * 0.7} fill="#5fb4f2" stroke="#ffffff" strokeWidth={5} opacity={0.95 * clamp01(spurt * 2)} />
        <ellipse cx={L.x - L.rx * 0.35} cy={L.y + L.ry * 0.5} rx={L.rx * 0.3} ry={8} fill="#ffffff" opacity={0.45 * clamp01(spurt * 2)} />
      </g> : null}
      {/* the lid: rocking on the water under it, water welling round its rim */}
      <g transform={`translate(0 ${-lift}) rotate(${tilt} ${L.x} ${L.y})`} opacity={1 - clamp01((peel - 0.3) * 3)}>
        <ellipse cx={L.x} cy={L.y + 12} rx={L.rx} ry={L.ry} fill="#1e222b" />
        <ellipse cx={L.x} cy={L.y} rx={L.rx} ry={L.ry} fill="#3a3f4a" stroke={INK} strokeWidth={6} />
        <ellipse cx={L.x} cy={L.y} rx={L.rx - 40} ry={L.ry - 14} fill="none" stroke="#545a66" strokeWidth={5} />
        {Array.from({ length: 6 }, (_, i) => <circle key={i} cx={L.x - 100 + i * 40} cy={L.y + (i % 2 ? 6 : -6)} r={6} fill="#262a33" />)}
      </g>
      {spurt > 0 && peel < 0.5 ? <g data-probe="skip" transform={`translate(0 ${-lift})`}>{Array.from({ length: 6 }, (_, i) => {
        const hx = L.x - 100 + i * 40, hy = L.y + (i % 2 ? 6 : -6), ph = ((t + i * 7) % 18) / 18, h = spurt * (70 + 40 * Math.sin(i * 1.7)) * Math.sin(Math.PI * ph);
        return <g key={i}><path d={`M${hx - 9},${hy} Q${hx},${hy - h * 1.3} ${hx + 9},${hy}`} fill="#7fd0ff" opacity={0.95} stroke="#ffffff" strokeWidth={3} />
          <circle cx={hx + 6 * Math.sin(i)} cy={hy - h - 6} r={9 * spurt} fill="#ffffff" opacity={0.9 * Math.sin(Math.PI * ph)} /></g>;
      })}
        <ellipse cx={L.x} cy={L.y + 6} rx={L.rx * (0.6 + 0.5 * spurt)} ry={L.ry * (0.6 + 0.5 * spurt)} fill={WATER} opacity={0.28 * spurt} />
      </g> : null}
      {well > 0 && peel < 0.5 ? <g data-probe="skip" opacity={clamp01(well * 2) * (1 - clamp01(peel * 2))}>
        <ellipse cx={L.x} cy={L.y + 10} rx={L.rx + 14 + 30 * well} ry={L.ry + 8 + 10 * well} fill="none" stroke={WATER} strokeWidth={10 + 10 * well} opacity={0.75} />
        {[0, 1, 2].map((i) => { const u = (t / 22 + i / 3) % 1; return <ellipse key={i} cx={L.x} cy={L.y + 10} rx={(L.rx + 20) * (1 + 0.4 * u * well)} ry={(L.ry + 10) * (1 + 0.4 * u * well)} fill="none" stroke="#dff0ff" strokeWidth={3} opacity={(1 - u) * well} />; })}
      </g> : null}
      {splash >= 0 && splash < 1 && peel < 0.5 ? <g data-probe="skip">{Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * Math.PI * 2, r = 1 + 0.5 * splash; return <circle key={i} cx={L.x + Math.cos(a) * L.rx * r} cy={L.y + Math.sin(a) * L.ry * r - 40 * Math.sin(Math.PI * splash)} r={9 * (1 - splash)} fill={WATER} opacity={1 - splash} />; })}</g> : null}
      {/* what people keep on a basement floor: boxes stacked by the heater, a tote, a dehumidifier by the wall, a mop bucket */}
      {!bare ? <g>
        <ContactShadow x={170} y={1130} rx={140} ry={22} />
        <Block x={50} y={1000} w={230} h={130} fill={CARD} sw={5} depth={0.16} />
        <Block x={80} y={880} w={170} h={120} fill={shade(CARD, 0.1)} sw={5} depth={0.16} />
        <rect x={150} y={1000} width={30} height={44} fill="#e9d9b0" /><rect x={150} y={880} width={26} height={40} fill="#e9d9b0" />
        <ContactShadow x={930} y={1220} rx={130} ry={22} />
        <Block x={830} y={1080} w={210} h={140} fill="#5f7fa8" r={14} sw={5} depth={0.14} />
        <rect x={826} y={1070} width={218} height={26} rx={8} fill="#3f5f88" stroke={INK} strokeWidth={5} />
        <ContactShadow x={740} y={872} rx={70} ry={14} />
        <Block x={680} y={760} w={120} h={112} fill="#eef0f2" r={12} sw={5} depth={0.12} />
        {Array.from({ length: 5 }, (_, i) => <line key={i} x1={694} y1={782 + i * 14} x2={786} y2={782 + i * 14} stroke="#9aa1ad" strokeWidth={4} />)}
        <circle cx={784} cy={846} r={6} fill="#7cd67a" />
        <ContactShadow x={250} y={1400} rx={90} ry={18} />
        <path d="M180,1290 L320,1290 L304,1398 L196,1398 Z" fill="#e7b43a" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <path d="M196,1290 q54,-70 108,0" fill="none" stroke={INK} strokeWidth={5} />
        <line x1={300} y1={1300} x2={360} y2={980} stroke="#b48a55" strokeWidth={14} strokeLinecap="round" /><line x1={300} y1={1300} x2={360} y2={980} stroke={INK} strokeWidth={3} />
      </g> : null}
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
      <Grade color={mix(NIGHT, "#2a2f45", 0.3)} k={0.66 * night} holes={hs} />
      {lamp > 0 ? <g><Glow x={S.bulb.x} y={S.bulb.y + 20} r={120} color={LAMP} o={0.8 * lamp} /><Pool pts={[[220, S.floor], [860, S.floor], [1040, 1400], [40, 1400]]} color={LAMP} o={0.3 * lamp} blur={30} /></g> : null}
      {window > 0 ? <Shaft from={[[w.x, w.y + w.h], [w.x + w.w, w.y + w.h]]} to={[[w.x + 120, S.floor + 220], [w.x + w.w + 220, S.floor + 220]]} color={MOON} o={0.12 * window} /> : null}
      {beam ? <Glow x={beam[0]} y={beam[1]} r={160} color="#fff6d8" o={0.5} /> : null}
    </g>
  );
};

/**
 * SumpGround (2026-12-29, additive): the yard and the basement cut through in one section, for a 1080 × 1920 frame at
 * night: the lawn and the rain on the left, the house's foundation wall, the dark basement on the right with its bulb,
 * the slab, and under it the gravel bed, the perforated drain tile sloping down to the pit, the pit's liner with its pump
 * and float, the discharge pipe up the wall and out above grade. A `params.view: "under"` beat.
 * Props: t; rain 0..1; soak 0..1 the wet front going down from the grass through the yard's soil (it darkens, beads run
 * down between the stones); table 0..1 the ground water rising from the bottom of the frame to the slab's underside on
 * both sides of the wall; press 0..1 the water pushing up at the slab (beads squeezing at its underside, a seep at the
 * crack); tile 0..1 water filling the drain tile from its high end to the pit, drops crowding in at its holes; level,
 * inflow, pump, float, click as SumpPit's; flow 0..1 water up the discharge pipe; grass 0..1 the puddles on the lawn.
 * G / sumpGroundGeo: grade, wall, slab, tile ends, pit, pipe.
 */
export const G = {
  grade: 560, wallX: 330, wallW: 70, footY: 1560, slabY: 1230, slabH: 46, joist: 470,
  tileA: [430, 1350] as [number, number], tileB: [800, 1420] as [number, number], tileR: 30,
  pit: { x: 800, y: 1230, w: 210, h: 420 } as Rect, pipeX: 960, bulb: { x: 700, y: 560 },
};
export const sumpGroundGeo = G;

export type SumpGroundProps = { t: number; rain?: number; soak?: number; table?: number; press?: number; tile?: number; level?: number; inflow?: number; pump?: number; float?: number; click?: number; flow?: number; grass?: number; hit?: number };

export const SumpGround: React.FC<SumpGroundProps> = ({ t, rain = 1, soak = 0, table = 0, press = 0, tile = 0, level = 0.2, inflow = 0, pump = 0, float, click = 0, flow = 0, grass = 0.5, hit }) => {
  const pulse = hit === undefined ? 0 : Math.max(0, 1 - Math.abs(t - hit - 3) / 8);
  const R = rng("sump-ground"), P = G.pit, inX = G.wallX + G.wallW;
  const soil = "#5a3f2a", soilWet = "#3a2a20", gravel = "#8d8a84";
  const tableY = 1940 - (1940 - (G.slabY + G.slabH)) * clamp01(table);
  const soakY = G.grade + 30 + (G.footY - G.grade) * clamp01(soak);
  const wy = P.y + P.h - 30 - (P.h - 80) * clamp01(level), fl = P.y + P.h - 34 - (P.h - 80) * clamp01(float ?? level);
  const [ax, ay] = G.tileA, [bx2, by2] = G.tileB, tileLen = bx2 - ax;
  const tileAt = (u: number): [number, number] => [ax + tileLen * u, ay + (by2 - ay) * u];
  const shake = pump * 2.5 * Math.sin(t * 2.1), pc = P.x + P.w / 2;
  const stones = Array.from({ length: 70 }, () => ({ x: -300 + R() * (G.wallX + 300), y: G.grade + 80 + R() * 1300, r: 8 + R() * 22, a: R() * 3 }));
  const under = Array.from({ length: 90 }, () => ({ x: inX + R() * 760, y: G.slabY + G.slabH + 10 + R() * 640, r: 7 + R() * 14 }));
  return (
    <g data-probe="skip">
      <defs>
        <clipPath id="sg-yard"><rect x={-400} y={G.grade} width={G.wallX + 400} height={1600} /></clipPath>
        <clipPath id="sg-under"><rect x={inX} y={G.slabY + G.slabH} width={900} height={900} /></clipPath>
        <clipPath id="sg-pit"><path d={`M${P.x + 8},${P.y + 30} L${P.x + 22},${P.y + P.h - 6} L${P.x + P.w - 22},${P.y + P.h - 6} L${P.x + P.w - 8},${P.y + 30} Z`} /></clipPath>
        <linearGradient id="sg-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0d1430" /><stop offset="1" stopColor="#25325a" /></linearGradient>
        <linearGradient id="sg-room" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2b2d36" /><stop offset="1" stopColor="#3b3c44" /></linearGradient>
      </defs>
      {/* the night sky over the yard, the house above grade */}
      <rect x={-400} y={-500} width={G.wallX + 400} height={G.grade + 500} fill="url(#sg-sky)" />
      <rect x={G.wallX - 10} y={-500} width={1200} height={G.joist + 500} fill="#4b5876" />
      {Array.from({ length: 12 }, (_, i) => <line key={i} x1={G.wallX - 10} y1={-480 + i * 80} x2={1300} y2={-480 + i * 80} stroke="#3c4762" strokeWidth={6} />)}
      <rect x={560} y={-120} width={260} height={300} fill="#e9c46a" opacity={0.85} stroke={INK} strokeWidth={8} />
      <line x1={690} y1={-120} x2={690} y2={180} stroke={INK} strokeWidth={6} />
      {/* the basement room behind the cut: block wall, joists, the bulb */}
      <rect x={inX} y={G.joist} width={900} height={G.slabY - G.joist} fill="url(#sg-room)" />
      {Array.from({ length: 10 }, (_, r) => Array.from({ length: 6 }, (_, c) => <rect key={`${r}-${c}`} x={inX + c * 150 + (r % 2 ? 75 : 0) - 75} y={G.joist + 40 + r * 72} width={146} height={68} fill="none" stroke="#24262d" strokeWidth={4} />))}
      <rect x={G.wallX - 10} y={G.joist - 40} width={1200} height={50} fill="#a87d4a" stroke={INK} strokeWidth={5} />
      <line x1={G.bulb.x} y1={G.joist} x2={G.bulb.x} y2={G.bulb.y} stroke={INK} strokeWidth={4} />
      <circle cx={G.bulb.x} cy={G.bulb.y + 18} r={20} fill="#fff3c4" stroke={INK} strokeWidth={4} />
      <Glow x={G.bulb.x} y={G.bulb.y + 18} r={260} color={LAMP} o={0.35} />
      {/* the yard's soil, stones, the wet front coming down, the water table coming up */}
      <rect x={-400} y={G.grade} width={G.wallX + 400} height={2000} fill={soil} />
      <g clipPath="url(#sg-yard)">
        <rect x={-400} y={G.grade} width={G.wallX + 400} height={soakY - G.grade} fill={soilWet} opacity={soak > 0 ? 0.9 : 0} />
        <path d={`M-400,${soakY} ${Array.from({ length: 12 }, (_, i) => `L${-400 + i * 70},${(soakY + 18 * Math.sin(i * 1.9 + t / 20)).toFixed(1)}`).join(" ")} L${G.wallX},${soakY} L${G.wallX},${G.grade} L-400,${G.grade} Z`} fill={soilWet} opacity={soak > 0 ? 0.9 : 0} />
        {stones.map((s, i) => <ellipse key={i} cx={s.x} cy={s.y} rx={s.r} ry={s.r * 0.7} transform={`rotate(${s.a * 30} ${s.x} ${s.y})`} fill={s.y < soakY ? "#6d665e" : "#8c847a"} stroke={INK} strokeWidth={3} />)}
        {soak > 0 ? Array.from({ length: 26 }, (_, i) => { const x = -280 + (i * 97) % (G.wallX + 260), sp = 0.9 + (i % 4) * 0.25, y = G.grade + 30 + ((t * 5 * sp + i * 61) % Math.max(40, soakY - G.grade)); return <ellipse key={i} cx={x + 6 * Math.sin(y / 30)} cy={y} rx={7} ry={11} fill="#6cc6ff" opacity={0.9} />; }) : null}
        <rect x={-400} y={tableY} width={G.wallX + 400} height={2600 - tableY} fill="#24527e" opacity={0.7} />
        <path d={`M-400,${tableY} ${Array.from({ length: 12 }, (_, i) => `L${-400 + i * 70},${(tableY + 6 * Math.sin(i * 1.3 + t / 7)).toFixed(1)}`).join(" ")}`} fill="none" stroke="#bfe6ff" strokeWidth={5 + 8 * pulse} />
      </g>
      {/* the lawn on top, rain landing and soaking in */}
      <rect x={-400} y={G.grade - 18} width={G.wallX + 400} height={40} fill="#3f7a35" stroke={INK} strokeWidth={5} />
      {Array.from({ length: 40 }, (_, i) => { const x = -380 + i * 18; return <path key={i} d={`M${x},${G.grade - 14} l${4 + (i % 3) * 2},-${20 + (i % 4) * 8}`} stroke="#5aa64b" strokeWidth={5} strokeLinecap="round" />; })}
      {[[-60, 0.9], [170, 1]].map(([x, s], i) => <ellipse key={i} cx={x as number} cy={G.grade - 14} rx={80 * (s as number) * grass} ry={10 * grass} fill="#4b8fd6" opacity={0.8} />)}
      {/* the foundation wall and its footing */}
      <rect x={G.wallX} y={G.joist - 10} width={G.wallW} height={G.footY - G.joist + 10} fill="#9a958d" stroke={INK} strokeWidth={6} />
      {Array.from({ length: 14 }, (_, r) => <line key={r} x1={G.wallX} y1={G.joist + 70 * r} x2={G.wallX + G.wallW} y2={G.joist + 70 * r} stroke="#6f6a63" strokeWidth={4} />)}
      <rect x={G.wallX - 60} y={G.footY} width={G.wallW + 120} height={80} fill="#a9a59c" stroke={INK} strokeWidth={6} />
      {/* under the slab: gravel bed, soil, the water table (and the soil under the footing) */}
      <rect x={G.wallX - 80} y={G.footY + 70} width={G.wallW + 160} height={900} fill={soil} />
      <rect x={G.wallX - 80} y={Math.max(tableY, G.footY + 70)} width={G.wallW + 160} height={900} fill="#24527e" opacity={0.7} />
      <rect x={inX} y={G.slabY + G.slabH} width={900} height={1200} fill={soil} />
      <rect x={inX} y={G.slabY + G.slabH} width={900} height={230} fill="#6e6a63" />
      <g clipPath="url(#sg-under)">
        {under.map((s, i) => <circle key={i} cx={s.x} cy={s.y} r={s.r} fill={s.y < G.slabY + 270 ? gravel : "#7a6a58"} stroke={INK} strokeWidth={2.5} />)}
        <rect x={inX} y={tableY} width={900} height={2600 - tableY} fill="#24527e" opacity={0.7} />
        <path d={`M${inX},${tableY} ${Array.from({ length: 14 }, (_, i) => `L${inX + i * 70},${(tableY + (6 + 14 * pulse) * Math.sin(i * 1.1 + t / 6)).toFixed(1)}`).join(" ")}`} fill="none" stroke="#bfe6ff" strokeWidth={5 + 8 * pulse} />
        {table > 0 ? Array.from({ length: 14 }, (_, i) => { const u = ((t / 26) + i / 14) % 1, x = inX + 20 + (i * 53) % 640; return <circle key={i} cx={x} cy={tableY + 260 - u * 260} r={5} fill="#dff0ff" opacity={(1 - u) * 0.8} />; }) : null}
      </g>
      {/* the drain tile: a perforated pipe in the gravel, sloping down to the pit */}
      {(() => { const n = 9, len = Math.hypot(tileLen, by2 - ay), ang = Math.atan2(by2 - ay, tileLen) * 180 / Math.PI;
        return <g transform={`translate(${ax} ${ay}) rotate(${ang})`}>
          <rect x={-10} y={-G.tileR} width={len + 20} height={G.tileR * 2} rx={G.tileR} fill="#2b2f3b" stroke={INK} strokeWidth={6} />
          <rect x={0} y={4} width={(len + 10) * clamp01(tile)} height={G.tileR - 6} fill={WATER} opacity={0.9} />
          {tile > 0 ? Array.from({ length: 6 }, (_, i) => { const u = (t / 14 + i / 6) % 1; return u * len < len * tile ? <rect key={i} x={u * len} y={8} width={26} height={6} rx={3} fill="#dff0ff" opacity={0.9} /> : null; }) : null}
          {Array.from({ length: n }, (_, i) => <circle key={i} cx={20 + i * (len - 30) / (n - 1)} cy={-G.tileR + 12} r={6} fill="#0c0e13" />)}
          {tile > 0 ? Array.from({ length: n }, (_, i) => { const u = ((t + i * 5) % 16) / 16, cx = 20 + i * (len - 30) / (n - 1); return <circle key={`d${i}`} cx={cx} cy={-G.tileR - 34 + 40 * u} r={6} fill="#6cc6ff" opacity={clamp01(tile * 3) * (1 - u * 0.5)} />; }) : null}
        </g>; })()}
      {/* the slab, the pit cut through it */}
      <rect x={inX} y={G.slabY} width={900} height={G.slabH} fill="#b2aea6" stroke={INK} strokeWidth={6} />
      <Grain x={inX} y={G.slabY} w={900} h={G.slabH} seed="sg-slab" n={120} o={0.2} />
      <path d={`M560,${G.slabY} l14,20 l-10,26`} fill="none" stroke={INK} strokeWidth={4} />
      {press > 0 ? <g>{Array.from({ length: 10 }, (_, i) => { const x = inX + 40 + i * 42, u = ((t + i * 3) % 12) / 12; return <ellipse key={i} cx={x} cy={G.slabY + G.slabH + 8 - 4 * u} rx={20 * press} ry={9 * press} fill="#9fd8ff" opacity={0.9 * press} />; })}
        <ellipse cx={580} cy={G.slabY - 2} rx={150 * press} ry={16 * press} fill="#4a9fe6" stroke="#dff0ff" strokeWidth={3} opacity={0.85} />
        {Array.from({ length: 3 }, (_, i) => { const u = ((t + i * 6) % 18) / 18; return <path key={i} d={`M${560 + i * 10},${G.slabY + 2} q ${-8 + i * 8},-${(50 + 30 * i) * press * Math.sin(Math.PI * u)} ${4 + i * 4},-${(70 + 30 * i) * press * Math.sin(Math.PI * u)}`} stroke="#7fd0ff" strokeWidth={12 * press} fill="none" strokeLinecap="round" />; })}</g> : null}
      <rect x={P.x - 4} y={G.slabY - 4} width={P.w + 8} height={G.slabH + 10} fill="#16181e" />
      <path d={`M${P.x},${P.y + 30} L${P.x + 14},${P.y + P.h} L${P.x + P.w - 14},${P.y + P.h} L${P.x + P.w},${P.y + 30} Z`} fill={LINER} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <rect x={P.x - 12} y={P.y - 6} width={P.w + 24} height={20} rx={6} fill="#20242e" stroke={INK} strokeWidth={4} />
      <g clipPath="url(#sg-pit)">
        <rect x={P.x} y={wy} width={P.w} height={P.h} fill="#5fc0ff" opacity={0.95} />
        <path d={`M${P.x},${wy} L${P.x + P.w},${wy}`} stroke="#dff0ff" strokeWidth={5 + 6 * pulse} />
        {hit !== undefined && t >= hit && t < hit + 18 ? <ellipse cx={pc} cy={wy + 4} rx={30 + 90 * (t - hit) / 18} ry={6 + 12 * (t - hit) / 18} fill="none" stroke="#ffffff" strokeWidth={5} opacity={1 - (t - hit) / 18} /> : null}
        {inflow > 0 ? <g opacity={clamp01(inflow * 2)}>
          <path d={`M${P.x + 6},${by2 + 6} q 30,6 38,${Math.max(20, wy - by2)}`} fill="none" stroke={WATER} strokeWidth={20 * clamp01(inflow + 0.3)} strokeLinecap="round" />
          <path d={`M${P.x + 6},${by2 + 2} q 30,6 38,${Math.max(20, wy - by2)}`} fill="none" stroke="#dff0ff" strokeWidth={4} strokeDasharray="12 18" strokeDashoffset={-t * 6} />
          {[0, 1, 2].map((i) => { const u = (t / 14 + i / 3) % 1; return <ellipse key={i} cx={P.x + 46} cy={wy + 4} rx={14 + 50 * u} ry={4 + 10 * u} fill="none" stroke="#dff0ff" strokeWidth={3} opacity={1 - u} />; })}
        </g> : null}
      </g>
      {/* the tile's end through the liner */}
      <circle cx={P.x + 4} cy={by2 + 4} r={G.tileR - 4} fill="#14161d" stroke={INK} strokeWidth={4} />
      {/* the pump on the pit's floor and its float */}
      <g transform={`translate(${shake} 0)`}>
        <rect x={pc - 50} y={P.y + P.h - 100} width={100} height={92} rx={16} fill="#353a44" stroke={INK} strokeWidth={5} />
        <rect x={pc - 50} y={P.y + P.h - 50} width={100} height={10} fill="#e8762c" />
        <circle cx={pc + 40} cy={P.y + P.h - 88} r={7} fill={click > 0.5 ? "#9cff7a" : "#525866"} />
        <line x1={pc + 30} y1={P.y + P.h - 90} x2={pc - 50} y2={fl} stroke="#dfe3ea" strokeWidth={5} />
        <circle cx={pc - 50} cy={fl} r={22} fill="#f2f2ee" stroke={INK} strokeWidth={5} />
      </g>
      {/* the discharge pipe up the inside of the wall, out above grade */}
      <path d={`M${pc},${P.y + P.h - 100} L${pc},${G.joist + 60} L${G.wallX - 40},${G.joist + 60} L${G.wallX - 40},${G.grade - 30}`} fill="none" stroke={INK} strokeWidth={34} strokeLinejoin="round" />
      <path d={`M${pc},${P.y + P.h - 100} L${pc},${G.joist + 60} L${G.wallX - 40},${G.joist + 60} L${G.wallX - 40},${G.grade - 30}`} fill="none" stroke={PVC} strokeWidth={22} strokeLinejoin="round" />
      {flow > 0 ? <path d={`M${pc},${P.y + P.h - 100} L${pc},${G.joist + 60} L${G.wallX - 40},${G.joist + 60} L${G.wallX - 40},${G.grade - 30}`} fill="none" stroke={WATER} strokeWidth={12} strokeDasharray="30 20" strokeDashoffset={-t * 10} opacity={0.5 + 0.5 * flow} strokeLinejoin="round" /> : null}
      {/* the rain over the yard */}
      <Rain x={-400} y={-500} w={G.wallX + 400} h={G.grade + 480} t={t} k={rain} slant={0.25} />
      {rain > 0 ? Array.from({ length: 8 }, (_, i) => { const u = ((t + i * 9) % 20) / 20, x = -260 + i * 70; return <ellipse key={i} cx={x} cy={G.grade - 12} rx={8 + 30 * u} ry={3 + 6 * u} fill="none" stroke="#cfe9ff" strokeWidth={3} opacity={(1 - u) * rain} />; }) : null}
    </g>
  );
};
