// Hook: "Why is Point Nemo, a spot in the Pacific, a graveyard for spacecraft?" Frame 0: the night South Pacific
// close on Point Nemo's big pin, a burning spacecraft already streaking down at it and old wrecks faint under the
// water. On "Nemo" the name writes on; on "spot" the pin bounces; on "Pacific" PACIFIC OCEAN writes on; on
// "graveyard" the wrecks show clearly and the camera pushes in; on "spacecraft" the capsule splashes down.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Flash, Stage, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { Spacecraft, Splash, Wreck } from "../../flat/space";
import { CLOSE, NIGHT, NMap, NEMO, NemoPin, On, camMix } from "./props";

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ne = m.at("nemo", 10), sp = m.at("why", 2), pa = m.at("why", 4), gr = m.at("graveyard", 75), sc = m.at("spacecraft", 95);
  const cam = camMix(CLOSE, { center: [-123.4, -49.6], scale: 5000 }, m.lerp([gr, m.end], [0, 1]));
  const fallK = m.lerp([0, sc], [0, 1]);
  const wr = 0.7 + 0.3 * m.lerp([gr, gr + 12], [0, 1]);
  return (
    <Stage p={p} bg={NIGHT} vignette={0.45}>
      <View zoom={1.02 + m.wave(90, 0.01)}>
        <NMap cam={cam}>
          <On at={NEMO} draw={(x, y) => (
            <g>
              <g opacity={wr}>
                <Wreck x={x - 300} y={y + 230} s={230} kind="capsule" rot={-12} t={m.t} />
                <Wreck x={x + 270} y={y + 200} s={280} kind="module" rot={8} t={m.t} />
                <Wreck x={x - 300} y={y - 250} s={190} kind="panel" rot={-20} t={m.t} />
                <Wreck x={x + 300} y={y - 330} s={180} kind="capsule" rot={25} t={m.t} />
              </g>
              <NemoPin x={x} y={y} k={1} t={m.t + 4 * m.pulse(sp, 10)} glow={m.pulse(sp, 14)} />
              <Splash x={x + 70} y={y + 20} s={150} p={m.lerp([sc, sc + 24], [0, 1])} />
              {m.t < sc ? <Spacecraft x={x + 70 + 300 * (1 - fallK)} y={y + 20 - 520 * (1 - fallK)} s={220} angle={120} burn={1} t={m.t} trail={4} /> : null}
            </g>
          )} />
          <MapLabel at={[-123.4, -51.2]} text="POINT NEMO" size={76} hit={ne} />
          <MapLabel at={[-123.4, -44.6]} text="PACIFIC OCEAN" size={52} type={m.lerp([pa, pa + 14], [0, 1])} hit={gr} />
        </NMap>
      </View>
      <Flash k={0.6 * m.pulse(sc, 6)} color="#ffd9a0" />
    </Stage>
  );
};
export default Hook;
