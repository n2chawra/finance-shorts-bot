// "The Rhine, the Rhone and the Po all start in these mountains. Flattened, they lose the snow and ice that feed them."
// Each river glows from its source to its sea on its name; snowcaps sit white at the sources, the glaciers melt away
// and the sources blink empty.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Ball, Glow, Stage, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { Alps, Line, Map, On, PO, RHINE, RHONE, mix, type Frame } from "./props";

const WIDE: Frame = { center: [8.2, 47.4], scale: 2900 };
const SRC: Frame = { center: [8.2, 46.3], scale: 7000 };
const RIVERS = [
  { via: RHINE, ev: "rhine", name: "RHINE", at: [7.2, 49.8] as [number, number] },
  { via: RHONE, ev: "rhone", name: "RHONE", at: [3.8, 45.2] as [number, number] },
  { via: PO, ev: "po", name: "PO", at: [10.3, 44.6] as [number, number] },
];

const Rivers: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const st = m.at("start", 50), mt = m.at("mountains", 64), fd = m.at("flattened", 76), sn = m.at("snow", 90), ic = m.at("ice", 104), fe = m.at("feed", 120);
  const f = mix(WIDE, SRC, 0.25 * m.lerp([mt, mt + 16], [0, 1]) + 0.75 * m.lerp([ic - 6, ic + 20], [0, 1]));
  const melt = m.lerp([ic, fe + 6], [0, 1]);
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.02 + m.wave(80, 0.008)}>
        <Map f={f}>
          <Alps flat={m.lerp([fd, fd + 14], [0, 0.85]) + 0.15 * melt} />
          {RIVERS.map((r) => {
            const e = m.at(r.ev, 300);
            return (
              <g key={r.ev}>
                <Line via={r.via} k={m.lerp([e, e + 14], [0, 1])} color="#2f9bd6" width={12} glow={m.pulse(e + 8, 12)} />
                <MapLabel at={r.at} text={r.name} size={56} k={m.pop(e + 4, 12)} type={m.lerp([e + 4, e + 14], [0, 1])} />
                <On at={r.via[0]!} draw={(x, y) => (
                  <g>
                    <Glow x={x} y={y} r={70} color="#ffffff" o={0.9 * m.lerp([st, st + 10], [0, 1]) * (1 - melt)} />
                    <Ball x={x} y={y} r={28 * (1 - 0.7 * melt)} fill={melt > 0.9 ? "#8d7a68" : "#ffffff"} sw={3} shadow={false} />
                    {m.t >= fe ? <circle cx={x} cy={y} r={36 + 10 * m.wave(10, 1)} fill="none" stroke="#c8102e" strokeWidth={6} /> : null}
                  </g>
                )} />
              </g>
            );
          })}
          <On at={[8.0, 46.5]} draw={(x, y) => (m.t >= sn ? <Glow x={x} y={y} r={150} color="#ffffff" o={0.5 * (1 - melt)} /> : null)} />
        </Map>
      </View>
    </Stage>
  );
};
export default Rivers;
