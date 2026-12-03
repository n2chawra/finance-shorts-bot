// "It runs on through Finland, Sweden and Norway, then over the sea into Alaska and Canada, all one forest country." The
// forest rolls west; Finland, Sweden and Norway turn forest green one by one with their flags; the camera swings over
// the Bering Sea; Alaska and Canada's north fill with forest; the whole band flashes as one under the forest flag.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { Biome, Crown, FOREST, Map, On, Pole, TAIGA_EU, TAIGA_NA, mix, type Frame } from "./props";

const WEST: Frame = { center: [22, 63], scale: 900 };
const OVER: Frame = { center: [210, 62], scale: 340 };
/** east the long way round, over Siberia (the map is centred on 140°E, so the Atlantic seam stays out of frame) */
const east = (a: Frame, b: Frame, k: number): Frame => { const q = Math.max(0, Math.min(1, k)); return { center: [a.center[0] + (b.center[0] - a.center[0]) * q, a.center[1] + (b.center[1] - a.center[1]) * q], scale: a.scale * Math.pow(b.scale / a.scale, q) }; };

const Spill: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fr = m.at("forest", 2), on = m.at("one", 12), fi = m.at("finland", 14), sw = m.at("sweden", 24), no = m.at("norway", 32), se = m.at("sea", 54), al = m.at("alaska", 64), ca = m.at("canada", 74), all = on;
  const f = east(mix({ center: [40, 62], scale: 380 }, WEST, m.lerp([fr, fi + 8], [0, 1])), OVER, m.lerp([se - 6, al + 10], [0, 1]));
  const g = (at: number) => ({ fill: FOREST, k: m.lerp([at, at + 10], [0, 0.85]), trace: m.lerp([at, at + 14], [0, 1]) * (1 - m.lerp([at + 30, at + 40], [0, 1])) });
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.03 + m.wave(80, 0.008)}>
        <Map f={f} political={0.2} detail="50m" colors={{ Finland: { ...g(fi), flag: "Finland" }, Sweden: { ...g(sw), flag: "Sweden" }, Norway: { ...g(no), flag: "Norway" }, Canada: { ...g(ca), flag: "Canada" }, "United States of America": { fill: "#e9d4a2", k: 0 } }}>
          <Biome id="spe" ring={TAIGA_EU} color={FOREST} k={1} texture="pine" t={m.t} glow={m.pulse(all, 14)} />
          <Biome id="spn" ring={TAIGA_NA} color={FOREST} k={m.lerp([al - 4, ca + 14], [0.2, 1])} from={[-150, 64]} texture="pine" t={m.t} glow={m.pulse(all, 14)} />
          {m.t < se - 4 ? <MapLabel at={[27.5, 66]} text="FINLAND" size={50} k={m.pop(fi, 12)} /> : null}
          {m.t < se - 4 ? <MapLabel at={[16, 59.2]} text="SWEDEN" size={50} k={m.pop(sw, 12)} /> : null}
          {m.t < se - 4 ? <MapLabel at={[7.5, 62.8]} text="NORWAY" size={50} k={m.pop(no, 12)} /> : null}
          <MapLabel at={[-153, 68.5]} text="ALASKA" size={56} k={m.pop(al, 12)} />
          <MapLabel at={[-110, 60]} text="CANADA" size={60} k={m.pop(ca, 12)} />
          <On at={[-146, 61.5]} draw={(x, y) => <Pole x={x} y={y} flag="United States of America" k={m.pop(al + 2, 12)} t={m.t} s={1.1} />} />
          <On at={[32, 63]} draw={(x, y) => <g><Pole x={x} y={y} flag="forest" k={m.pop(fr, 12)} t={m.t} s={1.4} /><Crown x={x + 60} y={y - 240 + 50 * (1 - Math.min(1, m.pop(on, 12)))} s={100} k={m.pop(on, 12) * (1 - m.lerp([se - 6, se], [0, 1]))} /></g>} />
        </Map>
      </View>
    </Stage>
  );
};
export default Spill;
