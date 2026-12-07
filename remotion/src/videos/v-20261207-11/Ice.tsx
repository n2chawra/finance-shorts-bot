// "Head south the same distance again, and you reach the ice of Antarctica." The boat turns south at the pin on
// "Head"; a third course runs south; on "same" a third distance sign drops; on "again" the three courses pulse; on
// "reach" the course meets the ice coast; on "ice" the ice glints as the camera pulls wide; on "Antarctica" its name
// writes on across the ice.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Sign, Stage, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { Boat, CoralIsland, DUCIE, GeoLine, MAHER, MOTU, NE, NEMO, NIGHT, NMap, NemoPin, On, SOUTHC, WIDE, between, camMix, kmText } from "./props";

type Params = { fig?: { km?: string } };

const Ice: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const km = (p.beat.params as Params).fig?.km ?? "";
  const he = m.at("head", 2), so = m.at("south", 12), sa = m.at("same", 25), ag = m.at("again", 45), re = m.at("reach", 60), ic = m.at("ice", 80), an = m.at("antarctica", 95);
  const run = m.lerp([so, re], [0, 1]);
  const cam = m.t < ic ? camMix(NE, SOUTHC, m.lerp([0, so + 20], [0, 1])) : camMix(SOUTHC, WIDE, m.lerp([ic, m.end], [0, 1]));
  const line = (b: [number, number]) => Array.from({ length: 21 }, (_, i) => between(NEMO, b, i / 20));
  const pu = m.pulse(ag, 12);
  const glint = m.pulse(ic, 18);
  return (
    <Stage p={p} bg={NIGHT} vignette={0.45}>
      <View zoom={1.03 + m.wave(80, 0.01)}>
        <NMap cam={cam} colors={{ Antarctica: { fill: "#f2f7fb", k: 1, lift: 0.6 * glint } }}>
          <GeoLine pts={line(DUCIE)} color={pu > 0.3 ? "#ffffff" : "#ffd84a"} width={8 + 6 * pu} dash="26 18" />
          <GeoLine pts={line(MOTU)} color={pu > 0.3 ? "#ffffff" : "#ffd84a"} width={8 + 6 * pu} dash="26 18" />
          <GeoLine pts={line(MAHER)} k={run} color={pu > 0.3 ? "#ffffff" : "#ffd84a"} width={10 + 6 * pu} dash="26 18" />
          <On at={NEMO} draw={(x, y) => <NemoPin x={x} y={y} k={1} t={m.t} />} />
          <On at={DUCIE} draw={(x, y) => <CoralIsland x={x} y={y} s={50} k={1} t={m.t} />} />
          <On at={MOTU} draw={(x, y) => <CoralIsland x={x} y={y} s={40} k={1} t={m.t} />} />
          <On at={MAHER} draw={(x, y) => (glint > 0 ? <g opacity={glint}>{[0, 1, 2].map((i) => <path key={i} d={`M ${x - 60 + i * 60} ${y + 40} l 10 -30 l 10 30 l -10 30 z`} fill="#ffffff" />)}</g> : null)} />
          <On at={between(NEMO, MAHER, run)} draw={(x, y) => <Boat x={x} y={y} s={100} t={m.t} k={m.pop(he) * (1 - m.lerp([ic, ic + 10], [0, 1]))} />} />
          <MapLabel at={[-126, -76.5]} text="ANTARCTICA" size={58} type={m.lerp([an, an + 14], [0, 1])} />
        </NMap>
      </View>
      <Sign x={540} y={420} text={kmText(km)} w={500} h={120} size={64} color="#f6e2a8" k={m.pop(sa)} hit={ag} />
    </Stage>
  );
};
export default Ice;
