// "Mandarin keeps most of China together, the language with the most native speakers on Earth." MANDARIN writes on in
// red; China traces round and fills red with its flag; a ring pulls tight round it; crowds of tiny people pop up across
// it; the camera drifts back over Asia.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Ball, Stage, View, motion, rng } from "../../flat/kit";
import { MAND_C, Map, On, Word, mix, type Frame } from "./props";

const NEAR: Frame = { center: [106, 22], scale: 880 };
const FAR: Frame = { center: [98, 22], scale: 600 };

const Mandarin: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ma = m.at("mandarin", 0), ch = m.at("china", 14), to = m.at("together", 28), na = m.at("native", 44), ea = m.at("earth", 62);
  const r = rng("crowd12");
  const spots: [number, number][] = Array.from({ length: 16 }, () => [104 + 16 * r(), 24 + 14 * r()]);
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.02 + m.wave(80, 0.008)}>
        <Map f={mix(NEAR, FAR, m.lerp([ea - 4, m.end], [0, 1]))} colors={{ China: { fill: MAND_C, k: 0.6 * m.lerp([ch, ch + 14], [0, 1]), trace: m.lerp([ch, ch + 26], [0, 1]), flag: "China" } }}>
          <On at={[104, 35]} draw={(x, y) => {
            const k = m.lerp([to - 2, to + 14], [0, 1]);
            return k > 0 ? <circle cx={x} cy={y} r={560 - 140 * k} fill="none" stroke="#ffe08a" strokeWidth={12} strokeDasharray="30 20" opacity={Math.min(1, k * 2) * (1 - m.lerp([na, na + 20], [0, 0.6]))} /> : null;
          }} />
          {spots.map((s, i) => <On key={i} at={s} draw={(x, y) => {
            const q = m.pop(na + i, 12);
            return q > 0 ? <g transform={`translate(${x} ${y}) scale(${q})`}><Ball x={0} y={-30} r={12} fill="#c98652" sw={2} shadow={false} /><rect x={-11} y={-18} width={22} height={26} rx={6} fill={["#3f78c9", "#f2b134", "#1fa39a"][i % 3]} stroke="#1d1a2b" strokeWidth={2} /></g> : null;
          }} />)}
        </Map>
      </View>
      <Word x={540} y={420} text="MANDARIN" k={m.lerp([ma, ma + 14], [0, 1])} color={MAND_C} size={96} />
    </Stage>
  );
};
export default Mandarin;
