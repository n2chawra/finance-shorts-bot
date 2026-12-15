// "Drop the United States on it, from coast to coast, and it covers just {us_pct}." It opens where the tape left the
// camera, the whole red land. "Drop": the camera rises to take in North America over the pole as the United States'
// real outline lifts off it (its home left dashed) and is carried over the pole, slowly and heavily; it lands on Siberia
// with a thud and dust on "on it" while the camera leans in; "coast": a gold line runs across it from its west coast to
// its east coast; "covers": a meter beside it climbs to its share; "just": the share tag punches; then a gold ring
// circles the red still bare to the west.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Ring, Stage, View, motion } from "../../flat/kit";
import { DropOn } from "../../flat/momentsMore";
import { plateMove } from "../../flat/momentsGeo";
import { MapRoute } from "../../flat/map";
import { On, Meter, PMap, POLE, SEA, SIBERIA, Soviet, US, US_FILL, WHOLE, camMix, type LL } from "./props";

type Params = { fig?: { us?: string } };
export const US_HOME: LL = [-98.5, 39.5];
export const US_TO: LL = [112, 62];
/** Where this beat leaves the camera (the next beat picks it up). */
export const USA_END = camMix(WHOLE, SIBERIA, 0.55);

const Usa: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const us = (p.beat.params as Params).fig?.us ?? "";
  const share = (parseFloat(us) || 0) / 100;
  const dr = m.at("drop", 10), co = m.at("coast", 58), cv = m.at("covers", 96), ju = m.at("just", 105), le = m.at("left", 110);
  const k = m.lerp([dr - 2, dr + 42], [0.02, 1], (x) => x);
  const mv = plateMove(US_HOME, US_TO, 1);
  const across = [mv([-120.5, 35]), mv([-100, 34]), mv([-79, 34.5])];
  const up = camMix(WHOLE, POLE, 0.5);
  const cam = camMix(camMix(WHOLE, up, m.lerp([dr - 6, dr + 14], [0, 1])), USA_END, m.lerp([dr + 30, dr + 52], [0, 1]));
  return (
    <Stage p={p} bg={SEA} vignette={0.35}>
      <View zoom={1.02 + m.wave(90, 0.008)}>
        <PMap cam={cam}>
          <Soviet red={1} />
          <DropOn name={US} to={US_TO} k={k} fill={US_FILL} t={m.t} label="USA" labelSize={60} />
          {m.t >= co ? <MapRoute via={across} k={m.lerp([co, co + 22], [0, 1])} color="#ffd84a" width={14} /> : null}
          <On at={[60, 55]} draw={(x, y) => <Ring x={x} y={y} r={140} k={m.lerp([le, le + 14], [0, 1])} hit={le + 18} />} />
        </PMap>
        <Meter x={880} y={420} w={120} h={560} k={m.pop(cv - 6)} punch={m.pulse(ju + 3, 6)} layers={[{ level: share * m.lerp([cv, cv + 16], [0, 1]), color: US_FILL, text: m.t >= cv + 8 ? us : undefined }]} />
      </View>
    </Stage>
  );
};
export default Usa;
