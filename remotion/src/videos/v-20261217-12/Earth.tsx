// Payoff: "Squeeze every person on Earth into America, and Bangladesh is still {x_ratio} as crowded." The world: streams
// of people pour out of every continent into the United States; the other continents fade pale and empty; the camera
// eases onto North America as the US fills edge to edge and turns deep red. On "Bangladesh" a magnifying glass opens
// over the Atlantic beside it: Bangladesh drawn big inside it (labelled, magnified, its flag on the tag), darker than
// the packed US and packed tighter with people; a ratio sign drops between them on "still" and punches on "crowded" as
// Bangladesh darkens again and its people squeeze in.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, Ring, STROKE, Stage, View, motion } from "../../flat/kit";
import { Sign } from "../../flat/life";
import { FlagArt } from "../../flat/flags";
import { country, useMap } from "../../flat/map";
import { CountryDots } from "../../flat/people";
import { BD, DMap, KmTile, On, SEA, US, camMix, dataOf, figOf } from "./props";

/** Bangladesh's own outline on the current map (no lifted shadow), for drawing magnified inside the glass. */
const BdShape: React.FC<{ fill: string }> = ({ fill }) => {
  const { path } = useMap();
  const c = country("Bangladesh");
  const d = c ? path(c) ?? undefined : undefined;
  return d ? <path d={d} fill={fill} stroke={INK} strokeWidth={1.2} strokeLinejoin="round" /> : null;
};

const FROM: [number, number][] = [[15, 50], [20, 5], [80, 25], [110, 35], [-60, -15], [135, -25]];
const LENS = { x: 770, y: 540, r: 240 };

const Earth: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const d = dataOf(p), fig = figOf(p);
  const sq = m.at("squeeze", 9), ea = m.at("earth", 45), am = m.at("america", 57), bd = m.at("bangladesh", 84), st = m.at("still", 107), cr = m.at("crowded", 159);
  const cam = camMix({ center: [-20, 25], scale: 230 }, { center: [-80, 33], scale: 560 }, m.lerp([ea, am + 24], [0, 1]));
  const pour = m.lerp([sq, am + 10], [0, 1]);
  const open = m.pop(bd, 13, 150);
  const R = LENS.r * Math.min(1.05, open);
  const squeeze = m.lerp([cr - 4, cr + 10], [0, 1]);
  const ratio = Math.max(1, parseFloat(fig.ratio ?? "") || 1);   // the code-computed ratio from params.fig, read back to fill the tiles
  return (
    <Stage p={p} bg={SEA} vignette={0.3}>
      <View zoom={1.03 + m.wave(80, 0.006)}>
        <DMap w={p.tl.width} h={p.tl.height} cam={cam} data={d} fill={1 - 0.85 * m.lerp([ea, ea + 18], [0, 1])}
          flagged={{ [US]: { fill: "#7e1530", k: Math.max(m.lerp([sq + 10, am + 10], [0, 0.8]), m.lerp([am, am + 14], [0, 1])), trace: m.lerp([am, am + 18], [0, 1]), flag: undefined } }}>
          {FROM.map((f, i) => <CountryDots key={i} name={US} n={40} k={pour} from={f} r={5} t={m.t} seed={`e${i}`} />)}
          {open > 0.01 ? (
            <On at={BD} draw={(x, y) => {
              // Bangladesh's own outline (its true place, off to the east) carried into the glass and magnified there
              const s = (R * 1.2) / (cam.scale * 6.6 * (Math.PI / 180));
              return (
                <g>
                  <defs><clipPath id="eLens"><circle cx={LENS.x} cy={LENS.y} r={R} /></clipPath></defs>
                  <circle cx={LENS.x + 10} cy={LENS.y + 14} r={R} fill={INK} opacity={0.35} />
                  <circle cx={LENS.x} cy={LENS.y} r={R} fill="#f3e6c4" />
                  <circle cx={LENS.x} cy={LENS.y} r={R} fill="#2b4a63" opacity={0.25} />
                  <g clipPath="url(#eLens)">
                    <g transform={`translate(${LENS.x} ${LENS.y + 10}) scale(${s}) translate(${-x} ${-y})`}>
                      <BdShape fill={squeeze > 0 ? "#2a0310" : "#3a0516"} />
                      <CountryDots name="Bangladesh" n={44} k={m.lerp([bd + 6, bd + 22], [0, 1])} r={11 / s} color="#fff6c8" t={m.t * 2} seed="lens" />
                      <CountryDots name="Bangladesh" n={30} k={squeeze} r={9 / s} color="#fff6c8" t={m.t * 2} seed="lens2" />
                    </g>
                  </g>
                  <circle cx={LENS.x} cy={LENS.y} r={R} fill="none" stroke={INK} strokeWidth={22} />
                  <circle cx={LENS.x} cy={LENS.y} r={R * 0.96} fill="none" stroke="#ffffff" strokeWidth={5} opacity={0.6} />
                  <path d={`M ${LENS.x - R * 0.66} ${LENS.y - R * 0.3} A ${R * 0.72} ${R * 0.72} 0 0 1 ${LENS.x - R * 0.25} ${LENS.y - R * 0.66}`} fill="none" stroke="#ffffff" strokeWidth={14} strokeLinecap="round" opacity={0.6} />
                  <line x1={LENS.x - R * 0.7} y1={LENS.y + R * 0.7} x2={LENS.x - R * 1.0} y2={LENS.y + R * 1.0} stroke={INK} strokeWidth={46} strokeLinecap="round" />
                  <line x1={LENS.x - R * 0.72} y1={LENS.y + R * 0.72} x2={LENS.x - R * 0.98} y2={LENS.y + R * 0.98} stroke="#8a5a2b" strokeWidth={30} strokeLinecap="round" />
                  <g opacity={Math.min(1, open)} transform={`translate(${LENS.x} ${LENS.y - R - 54})`}>
                    <rect x={-250} y={-46} width={500} height={92} rx={18} fill="#fffaf0" stroke={INK} strokeWidth={STROKE} />
                    <FlagArt name="Bangladesh" x={-226} y={-24} w={72} h={48} wave={false} />
                    <rect x={-226} y={-24} width={72} height={48} fill="none" stroke={INK} strokeWidth={3} />
                    <text x={36} y={4} fontFamily="Poppins" fontWeight={900} fontSize={54} textAnchor="middle" dominantBaseline="central" fill={INK}>BANGLADESH</text>
                  </g>
                </g>
              );
            }} />
          ) : null}
          <On at={[-98, 38]} draw={(x, y) => <KmTile x={x} y={y} s={150} k={m.lerp([st + 4, st + 16], [0, 1])} fill={m.lerp([st + 10, st + 24], [0, 1]) / ratio} />} />
          <KmTile x={LENS.x + 10} y={LENS.y + 30} s={150} k={m.lerp([st + 10, st + 22], [0, 1])} fill={m.lerp([st + 16, st + 30], [0, 1])} />
          <Ring x={LENS.x} y={LENS.y} r={LENS.r + 26} k={m.lerp([cr - 2, cr + 10], [0, 1])} seed="lensring" />
          <Sign x={540} y={1330} text={`${fig.ratio ?? ""} AS CROWDED`} size={60} h={124} pole={150} k={m.pop(st)} hit={cr} />
        </DMap>
      </View>
    </Stage>
  );
};
export default Earth;
