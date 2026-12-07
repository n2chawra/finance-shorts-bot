// Wheels (flat, archive-rebuild's warm drafting sheet): one Mindbender wheel set drawn end-on, as if looking along
// the track. Modes (params.mode):
//   clamp  the rail tube draws on, the bracket drops over it, the road wheel rolls down on top, the upstop swings up
//          underneath, the guide wheel presses in at the side, then all three spin as the rail runs;
//   bolts  the plate's bolts drive up into the car's frame, the frame lights, the bolt counter lands, then each bolt
//          turns and backs out with every jolt and a red gap opens under the plate.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { countText, motion } from "../../flat/kit";
import { AMBER, figOf, Grid, ICE, INK, k01, moments, punch, ramp, Readout, RED, StampHtml, TypeText } from "./ui";

type Params = { mode?: string };
const RX = 470, RY = 1010, RR = 78; // the rail tube
const BX = 800; // the bracket's outer plate
const STEEL = "#c8bfa8", DARK = "#2a241c", NYLON = "#4a443a";

/** A wheel: tyre, hub and spokes turning at `spin` radians. */
const Wheel: React.FC<{ x: number; y: number; r: number; spin: number; hot?: number; hit?: number; t: number }> = ({ x, y, r, spin, hot = 0, hit, t }) => {
  const pk = punch(t, hit);
  const s = 1 + 0.08 * pk;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle r={r} fill={NYLON} stroke={hot > 0.5 ? AMBER : INK} strokeWidth={5} />
      <circle r={r * 0.78} fill="none" stroke="rgba(240,228,200,0.35)" strokeWidth={3} />
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const a = spin + (i * Math.PI) / 3;
        return <line key={i} x1={Math.cos(a) * r * 0.22} y1={Math.sin(a) * r * 0.22} x2={Math.cos(a) * r * 0.72} y2={Math.sin(a) * r * 0.72} stroke={STEEL} strokeWidth={6} strokeLinecap="round" />;
      })}
      <circle r={r * 0.22} fill={STEEL} stroke={DARK} strokeWidth={3} />
    </g>
  );
};

const Wheels: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const t = m.t;
  const mode = (p.beat.params as Params).mode ?? "clamp";
  const ev = moments(p, m.at, m.end);
  const e = (n: string) => (ev[n] !== undefined ? ev[n]! : 1e9);
  const clamp = mode === "clamp";

  // what is in place (0..1) and how far things have come
  const railK = clamp ? ramp(t, e("keeps") - 6, 16) : 1;
  const brK = clamp ? ramp(t, e("keeps"), 18) : 1;
  const topK = clamp ? ramp(t, e("top"), 14) : 1;
  const underK = clamp ? ramp(t, e("underneath"), 14) : 1;
  const sideK = clamp ? ramp(t, e("side"), 14) : 1;
  const run = clamp ? ramp(t, e("side") + 8, 20) : 0.4;
  const spin = run * (t - (clamp ? e("side") : 0)) * 0.22;
  // bolts mode
  const driveK = clamp ? 1 : ramp(t, e("bolted"), 16);
  const frameLit = clamp ? 0 : ramp(t, e("car"), 8);
  const boltHot = clamp ? 0 : ramp(t, e("bolts") - 4, 8);
  const backK = clamp ? 0 : ramp(t, e("loose"), 40);
  const jolt = backK > 0 ? Math.abs(Math.sin(t / 3.1)) * 6 * backK : 0;
  const gap = backK * 46 + jolt;

  // the camera: zoom ≤ 1.3 about cx, cy
  let zoom = 1, cx = 540, cy = 960;
  if (clamp) {
    const a = ramp(t, e("top"), 16), b = ramp(t, e("side"), 16);
    zoom = 1 + 0.04 * a + 0.03 * b + 0.01 * (t / Math.max(30, m.end));
    cx = 540; cy = 960 - 40 * a + 50 * b;
  } else {
    const a = ramp(t, e("bolts"), 16), b = ramp(t, e("loose"), 18);
    zoom = 1.08 + 0.2 * a - 0.04 * b + 0.02 * (t / Math.max(30, m.end));
    cx = 540; cy = 900 - 260 * a + 60 * b;
  }

  const roadY = RY - RR - 70 - (1 - topK) * 420;
  const upY = RY + RR + 56 + (1 - underK) * 160;
  const upX = RX + (1 - underK) * 260;
  const guideX = RX + RR + 52 + (1 - sideK) * 260;
  const drop = (1 - brK) * -600 + gap; // the bracket and wheels slide down onto the rail; later they sag with the gap
  const bolts = [400, 480, 560, 640];

  return (
    <Grid t={t} zoom={zoom} cx={cx} cy={cy} tag="principle"
      html={!clamp ? (
        <>
          <Readout x={70} y={270} label="LOOSE BOLTS" k={ramp(t, e("bolts") - 8, 6)} value={countText(figOf(p, "bolts"), ramp(t, e("bolts") - 8, 8))} color={RED} t={t} hit={e("bolts")} />
          {t >= e("loose") + 10 && <StampHtml t={t} at={e("loose") + 10} text="LOOSE" x={600} y={1110} size={86} />}
        </>
      ) : undefined}>
      {/* behind the drawing: a fine drafting grid and the ride's elevation (drop, loop, straight), faint */}
      <g opacity={0.5}>
        {Array.from({ length: 40 }, (_, i) => <line key={`v${i}`} x1={-200 + i * 40} y1={-100} x2={-200 + i * 40} y2={2000} stroke="rgba(240,228,200,0.16)" strokeWidth={2} />)}
        {Array.from({ length: 54 }, (_, i) => <line key={`h${i}`} x1={-200} y1={-100 + i * 40} x2={1300} y2={-100 + i * 40} stroke="rgba(240,228,200,0.16)" strokeWidth={2} />)}
        <path d="M -150 300 C 100 300 120 1250 380 1250 C 620 1250 760 1150 760 900 A 300 300 0 1 0 380 1180 C 600 1320 900 1280 1250 1200"
          fill="none" stroke="rgba(196,64,47,0.55)" strokeWidth={16} strokeDasharray={`${3600 * railK} 3600`} />
        {Array.from({ length: 14 }, (_, i) => <line key={`s${i}`} x1={-60 + i * 95} y1={1300} x2={-60 + i * 95} y2={1250 + 40 * Math.sin(i)} stroke="rgba(196,64,47,0.45)" strokeWidth={10} />)}
      </g>
      <g transform="translate(540 880) scale(1.15) translate(-540 -880)">
      {/* the car's frame above */}
      <g opacity={k01(brK * 1.4)}>
        <rect x={180} y={420} width={720} height={70} rx={8} fill={frameLit > 0 ? "#6fb3a8" : "#7d705a"} stroke={INK} strokeWidth={4} opacity={0.75 + 0.25 * frameLit} />
        {Array.from({ length: 9 }, (_, i) => <line key={i} x1={200 + i * 80} y1={430} x2={240 + i * 80} y2={480} stroke="rgba(240,228,200,0.3)" strokeWidth={3} />)}
        <TypeText x={190} y={395} t={t} at={clamp ? e("keeps") : e("car")} text="CAR FRAME" size={50} color={frameLit > 0 ? ICE : INK} />
      </g>
      {/* the rail tube and its spine */}
      <g opacity={railK}>
        <rect x={RX - 14} y={RY + RR - 6} width={28} height={190 * railK} fill={STEEL} stroke={INK} strokeWidth={3} />
        <circle cx={RX} cy={RY + RR + 220} r={46 * railK} fill="#a33a2f" stroke={INK} strokeWidth={4} />
        <circle cx={RX} cy={RY} r={RR * railK} fill="#c4402f" stroke={INK} strokeWidth={5} />
        <circle cx={RX - 24} cy={RY - 26} r={18 * railK} fill="rgba(255,255,255,0.25)" />
        <TypeText x={200} y={RY + 16} t={t} at={clamp ? e("rail") : -60} text="RAIL" size={52} color={clamp && t >= e("rail") ? AMBER : INK} />
      </g>
      {/* the bracket, plate, bolts and the three wheels, all hanging from the frame */}
      <g transform={`translate(0 ${drop})`}>
        {/* plate */}
        <rect x={370} y={500} width={460} height={36} rx={6} fill={STEEL} stroke={INK} strokeWidth={4} />
        {/* outer bracket plate and arms to each wheel */}
        <rect x={BX} y={530} width={40} height={RY + RR + 130 - 530} rx={6} fill={STEEL} stroke={INK} strokeWidth={4} />
        <rect x={RX} y={roadY - 14 - drop * 0} width={BX - RX} height={28} fill={STEEL} stroke={INK} strokeWidth={3} opacity={topK} />
        <rect x={Math.min(upX, BX)} y={upY - 12} width={Math.max(0, BX - upX)} height={24} fill={STEEL} stroke={INK} strokeWidth={3} opacity={underK} />
        <rect x={guideX} y={RY - 12} width={Math.max(0, BX - guideX)} height={24} fill={STEEL} stroke={INK} strokeWidth={3} opacity={sideK} />
        {topK > 0 && <Wheel x={RX} y={roadY} r={70} spin={spin} t={t} hit={clamp ? e("top") + 14 : undefined} />}
        {underK > 0 && <Wheel x={upX} y={upY} r={54} spin={-spin} t={t} hit={clamp ? e("underneath") + 14 : undefined} />}
        {sideK > 0 && <Wheel x={guideX} y={RY} r={50} spin={spin * 1.2} t={t} hit={clamp ? e("side") + 14 : undefined} />}
        {clamp && <TypeText x={190} y={roadY - 84} t={t} at={e("top") + 6} text="ROAD WHEEL" size={46} color={INK} />}
        {clamp && <TypeText x={200} y={upY + 20} t={t} at={e("underneath") + 6} text="UPSTOP" size={50} color={INK} />}
        {clamp && <TypeText x={560} y={RY - 70} t={t} at={e("side") + 6} text="GUIDE" size={46} color={INK} />}
      </g>
      {/* the bolts: driven up through the plate into the frame, then backing out */}
      {bolts.map((x, i) => {
        const drive = (1 - driveK) * 140;
        const out = gap * (0.7 + 0.3 * Math.sin(t / 4 + i)) + backK * 10 * i;
        const y = 440 + drive + out;
        const turn = (driveK < 1 ? (1 - driveK) * 6 : 0) + backK * (t / 5 + i);
        const hot = boltHot;
        const col = backK > 0.3 ? RED : hot > 0 ? AMBER : STEEL;
        const pk = punch(t, e("bolts") + i * 2);
        return (
          <g key={i} transform={`translate(${x} ${y}) scale(${1 + 0.12 * pk})`}>
            <rect x={-10} y={0} width={20} height={110} fill={col} stroke={INK} strokeWidth={2} />
            {Array.from({ length: 6 }, (_, j) => <line key={j} x1={-10} y1={8 + j * 16 + ((turn * 10) % 16)} x2={10} y2={14 + j * 16 + ((turn * 10) % 16)} stroke={DARK} strokeWidth={2} />)}
            <rect x={-26} y={100 + gap * 0} width={52} height={30} rx={4} fill={col} stroke={INK} strokeWidth={3} transform={`rotate(${Math.sin(turn) * 8} 0 115)`} />
          </g>
        );
      })}
      {/* the gap under the frame, red, as the bolts back out */}
      {gap > 6 && <rect x={370} y={492} width={460} height={Math.max(0, gap)} fill="rgba(255,59,48,0.35)" stroke={RED} strokeWidth={3} strokeDasharray="10 8" />}
      </g>
    </Grid>
  );
};
export default Wheels;
