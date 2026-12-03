// "So how big is that? Lay Kazakhstan beside it, the biggest landlocked country on Earth." Kiribati's new
// land pulses and a ruler draws along it; Kazakhstan lifts off Asia and slides across to land beside it at true
// scale in its flag; KAZAKHSTAN writes on and a lock clicks on it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Block, Stage, View, motion } from "../../flat/kit";
import { Lift, MapLabel, MapRoute } from "../../flat/map";
import { KIRIBATI_GROUPS, Map, On, Rings, mix, type LL } from "./props";

export const KZ_AT: LL = [192, 21];
export const TURN_F = { center: [-170, 8] as LL, scale: 820 };

const Turn: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const so = m.at("so", 2), bi = m.at("big", 12), ki = bi, la = m.at("lay", 30), kz = m.at("kazakhstan", 50), bg = m.at("biggest", 72), ll = m.at("landlocked", 84), ea = m.at("earth", 100);
  const f = mix({ center: [-168.5, -1.5], scale: 1250 }, TURN_F, m.lerp([so, la], [0, 1]));
  const slide = m.lerp([la, kz + 16], [0, 1]);
  const lock = m.pop(ll, 10);
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.02 + m.wave(70, 0.008)}>
        <Map f={f} detail="50m">
          {KIRIBATI_GROUPS.map((g) => <Rings key={g.id} id={`t${g.id}`} pts={g.pts} look={{ land: 1, flag: "Kiribati", flagK: 1, lift: 1, glow: m.pulse(so, 14) }} />)}
          <MapRoute via={[[172, -12], [-150, -12]]} k={m.lerp([bi, bi + 20], [0, 1])} color="#ffffff" width={6} />
          <MapLabel at={[-170, -15]} text="KIRIBATI" size={60} k={m.pop(ki, 12)} type={m.lerp([ki, ki + 12], [0, 1])} />
          {m.t >= la - 2 ? <Lift name="Kazakhstan" to={KZ_AT} k={slide} fill="#00afca" flag="Kazakhstan" flagK={m.lerp([kz, kz + 14], [0, 1])} /> : null}
          <MapLabel at={[-168, 31]} text="KAZAKHSTAN" size={58} k={m.pop(bg, 12)} type={m.lerp([bg, bg + 12], [0, 1])} />
          <On at={[-160, 17]} draw={(x, y) => lock > 0 ? (
            <g transform={`translate(${x},${y}) scale(${Math.min(1, lock)})`}>
              <path d="M-26,-10 v-22 a26,26 0 0 1 52,0 v22" fill="none" stroke="#3a3a4a" strokeWidth={12} />
              <Block x={-40} y={-12} w={80} h={66} fill="#f2b134" r={10} />
            </g>
          ) : null} />
        </Map>
      </View>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: 0 }}><rect width={1} height={m.pulse(ea, 2)} /></svg>
    </Stage>
  );
};
export default Turn;
