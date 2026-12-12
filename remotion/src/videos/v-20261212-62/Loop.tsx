// "अगला कौन, चोल या मराठा? या फिर से बिहार का मौर्य?" Back on today's India map: the empire wash fades on "अगला", Tamil
// Nadu paints red with a चोल banner on "चोल", Maharashtra saffron with a मराठा banner on "मराठा", both shrink back on
// "फिर", Bihar paints gold and lifts on "बिहार", the Patna pin drops again on "मौर्य" (the hook's first frame).
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { MapPin } from "../../flat/map";
import { Empire, F, GOLD, Map, OnMap, PATNA, RED, SAFF, Tag, dirs, lerpFrame } from "./props";

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ag = m.at("agla", 0), ch = m.at("chol", 10), ma = m.at("maratha", 22), ph = m.at("phir", 36), bi = m.at("bihar", 46), mu = m.at("maurya", 56);
  const frame = lerpFrame(F.india, F.bihar, m.lerp([bi - 2, mu + 16], [0, 1]));
  const back = 1 - m.lerp([ph, ph + 10], [0, 1]);
  return (
    <Stage p={p} bg="#1d3a52" vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01)}>
        <Map frame={frame} states={{
          "Tamil Nadu": { fill: RED, paint: m.lerp([ch, ch + 12], [0, 1]), k: back },
          Maharashtra: { fill: SAFF, paint: m.lerp([ma, ma + 12], [0, 1]), k: back },
          Bihar: { fill: GOLD, paint: m.lerp([bi, bi + 10], [0, 1]), lift: m.lerp([bi, bi + 12], [0, 0.8]) },
        }}>
          <Empire reach={dirs(1, 1, 1, 1)} o={1 - m.lerp([ag, ag + 14], [0, 1])} />
          <OnMap at={[78.4, 11.0]}>{(x, y) => <Alive x={x} y={y} hit={ch + 4}><Tag x={x + 60} y={y - 40} k={m.pop(ch, 9) * back} text="चोल" bg={RED} fg="#ffffff" size={60} /></Alive>}</OnMap>
          <OnMap at={[75.5, 19.5]}>{(x, y) => <Alive x={x} y={y} hit={ma + 4}><Tag x={x - 40} y={y - 40} k={m.pop(ma, 9) * back} text="मराठा" bg={SAFF} fg="#ffffff" size={60} /></Alive>}</OnMap>
          {m.t >= mu - 2 ? <MapPin at={PATNA} k={m.lerp([mu - 2, mu + 6], [0, 1])} color="#d8432f" hit={mu + 4} /> : null}
        </Map>
      </View>
    </Stage>
  );
};

export default Loop;
