// "सबसे पतली जगह पर, बस {fact1} के आसपास।" Close on the narrowest point: the strip glows on "पतली", a pin drops
// on "जगह", a ruler draws edge to edge on "बस", the km sign stamps on "के", the ruler's ends tick on "आसपास".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { SourceLine, Stage, View, motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { MapPin } from "../../flat/map";
import { Neighbour } from "../../flat/india";
import { F, MapView, NARROW, NE, OnMap, Ruler, Sign, Strip, lerpFrame, mainland, northeast } from "./props";

type Params = { fig?: { width?: string } };

const Naap: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fg = (p.beat.params as Params).fig;
  const pa = m.at("patli", 2), jg = m.at("jagah", 10), bs = m.at("bas", 18), km = m.at("km", 28), ap = m.at("aaspaas", 36);
  const frame = lerpFrame(F.corridor, F.narrow, m.lerp([jg - 2, jg + 16], [0, 1]));
  const states = { ...mainland(1), ...northeast(Object.fromEntries(NE.map((n) => [n, 1]))) };
  return (
    <Stage p={p} bg="#14324a" vignette={0.3}>
      <View zoom={1.02 + m.wave(70, 0.012) + 0.04 * m.pulse(km + 2, 7)}>
        <MapView frame={frame} states={states} dim={0.62 + 0.1 * m.lerp([pa, pa + 10], [0, 1])}>
          <Neighbour name="Nepal" fill="#cdbb9e" />
          <Neighbour name="Bangladesh" fill="#cdbb9e" />
          <Strip k={1} glow={m.lerp([pa, pa + 10], [0, 1])} t={m.t} />
          <MapPin at={NARROW.mid} k={m.pop(jg, 10)} color="#e8453c" r={26} />
          <OnMap at={NARROW.nepal}>{(ax, ay) => (
            <OnMap at={NARROW.bangla}>{(bx, by) => (
              <Ruler a={[ax, ay]} b={[bx, by]} k={m.lerp([bs, bs + 14], [0, 1])} tick={m.pulse(ap + 4, 8)} />
            )}</OnMap>
          )}</OnMap>
        </MapView>
      </View>
      <Alive x={520} y={1180} hit={km + 4}><Sign x={520} y={1180} k={m.pop(km, 10)} value={fg?.width ?? ""} /></Alive>
      <SourceLine p={p} />
    </Stage>
  );
};

export default Naap;
