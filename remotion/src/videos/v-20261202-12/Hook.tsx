// Hook: "Redraw every border by language, and one island beats all of Europe." The whole world, New
// Guinea already glowing and named; a giant eraser sweeps across and the borders vanish behind it; speech bubbles pop on
// the blank continents; the camera swings to New Guinea as cracks run across it; then back out as Europe lights up small.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Glow, Stage, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { Bubble, Eraser, Map, On, Shards, mix, type Frame } from "./props";

export const HOOK_W: Frame = { center: [42, 8], scale: 172 };
const HOOK_NG: Frame = { center: [128, -2], scale: 620 };
const BUBBLES: [number, number][] = [[-100, 40], [-60, -10], [20, 50], [20, 5], [80, 30], [100, 55], [135, -25], [-5, 15]];

/** the world with its borders erased left of `ex` (screen x) */
export const Erased: React.FC<{ f: Frame; ex: number; t: number; ng: number; europe: number; shards: number; children?: React.ReactNode }> = ({ f, ex, t, ng, europe, shards, children }) => {
  const layer = (
    <>
      <On at={[143, -6]} draw={(x, y) => <Glow x={x} y={y} r={150} color="#ffe08a" o={0.55 * ng * (0.8 + 0.2 * Math.sin(t / 7))} />} />
      <Shards name="Papua New Guinea" k={shards} n={9} t={t} />
      <On at={[10, 52]} draw={(x, y) => europe > 0 ? <Glow x={x} y={y} r={140} color="#bfe6ff" o={0.6 * europe} /> : null} />
      <MapLabel at={[16, 58]} text="EUROPE" size={56} k={europe} type={europe} />
      <MapLabel at={[141, 2]} text="NEW GUINEA" size={56} k={1} />
      {children}
    </>
  );
  const colors = { "Papua New Guinea": { fill: "#ffe08a", k: 0.6 * ng, trace: ng } };
  return (
    <g>
      <Map f={f} colors={colors}>{layer}</Map>
      <defs><clipPath id="erased12"><rect x={-200} y={-200} width={Math.max(0, ex + 200)} height={2400} /></clipPath></defs>
      <g clipPath="url(#erased12)">
        <Map f={f} political={0} border="#e8d4a2" colors={colors}>{layer}</Map>
      </g>
    </g>
  );
};

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const rd = m.at("redraw", 0), bo = m.at("border", 10), la = m.at("language", 24), is = m.at("island", 40), co = m.at("beats", 54), eu = m.at("europe", 70);
  const ex = m.lerp([rd, is], [-80, 1180], (x) => x);
  const f = mix(mix(HOOK_W, HOOK_NG, m.lerp([is - 2, is + 16], [0, 1])), HOOK_W, m.lerp([eu - 4, eu + 14], [0, 1]));
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.03 + m.wave(90, 0.01)}>
        <Erased f={f} ex={ex} t={m.t} ng={1} europe={m.lerp([eu, eu + 12], [0, 1])} shards={m.lerp([co - 4, co + 30], [0, 0.6])}>
          {BUBBLES.map((b, i) => <On key={i} at={b} draw={(x, y) => <Bubble x={x} y={y} s={70} k={m.pop(la + i * 2, 12) * (1 - m.lerp([is, is + 8], [0, 1]))} t={m.t} />} />)}
        </Erased>
      </View>
      <g transform={`translate(0 0)`} opacity={1 - m.lerp([is, is + 8], [0, 1])}>
        <Eraser x={ex} y={760} s={300} t={m.t} rub={m.t >= bo ? 1 : 0.3} />
      </g>
    </Stage>
  );
};
export default Hook;
