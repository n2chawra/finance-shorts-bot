// Hook: "Delete the Alps, and Italy has no wall left between it and the north of Europe." Italy's boot in its flag with
// the snowy wall of the Alps across its top; ALPS is struck through; the peaks crumble flat; an arrow sweeps north.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Limb, Stage, View, motion } from "../../flat/kit";
import { MapLabel, MapRoute } from "../../flat/map";
import { Alps, Map, On, mix, type Frame } from "./props";

export const ITALY: Frame = { center: [11.2, 44.6], scale: 3300 };
const UP: Frame = { center: [10.8, 46.3], scale: 3000 };

export const HookMap: React.FC<{ f: Frame; flat: number; italy: number; strike: number; arrow: number; children?: React.ReactNode }> = ({ f, flat, italy, strike, arrow, children }) => (
  <Map f={f} colors={{ Italy: { fill: "#009246", k: italy, flag: "Italy", trace: italy } }}>
    <Alps flat={flat} glow={1 - flat} />
    <MapLabel at={[11.0, 47.9]} text="ALPS" size={72} k={1 - 0.4 * strike} type={1} />
    <On at={[11.0, 47.9]} draw={(x, y) => (strike > 0 ? <Limb a={[x - 110, y]} b={[x - 110 + 220 * Math.min(1, strike), y]} w={14} color="#c8102e" sw={3} /> : null)} />
    <MapRoute via={[[11.0, 45.2], [11.0, 47.0], [11.0, 49.5]]} k={arrow} color="#ffe08a" width={16} />
    {children}
  </Map>
);

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const de = m.at("delete", 0), al = m.at("alps", 10), it = m.at("italy", 24), wa = m.at("wall", 44), no = m.at("north", 66);
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.03 + m.wave(90, 0.01)}>
        <HookMap f={mix(ITALY, UP, m.lerp([no - 6, no + 20], [0, 1]))} flat={m.lerp([de + 4, de + 20], [0, 0.15]) + m.lerp([wa, wa + 22], [0, 0.85])}
          italy={m.lerp([it, it + 12], [0.4, 1])} strike={m.lerp([al, al + 10], [0, 1])} arrow={m.lerp([no, no + 18], [0, 1])} />
      </View>
    </Stage>
  );
};
export default Hook;
