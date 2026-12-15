// "It would stretch from the Baltic Sea, across two continents, to the Pacific. So how big is that?" It opens where the
// crown beat left the camera. "stretch": the camera leans in on the Baltic as a tape measure hooks onto the coast and
// starts unrolling east; "Baltic": BALTIC SEA writes on and the camera follows the tape east; "continents": the camera
// pulls wide as the Urals draw in as a line and EUROPE and ASIA pop either side; "Pacific": the tape reaches the Pacific
// coast and PACIFIC writes on; "big": a question mark drops on the tape's end and wobbles.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapLabel, MapRoute, useAt } from "../../flat/map";
import { GLUE_END } from "./Glue";
import { PMap, QMark, SEA, Soviet, Tape, WEST, WHOLE, along, camMix, type LL } from "./props";

const Route: React.FC<{ k: number }> = ({ k }) => {
  const at = useAt();
  const pts = [...along(57.5, 22, 60, 16), ...along(60, 60, 160, 40)].map((ll) => at(ll as LL)).filter((p): p is [number, number] => !!p);
  return <Tape pts={pts} k={k} />;
};
const End: React.FC<{ k: number }> = ({ k }) => {
  const xy = useAt()([160, 60]);
  return xy ? <QMark x={xy[0] - 40} y={xy[1] - 170} k={k} size={190} /> : null;
};

const Span: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const st = m.at("stretch", 26), ba = m.at("baltic", 51), co = m.at("continents", 84), pa = m.at("pacific", 109), bi = m.at("big", 134);
  const run = m.lerp([st, pa + 4], [0.03, 1], (x) => x);
  const near = camMix(GLUE_END, WEST, 0.55);
  const follow = camMix(near, { center: [70, 58], scale: near.scale }, m.lerp([ba, co - 6], [0, 1]));
  const cam = camMix(camMix(GLUE_END, near, m.lerp([st - 10, st + 14], [0, 1])), follow, m.t >= ba ? 1 : 0);
  const out = camMix(cam, WHOLE, m.lerp([co - 6, co + 20], [0, 1]));
  return (
    <Stage p={p} bg={SEA} vignette={0.35}>
      <View zoom={1.02 + m.wave(90, 0.008)}>
        <PMap cam={out}>
          <Soviet red={1} />
          {m.t >= co - 2 ? <MapRoute via={[[59.5, 69], [60, 62], [59, 56], [58.5, 51]]} k={m.lerp([co - 2, co + 14], [0, 1])} color="#fff6e0" width={8} /> : null}
          <Route k={run} />
          <MapLabel at={[26, 60]} text="BALTIC SEA" size={48} k={m.pop(ba)} hit={ba} />
          <MapLabel at={[45, 52]} text="EUROPE" size={56} k={m.pop(co)} />
          <MapLabel at={[85, 50]} text="ASIA" size={56} k={m.pop(co + 4)} />
          <MapLabel at={[158, 50]} text="PACIFIC" size={50} k={m.pop(pa)} hit={pa} />
          <End k={m.pop(bi)} />
        </PMap>
      </View>
    </Stage>
  );
};
export default Span;
