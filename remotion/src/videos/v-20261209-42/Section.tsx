// Section (flat, storm-weather sheet): a cross-section of the car carrier's hull, looking from astern: ten car decks,
// the double bottom's ballast tanks, the waterline. Modes (params.mode):
//   low   the section draws on; it rocks and settles upright; blue water pours into the bottom tanks (BALLAST); the
//         weight marker drops low (LOW WEIGHT);
//   turn  the section splits in two: PROGRAM on the left (tanks full, a tick), REAL on the right (tanks short and red,
//         its weight marker higher); both tip on "hard": the left rights itself, the right keeps leaning.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { AMBER, Chip, GREEN, Grid, INK, moments, ramp, RED, StampHtml, TypeText, W } from "./ui";

type Params = { mode?: string };
const WL = 980; // waterline y

/** One hull section centred at (cx, base), scale s; `fill` 0..1 ballast, `g` weight-marker height share, `tilt` deg. */
const HullSection: React.FC<{ cx: number; base: number; s: number; fill: number; g: number; tilt: number; tanks: string; draw?: number; label?: string; t: number; at?: number }> = ({ cx, base, s, fill, g, tilt, tanks, draw = 1, label, t, at = -40 }) => {
  const w = 380 * s, h = 620 * s, db = 80 * s;
  const decks = 10;
  return (
    <g transform={`rotate(${tilt} ${cx} ${base})`} opacity={draw}>
      <rect x={cx - w / 2} y={base - h} width={w} height={h} fill="#d9dcd8" stroke="#2b333b" strokeWidth={6} rx={10 * s} />
      {Array.from({ length: decks }, (_, i) => {
        const y = base - db - ((h - db) * (i + 1)) / (decks + 0.4);
        return (
          <g key={i}>
            <line x1={cx - w / 2 + 6} y1={y} x2={cx + w / 2 - 6} y2={y} stroke="#8a949c" strokeWidth={4} />
            {[-2, -1, 0, 1, 2].map((c) => <rect key={c} x={cx + c * w * 0.19 - 30 * s} y={y - 26 * s} width={60 * s} height={24 * s} rx={5} fill={["#9c1f24", "#2f4f7f", "#7d8288", "#1d2026", "#b9b2a4"][(i * 2 + c + 5) % 5]} />)}
          </g>
        );
      })}
      {/* the double bottom and its ballast */}
      <rect x={cx - w / 2 + 6} y={base - db} width={w - 12} height={db - 6} fill="#38424c" />
      <rect x={cx - w / 2 + 6} y={base - 6 - (db - 12) * fill} width={w - 12} height={(db - 12) * fill} fill={tanks} />
      {/* the weight marker: a ringed dot with G */}
      <circle cx={cx} cy={base - h * g} r={36} fill="#1d2228" stroke={AMBER} strokeWidth={6} />
      <line x1={cx} y1={base - h * g} x2={cx} y2={base - h * g + 70 * s} stroke={AMBER} strokeWidth={6} />
      <text x={cx} y={base - h * g + 16} textAnchor="middle" fontFamily="'Courier Prime', monospace" fontWeight={700} fontSize={48} fill={AMBER}>G</text>
      {label ? <TypeText x={cx} y={base - h - 30} t={t} at={at} text={label} size={50} color={INK} anchor="middle" /> : null}
    </g>
  );
};

const Section: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const t = m.t;
  const mode = (p.beat.params as Params).mode ?? "low";
  const ev = moments(p, m.at, m.end);
  const e = (n: string) => (ev[n] !== undefined ? ev[n]! : 1e9);

  if (mode === "low") {
    const draw = ramp(t, e("ship") - 6, 12);
    const rock = 10 * Math.sin((t - e("upright")) / 5) * Math.exp(-Math.max(0, t - e("upright")) / 18) * (t > e("upright") ? 1 : 0);
    const fill = ramp(t, e("water"), 22);
    const g = 0.55 - 0.3 * ramp(t, e("bottom"), 14);
    const zin = ramp(t, e("water"), 12) - ramp(t, e("bottom") + 6, 12);
    return (
      <Grid t={t} zoom={1 + 0.2 * zin} cx={W / 2} cy={880 + 100 * zin} tag="principle"
        html={
          <>
            <Chip t={t} at={e("tanks")} text="BALLAST" top={300} size={54} color={INK} border="#3b8fe0" />
            <Chip t={t} at={e("bottom")} text="LOW WEIGHT · UPRIGHT" top={395} size={46} color={AMBER} border={AMBER} />
          </>
        }>
        {/* the overcast sky over the section: a cloud bank */}
        <rect x={-200} y={160} width={W + 400} height={330} fill="#4a5560" opacity={0.8} />
        {Array.from({ length: 9 }, (_, i) => <ellipse key={`c${i}`} cx={-60 + i * 150 + ((t * 0.8) % 150)} cy={300 + 40 * Math.sin(i * 1.3)} rx={130} ry={70} fill={i % 2 ? "#6b7680" : "#5c6772"} opacity={0.9} />)}
        <rect x={-200} y={WL} width={W + 400} height={500} fill="#3d5868" opacity={0.85} />
        {Array.from({ length: 6 }, (_, i) => <path key={i} d={`M ${-200 + ((t * 2 + i * 70) % 140)} ${WL + 40 + i * 50} q 35 -16 70 0 t 70 0 t 70 0 t 70 0 t 70 0 t 70 0 t 70 0 t 70 0 t 70 0 t 70 0 t 70 0 t 70 0 t 70 0 t 70 0 t 70 0 t 70 0 t 70 0 t 70 0`} stroke="#9fc0d0" strokeWidth={4} fill="none" opacity={0.5} />)}
        <line x1={-200} y1={WL} x2={W + 200} y2={WL} stroke="#cfe3ef" strokeWidth={5} strokeDasharray="30 14" />
        <Alive x={W / 2} y={1080} hit={e("water")} idle={0}>
          <HullSection cx={W / 2} base={1080} s={1.25} fill={fill} g={g} tilt={rock} tanks="#3b8fe0" draw={draw} t={t} />
        </Alive>
        {fill > 0.02 && fill < 0.98 ? <path d={`M ${W / 2 + 60} 540 C ${W / 2 + 60} 800, ${W / 2 + 40} 900, ${W / 2 + 20} 1000`} stroke="#3b8fe0" strokeWidth={14} fill="none" strokeDasharray="22 16" strokeDashoffset={-t * 4} /> : null}
      </Grid>
    );
  }
  // turn: what the program believed vs the real hull
  const split = ramp(t, e("program") - 4, 12);
  const tip = ramp(t, e("hard"), 12);
  const back = ramp(t, e("hard") + 14, 18);
  const realG = 0.42 + 0.12 * ramp(t, e("unstable"), 12);
  const leftTilt = -16 * tip * (1 - back);
  const rightTilt = -16 * tip - 18 * back;
  return (
    <Grid t={t} zoom={1} cx={W / 2} cy={880} tag="principle"
      html={
        <>
          {t >= e("fine") && <StampHtml t={t} at={e("fine")} text="FINE ✓" x={90} y={360} size={64} color={GREEN} rot={-5} />}
          {t >= e("unstable") && <StampHtml t={t} at={e("unstable")} text="TOO LITTLE" x={560} y={360} size={56} color={RED} rot={5} />}
        </>
      }>
      <rect x={-200} y={WL} width={W + 400} height={500} fill="#3d5868" opacity={0.85} />
      <line x1={-200} y1={WL} x2={W + 200} y2={WL} stroke="#cfe3ef" strokeWidth={5} strokeDasharray="30 14" />
      <line x1={W / 2} y1={480} x2={W / 2} y2={1150} stroke={INK} strokeWidth={4} strokeDasharray="14 12" opacity={split} />
      <Alive x={W / 2 - 250 * split} y={1080} hit={e("fine")} idle={0}>
        <HullSection cx={W / 2 - 250 * split} base={1080} s={0.82} fill={0.95} g={0.28} tilt={leftTilt} tanks="#3b8fe0" label="PROGRAM" t={t} at={e("program")} />
      </Alive>
      {split > 0.05 ? (
        <Alive x={W / 2 + 250 * split} y={1080} hit={e("unstable")} idle={0}>
          <HullSection cx={W / 2 + 250 * split} base={1080} s={0.82} fill={0.95 - 0.55 * ramp(t, e("unstable"), 10)} g={realG} tilt={rightTilt} tanks={t >= e("unstable") ? RED : "#3b8fe0"} label="REAL" t={t} at={e("Really")} />
        </Alive>
      ) : null}
    </Grid>
  );
};
export default Section;
