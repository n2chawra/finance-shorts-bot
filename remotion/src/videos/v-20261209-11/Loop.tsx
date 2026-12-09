// Loop: "One clock or many: comment what yours runs on, then look again at Russia." The coloured world: one clock over
// Africa's one-clock countries, a cluster over the six-or-more countries, a comment bubble by the legend, the glass
// sliding, then the camera glides east to Russia, which traces in its flag: the hook's first frame.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, STROKE, Stage, View, motion } from "../../flat/kit";
import { Legend } from "../../flat/choropleth";
import { Alive } from "../../flat/life";
import { RUSSIA } from "./Hook";
import { COLORS, Clock, Glass, On, SEA, TZMap, camMix, dataOf } from "./props";

const WORLD = { center: [10, 22] as [number, number], scale: 172 };

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const d = dataOf(p);
  const cl = m.at("clock", 2), ma = m.at("many", 12), co = m.at("comment", 22), yo = m.at("yours", 32), ag = m.at("again", 48), ru = m.at("russia", 60);
  const cam = camMix(WORLD, RUSSIA, m.lerp([ag - 4, m.end - 4], [0, 1]));
  const W = p.tl.width, H = p.tl.height;
  const many: [number, number][] = [[-100, 45], [-110, 60], [100, 62], [134, -25], [2.5, 46.5]];
  return (
    <Stage p={p} bg={SEA} vignette={0.3}>
      <View zoom={1.0 + m.wave(90, 0.01)}>
        <TZMap w={W} h={H} center={cam.center} scale={cam.scale} data={d}
          flagged={{ Russia: { flag: "Russia", k: 1, trace: m.lerp([ru, ru + 20], [0, 1]), lift: 0.3 } }}>
          <On at={[20, 5]} draw={(x, y) => <Clock x={x} y={y} r={44} t={m.t} seed="af" k={m.pop(cl)} out={ag} />} />
          {many.map((ll, i) => <On key={i} at={ll} draw={(x, y) => <Clock x={x} y={y} r={34} t={m.t + i * 9} seed={`m${i}`} k={m.pop(ma + i * 3)} out={ag + 4} />} />)}
        </TZMap>
        <Glass x={m.lerp([yo, ag], [300, 760])} y={1150} r={110} k={m.pop(yo - 2)} />
      </View>
      <Legend title="Time zones" data={d} x={60} y={150} k={1} colors={COLORS} out={ag} />
      <Alive x={860} y={300} k={m.pop(co)} out={ag} seed="bubble" shadow={120}>
        <path d="M 760 230 h 200 a 30 30 0 0 1 30 30 v 70 a 30 30 0 0 1 -30 30 h -120 l -40 40 l 6 -40 h -46 a 30 30 0 0 1 -30 -30 v -70 a 30 30 0 0 1 30 -30 z" fill="#fffaf0" stroke={INK} strokeWidth={STROKE} />
        {[820, 860, 900].map((x, i) => <circle key={i} cx={x} cy={295} r={12} fill={INK} opacity={0.4 + 0.6 * ((Math.floor(m.t / 6) + i) % 3 === 0 ? 1 : 0)} />)}
      </Alive>
    </Stage>
  );
};
export default Loop;
