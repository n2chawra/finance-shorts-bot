// "A volcano was erupting on the sea floor, {fact2} metres under the waves." A red glow spreads under the water on the
// spot; bubbles and steam boil up; a depth line drops from the surface to the glow and a sign gives the depth; the
// waves over the spot churn white.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Limb, Stage, View, motion } from "../../flat/kit";
import { Foam, Map, On, SPOT, SURTSEY, Scenery, Sign, Under, Waves, mix } from "./props";

type Params = { fig?: { depth?: string } };

const Volcano: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const depth = (p.beat.params as Params).fig?.depth ?? "";
  const vo = m.at("volcano", 4), er = m.at("erupting", 14), fl = m.at("floor", 30), un = m.at("under", 46), wa = m.at("waves", 60);
  const f = mix({ center: [-20.45, 63.40], scale: 45000 }, SPOT, m.lerp([fl - 4, fl + 16], [0, 1]));
  const drop = m.lerp([fl, fl + 18], [0, 1]);
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.03 + m.wave(70, 0.008)}>
        <Map f={f}>
          <Scenery t={m.t} />
          <On at={SURTSEY} draw={(x, y) => (
            <g>
              <Under x={x} y={y + 20} r={340} k={m.lerp([vo, vo + 16], [0, 1])} t={m.t} boil={m.lerp([er, er + 10], [0, 1])} />
              <Limb a={[x - 220, y - 120]} b={[x - 220, y - 120 + 300 * drop]} w={8} color="#f4ecd8" sw={3} />
              {drop > 0 ? <path d={`M${x - 240},${y - 120} h40 M${x - 240},${y - 120 + 300 * drop} h40`} stroke="#f4ecd8" strokeWidth={6} /> : null}
              <Waves x={x} y={y - 160} t={m.t} n={6} big={1 + m.lerp([wa, wa + 10], [0, 0.5])} />
              <Foam x={x} y={y} r={80} t={m.t * (1 + m.lerp([wa, wa + 10], [0, 1]))} k={m.lerp([er, er + 10], [0, 1])} />
            </g>
          )} />
        </Map>
      </View>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}><Sign x={540} y={500} label="METRES DOWN" value={depth} k={m.pop(un - 4, 12)} w={420} /></svg>
    </Stage>
  );
};
export default Volcano;
