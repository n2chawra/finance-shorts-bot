// "इस भारत में आप कहाँ रहोगे? कमेंट कीजिए। सोचिए, अगर…" The camera pulls back to the moved India over Russia on "भारत"
// (its border traces gold). "कहाँ": a question badge pops over it and three pins drop on the moved India (its south tip, Delhi, Srinagar): where would you live? "कमेंट": a comment bubble drops beside it. "सोचिए": India
// lifts and flies home south, the frame swinging back toward India's home. "अगर…": it lands home, Delhi's pin rings, the
// frame of the first shot again.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, STROKE, Stage, Txt, View, motion } from "../../flat/kit";
import { MapPin } from "../../flat/map";
import { Alive } from "../../flat/life";
import { Arctic, Badge, DELHI, F, Hypo, KANYA, Moved, OnMap, RUS, SRINAGAR, Tag, lerpFrame, moved } from "./props";

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const bh = m.at("bharat", 2), ka = m.at("kahan", 16), co = m.at("comment", 34), so = m.at("sochiye", 56), ag = m.at("agar", 72);
  const k = 1 - m.lerp([so, ag + 4], [0, 1], (x) => x * x * (3 - 2 * x));
  const frame = lerpFrame(lerpFrame(F.arctic, F.russia, m.lerp([2, bh + 24], [0, 1], (x) => x * x * (3 - 2 * x))), F.hook, m.lerp([so - 2, m.end], [0, 1], (x) => x * x * (3 - 2 * x)));
  const flying = k < 1 && k > 0;
  return (
    <Stage p={p} bg="#2a5677" vignette={0.3}>
      <View zoom={1.02 + m.wave(90, 0.008)}>
        <Arctic frame={frame} home={1 - k * 0.75} colors={{ Russia: { fill: RUS } }}>
          {k > 0.02 ? <Moved k={k} lift={flying ? 1 : 0} edge={m.lerp([bh, bh + 14], [0, 1]) * (1 - m.lerp([so, so + 10], [0, 1]))} /> : null}
          {[KANYA, DELHI, SRINAGAR].map((pt, i) => (
            <MapPin key={i} at={moved(pt, k)} k={m.pop(ka + 4 + 6 * i, 9) * (1 - m.lerp([so, so + 8], [0, 1]))} hit={co} color={["#2a9d8f", "#e8453c", "#3c5aa6"][i]} r={32} />
          ))}
          <MapPin at={DELHI} k={m.pop(ag, 9)} color="#e8453c" r={24} />
          <OnMap at={moved(DELHI, k)}>{(x, y) => (
            <g>
              <Alive x={Math.min(Math.max(x, 200), 800)} y={y - 460} k={m.pop(ka, 9)} out={so} idle={0.8}><Badge x={Math.min(Math.max(x, 200), 800)} y={y - 460} k={1} t={m.t} /></Alive>
              <Alive x={Math.min(Math.max(x + 230, 260), 760)} y={y - 120} k={m.pop(co, 9)} out={so} idle={0.8}>
                <g transform={`translate(${Math.min(Math.max(x + 230, 260), 760)} ${y - 120})`}>
                  <path d="M -150 -70 h 300 a 26 26 0 0 1 26 26 v 90 a 26 26 0 0 1 -26 26 h -200 l -50 44 l 8 -44 h -58 a 26 26 0 0 1 -26 -26 v -90 a 26 26 0 0 1 26 -26 z" fill="#ffffff" stroke={INK} strokeWidth={STROKE} />
                  <Txt x={0} y={4} size={52} fill={INK} weight={800}>कमेंट</Txt>
                </g>
              </Alive>
            </g>
          )}</OnMap>
          <OnMap at={DELHI}>{(x, y) => <Alive x={x + 150} y={y + 70} k={m.pop(ag + 2, 9)} idle={0.6}><Tag x={x + 150} y={y + 70} k={1} text="दिल्ली" /></Alive>}</OnMap>
        </Arctic>
      </View>
      <Hypo t={m.t} k={m.lerp([so, so + 10], [0, 1])} />
    </Stage>
  );
};

export default Loop;
