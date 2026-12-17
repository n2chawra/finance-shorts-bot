// ViewA: "एक राय: जहाँ ज़्यादा लोग, वहाँ ज़्यादा सीटें।" On UP: a teal signboard "एक राय" plants itself on "राय", the
// crowd gathers thick on "जहाँ", new chairs pop up among the crowd on "वहाँ", and they line up in a row on "सीटें".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { Alive, Sign } from "../../flat/life";
import { Chair, Crowd, F, MapView, OnMap, TEAL, UP, lerpFrame, states } from "./props";

const ViewA: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ra = m.at("vie0", 0), ja = m.at("vie1", 10), va = m.at("vie2", 24), se = m.at("vie3", 34);
  const row = m.lerp([se - 2, se + 14], [0, 1]);
  const frame = lerpFrame(F.up, F.india, 0.15);
  const spots = [[-150, -60], [120, -90], [-40, 80], [170, 60], [-180, 110]] as const;
  return (
    <Stage p={p} bg="#0f2235" vignette={0.35}>
      <View zoom={1.04 + m.wave(64, 0.012) + 0.07 * m.lerp([va - 4, va + 20], [0, 1])}>
        <MapView frame={frame} states={states({ lift: 0.6, trace: m.lerp([ra, ra + 16], [0, 1]) })}>
          <OnMap at={UP}>{(x, y) => (
            <g>
              <Crowd x={x} y={y} n={110} r={260} k={m.lerp([ja - 4, ja + 16], [0.4, 1])} t={m.t} seed="upa" />
              {spots.map(([dx, dy], i) => {
                const tx = x - 240 + i * 120, ty = y + 200;
                const cx = x + dx + (tx - x - dx) * row, cy = y + dy + (ty - y - dy) * row;
                // mirror of view B: each chair grows out of a dashed outline of its old size (more seats)
                const grow = 0.75 + 0.35 * m.lerp([se, se + 14], [0, 1]);
                return (
                  <g key={i}>
                    <rect x={cx - 38} y={cy - 44} width={76} height={80} rx={14} fill="none" stroke="#ffffff" strokeWidth={4} strokeDasharray="12 9" opacity={m.lerp([se, se + 6], [0, 0.85])} />
                    <Alive x={cx} y={cy + 40} k={m.pop(va + i * 3, 9)} hit={se + 4 + i} shadow={70}><Chair x={cx} y={cy} s={grow} k={1} /></Alive>
                  </g>
                );
              })}
            </g>
          )}</OnMap>
        </MapView>
        <Sign x={300} y={470} text="एक राय" color={TEAL} fg="#ffffff" size={60} k={m.pop(ra, 10)} hit={ra + 6} pole={180} />
      </View>
    </Stage>
  );
};
export default ViewA;
