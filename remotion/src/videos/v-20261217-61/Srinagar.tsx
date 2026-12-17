// "और श्रीनगर? वो जा बैठेगा अलास्का के एंकरेज की सीध में।" Close on the moved India: Srinagar's pin drops on it with its
// tag on "श्रीनगर?". "बैठेगा": a gold ring starts drawing east from Srinagar along its new latitude while the camera eases
// back over the pole (one slow move). "अलास्का": the USA's flag is planted on Alaska and its tag drops. "एंकरेज": the ring
// reaches Anchorage and its pin drops right on it with a big tag. "सीध": the ring closes round the pole and both pins
// and the ring flash together: the same line.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapPin } from "../../flat/map";
import { Alive } from "../../flat/life";
import { LatRing, PlantedFlag } from "../../flat/polar";
import { ANCHORAGE, Arctic, F, GOLD, Moved, OnMap, RUS, SRINAGAR, Tag, lerpFrame, moved } from "./props";

const smooth = (x: number) => x * x * (3 - 2 * x);

const Srinagar: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const sr = m.at("srinagar", 15), ba = m.at("baithega", 53), al = m.at("alaska", 75), an = m.at("anchorage", 96), se = m.at("seedh", 114);
  const frame = lerpFrame(F.tip, F.pole, m.lerp([sr + 6, al + 16], [0, 1], smooth));
  const sp = moved(SRINAGAR);
  const ring = m.lerp([ba, an], [0, 0.584], smooth) + m.lerp([an + 4, se + 14], [0, 0.416], smooth);
  const flash = m.pulse(se + 2, 12);
  return (
    <Stage p={p} bg="#2a5677" vignette={0.3}>
      <View zoom={1.02 + m.wave(90, 0.008) + 0.02 * flash}>
        <Arctic frame={frame} home={1} colors={{ Russia: { fill: RUS }, "United States of America": { fill: "#c9d3e6" } }}>
          <Moved k={1} />
          <LatRing lat={61.22} from={sp[0]} k={ring} color={GOLD} width={12 + 8 * flash} dash={false} />
          <PlantedFlag at={ANCHORAGE} name="United States of America" k={m.pop(al, 10)} s={1.1} t={m.t} dx={0} dy={-10} />
          <MapPin at={sp} k={m.pop(sr, 9)} hit={se} color="#e8453c" r={28} />
          <MapPin at={ANCHORAGE} k={m.pop(an, 9)} hit={se} color="#e8453c" r={28} />
          <OnMap at={sp}>{(x, y) => <Alive x={x + 170} y={y - 90} k={m.pop(sr + 2, 9)} hit={se} idle={0.6}><Tag x={x + 170} y={y - 90} k={1} text="श्रीनगर" size={64} /></Alive>}</OnMap>
          <OnMap at={ANCHORAGE}>{(x, y) => <Alive x={x - 170} y={y + 90} k={m.pop(an + 2, 9)} hit={se} idle={0.6}><Tag x={x - 170} y={y + 90} k={1} text="एंकरेज" bg={GOLD} size={70} /></Alive>}</OnMap>
          <OnMap at={ANCHORAGE}>{(x, y) => <Alive x={x - 250} y={y - 170} k={m.pop(al + 4, 9)} idle={0.6}><Tag x={x - 250} y={y - 170} k={1} text="अलास्का" bg="#ffffff" size={60} /></Alive>}</OnMap>
        </Arctic>
      </View>
    </Stage>
  );
};

export default Srinagar;
