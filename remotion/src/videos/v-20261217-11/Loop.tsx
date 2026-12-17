// Loop: "One coast and one sailor's guess are why four countries on this map are called Guinea." New Guinea's GUINEA
// sign takes off and rides the head of the dotted line all the way back west while the camera flies with it in one
// eased rise and descent onto Africa's Guinea Coast; on "four" the three African GUINEA signs drop back one by one
// and the rider lands in the Atlantic beside them; on "map" the three Guineas trace round in their flags again; on
// "Guinea" the camera pushes in on Guinea and Guinea-Bissau: the hook's first frame.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { Sign } from "../../flat/life";
import { FlagFill } from "../../flat/studied2";
import { MapLabel } from "../../flat/map";
import { ATLANTIC_4TH, COAST_WIDE, Dotted, GB, GB_C, GN, GN_C, GQ, GQ_C, Map, NEW_GUINEA, On, PG, PG_C, SEA, TWO_GUINEAS, flagFill, fly, mix } from "./props";

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const gs = m.at("guess", 49), fo = m.at("four", 72), ma = m.at("map", 96), gu = m.at("guinea", 110);
  const k = m.lerp([8, fo + 6], [0, 1], (x) => x);
  const f = mix(fly(NEW_GUINEA, COAST_WIDE, k, 4.2), TWO_GUINEAS, m.lerp([gu - 4, m.end - 2], [0, 1]));
  const q = Math.max(0, Math.min(1, k));
  const line = q * q * q * (q * (q * 6 - 15) + 10);
  const colors = {
    [GN]: flagFill(GN, { flag: "Guinea", trace: m.lerp([ma, ma + 16], [0, 1]), lift: 0.25 + 0.2 * m.pulse(gu, 12) }),
    [GB]: flagFill(GB, { flag: "Guinea-Bissau", trace: m.lerp([ma + 3, ma + 19], [0, 1]), lift: 0.2 + 0.2 * m.pulse(gu, 12) }),
    [GQ]: flagFill(GQ, { flag: "Eq. Guinea", trace: m.lerp([ma + 6, ma + 22], [0, 1]), lift: 0.2 + 0.2 * m.pulse(gu, 12) }),
    [PG]: flagFill(PG, { flag: "Papua New Guinea", trace: 1 }),
  };
  const hop = 26 * m.pulse(8, 5);
  const tilt = -14 * m.lerp([8, 16], [0, 1]) * (1 - m.lerp([fo - 4, fo + 4], [0, 1]));
  const h = 102 + 26 * m.lerp([gu - 4, m.end - 2], [0, 1]);
  return (
    <Stage p={p} bg={SEA} vignette={0.3}>
      <View zoom={1 + m.wave(90, 0.006)}>
        <Map f={f} t={m.t} colors={colors} detail="50m">
          <MapLabel at={[141, -5.5]} text="NEW GUINEA" size={80} k={1} out={6} />
          <FlagFill name={GN} flag="Guinea" start={ma} lift={6 + 10 * m.pulse(gu + 4, 8)} />
          <FlagFill name={GB} flag="Guinea-Bissau" start={ma + 3} lift={6 + 10 * m.pulse(gu + 4, 8)} />
          <Dotted a={PG_C} b={ATLANTIC_4TH} k={Math.max(0.001, line)} bend={-0.08} width={14} head={(x, y) => (
            <g transform={`translate(0 ${-hop}) rotate(${tilt} ${x} ${y})`}>
              <Sign x={x} y={y} text="GUINEA" h={h} pole={190} k={1} hit={fo + 6} out={gu - 6} seed="g4" />
            </g>
          )} />
          <On at={GB_C} draw={(x, y) => <Sign x={x + 10} y={y} text="GUINEA" h={h} pole={330} k={m.pop(fo)} hit={gu} seed="gb" />} />
          <On at={GN_C} draw={(x, y) => <Sign x={x + 30} y={y} text="GUINEA" h={h} pole={170} k={m.pop(fo + 5)} hit={gu} seed="gn" />} />
          <On at={GQ_C} draw={(x, y) => <Sign x={x - 150} y={y} text="GUINEA" h={h} pole={230} k={m.pop(fo + 10)} hit={gu} seed="gq" />} />
        </Map>
      </View>
    </Stage>
  );
};
export default Loop;
