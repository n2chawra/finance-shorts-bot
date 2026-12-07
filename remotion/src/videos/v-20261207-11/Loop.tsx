// "Ship's deck or space station: which would you pick? Meanwhile, the spacecraft keep falling at Point Nemo." The
// night South Pacific: on "deck" a ship with a sailor lights up at the left; on "station" the space station lights up
// at the right; on "pick" a question sign swings between them; on "Meanwhile" the camera drifts in to the pin; on
// "spacecraft" a burning capsule streaks in from the top as at the start; on "falling" its trail lengthens; on "Nemo"
// the pin glows, ready for the first frame.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Sign, Stage, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { Spacecraft, SpaceStation } from "../../flat/space";
import { CLOSE, Freighter, MID, NEMO, NIGHT, NMap, NemoPin, On, camMix } from "./props";

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const de = m.at("deck", 4), st = m.at("station", 20), pi = m.at("pick", 40), me = m.at("meanwhile", 55), sc = m.at("spacecraft", 70), fa = m.at("falling", 82), ne = m.at("nemo", 100);
  const cam = camMix(MID, CLOSE, m.lerp([me, m.end], [0, 1]));
  const leave = m.lerp([me, me + 14], [0, 1]);
  const fallK = m.lerp([sc, m.end + 40], [0, 0.6]);
  return (
    <Stage p={p} bg={NIGHT} vignette={0.45}>
      <View zoom={1.02 + m.wave(90, 0.01)}>
        <NMap cam={cam}>
          <On at={NEMO} draw={(x, y) => (
            <g>
              <NemoPin x={x} y={y} k={1} t={m.t} glow={m.lerp([ne, ne + 10], [0, 1])} />
              {m.t > sc - 2 ? <Spacecraft x={x + 70 + 520 * (1 - fallK)} y={y + 20 - 900 * (1 - fallK)} s={170} angle={120} burn={m.lerp([sc, fa], [0.4, 1])} t={m.t} /> : null}
            </g>
          )} />
          <MapLabel at={[-123.4, -51.2]} text="POINT NEMO" size={66} k={m.pop(me)} />
        </NMap>
      </View>
      <g opacity={1 - leave}>
        <Freighter x={250} y={560} s={300} t={m.t} k={m.pop(de)} crew={m.lerp([de, de + 8], [0, 1])} />
        {m.t > st - 4 ? <SpaceStation x={820} y={520} w={380} rot={15} t={m.t} crew={m.lerp([st, st + 8], [0, 1])} /> : null}
      </g>
      <Sign x={540} y={330} text="?" w={140} h={140} size={90} color="#f6e2a8" k={m.pop(pi) * (1 - leave)} hit={pi + 6} />
    </Stage>
  );
};
export default Loop;
