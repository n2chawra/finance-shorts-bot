// Build: "The whole border runs {fact1}, and this stretch is its longest straight piece." All of North America: a bright
// line runs the whole border, east to west and round Alaska; a sign drops with the length (from params.fig) and pulses;
// the camera moves in on the prairie stretch, which lights gold; the ruler slides along it; the rest dims.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { SourceLine } from "../../flat/kit";
import { Sign } from "../../flat/life";
import { ALASKA, EAST, LINE_49, Line, Map, On, Ruler, SEA, STRAIT, mix, pair, type Frame } from "./props";

const ALL: Frame = { center: [-105, 54], scale: 560 };
const MID: Frame = { center: [-108, 50], scale: 1100 };

const Length: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fig = (p.beat.params as { fig?: { length?: string } }).fig ?? {};
  const wh = m.at("whole", 2), bo = m.at("border", 10), is = m.at("is", 18), an = m.at("long", 50), st = m.at("stretch", 60), lo = m.at("longest", 72), pi = m.at("piece", 88);
  const f = mix(ALL, MID, m.lerp([st - 2, st + 24], [0, 1]));
  const run = m.lerp([wh, m.at("reach", is + 30)], [0, 1]);
  const flash = m.pulse(m.at("reach", is + 32), 10);
  const dim = 1 - 0.65 * m.lerp([pi - 4, pi + 8], [0, 1]);
  const gold = m.lerp([st, st + 12], [0, 1]);
  return (
    <Stage p={p} bg={SEA} vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01)}>
        <Map f={f} colors={pair({ us: { k: 0.9 }, ca: { k: 0.9 } }, true)}>
          <Line via={EAST} k={Math.min(1, run * 2.2)} color="#ffffff" width={10 + 8 * flash} glow={flash} o={dim} head />
          <Line via={LINE_49} k={Math.max(0, Math.min(1, run * 2.2 - 1))} color={gold > 0 ? "#ffd84a" : "#ffffff"} width={10 + 4 * gold} glow={gold} head />
          <Line via={STRAIT} k={Math.max(0, Math.min(1, run * 2.2 - 1.6))} color="#ffffff" width={10} o={dim} />
          <Line via={ALASKA} k={m.lerp([an - 2, an + 16], [0, 1])} color="#ffffff" width={10} o={dim} head />
          <On at={[-123.03, 49]} draw={(x0, y) => <On at={[-95.15, 49]} draw={(x1) => (
            <Ruler x0={x0 + (x1 - x0) * 0.6 * (1 - m.lerp([lo, lo + 24], [0, 1]))} x1={x0 + (x1 - x0) * (0.4 + 0.6 * m.lerp([lo, lo + 24], [0, 1]))} y={y - 6} k={m.pop(lo - 4)} hit={pi} h={54} />
          )} />} />
          <On at={[-100, 58]} draw={(x, y) => (
            <Sign x={Math.min(Math.max(x, 330), 750)} y={Math.max(y, 520)} text={fig.length ?? ""} size={72} h={140} pole={180} k={m.pop(is - 2)} hit={an} />
          )} />
        </Map>
      </View>
      <SourceLine p={p} />
    </Stage>
  );
};
export default Length;
