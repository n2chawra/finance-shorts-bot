// "But it did break up. Gluing it back is only a thought experiment." It opens on the payoff's whole red country.
// "break": the United States and Canada fly up and away, then the red cracks into its fifteen pieces, which jump apart
// and turn their own colours as each one's flag springs up; "Gluing": the glue bottle swings in and pours over the
// Baltic, the pieces slide back together and the flags fold; "back": the red runs back across them from the west and
// the Soviet flag springs up at Moscow; "thought": the THOUGHT EXPERIMENT sign drops in at the top as the camera
// settles on the hook's first frame.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Flash, Sign, Stage, View, motion } from "../../flat/kit";
import { PlantedFlag } from "../../flat/polar";
import { DropOn } from "../../flat/momentsMore";
import { CA_FILL, Flags, MOSCOW, On, PMap, Pour, SEA, Shards, Soviet, US, US_FILL, WHOLE, camMix, WEST } from "./props";
import { US_TO } from "./Usa";
import { CA_TO } from "./Slide";

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const br = m.at("break", 22), gl = m.at("gluing", 46), ba = m.at("back", 58), th = m.at("thought", 79);
  const fly = m.lerp([br - 4, br + 10], [0, 1], (x) => x * x);
  const cr = br + 8; // the crack, once the two have gone
  const apart = 0.12 * m.pop(cr, 10, 150) * (1 - m.lerp([gl + 2, ba + 6], [0, 1]));
  const ownOf = (i: number) => m.lerp([cr, cr + 10], [0, 1]) * (1 - m.lerp([ba + (i / 15) * 16, ba + 5 + (i / 15) * 16], [0, 1]));
  const whole = m.t < cr || m.t >= ba + 24;
  const kOf = (i: number) => m.pop(cr + 4 + i * 0.8) * (1 - m.lerp([ba + 2 + (i / 15) * 16, ba + 8 + (i / 15) * 16], [0, 1]));
  const cam = camMix(WHOLE, WEST, 0.02 * m.lerp([th, m.end], [0, 1]));
  return (
    <Stage p={p} bg={SEA} vignette={0.35}>
      <View zoom={1.02 + m.wave(90, 0.008)}>
        <PMap cam={cam}>
          {whole ? <Soviet red={1} hit={ba + 24} /> : <Shards apart={apart} ownOf={ownOf} lift={Math.min(1, apart / 0.06)} />}
          {fly < 1 ? <g opacity={1 - fly} transform={`translate(0 ${-700 * fly})`}>
            <DropOn name={US} to={US_TO} k={1} fill={US_FILL} t={m.t} />
            <DropOn name="Canada" to={CA_TO} k={1} fill={CA_FILL} t={m.t} />
          </g> : null}
          <Flags kOf={kOf} s={0.5} apart={whole ? 0 : apart} />
          <PlantedFlag at={MOSCOW} name="Soviet Union" k={m.pop(ba + 18)} s={1.25} t={m.t} />
          <On at={[27, 57]} draw={(x, y) => <Pour tx={x} ty={y} s={0.95} dir={-1} k={m.pop(gl - 4, 12, 140)} tip={m.lerp([gl - 1, gl + 9], [0, 1])}
            flow={m.lerp([gl + 6, gl + 12], [0, 1]) * (1 - m.lerp([ba + 10, ba + 16], [0, 1]))} away={m.lerp([th - 6, th + 10], [0, 1])} />} />
        </PMap>
        <Sign x={540} y={430} text="THOUGHT EXPERIMENT" size={58} k={m.pop(th)} />
      </View>
      <Flash k={m.pulse(cr + 1, 4) * 0.3} />
    </Stage>
  );
};
export default Loop;
