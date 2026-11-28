// "Uzbekistan got that second lock in {fact4}, when the Soviet Union, with its long coasts, broke apart."
// Uzbekistan glows; a year sign stamps onto it; the whole Soviet Union fills red around it; its long coasts glow
// along the Arctic, the Baltic and the Black Sea; the red cracks along the republics' borders and drains away.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapLabel, type Fill } from "../../flat/map";
import { CoastGlow, Map, On, Signpost, mix, type LL } from "./props";

const REPUBLICS = ["Russia", "Ukraine", "Belarus", "Moldova", "Lithuania", "Latvia", "Estonia", "Georgia", "Armenia", "Azerbaijan", "Kazakhstan",
  "Turkmenistan", "Kyrgyzstan", "Tajikistan"];
const TONES = ["#c98a6a", "#e0c070", "#9cb38a", "#b89ac0", "#8fb0c8", "#d8a0a0", "#a0c8b8", "#c8b890", "#e0a878", "#98a8d0", "#8ec0d8", "#a8c890", "#e09898", "#d8c098"];
const ARCTIC: LL[] = [[28, 70.5], [33, 69.4], [41, 67.8], [44, 68.4], [53, 68.6], [60, 69.0], [68, 68.6], [73, 72.8], [80, 73.5], [88, 75.5], [100, 76.5], [113, 73.4]];
const BLACK: LL[] = [[29.7, 45.8], [31.2, 46.6], [33.5, 45.0], [35.4, 45.1], [37.5, 44.7], [39.7, 43.4], [41.6, 41.6]];
const BALTIC: LL[] = [[21.0, 56.0], [21.2, 57.5], [23.5, 59.3], [28.0, 59.7], [30.2, 59.9]];
const NEAR: { center: LL; scale: number } = { center: [64, 43], scale: 1500 };
const BIG: { center: LL; scale: number } = { center: [62, 52], scale: 620 };

type Params = { fig?: { year?: string } };

const Soviet: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fig = (p.beat.params as Params).fig ?? {};
  const uz = m.at("uzbekistan", 2), lo = m.at("lock", 24), so = m.at("soviet", 64), co = m.at("coasts", 92), ap = m.at("apart", 118);
  const f = mix(NEAR, BIG, m.lerp([so - 10, so + 20], [0, 1]) - 0.25 * m.lerp([ap, ap + 30], [0, 1]));
  const red = m.lerp([so, so + 14], [0, 1]) * (1 - m.lerp([ap, ap + 20], [0, 1]));
  const split = m.lerp([ap, ap + 20], [0, 1]);
  const colors: Record<string, Fill> = { Uzbekistan: { fill: red > 0.5 ? "#b8282a" : "#1eb53a", k: 1, flag: "Uzbekistan", trace: 1, lift: 0.2 + 0.3 * m.pulse(uz + 6, 12) } };
  REPUBLICS.forEach((n, i) => {
    colors[n] = red > 0.02 ? { fill: "#b8282a", k: red, flag: n === "Russia" ? "Soviet Union" : undefined } : { fill: TONES[i]!, k: 0.8 * split, lift: 0.2 * m.pulse(ap + 4 + i, 8) };
  });
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.02 + m.wave(80, 0.008)}>
        <Map center={f.center} scale={f.scale} colors={colors}>
          <CoastGlow via={ARCTIC} k={m.lerp([co, co + 20], [0, 1])} t={m.t} />
          <CoastGlow via={BLACK} k={m.lerp([co + 4, co + 18], [0, 1])} t={m.t} />
          <CoastGlow via={BALTIC} k={m.lerp([co + 8, co + 20], [0, 1])} t={m.t} />
          <MapLabel at={[85, 62]} text="SOVIET UNION" size={64} k={red} />
          <On at={[63.6, 41.4]} draw={(x, y) => <Signpost x={x} y={y} w={290} text={fig.year ?? ""} size={62} k={m.pop(lo, 11)} />} />
        </Map>
      </View>
    </Stage>
  );
};
export default Soviet;
