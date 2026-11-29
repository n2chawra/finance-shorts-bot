// "Starting there, it runs an estimated {fact1} down to the South China Sea." The camera starts down from the source as
// the river draws itself south, a distance sign counting up; the camera pulls back as it winds to the coast; SOUTH CHINA
// SEA writes on the water.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { SourceLine, Stage, View, countText, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { Map, River, Signpost, WIDE, mix, type Frame } from "./props";

const TOP: Frame = { center: [97.5, 29.5], scale: 3200 };
type Params = { fig?: { len?: string } };

const Length: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fig = (p.beat.params as Params).fig ?? {};
  const th = m.at("there", 2), ru = m.at("runs", 10), es = m.at("estimated", 24), dn = m.at("down", 60), so = m.at("south", 74), se = m.at("sea", 90);
  const k = m.lerp([ru, so + 4], [0.06, 1]);
  const f = mix(TOP, WIDE, m.lerp([th, dn + 14], [0, 1]));
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.02 + m.wave(80, 0.008)}>
        <Map f={f}>
          <River t={m.t} k={k} glow={m.pulse(Math.round(m.fps * 2.5), 14)} />
          <MapLabel at={[111.0, 13.0]} text="SOUTH CHINA SEA" size={52} k={m.pop(se, 12)} type={m.lerp([se, se + 16], [0, 1])} />
        </Map>
      </View>
      <Signpost x={540} y={640} w={520} text={countText(fig.len ?? "", m.lerp([es, so], [0, 1]))} size={62} k={m.pop(es - 4, 11)} />
      <SourceLine p={p} />
    </Stage>
  );
};
export default Length;
