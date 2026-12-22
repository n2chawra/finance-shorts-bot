// "Flip Ireland's flag, and you get another country."
// Frame 0 (story.json first_ten): over Ireland at night, the two flags laid one on the other, Ireland's end sticking
// out past the other, already sliding together, no country named. On "Flip" the pair shrinks onto the pole over Dublin
// (a match cut under a soft flash, the same map behind, so the camera never jumps) and Ireland's tricolour, huge on its
// pole, is caught mid-turn: it swings through edge-on with a whoosh of arcs and lands flipped on "flag" with an
// overshoot and settle, orange now at the far end; on "Ireland's" the island traces round and IRELAND writes on; on
// "another" a big ? drops onto the flag from above and spins once on "country" while the camera eases in close.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Flash, ImpactRing, Stage, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { FlagArt } from "../../flat/flags";
import { At, CI, DUB, DUBLIN, IE, INKC, NightMap, PoleFlag, Q, SEA } from "./props";

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fl = m.at("flip", 4), ir = m.at("irelands", 10), fg = m.at("flag", 22), an = m.at("another", 34), co = m.at("country", 44);
  // the overlay: the two flags, the 3:2 one sliding onto the 2:1 one from frame 0, then shrinking onto the pole on "Flip"
  const slide = m.lerp([0, fl], [1, 0], (x) => 1 - Math.pow(1 - x, 3));
  const gone = m.lerp([fl - 4, fl + 8], [0, 1]);
  const peel = m.lerp([fl - 4, fl + 3], [0, 1]);   // the 3:2 flag slides away off the pair first
  // the flip: mid-turn when the shot opens, edge-on near "Ireland's", over by "flag", overshooting a little and settling
  const turn = m.lerp([fl + 7, fg + 2], [0, 1.06], (x) => x * x * (3 - 2 * x));
  const flip = m.t < fg + 2 ? turn : 1 + 0.06 * Math.exp(-(m.t - fg - 2) / 5) * Math.cos((m.t - fg - 2) / 2.2);
  const swinging = m.t > fl && m.t < fg + 6 ? Math.sin(Math.PI * Math.min(1, (m.t - fl) / (fg + 6 - fl))) : 0;
  const qk = m.pop(an, 9, 150);
  return (
    <Stage p={p} bg={SEA} vignette={0.3}>
      <View zoom={1.02 + m.lerp([0, an], [0, 0.03]) + m.lerp([an, an + 16], [0, 0.12])} cx={m.lerp([an, an + 16], [540, 460])} cy={m.lerp([an, an + 16], [960, 860])}>
        <NightMap w={p.tl.width} h={p.tl.height} cam={DUB} colors={{ [IE]: { fill: "#169b62", flag: "Ireland", trace: m.lerp([ir - 2, ir + 24], [0, 1]) } }}>
          <MapLabel at={[-8.2, 51.2]} text="IRELAND" size={70} k={m.pop(ir)} hit={ir} />
          <At at={DUBLIN}>{(x0, y) => { const x = x0 + 120; return (
            <g>
              {gone < 0.85 ? null : (
                <g>
                  {swinging > 0.05 ? [0, 1, 2].map((i) => (
                    <path key={i} d={`M ${x - 40 - i * 60} ${y - 640 + i * 40} Q ${x - 300} ${y - 760 - i * 20} ${x - 560 + i * 40} ${y - 620 + i * 50}`}
                      fill="none" stroke="#ffffff" strokeWidth={10 - i * 2} strokeLinecap="round" opacity={0.55 * swinging} />
                  )) : null}
                  <PoleFlag x={x - 240} y={y + 60} kind="ie" w={480} pole={700} flip={flip} t={m.t} hit={fg} />
                  <ImpactRing x={x - 250} y={y - 515} r={150} p={m.lerp([fg, fg + 14], [0, 1])} color="#ffd84a" />
                  <g transform={`translate(0 ${-260 * (1 - Math.min(1, qk))})`}>
                    <Q x={x} y={y - 520} s={220} spin={m.lerp([co, co + 18], [0, 360])} k={qk} hit={co} />
                  </g>
                </g>
              )}
            </g>
          ); }}</At>
        </NightMap>
      </View>
      {gone < 1 ? (
        <g opacity={gone < 0.85 ? 1 : (1 - gone) / 0.15} transform={`translate(${540 + 280 * gone} ${760 - 460 * gone}) scale(${1 - 0.47 * gone}) rotate(${-3 + 2 * Math.sin(m.t / 4)})`}>
          <g transform="translate(-470 -235)">
            <rect x={-6} y={-6} width={952} height={482} fill={INKC} /><FlagArt name={IE} x={0} y={0} w={940} h={470} />
            <g transform={`translate(${380 * slide + 900 * peel} ${-60 * slide - 200 * peel}) rotate(${20 * peel})`} opacity={0.94 * (1 - peel)}>
              <rect x={-6} y={-6} width={717} height={482} fill={INKC} /><FlagArt name={CI} x={0} y={0} w={705} h={470} />
            </g>
          </g>
          <Q x={0} y={420 - 160 * gone} s={230} spin={8 * Math.sin(m.t / 4)} />
        </g>
      ) : null}
      <Flash k={0.3 * m.pulse(fl + 3, 5)} />
    </Stage>
  );
};
export default Hook;
