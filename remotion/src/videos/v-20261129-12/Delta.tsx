// "At its mouth in Vietnam, it fans out into a delta of rice fields and fishing boats." The camera lands on the mouth;
// Vietnam fills with its flag; the river splits into arms to the sea; MEKONG DELTA writes on; green rice fields stripe
// the land; fishing boats rock on the arms.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapLabel, MapRoute } from "../../flat/map";
import { Boat, DELTA_ARMS, Map, On, River, mix, type Frame } from "./props";

const A: Frame = { center: [105.6, 11.0], scale: 5200 };
const B: Frame = { center: [105.9, 10.2], scale: 7600 };
const FIELDS: [number, number][] = [[105.3, 10.05], [105.75, 9.6], [106.0, 10.7], [105.05, 9.6], [106.2, 9.85]];
const BOATS: [number, number][] = [[106.36, 10.36], [106.3, 10.05], [105.78, 10.03]];

const Delta: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const mo = m.at("mouth", 2), vi = m.at("vietnam", 14), fa = m.at("fans", 30), de = m.at("delta", 48), ri = m.at("rice", 62), bo = m.at("boats", 80);
  const f = mix(A, B, m.lerp([mo, fa + 16], [0, 1]) - 0.2 * m.lerp([bo, bo + 20], [0, 1]));
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.03 + m.wave(80, 0.008)}>
        <Map f={f} colors={{ Vietnam: { fill: "#da251d", k: m.lerp([vi, vi + 12], [0.2, 0.75]), flag: "Vietnam" }, Cambodia: { fill: "#032ea1", k: 0.25 } }}>
          {FIELDS.map((c, i) => (
            <On key={i} at={c} draw={(x, y) => {
              const k = Math.min(1, m.pop(ri + i * 3, 12));
              return k > 0 ? <g opacity={k}>{[0, 1, 2, 3].map((j) => <rect key={j} x={x - 70} y={y - 40 + j * 22} width={140 * k} height={14} rx={6} fill={j % 2 ? "#7fbf4d" : "#a6d66a"} stroke="#1d1a2b" strokeWidth={2} />)}</g> : null;
            }} />
          ))}
          <River t={m.t} width={14} />
          {DELTA_ARMS.map((arm, i) => <MapRoute key={i} via={arm} k={m.lerp([fa + i * 4, fa + i * 4 + 16], [0, 1])} color="#2f9bd6" width={12} dash={false} />)}
          {BOATS.map((b, i) => <On key={i} at={b} draw={(x, y) => m.t >= bo + i * 4 ? <Boat x={x} y={y - 6} s={60} t={m.t + i * 7} color={i % 2 ? "#3f86c9" : "#b5452f"} /> : null} />)}
          <MapLabel at={[105.4, 11.3]} text="MEKONG DELTA" size={58} k={m.pop(de, 12)} type={m.lerp([de, de + 14], [0, 1])} />
        </Map>
      </View>
    </Stage>
  );
};
export default Delta;
