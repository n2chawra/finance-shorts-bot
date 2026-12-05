// "Washington, Ottawa or Mexico City: which should be the capital? First, erase the borders." The merged continent: gold
// stars pop at Washington, Ottawa and Mexico City on their names and pulse in turn on "capital"; on "First" the camera
// pulls back to the hook's framing; the eraser rises again and the old borders glow back in, the countries back in their
// flags, ready to be rubbed out.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { Eraser, Map, Merged, MEXICO_CITY, NA, On, OTTAWA, Sea, SEA, SharedBorder, Star, US, WASHINGTON, flags, mixF } from "./props";

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const wa = m.at("washington", 2), ot = m.at("ottawa", 16), mx = m.at("mexico", 30), ci = m.at("city", 38), ca = m.at("capital", 56), fi = m.at("first", 80), er = m.at("erase", 92), bo = m.at("borders", 104);
  const f = mixF({ center: [-86, 33], scale: 1300 }, NA, m.lerp([fi - 4, fi + 20], [0, 1]));
  const back = m.lerp([bo, bo + 10], [0, 1]);
  const star = (at: number, i: number) => m.pop(at) * (1 + 0.3 * m.pulse(ca + i * 6, 8)) * (1 - m.lerp([fi, fi + 10], [0, 1]));
  return (
    <Stage p={p} bg={SEA} vignette={0.35}>
      <View zoom={1.02 + m.wave(80, 0.01)}>
        <Map f={f} colors={flags()}>
          <Sea />
          <Merged names={["Canada", US, "Mexico"]} o={1 - back} />
          <SharedBorder a="Canada" b={US} k={back} />
          <SharedBorder a={US} b="Mexico" k={back} />
          <On at={WASHINGTON} draw={(x, y) => <Star x={x} y={y} r={44} k={star(wa, 0)} />} />
          <On at={OTTAWA} draw={(x, y) => <Star x={x} y={y} r={44} k={star(ot, 1)} />} />
          <On at={MEXICO_CITY} draw={(x, y) => <Star x={x} y={y} r={44} k={star(ci, 2)} />} />
          <MapLabel at={[WASHINGTON[0] - 2, WASHINGTON[1] - 2.6]} text="WASHINGTON" size={48} k={m.pop(wa)} out={fi} />
          <MapLabel at={[OTTAWA[0] - 1, OTTAWA[1] + 2.2]} text="OTTAWA" size={48} k={m.pop(ot)} out={fi} />
          <MapLabel at={[MEXICO_CITY[0], MEXICO_CITY[1] + 2.6]} text="MEXICO CITY" size={48} k={m.pop(ci)} hit={mx} out={fi} />
          <On at={[-96, 49]} draw={(x, y) => <Eraser x={x} y={y - 60} k={m.pop(er)} rub={0.3} t={m.t} />} />
        </Map>
      </View>
    </Stage>
  );
};
export default Loop;
