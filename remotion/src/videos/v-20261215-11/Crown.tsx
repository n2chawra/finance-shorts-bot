// "That's bigger than today's Russia, already the biggest country on Earth." It opens where the glue beat left the
// camera. "bigger": the land swells and the fourteen republics that aren't Russia glow amber, the extra land; "Russia":
// today's Russia traces round in white inside the red, a RUSSIA TODAY tag with its flag drops onto Siberia; "biggest":
// a gold crown falls from above as the camera leans in, landing on the red with a thud and a ring on "Earth", and the
// camera eases back.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, Stage, Tag, View, motion, INK, STROKE } from "../../flat/kit";
import { FlagArt } from "../../flat/flags";
import { NAMES, On, PMap, RED, SEA, SIBERIA, Soviet, camMix, RussiaToday } from "./props";
import { Union } from "../../flat/union";
import { GLUE_END } from "./Glue";

export const CrownShape: React.FC<{ x: number; y: number; s: number; t: number }> = ({ x, y, s, t }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-120,40 L-140,-70 L-70,-10 L0,-100 L70,-10 L140,-70 L120,40 Z" fill="#f2c230" stroke={INK} strokeWidth={STROKE * 1.4} strokeLinejoin="round" />
    <rect x={-124} y={34} width={248} height={44} rx={10} fill="#e0a920" stroke={INK} strokeWidth={STROKE * 1.4} />
    {[-140, 0, 140].map((cx, i) => <circle key={i} cx={cx} cy={cx === 0 ? -100 : -70} r={18} fill="#e8453c" stroke={INK} strokeWidth={5} />)}
    {[-70, 0, 70].map((cx, i) => <circle key={`g${i}`} cx={cx} cy={56} r={11} fill="#3d6fc2" stroke={INK} strokeWidth={4} />)}
    {[0, 1, 2].map((i) => { const a = t / 7 + i * 2.1; return <path key={`s${i}`} d="M0,-16 L4,-4 L16,0 L4,4 L0,16 L-4,4 L-16,0 L-4,-4 Z" fill="#fffbe6" transform={`translate(${Math.cos(a) * 170} ${-40 + Math.sin(a) * 90}) scale(${0.6 + 0.5 * Math.abs(Math.sin(t / 5 + i))})`} />; })}
  </g>
);

const Crown: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const bi = m.at("bigger", 17), ru = m.at("russia", 38), bg = m.at("biggest", 67), ea = m.at("earth", 91);
  const cam = camMix(camMix(GLUE_END, SIBERIA, m.lerp([bg - 4, bg + 14], [0, 0.35])), GLUE_END, m.lerp([ea, ea + 18], [0, 1]));
  const extra = m.lerp([bi, bi + 6], [0, 1]) * (0.55 + 0.25 * Math.sin((m.t - bi) / 4)) * (1 - m.lerp([bg, bg + 10], [0, 0.6]));
  const fall = m.lerp([bg, bg + 14], [0, 1], (x) => x * x);
  return (
    <Stage p={p} bg={SEA} vignette={0.35}>
      <View zoom={1.02 + 0.03 * m.pulse(bi + 4, 10) + 0.02 * m.pulse(bg + 15, 6)}>
        <PMap cam={cam}>
          <Soviet red={1} hit={bg + 14} />
          {extra > 0 ? <Union names={NAMES.filter((n) => n !== "Russia")} fill="#ffb347" k={1} opacity={extra} /> : null}
          {m.t >= ru ? <RussiaToday o={0.9 * (1 - m.lerp([bg + 10, bg + 24], [0, 0.6]))} trace={m.lerp([ru, ru + 22], [0, 1])} /> : null}
          <On at={[100, 62]} draw={(x, y) => <>
            <Tag x={x - 190} y={y + 40} w={380} h={92} text="RUSSIA TODAY" size={52} k={m.pop(ru)} hit={ea} />
            {m.t >= ru ? <g transform={`translate(${x - 300} ${y + 46}) scale(${Math.min(1, m.pop(ru))})`}><rect x={-4} y={-4} width={108} height={80} fill="#1d1a2b" /><FlagArt name="Russia" x={0} y={0} w={100} h={72} /></g> : null}
            {m.t >= bg ? <Alive x={x} y={y - 140} k={1} hit={bg + 14} ring="#ffd84a" ringR={170} idle={0.8} seed="crown">
              <CrownShape x={x} y={y - 140 - 900 * (1 - fall)} s={1.25} t={m.t} />
            </Alive> : null}
          </>} />
        </PMap>
      </View>
    </Stage>
  );
};
export default Crown;
