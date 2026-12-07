// "That spot is Point Nemo, named after Jules Verne's submarine captain, whose name means no one." The meeting point:
// on "spot" the pin stays lit as the circles fade; on "Nemo" POINT NEMO writes on; on "named" a submarine surfaces
// beside the pin; on "Verne's" a Jules Verne book rises over the sea; on "captain" the captain climbs out and the
// camera closes in; on "means" a sign drops beside him; on "one" it flips to NO ONE.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Block, Sign, Stage, Txt, View, motion } from "../../flat/kit";
import { Char } from "../../flat/cast";
import { MapLabel } from "../../flat/map";
import { Submarine } from "../../flat/space";
import { CLOSE, GrowCircle, DUCIE, MAHER, MID, MOTU, NEMO, NIGHT, NMap, NemoPin, On, R, camMix } from "./props";

const Name: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const sp = m.at("spot", 2), ne = m.at("nemo", 14), na = m.at("named", 30), ve = m.at("verne", 45), ca = m.at("captain", 62), me = m.at("means", 90), on = m.at("one", 105);
  const cam = camMix(MID, CLOSE, m.lerp([sp, ca], [0, 1]));
  const fade = 1 - m.lerp([sp, sp + 16], [0, 1]);
  const up = m.lerp([ca, ca + 16], [0, 1]);
  const book = m.pop(ve);
  return (
    <Stage p={p} bg={NIGHT} vignette={0.45}>
      <View zoom={1.02 + m.wave(80, 0.01)}>
        <NMap cam={cam}>
          {fade > 0 ? <g opacity={fade}>
            <GrowCircle c={DUCIE} d={R} k={1} color="#ffd84a" />
            <GrowCircle c={MOTU} d={R} k={1} color="#7fe0ff" />
            <GrowCircle c={MAHER} d={R} k={1} color="#ff9ad0" />
          </g> : null}
          <On at={NEMO} draw={(x, y) => (
            <g>
              <NemoPin x={x - 150} y={y} k={1} t={m.t} glow={0.6 + 0.4 * m.pulse(sp, 14)} />
              <Submarine x={x + 160} y={y + 80} s={360} k={m.lerp([na, na + 20], [0, 1])} hatch={m.lerp([ca - 6, ca + 6], [0, 1])} t={m.t} />
              {up > 0 ? <Char x={x + 170} y={y - 70 + (1 - up) * 80} s={150} outfit="suit" top="#1f2f52" hair="side" hairColor="#5a5a5a" moustache face="smirk" armR={[150 * up, 160 * up]} armL={[20, 10]} /> : null}
            </g>
          )} />
          <MapLabel at={[-123.4, -52.6]} text="POINT NEMO" size={64} type={m.lerp([ne, ne + 14], [0, 1])} />
        </NMap>
      </View>
      {book > 0 ? (
        <g transform={`translate(270 ${300 + (1 - book) * 120}) rotate(-6)`} opacity={Math.min(1, book)}>
          <Block x={0} y={0} w={300} h={380} fill="#7a2f2a" />
          <Block x={18} y={20} w={264} h={340} fill="#8f3a33" />
          <Txt x={150} y={170} size={48} fill="#f2d67a">JULES</Txt>
          <Txt x={150} y={230} size={48} fill="#f2d67a">VERNE</Txt>
        </g>
      ) : null}
      <Sign x={760} y={360} text={m.t < on ? "NEMO =" : "NO ONE"} w={360} h={120} size={64} color="#f6e2a8" k={m.pop(me)} hit={on} />
    </Stage>
  );
};
export default Name;
