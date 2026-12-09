// Nut (flat, instrument-panel grid): a cut straight through the nut and the screw, the screw's square thread meshing with
// the nut's. Modes (params.mode):
//   grease  the cut draws on; the nut's teeth light (THREAD); an amber grease film flows between the teeth, then thins
//           and breaks into dry patches; the grease gauge's needle drops into red;
//   wear    dry: the screw's teeth slide up and down past the nut's; STEEL, BRONZE; sparks and bronze dust at the
//           contact; the nut's teeth shrink to slivers and the gaps between them grow.
import React from "react";
import { random } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { AMBER, Chip, Grid, H, INK, moments, PGREEN, punch, ramp, RED, TypeText, W } from "./ui";

type Params = { mode?: string };
const CX = W / 2, TOP = 520, BOT = 1080, PITCH = 112, CORE = 170, TOOTH = 105;

const Nut: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const t = m.t;
  const mode = (p.beat.params as Params).mode ?? "grease";
  const ev = moments(p, m.at, m.end);
  const e = (n: string) => (ev[n] !== undefined ? ev[n]! : 1e9);

  const draw = mode === "grease" ? ramp(t, e("wrong") - 4, 16) : 1;
  const lit = mode === "grease" ? ramp(t, e("thread"), 8) : 0;
  const greaseIn = mode === "grease" ? ramp(t, e("grease"), 14) : 0;
  const greaseBreak = mode === "grease" ? ramp(t, e("wasn't"), 14) : 1;
  const gauge = mode === "grease" ? 0.85 - 0.7 * ramp(t, e("enough") - 4, 14) : 0.15;
  const slide = mode === "wear" ? 26 * Math.sin((t - e("Turn")) / 7) * ramp(t, e("Turn"), 6) : 4 * Math.sin(t / 14);
  const thin = mode === "wear" ? 0.45 * ramp(t, e("ground"), 30) + 0.4 * ramp(t, e("thinner"), 16) : 0;
  const toothH = 50 * (1 - thin);
  const dust = mode === "wear" ? ramp(t, e("ground"), 6) : 0;
  const [za, zb] = mode === "grease" ? [e("thread"), e("enough")] : [e("ground"), e("thinner")];
  const zin = ramp(t, za, 12) - ramp(t, zb, 12);
  const zoom = 1 + 0.22 * zin;
  const cy = 800;
  const cx = CX + 120 * zin;

  const rows = Math.floor((BOT - TOP) / PITCH);
  const teeth: React.ReactNode[] = [];
  for (let i = 0; i < rows; i++) {
    const y = TOP + i * PITCH;
    const vis = draw >= (i + 1) / rows ? 1 : 0;
    if (!vis) continue;
    // the nut's teeth (both walls, pointing in), between the screw's
    for (const s of [-1, 1]) {
      const x0 = s < 0 ? CX - CORE - TOOTH - 8 : CX + CORE + 8;
      const ny = y + PITCH / 2 - toothH / 2;
      const col = lit > 0.5 ? AMBER : "#c9955a";
      teeth.push(<rect key={`n${i}${s}`} x={x0} y={ny} width={TOOTH} height={Math.max(2, toothH)} fill={col} opacity={0.95} />);
      // grease in the gap above and below the screw tooth
      const g = greaseIn * (1 - greaseBreak * (random(`g${i}${s}`) > 0.35 ? 1 : 0.4));
      if (g > 0.02) teeth.push(<rect key={`g${i}${s}`} x={x0} y={y + slide - 14} width={TOOTH} height={PITCH - 40} fill="#e0a43a" opacity={0.55 * g} />);
      // the screw's tooth
      const sx = s < 0 ? CX - CORE - TOOTH : CX + CORE;
      teeth.push(<rect key={`s${i}${s}`} x={sx} y={y + slide} width={TOOTH} height={46} fill="#cfd6de" stroke="#7d8790" strokeWidth={3} />);
      // sparks and bronze dust where they rub
      if (dust > 0) {
        for (let j = 0; j < 3; j++) {
          const r = random(`d${i}${s}${j}`);
          const ph = ((t * (1.5 + r) + r * 40) % 30) / 30;
          teeth.push(<circle key={`d${i}${s}${j}`} cx={(s < 0 ? CX - CORE - 20 : CX + CORE + 20) + s * ph * 60} cy={y + slide + 40 + ph * 50} r={4 + 3 * r} fill={j === 0 ? "#ffd27a" : "#c98a3a"} opacity={dust * (1 - ph)} />);
        }
      }
    }
  }
  const gaugeHit = punch(t, e("enough"));
  return (
    <Grid t={t} zoom={zoom} cx={cx} cy={cy} tag="principle"
      html={
        <>
          {mode === "grease" && <Chip t={t} at={e("thread")} text="NUT THREAD" top={300} size={50} color={AMBER} border={AMBER} />}
          {mode === "grease" && <Chip t={t} at={e("grease")} text="GREASE" top={395} size={50} color={INK} border={AMBER} />}
          {mode === "wear" && <Chip t={t} at={e("steel")} text="STEEL SCREW" top={300} size={50} color={INK} border={PGREEN} />}
          {mode === "wear" && <Chip t={t} at={e("softer")} text="BRONZE NUT" top={395} size={50} color={AMBER} border={AMBER} />}
          {mode === "wear" && <Chip t={t} at={e("thinner")} text="THREAD THINNING" top={490} size={46} color={RED} border={RED} />}
        </>
      }>
      {/* the nut's walls and the screw's core */}
      <g opacity={draw}>
        <defs>
          <pattern id="as-hatch" width={28} height={28} patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width={28} height={28} fill="#8a6533" /><rect width={7} height={28} fill="#a97d45" /></pattern>
          <pattern id="as-steel" width={40} height={40} patternUnits="userSpaceOnUse" patternTransform="rotate(-45)"><rect width={40} height={40} fill="#9aa4ad" /><rect width={6} height={40} fill="#b7c0c8" /></pattern>
        </defs>
        <rect x={-200} y={TOP - 30} width={CX - CORE - TOOTH - 8 + 200} height={BOT - TOP + 40} fill="url(#as-hatch)" stroke="#c9955a" strokeWidth={4} />
        <rect x={CX + CORE + TOOTH + 8} y={TOP - 30} width={W + 200 - (CX + CORE + TOOTH + 8)} height={BOT - TOP + 40} fill="url(#as-hatch)" stroke="#c9955a" strokeWidth={4} />
        <rect x={CX - CORE} y={TOP - 120 + slide} width={CORE * 2} height={BOT - TOP + 240} fill="url(#as-steel)" stroke="#dfe5ea" strokeWidth={4} />
        <line x1={CX} y1={TOP - 120 + slide} x2={CX} y2={BOT + 120 + slide} stroke="#5d666e" strokeWidth={3} strokeDasharray="18 12" />
      </g>
      <Alive x={CX} y={BOT} hit={mode === "grease" ? e("grease") : e("ground")} idle={0}>{teeth}</Alive>
      {/* the grease gauge under the cut */}
      <Alive x={CX} y={BOT + 94} hit={mode === "grease" ? e("enough") : e("thinner")} idle={0}>
      <g transform={`translate(${CX} ${BOT + 50}) scale(${1 + 0.08 * gaugeHit})`}>
        <rect x={-240} y={0} width={480} height={44} rx={8} fill="rgba(4,8,6,0.88)" stroke={PGREEN} strokeWidth={3} />
        <rect x={-236} y={4} width={472 * 0.3} height={36} fill={RED} opacity={0.55} />
        <rect x={-236 + 472 * 0.3} y={4} width={472 * 0.7} height={36} fill={PGREEN} opacity={0.35} />
        <polygon points={`${-240 + 480 * gauge},-6 ${-252 + 480 * gauge},-30 ${-228 + 480 * gauge},-30`} fill={gauge < 0.3 ? RED : INK} />
        <TypeText x={0} y={96} t={t} at={-40} text="GREASE" size={46} color={INK} anchor="middle" />
      </g>
      </Alive>
      <rect x={0} y={H} width={1} height={1} fill="none" />
    </Grid>
  );
};
export default Nut;
