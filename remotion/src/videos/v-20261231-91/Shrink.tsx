// Shrink: "Because as it hardens, concrete shrinks, pulling on itself end to end,"
// The fresh walk at night, its face seen side on between its wooden forms under the streetlight: "hardens" the wet,
// dark, glossy slab steams and pales; "shrinks" the whole slab draws in toward its middle, every stone with it, and
// dark gaps open at both forms (the camera slides to the left end to watch the gap grow); "pulling" strain lines
// flicker thicker toward the middle; "end" the camera comes back and closes in as a hairline tears open in the middle.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, Glow, INK, Stage, View, motion, shade } from "../../flat/kit";
import { SlabSection } from "../../flat/home/street";
import { Steam } from "../../flat/home/effects";
import { cam, lp } from "./props";

const WOOD = "#b8874f";
const Y0 = 880, H = 420;
const Shrink: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const ha = m.at("hardens", 30), sh = m.at("shrinks", 60), pu = m.at("pulling", 74), en = m.at("end", 104);
  const pale = lp(m, [0, ha, sh + 6], [0, 0.35, 1]);
  const pull = lp(m, [sh - 4, pu, en], [0, 0.6, 1]);
  const sx = 1 - 0.1 * pull;                 // the slab draws in toward x 540
  const tear = lp(m, [en - 4, en + 6, m.end], [0, 0.5, 0.75]);
  const c = cam(m, [{ f: 0, z: 1.08, cx: 540, cy: 1040 }, { f: pu - 6, z: 1.12, cx: 250, cy: 1080 }, { f: en - 8, z: 1.3, cx: 540, cy: 1090 }], 26);
  return (
    <Stage p={p} bg="#141c44">
      <View zoom={c.zoom} cx={c.cx} cy={c.cy}>
        {/* the night street behind: the house's dark front, a lit window, the streetlight */}
        <rect x={-300} y={-300} width={1680} height={1200} fill="#18224d" />
        {Array.from({ length: 40 }, (_, i) => <circle key={i} cx={-200 + ((i * 137) % 1480)} cy={-200 + ((i * 89) % 600)} r={2 + (i % 3)} fill="#ffffff" opacity={0.5 + 0.4 * Math.sin(f / 9 + i)} />)}
        <path d="M-300,640 L-120,380 L700,380 L880,640 Z" fill="#23284a" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        <rect x={-300} y={640} width={1180} height={200} fill="#2c3354" stroke={INK} strokeWidth={6} />
        <rect x={200} y={680} width={180} height={110} fill="#ffcf7a" stroke={INK} strokeWidth={5} />
        <Glow x={290} y={735} r={180} color="#ffcf7a" o={0.35} />
        <rect x={960} y={260} width={22} height={600} fill="#3a4056" stroke={INK} strokeWidth={4} />
        <path d="M971,260 q0,-60 -70,-60 l-40,0" fill="none" stroke="#3a4056" strokeWidth={14} strokeLinecap="round" />
        <Glow x={860} y={220} r={70} color="#fff6d0" o={0.95} />
        <path d="M860,222 L420,1320 L1300,1320 Z" fill="#ffb861" opacity={0.12} />
        {/* the lawn's edge, the forms, the dark gaps where the slab has drawn back */}
        <rect x={-300} y={840} width={1680} height={40} fill="#2f4a33" />
        <rect x={-60} y={Y0} width={1200} height={H} fill="#07091a" />
        {/* the slab, drawing in on itself */}
        <Alive x={540} y={Y0 + H / 2} hit={sh} idle={0}><g transform={`translate(540 0) scale(${sx} 1) translate(-540 0)`}>
          <SlabSection x={-60} y={Y0} w={1200} h={H} t={f} groove={0} base={false} crack={tear} strain={lp(m, [sh, pu + 6, en + 10], [0, 1, 0.6])} seed="sh91" />
          <rect x={-60} y={Y0} width={1200} height={H} fill="#55565e" opacity={0.6 * (1 - pale)} />
          <rect x={-40} y={Y0 + 12} width={700} height={16} fill="#ffffff" opacity={0.32 * (1 - pale)} transform={`translate(${200 * Math.sin(f / 40)} 0)`} />
          {/* the pull, thickest at the middle: short tension marks drawn toward the centre from each side */}
          {pull > 0.05 ? Array.from({ length: 8 }, (_, i) => {
            const side = i % 2 ? 1 : -1, d = 40 + Math.floor(i / 2) * 50, yy = Y0 + 70 + ((i * 83) % (H - 140));
            return <path key={i} d={`M${540 + side * d},${yy} l${-side * 26},${8 - (i % 3) * 8}`} stroke={INK} strokeWidth={3} opacity={pull * (0.3 + 0.6 * Math.abs(Math.sin(f / 4 + i)))} />;
          }) : null}
        </g></Alive>
        {[[-220, -60], [1140, 1300]].map(([a, b], i) => <g key={i}><rect x={a} y={Y0 - 30} width={b! - a!} height={H + 60} fill={WOOD} stroke={INK} strokeWidth={6} />{[0, 1, 2].map((k) => <line key={k} x1={a! + 20} y1={Y0 + 40 + k * 140} x2={b! - 20} y2={Y0 + 60 + k * 140} stroke={shade(WOOD, -0.25)} strokeWidth={4} />)}</g>)}
        {/* steam off the curing slab while it hardens */}
        {[120, 520, 900].map((sx0, i) => <Steam key={sx0} x={sx0} y={Y0} t={f + i * 30} h={220} k={0.9 * (1 - lp(m, [sh, en], [0, 1]))} color="#c9d2ea" />)}
        <rect x={-300} y={Y0 + H} width={1680} height={900} fill={shade("#2f4a33", -0.2)} />
        <rect x={-300} y={Y0 + H} width={1680} height={16} fill={INK} opacity={0.4} />
      </View>
    </Stage>
  );
};
export default Shrink;
