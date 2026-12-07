// Hook: "ऑस्ट्रेलिया भारत से बड़ा है, फिर भी लगभग खाली पड़ा है।" Frame 0: the night globe, India saffron and Australia red side
// by side at true scale. Australia traces on its name, India pulses on "भारत", Australia swells on "बड़ा", the camera
// pushes into its empty middle on "फिर" and a tumbleweed rolls with a question mark on "खाली".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, Stage, View, motion } from "../../flat/kit";
import { FlagPin, ALL_INDIA, AUS, NightWorld, NIGHT, OnMap, Question, SAFFRON, Tag, Tumbleweed, W } from "./props";

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const au = m.at("aus", 2), bh = m.at("bharat", 12), bd = m.at("bada", 20), ph = m.at("phir", 28), kh = m.at("khali", 40);
  const push = m.lerp([ph, ph + 24], [0, 1]);
  const center: [number, number] = [W.both.center[0] + (W.aus.center[0] - W.both.center[0]) * push, W.both.center[1] + (W.aus.center[1] - W.both.center[1]) * push];
  const scale = W.both.scale + (W.aus.scale - W.both.scale) * push;
  return (
    <Stage p={p} bg={NIGHT} vignette={0.4}>
      <View zoom={1.0 + m.wave(90, 0.008) + 0.03 * m.pulse(bd + 2, 10)}>
        <NightWorld t={m.t} center={center} scale={scale} india={ALL_INDIA(SAFFRON)}
          aus={{ fill: AUS, flag: "Australia", trace: m.lerp([au, au + 18], [0.2, 1]), lift: 0.3 + 0.6 * m.pulse(bd + 3, 12) }}>
          <OnMap at={[134, -22]}>{(x, y) => <Alive x={x} y={y - 40} hit={au}><Tag x={x} y={y - 40 + m.wave(50, 5)} k={1 + 0.25 * m.pulse(au + 3, 10)} text="ऑस्ट्रेलिया" size={56} /></Alive>}</OnMap>
          <OnMap at={[79, 23]}>{(x, y) => <Tag x={x} y={y - 30 + m.wave(55, 5, 1)} k={(1 - push) * (1 + 0.25 * m.pulse(bh + 3, 10))} text="भारत" size={56} bg={SAFFRON} />}</OnMap>
          <OnMap at={[77, 13]}>{(x, y) => <FlagPin name="India" x={x} y={y} k={m.pop(bh, 10)} w={110} />}</OnMap>
          <OnMap at={[132, -27]}>{(x, y) => <Tumbleweed x={x - 260 + m.lerp([kh - 6, m.end], [0, 520])} y={y + 70} r={44} t={m.t} o={m.lerp([kh - 6, kh + 2], [0, 1])} />}</OnMap>
          <OnMap at={[135, -26]}>{(x, y) => <Alive x={x + 120} y={y - 200} hit={kh + 12}><Question x={x + 120} y={y - 200} k={m.pop(kh + 4, 10)} r={72} /></Alive>}</OnMap>
        </NightWorld>
      </View>
    </Stage>
  );
};

export default Hook;
