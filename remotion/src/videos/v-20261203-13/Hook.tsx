// Hook: "What if India and Tuvalu had the same number of people?" India packed with tiny people from frame 0, INDIA and
// its flag; the map slides east to Tuvalu's specks far out in the Pacific (TUVALU writes on); a balance scale drops
// between them on "same", tipped hard towards India, and levels out on "people".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Flash, Stage, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { Atoll, BOTH, Crowd, DELHI, FUNAFUTI, INDIA_PEOPLE, Map, On, Pole, Scale, TUVALU, mix } from "./props";

export const HOOK_START = { center: [84, 20] as [number, number], scale: 820 };

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const wh = m.at("what", 2), ind = m.at("india", 8), tu = m.at("tuvalu", 26), sa = m.at("same", 44), nu = m.at("number", 52), pe = m.at("people", 62);
  const f = mix(HOOK_START, BOTH, m.lerp([tu - 6, tu + 20], [0, 1]));
  const ps = Math.max(9, Math.min(22, f.scale / 40));
  const tilt = -1 + m.lerp([pe - 4, pe + 16], [0, 1]) + 0.15 * Math.sin((m.t - nu) / 4) * m.lerp([nu, nu + 6], [0, 1]) * (1 - m.lerp([pe, pe + 16], [0, 1]));
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.03 + m.wave(90, 0.008)}>
        <Map f={f} india={m.t < wh + 6 ? "#f2b56b" : "#f6a04d"}>
          <Crowd pts={INDIA_PEOPLE} s={ps * (1 + 0.15 * m.pulse(wh, 10))} t={m.t} />
          <On at={DELHI} draw={(x, y) => <Pole x={x - 20} y={y - 10} flag="India" k={m.pop(ind, 12)} t={m.t} s={1.3} />} />
          <MapLabel at={[79, 15.5]} text="INDIA" size={66 + 8 * m.pulse(ind, 12)} k={m.pop(ind, 12)} />
          {TUVALU.map((pt, i) => <On key={i} at={pt} draw={(x, y) => <Atoll x={x} y={y} s={16} k={m.pop(tu + i * 2, 12)} t={m.t} glow={1} />} />)}
          <On at={FUNAFUTI} draw={(x, y) => <circle cx={x - 20} cy={y + 20} r={90 + 10 * Math.sin(m.t / 6)} fill="none" stroke="#fff3b0" strokeWidth={6} opacity={m.lerp([tu, tu + 8], [0, 0.9])} />} />
          <MapLabel at={[177.8, -1.5]} text="TUVALU" size={58 + 8 * m.pulse(tu + 6, 12)} k={m.pop(tu + 4, 12)} />
        </Map>
      </View>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <Scale x={540} y={300} s={190} k={m.pop(sa, 12)} tilt={tilt} left="INDIA" right="TUVALU" />
        <Flash k={m.pulse(sa + 1, 6) * 0.3} />
      </svg>
    </Stage>
  );
};
export default Hook;
