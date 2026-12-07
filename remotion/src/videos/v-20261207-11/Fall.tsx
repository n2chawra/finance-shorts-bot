// "So why aim spacecraft here? Whatever survives a fiery fall into this emptiness hits nobody." The empty ring round
// Point Nemo: on "aim" the pin bounces; on "survives" a spacecraft appears high in the frame; on "fiery" it bursts
// into flame; on "fall" burning pieces break away and drop into the ring as the camera closes; on "emptiness" the ring
// glows; on "nobody" they splash into empty sea and the ripples spread.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, Stage, View, motion } from "../../flat/kit";
import { Spacecraft, Splash } from "../../flat/space";
import { GeoLine, MID, NEMO, NIGHT, NMap, NemoPin, On, R, WIDE, camMix, circle } from "./props";

const Fall: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ai = m.at("aim", 14), su = m.at("survives", 40), fi = m.at("fiery", 55), fa = m.at("fall", 65), em = m.at("emptiness", 80), no = m.at("nobody", 100);
  const cam = camMix(WIDE, MID, m.lerp([fa, fa + 24], [0, 1]));
  const drop = m.lerp([su, no], [0, 1]);
  const burn = m.lerp([fi, fi + 8], [0, 1]);
  const split = m.lerp([fa, fa + 10], [0, 1]);
  return (
    <Stage p={p} bg={NIGHT} vignette={0.45}>
      <View zoom={1.02 + m.wave(80, 0.01)}>
        <NMap cam={cam}>
          <GeoLine pts={circle(NEMO, R * 0.15)} color={m.pulse(em, 16) > 0.3 ? "#ffffff" : "#ffd84a"} width={10 + 8 * m.pulse(em, 16)} dash="24 16" />
          <On at={NEMO} draw={(x, y) => (
            <g>
              <Alive x={x - 130} y={y} hit={ai} idle={0}><NemoPin x={x - 130} y={y} k={1} t={m.t} glow={m.pulse(ai, 14)} /></Alive>
              {m.t > su - 2 && m.t < no ? [0, 1, 2].map((i) => {
                const dx = (i - 1) * 90 * split, dy = i * 30 * split;
                return <Spacecraft key={i} x={x + 60 + dx + 600 * (1 - drop)} y={y - 40 + dy - 1100 * (1 - drop)} s={i === 1 ? 140 : 80 * split + 0.01} angle={118} burn={burn} t={m.t + i * 5} />;
              }) : null}
              {[0, 1, 2].map((i) => <Splash key={i} x={x + 60 + (i - 1) * 90} y={y - 10 + i * 30} s={120} p={m.lerp([no + i * 4, no + i * 4 + 26], [0, 1])} />)}
            </g>
          )} />
        </NMap>
      </View>
    </Stage>
  );
};
export default Fall;
