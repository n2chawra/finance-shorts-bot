// Hook: "Why does China hold the tap of the Mekong?" The whole Mekong from Tibet to the sea, shimmering; China lights up
// in its flag; a giant tap drops onto the river inside China and its wheel turns; MEKONG writes along the river.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { FlagArt } from "../../flat/flags";
import { Limb } from "../../flat/kit";
import { Map, On, River, TAP, Tap, WIDE, mix, type Frame } from "./props";

const NEAR: Frame = { center: [100.2, 23.0], scale: 2300 };

export const HookMap: React.FC<{ t: number; f: Frame; china: number; tap: number; turn: number; drip: number; name: number; glow: number; pole?: number; children?: React.ReactNode }> = ({ t, f, china, tap, turn, drip, name, glow, pole = 1, children }) => (
  <Map f={f} colors={{ China: { fill: "#de2910", k: 0.55 * china, trace: china } }}>
    <River t={t} glow={glow} />
    <On at={TAP} draw={(x, y) => <Tap x={x - 30} y={y + 10} s={170} k={tap} turn={turn} drip={drip} t={t} />} />
    <On at={[104.0, 29.5]} draw={(x, y) => china * pole > 0.05 ? (
      <g opacity={Math.min(1, china * pole)}>
        <Limb a={[x, y]} b={[x, y - 190]} w={10} color="#6b4a2a" sw={3} />
        <FlagArt name="China" x={x} y={y - 190} w={150} h={100} />
        <rect x={x} y={y - 190} width={150} height={100} fill="none" stroke="#1d1a2b" strokeWidth={4} />
      </g>
    ) : null} />
    <MapLabel at={[104.6, 15.2]} text="MEKONG" size={66} k={name} type={name} />
    {children}
  </Map>
);

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const wh = m.at("why", 0), ch = m.at("china", 8), ta = m.at("tap", 26), me = m.at("mekong", 44);
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.03 + m.wave(90, 0.01)}>
        <HookMap t={m.t} f={mix(WIDE, NEAR, m.lerp([ta - 4, ta + 20], [0, 1]))} china={m.lerp([ch, ch + 14], [0.3, 1])} tap={1}
          turn={m.lerp([ta, ta + 22], [0, 120])} drip={m.lerp([ta + 6, ta + 12], [0, 1])} name={1 + 0 * me} glow={0.5 + 0.5 * m.wave(40, 1) * (m.t >= wh ? 1 : 0)} />
      </View>
    </Stage>
  );
};
export default Hook;
