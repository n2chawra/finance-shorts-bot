// Vent: "while the roof pipe lets air in, so the straw can't empty your sink's bend and let sewer smell up."
// Wide on the house: "roof" the vent cap puffs; "pipe" the vent pipe lights from the stack up through the attic;
// "air" the camera rises to the roof and air chevrons stream down the vent into the stack; "straw" the camera settles
// on the kitchen and a round lens opens on the sink's U-bend, its water held as the drain tugs at it and air answers
// the tug; "bend" a SINK BEND tag on the lens; "smell" green sewer smell creeps up from the drain side and stops
// under the water, a red X stamped on it.
import React, { useId } from "react";
import type { SceneProps } from "../../scenes/kit";
import { Glow, INK, Stage, Stamp, Tag, View, motion } from "../../flat/kit";
import { Pipe } from "../../flat/house";
import { Chevrons, HouseScene, VENT, cam } from "./props";

const LX = 380, LY = 760, LR = 240;
const UB: [number, number][] = [[300, 520], [300, 820], [410, 820], [410, 735], [700, 735]];

const Lens: React.FC<{ open: number; t: number; tug: number; smell: number; air: number }> = ({ open, t, tug, smell, air }) => {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  if (open <= 0.01) return null;
  const R = LR * (0.35 + 0.65 * open);
  // the water held in the U: from the left leg's level, round the bottom, up to the arm's lip
  const hold = 0.274 + 0.05 * tug;
  return (
    <g opacity={Math.min(1, open * 2)}>
      <defs><clipPath id={`ln${uid}`}><circle cx={LX} cy={LY} r={R} /></clipPath></defs>
      <circle cx={LX + 10} cy={LY + 14} r={R} fill={INK} opacity={0.3} />
      <g clipPath={`url(#ln${uid})`}>
        <rect x={LX - LR} y={LY - LR} width={LR * 2} height={LR * 2} fill="#efe3cc" />
        <rect x={LX - LR} y={LY - LR} width={LR * 2} height={70} fill="#d8d2c6" />
        {/* the sink basin and its drain */}
        <path d={`M180,${LY - LR + 70} L420,${LY - LR + 70} Q400,${LY - LR + 150} 330,${LY - LR + 160} L270,${LY - LR + 160} Q200,${LY - LR + 150} 180,${LY - LR + 70} Z`} fill="#c9ced8" stroke={INK} strokeWidth={6} />
        <Pipe points={UB} w={86} k0={hold} k={0.66} t={t} flow={0} round={60} />
        {/* the held water's surfaces, wobbling with the tug */}
        <rect x={273} y={UB[0]![1] + hold * 785 - 4 + Math.sin(t / 4) * 3} width={54} height={8} fill="#ffffff" opacity={0.8} />
        {/* air answering the tug from the drain side */}
        <Chevrons pts={[[690, 735], [440, 735]]} k={1} t={t} speed={0.8} n={4} size={30} color="#bfe6ff" o={air} />
        {/* the smell from the drain side, stopped under the water */}
        {smell > 0 ? [0, 1, 2].map((i) => {
          const q = ((t * 1.4 + i * 30) % 90) / 90;
          const x = 640 - 190 * q;
          return <path key={i} d={`M${x},${735 + Math.sin(t / 5 + i) * 10} q-26,-22 -52,0 q-26,22 -52,0`} fill="none" stroke="#6aa82e" strokeWidth={16} strokeLinecap="round" opacity={smell * (1 - q * 0.6)} />;
        }) : null}
        <Glow x={LX - 60} y={LY - 80} r={200} color="#ffffff" o={0.14} />
      </g>
      <line x1={LX + R * 0.72} y1={LY + R * 0.72} x2={LX + R * 1.2} y2={LY + R * 1.2} stroke={INK} strokeWidth={R * 0.15} strokeLinecap="round" />
      <circle cx={LX} cy={LY} r={R} fill="none" stroke={INK} strokeWidth={R * 0.08} />
      <circle cx={LX} cy={LY} r={R * 0.955} fill="none" stroke="#ffffff" strokeWidth={4} opacity={0.7} />
    </g>
  );
};

const Vent: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const roof = m.at("roof", 10), pipe = m.at("pipe", 17), air = m.at("air", 37), straw = m.at("straw", 58), sink = m.at("sink", 94), bend = m.at("bend", 105), smell = m.at("smell", 138);
  const c = cam(m, [{ f: 0, z: 1.0, cx: 540, cy: 860 }, { f: air - 14, z: 1.12, cx: 500, cy: 700 }, { f: straw - 26, z: 1.22, cx: 430, cy: 850 }], 44);
  const top = VENT[1]!;
  const puff = m.pulse(roof + 6, 10);
  const vent = m.lerp([pipe - 4, air], [0.2, 1]);
  const ventPts: [number, number][] = [[top[0], top[1] + 10], [VENT[0]![0], VENT[0]![1]]];
  const open = m.lerp([straw - 6, straw + 22], [0, 1]);
  const tug = Math.max(0, Math.sin(((f - straw - 10) / 30) * Math.PI * 2)) * m.lerp([straw + 10, straw + 20], [0, 1]) * (1 - m.lerp([sink, sink + 20], [0, 1]));
  return (
    <Stage p={p} bg="#9fd3f0">
      <View zoom={c.zoom} cx={c.cx} cy={c.cy}>
        <HouseScene t={f} drain={1} stack={1} vent={vent} flow={1.5} ventFlow={0} ventGlow={m.lerp([pipe, pipe + 8], [0, 1])} />
        <Chevrons pts={ventPts} k={m.lerp([air - 4, air + 16], [0, 1])} t={f} speed={0.7} n={6} size={34} color="#ffffff" />
        {/* the puff of air over the cap */}
        <circle cx={top[0]} cy={top[1] - 60} r={30 + 60 * puff} fill="#ffffff" opacity={0.75 * puff} />
        <Tag x={top[0] + 70} y={top[1] - 30} w={280} h={88} text="AIR IN" k={m.pop(air)} out={straw + 10} bg="#ffffff" />
        <Lens open={open} t={f} tug={tug} smell={m.lerp([smell - 18, smell - 4], [0, 1])} air={m.lerp([straw + 8, straw + 18], [0, 1])} />
        <Tag x={LX - 150} y={LY + LR + 24} w={300} h={88} text="SINK BEND" k={m.pop(bend)} hit={smell} bg="#ffd84a" />
        <Stamp x={540} y={700} text="X" k={m.pop(smell)} rot={6} color="#e0352b" />
      </View>
    </Stage>
  );
};
export default Vent;
