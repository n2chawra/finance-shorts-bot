// Hook: "Every continent's highest peak, from Everest down. One barely counts as a mountain." The world map behind, seven
// summits standing side by side on one ground strip, drawn to scale from the heights in params: they rise one after
// another, Everest tops out and glints, the camera pushes in on the tiny green hump at the short end, a question mark
// drops over it and the hump wobbles.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { Map, PeakTag, QMark, Skyline, num, type Peakish } from "./props";

type Fig = { ev?: string; ac?: string; ki?: string; el?: string; vi?: string };

export function peaksOf(fig: Fig): Peakish[] {
  const ev = num(fig.ev) || 1;
  return [
    { key: "kosciuszko", share: 0.25 },
    { key: "vinson", share: num(fig.vi) / ev },
    { key: "elbrus", share: num(fig.el) / ev },
    { key: "kilimanjaro", share: num(fig.ki) / ev },
    { key: "denali", share: 0.7 },
    { key: "aconcagua", share: num(fig.ac) / ev },
    { key: "everest", share: 1 },
  ];
}

const SkylineBeat: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fig = ((p.beat.params as { fig?: Fig }).fig ?? {}) as Fig;
  const ev = m.at("everest", 4), hi = m.at("every", 16), pe = m.at("top", 24), on = m.at("ones", 40), ba = m.at("walk", 50), mo = ba + 8;
  const peaks = peaksOf(fig);
  const ks = peaks.map((_, i) => (i === 6 ? 1 : m.lerp([0, hi + i * 3 + 10], [0.7, 1])));
  const push = m.lerp([on - 2, on + 18], [0, 1]);
  const hx = 90 + (900 / 7) * 0.5;
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.32}>
      <View zoom={1 + 0.28 * push + m.wave(90, 0.008)} cx={540 + (hx + 90 - 540) * push} cy={960 + (1120 - 960) * push}>
        <Map f={{ center: [15, 30], scale: 300 }} kind="world">{null}</Map>
        <rect x={-200} y={-200} width={1480} height={2320} fill="#0f2a3a" opacity={0.12} />
        <Skyline peaks={peaks} x0={90} x1={990} y={1280} hMax={900} ks={ks} hit={[mo, 0, 0, 0, 0, 0, ev]} glow={[0, 0, 0, 0, 0, 0, m.pulse(ev + 8, 14) + 0.5 * m.pulse(pe + 4, 10)]} />
        <PeakTag x={990 - 900 / 14} y={1280 - 900 - 70} text="EVEREST" hit={ev} />
        <PeakTag x={hx} y={760} text="KOSCIUSZKO" color="#d8f0c8" hit={on} />
        <QMark x={hx} y={985} k={m.pop(ba - 2)} t={m.t} size={180} />
      </View>
    </Stage>
  );
};
export default SkylineBeat;
