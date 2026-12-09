// "पर ज़मीन छोड़िए, लोग गिनिए। कौन आगे?" The tiles fade on "ज़मीन", India is seen at home on "छोड़िए", people pour into Africa
// on "लोग" and pack into India on "गिनिए", a question badge pops between them on "आगे".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { IndiaLift } from "../../flat/india";
import { AF_PEOPLE, IN_PEOPLE, OnMap, Person, Question, SAFF, TEAL, TILES, W, World, africa, lerpFrame } from "./props";

const Log: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const zm = m.at("zameen", 2), ch = m.at("chhodiye", 10), lg = m.at("log", 18), gn = m.at("giniye", 26), ag = m.at("aage", 34);
  const frame = lerpFrame(W.africa, W.both, m.lerp([ch - 2, ch + 16], [0, 1]));
  const fade = 1 - m.lerp([zm, zm + 10], [0, 1]);
  return (
    <Stage p={p} bg="#13314a" vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01) + 0.03 * m.pulse(ag + 2, 8)}>
        <World frame={frame} colors={africa(1)}>
          {fade > 0 ? TILES.map((ll, i) => <IndiaLift key={i} to={ll} k={1} fill={SAFF} o={0.88 * fade} lines={false} />) : null}
          {AF_PEOPLE.map((ll, i) => (
            <OnMap key={`a${i}`} at={ll}>{(x, y) => <Alive x={x} y={y} hit={lg + i}><Person x={x} y={y} k={m.pop(lg + i * 1.2, 12)} t={m.t} i={i} fill={TEAL} /></Alive>}</OnMap>
          ))}
          {IN_PEOPLE.map((ll, i) => (
            <OnMap key={`i${i}`} at={ll}>{(x, y) => <Person x={x} y={y} k={m.pop(gn + i * 0.8, 12)} t={m.t} i={i} s={0.9} />}</OnMap>
          ))}
          <OnMap at={[55, 18]}>{(x, y) => <Alive x={x} y={y} hit={ag}><Question x={Math.min(x, 800)} y={y - 140} k={m.pop(ag, 9)} t={m.t} /></Alive>}</OnMap>
        </World>
      </View>
    </Stage>
  );
};

export default Log;
