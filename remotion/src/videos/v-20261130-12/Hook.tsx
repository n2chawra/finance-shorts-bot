// Hook: "Who owns an island off Iceland that wasn't there yesterday?" Iceland, labelled and in its flag, from frame 0,
// a small black island steaming in the sea off its south coast with a question mark over it; the island's coast traces;
// Iceland's border traces on its name and the camera pushes toward the island; it blinks out and back in on "yesterday".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { Foam, Isle, Map, On, QMark, SURTSEY, SeaTexture, Westman, mix, type Frame } from "./props";

const A: Frame = { center: [-19.4, 64.15], scale: 8000 };
const B: Frame = { center: [-19.9, 63.85], scale: 12000 };

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ow = m.at("owns", 4), is = m.at("island", 12), ic = m.at("iceland", 24), ye = m.at("yesterday", 50);
  const f = mix(A, B, m.lerp([ic, m.end], [0, 1]));
  const blink = m.t >= ye && m.t < ye + 6 ? 0 : 1;
  const r = 62 * blink;
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.03 + m.wave(80, 0.008)}>
        <Map f={f} colors={{ Iceland: { fill: "#02529c", k: 1, flag: "Iceland", trace: m.lerp([ic, ic + 28], [0, 1]) } }}>
          <SeaTexture t={m.t} top={1250} />
          <Westman />
          <MapLabel at={[-18.7, 64.75]} text="ICELAND" size={84} k={1} />
          <On at={SURTSEY} draw={(x, y) => (
            <g>
              <Foam x={x} y={y} r={r * 1.5 + 10} t={m.t} />
              <Isle x={x} y={y} r={r} t={m.t} steam={1} trace={m.lerp([is, is + 20], [0, 1])} />
              <QMark x={x + 110} y={y - 150} size={130} k={0.6 + 0.4 * m.pop(ow, 10)} t={m.t} />
            </g>
          )} />
        </Map>
      </View>
    </Stage>
  );
};
export default Hook;
