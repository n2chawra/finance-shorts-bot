// "Glue them back together, and one country would cover {fact1}." It opens where the split left off: fifteen pieces
// in their own colours, a little apart, each with its flag. "Glue": a glue bottle swings in from above and tips over the
// Baltic; "back": a red stream pours out and the pieces slide back together; "together": the red runs across the joined
// land republic by republic from the west, each flag folding down as the red reaches it; "one": the Soviet flag springs
// up at Moscow; "country": the whole land pulses as one; "cover": an area sign drops onto Siberia as the camera leans
// in; a gold line runs round the outside; "away": the bottle lifts off the top of the frame.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Sign, Stage, View, motion } from "../../flat/kit";
import { PlantedFlag } from "../../flat/polar";
import { Union } from "../../flat/union";
import { Flags, MOSCOW, NAMES, On, PMap, Pour, RED, SEA, Shards, SIBERIA, camMix } from "./props";
import { WIDE } from "./Split";

type Params = { fig?: { area?: string } };
const GLUE_PUSH = 0.3;
/** Where this beat leaves the camera. */
export const GLUE_END = camMix(WIDE, SIBERIA, GLUE_PUSH);

const Glue: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const area = (p.beat.params as Params).fig?.area ?? "";
  const gl = m.at("glue", 11), ba = m.at("back", 20), to = m.at("together", 27), on = m.at("one", 49), co = m.at("cover", 70);
  const cy = m.at("country", 56), ri = m.at("ring", 98), aw = m.at("away", 112);
  const apart = 0.09 * (1 - m.lerp([ba, to + 12], [0, 1]));
  // each flag folds as the red reaches it (west to east, 15 names over the red's run)
  const fold = (i: number) => 1 - m.lerp([to + 2 + (i / 15) * (on - to), to + 8 + (i / 15) * (on - to)], [0, 1]);
  const cam = camMix(WIDE, SIBERIA, m.lerp([co - 4, co + 22], [0, GLUE_PUSH * 0.75]) + m.lerp([co + 22, m.end], [0, GLUE_PUSH * 0.25], (x) => x));
  return (
    <Stage p={p} bg={SEA} vignette={0.35}>
      <View zoom={1.02 + m.wave(90, 0.01) + 0.03 * m.pulse(cy + 3, 8)}>
        <PMap cam={cam}>
          {m.t < on + 3 ? <Shards apart={apart} ownOf={(i) => 1 - m.lerp([to + 2 + (i / 15) * (on - to), to + 8 + (i / 15) * (on - to)], [0, 1])} lift={apart / 0.09} /> : null}
          {m.t >= on + 3 ? <Union names={NAMES} fill={RED} k={1} trace={m.lerp([ri, ri + 20], [0, 1])} hit={cy} /> : null}
          <Flags kOf={fold} s={0.5} apart={apart} />
          <PlantedFlag at={MOSCOW} name="Soviet Union" k={m.pop(on)} s={1.15} t={m.t} />
          <On at={[105, 63]} draw={(x, y) => <Sign x={x} y={y + 40} text={area} size={58} k={m.pop(co)} hit={ri} idle={1} />} />
          <On at={[27, 57]} draw={(x, y) => <Pour tx={x} ty={y} s={0.95} dir={-1} k={m.pop(gl, 12, 140)} tip={m.lerp([gl + 3, gl + 13], [0, 1]) - m.lerp([on, on + 12], [0, 0.55])}
            flow={m.lerp([ba - 2, ba + 6], [0, 1]) * (1 - m.lerp([on - 4, on + 4], [0, 1]))} away={m.lerp([aw, aw + 16], [0, 1])} />} />
        </PMap>
      </View>
    </Stage>
  );
};
export default Glue;
