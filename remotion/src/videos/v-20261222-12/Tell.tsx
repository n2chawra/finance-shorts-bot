// "Green at the pole: Ireland. Orange: Côte d'Ivoire."
// One calm map from Ireland down to the Gulf of Guinea, Ireland near the top and Côte d'Ivoire near the bottom, both
// flags flying on their poles; the camera only breathes in slowly, and the focus moves by light, not by a pan. On
// "Green" the lower half dims, Ireland's flag punches, its green stripe by the pole glows and a bouncing arrow points
// at it while a ✓ stamps on; on "Ireland" the island floods green with a ring. On "Orange" the light moves down: the
// top dims, the other flag punches, its orange stripe by the pole glows under the arrow and a ✓ stamps; on "Côte" the
// country floods orange with a ring.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Glow, ImpactRing, INK, Stage, Stamp, View, motion } from "../../flat/kit";
import { ABIDJAN, At, CI, DUBLIN, IE, NightMap, PoleFlag, SEA } from "./props";

const Arrow: React.FC<{ x: number; y: number; k: number; t: number; rot?: number }> = ({ x, y, k, t, rot = 0 }) => k <= 0 ? null : (
  <g transform={`translate(${x} ${y}) rotate(${rot}) translate(0 ${-14 * Math.abs(Math.sin(t / 4)) - 120 * (1 - Math.min(1, k))})`} opacity={Math.min(1, k * 2)}>
    <path d="M -34 -110 L 34 -110 L 34 -50 L 70 -50 L 0 0 L -70 -50 L -34 -50 Z" fill="#ffd84a" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
  </g>
);

const Tell: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const gr = m.at("green", 2), ir = m.at("ireland", 14), or = m.at("orange", 26), co = m.at("côte", 38);
  const cam = { center: [-4, 31] as [number, number], scale: 1000 };
  const topFocus = m.lerp([gr - 2, gr + 8], [0, 1]) * (1 - m.lerp([or - 8, or + 8], [0, 1]));
  const lowFocus = m.lerp([or - 8, or + 8], [0, 1]);
  const W1 = 360, W2 = 320;
  return (
    <Stage p={p} bg={SEA} vignette={0.3}>
      <View zoom={1.02 + m.lerp([0, m.end], [0, 0.06])} cy={m.lerp([0, m.end], [960, 940])}>
        <NightMap w={p.tl.width} h={p.tl.height} cam={cam} colors={{ [IE]: { fill: "#169b62", k: m.lerp([ir - 2, ir + 8], [0, 1]) }, [CI]: { fill: "#ff8f1c", k: m.lerp([co - 2, co + 8], [0, 1]) } }}>
          <defs>
            <linearGradient id="tellDimLow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0b1224" stopOpacity="0" /><stop offset="0.25" stopColor="#0b1224" stopOpacity="1" /></linearGradient>
            <linearGradient id="tellDimTop" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#0b1224" stopOpacity="0" /><stop offset="0.25" stopColor="#0b1224" stopOpacity="1" /></linearGradient>
          </defs>
          <rect x={-200} y={760} width={1500} height={1600} fill="url(#tellDimLow)" opacity={0.4 * topFocus} />
          <rect x={-200} y={-400} width={1500} height={1560} fill="url(#tellDimTop)" opacity={0.4 * lowFocus} />
          <At at={DUBLIN}>{(x, y) => (
            <g>
              <Glow x={x - 60} y={y + 10} r={150} color="#3dff9a" o={0.7 * m.pulse(ir + 6, 14)} />
              <ImpactRing x={x - 60} y={y} r={90} p={m.lerp([ir, ir + 14], [0, 1])} color="#7dffb5" />
              <Glow x={x + 40 + W1 / 6} y={y - 300 + W1 / 4} r={130} color="#3dff9a" o={0.8 * m.pulse(gr + 8, 14)} />
              <PoleFlag x={x + 40} y={y + 20} kind="ie" w={W1} pole={320} hit={gr} t={m.t} seed="tellie" />
              <rect x={x + 40} y={y - 300} width={W1 / 3} height={W1 / 2} fill="#ffffff" opacity={0.35 * m.pulse(gr + 8, 10)} />
              <Arrow x={x + 20} y={y - 210} rot={-90} k={m.pop(gr + 2) * (1 - m.lerp([or - 6, or], [0, 1]))} t={m.t} />
              <Stamp x={x + 40 + W1 / 2} y={y - 30} text="✓" size={96} k={m.pop(gr + 8)} rot={-8} color="#169b62" />
            </g>
          )}</At>
          <At at={ABIDJAN}>{(x, y) => (
            <g>
              <Glow x={x - 20} y={y - 100} r={190} color="#ffa030" o={0.7 * m.pulse(co + 6, 14)} />
              <ImpactRing x={x - 20} y={y - 120} r={110} p={m.lerp([co, co + 14], [0, 1])} color="#ffc070" />
              <Glow x={x + 20 + W2 / 6} y={y - 350 + W2 / 3} r={130} color="#ffb040" o={0.8 * m.pulse(or + 8, 14)} />
              <PoleFlag x={x + 20} y={y - 20} kind="ci" w={W2} pole={330} hit={or} t={m.t} seed="tellci" />
              <rect x={x + 20} y={y - 350} width={W2 / 3} height={W2 / 1.5} fill="#ffffff" opacity={0.35 * m.pulse(or + 8, 10)} />
              <Arrow x={x + 20 + W2 / 6} y={y - 370} k={m.pop(or + 2)} t={m.t} />
              <Stamp x={x + 250} y={y - 100} text="✓" size={96} k={m.pop(or + 8)} rot={-8} color="#d96b00" />
            </g>
          )}</At>
        </NightMap>
      </View>
    </Stage>
  );
};
export default Tell;
