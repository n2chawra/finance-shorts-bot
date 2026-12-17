// "आपके स्टेट में कितने लोगों पर एक जवान? कमेंट कीजिए। हिमाचल या…" Back on India's official map: the camera pulls back
// to all of India on "आपके", small jawans spring up on states across the map (saluting on "कितने") on "स्टेट", a question badge pops on "कितने", a
// comment bubble drops on "कमेंट", and the camera moves in to Himachal and UP lit as in the first frame on "हिमाचल".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, STROKE, Stage, Txt, View, motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { Badge, F, GOLD, GREEN, HP, Jawan, Map, OnMap, SAFF, UP, lerpFrame } from "./props";

const SPOTS: [number, number][] = [[75.3, 30.9], [79.2, 30.1], [74.2, 26.6], [78.3, 23.5], [75.7, 19.5], [85.3, 25.6], [88.0, 23.0], [84.4, 20.5], [76.0, 14.5], [78.6, 11.0], [72.4, 22.6], [92.9, 26.2]];

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const aa = m.at("aapke", 0), st = m.at("state", 12), ki = m.at("kitne", 26), co = m.at("comment", 60), hi = m.at("himachal", 90), ya = m.at("ya", 112);
  const frame = lerpFrame(lerpFrame(F.both, F.india, m.lerp([aa, st + 10], [0, 1])), F.north, m.lerp([hi - 6, m.end], [0, 1], (x) => x * x * (3 - 2 * x)));
  const fade = 1 - m.lerp([hi - 4, hi + 8], [0, 1]);
  return (
    <Stage p={p} bg="#2a4a3a" vignette={0.3}>
      <View zoom={1.02 + m.wave(90, 0.008)}>
        <Map frame={frame} states={{ [HP]: { fill: GREEN, k: 1, trace: m.lerp([hi, hi + 16], [0, 1]) }, [UP]: { fill: SAFF, k: 1, trace: m.lerp([ya, ya + 18], [0, 1]), traceColor: GOLD } }}>
          {SPOTS.map((ll, i) => <OnMap key={i} at={ll}>{(x, y) => { const k = m.pop(st + i * 2, 8, 170) * fade; return <Jawan x={x} y={y + 50 + (1 - k) * 20} s={46} k={k} t={m.t} seed={i} salute={m.lerp([ki + i, ki + i + 8], [0, 1])} face="happy" />; }}</OnMap>)}
        </Map>
        <Alive x={540} y={420} k={m.pop(ki, 9)} out={hi}><Badge x={540} y={420} k={1} t={m.t} /></Alive>
        <Alive x={720} y={640} k={m.pop(co, 9)} out={hi}>
          <g transform="translate(720 640) scale(1.3)">
            <path d="M -150 -70 h 300 a 26 26 0 0 1 26 26 v 90 a 26 26 0 0 1 -26 26 h -200 l -50 44 l 8 -44 h -58 a 26 26 0 0 1 -26 -26 v -90 a 26 26 0 0 1 26 -26 z" fill="#ffffff" stroke={INK} strokeWidth={STROKE} />
            <Txt x={0} y={4} size={52} fill={INK} weight={800}>कमेंट</Txt>
          </g>
        </Alive>
      </View>
    </Stage>
  );
};

export default Loop;
