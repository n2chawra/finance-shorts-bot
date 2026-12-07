// "But the sea it controls is {kir_years} times the size of its land, spread across three groups of islands." A dotted zone
// draws round the Gilbert Islands and the sign shows the figure; the camera pulls back across the Pacific; zones draw
// round the Phoenix and Line Islands; the three group names write on; the three zones glow.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { KIRI, KIRIBATI_GROUPS, Map, Rings, Sign, mix } from "./props";

type Params = { fig?: { ratio?: string } };

const Zone: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ratio = (p.beat.params as Params).fig?.ratio ?? "";
  const it = m.at("yet", 2), zo = m.at("controls", 20), sp = m.at("spread", 100), th = m.at("three", 120), gr = m.at("groups", 128), is = m.at("islands", 140);
  const f = mix({ center: [174.2, 0.6], scale: 5800 - 1400 * m.lerp([0, 87], [0, 1]) }, KIRI, m.lerp([sp - 6, sp + 22], [0, 1]));
  const dot = [m.lerp([it, it + 16], [0, 1]), m.lerp([th, th + 12], [0, 1]), m.lerp([th + 6, th + 18], [0, 1])];
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.03 + m.wave(70, 0.008)}>
        <Map f={f} detail="50m">
          {KIRIBATI_GROUPS.map((g, i) => <Rings key={g.id} id={`z${g.id}`} pts={g.pts} look={{ dots: dot[i]!, glow: m.pulse(is + i * 3, 14) + (i === 0 ? m.pulse(57, 12) + m.pulse(87, 12) : 0) }} />)}
          {KIRIBATI_GROUPS.map((g, i) => <MapLabel key={`l${g.id}`} at={g.at} text={g.label} size={50} k={m.pop(gr + i * 4, 10)} />)}
        </Map>
      </View>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <Sign x={560} y={420} label="TIMES ITS LAND" value={ratio} k={m.pop(zo, 12)} pulse={m.pulse(zo + 30, 10)} />
      </svg>
    </Stage>
  );
};
export default Zone;
