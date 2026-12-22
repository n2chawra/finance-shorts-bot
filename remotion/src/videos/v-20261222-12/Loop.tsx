// "Check the pole, then flip."
// The camera glides back north to Dublin and settles on "Check": Ireland's flag on its pole, as in the hook; on "pole"
// a ring pulses up the pole and its green hoist stripe glows under a bouncing arrow; on "flip" the flag starts to turn
// over and, as the line ends, the two flags grow out of it and slide one onto the other in the middle of the frame,
// exactly the hook's first frame, so the video loops.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Glow, ImpactRing, INK, Stage, View, motion } from "../../flat/kit";
import { FlagArt } from "../../flat/flags";
import { At, CI, DUB, DUBLIN, IE, INKC, NightMap, PoleFlag, Q, SEA, camMix } from "./props";

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ch = m.at("check", 2), po = m.at("pole", 12), fl = m.at("flip", 22);
  const cam = camMix({ center: [-6, 44], scale: 1500 }, DUB, m.lerp([0, ch + 10], [0, 1]));
  const grow = m.lerp([fl + 6, m.end], [0, 1]);                  // the hook's overlay growing out of the pole flag
  const slide = m.lerp([fl + 8, m.end], [0, 1], (x) => 1 - Math.pow(1 - x, 3));   // ends where the hook starts
  return (
    <Stage p={p} bg={SEA} vignette={0.3}>
      <View zoom={1.02 + m.lerp([0, m.end], [0, 0.02])}>
        <NightMap w={p.tl.width} h={p.tl.height} cam={cam} colors={{ [IE]: { fill: "#169b62", flag: "Ireland", k: m.lerp([po - 2, po + 8], [0, 1]) } }}>
          <At at={DUBLIN}>{(x0, y) => { const x = x0 + 120; return (
            <g opacity={1 - 0.8 * grow}>
              <ImpactRing x={x} y={y - 300} r={60} p={m.lerp([po, po + 14], [0, 1])} color="#ffd84a" flat={2.4} />
              <Glow x={x + 85} y={y - 515} r={150} color="#3dff9a" o={0.8 * m.pulse(po + 6, 12)} />
              <PoleFlag x={x - 240} y={y + 60} kind="ie" w={480} pole={700} flip={m.lerp([fl, m.end], [0, 0.18])} hit={po} t={m.t} />
              {m.t >= po ? (
                <g transform={`translate(${x + 85} ${y - 660 - 12 * Math.abs(Math.sin(m.t / 4))})`} opacity={1 - m.lerp([fl - 4, fl + 2], [0, 1])}>
                  <path d="M -34 -110 L 34 -110 L 34 -50 L 70 -50 L 0 0 L -70 -50 L -34 -50 Z" fill="#ffd84a" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
                </g>
              ) : null}
            </g>
          ); }}</At>
        </NightMap>
      </View>
      {grow > 0 ? (
        <g opacity={grow} transform={`translate(${820 - 280 * grow} ${300 + 460 * grow}) scale(${0.53 + 0.47 * grow}) rotate(-3)`}>
          <g transform="translate(-470 -235)">
            <rect x={-6} y={-6} width={952} height={482} fill={INKC} /><FlagArt name={IE} x={0} y={0} w={940} h={470} />
            <g transform={`translate(${380 * slide} ${-60 * slide})`} opacity={0.94}>
              <rect x={-6} y={-6} width={717} height={482} fill={INKC} /><FlagArt name={CI} x={0} y={0} w={705} h={470} />
            </g>
          </g>
          <Q x={0} y={420} s={230} k={grow} />
        </g>
      ) : null}
    </Stage>
  );
};
export default Loop;
