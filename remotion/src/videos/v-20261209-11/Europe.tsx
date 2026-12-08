// "Most of Europe runs on one, but Britain, Spain and Portugal keep islands on other clocks." Europe close, its
// one-clock countries flash, a clock lands on Germany, the three cards pop, then the camera pulls out west and pins
// and clocks drop on the Canaries and the Azores.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapLabel, MapPin } from "../../flat/map";
import { Callout, Legend } from "../../flat/choropleth";
import { COLORS, Clock, On, SEA, TZMap, camMix, dataOf } from "./props";

const EU = { center: [6, 49] as [number, number], scale: 900 };
const ATL = { center: [-12, 41] as [number, number], scale: 640 };

const Europe: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const d = dataOf(p);
  const eu = m.at("europe", 6), on = m.at("one", 14), bri = m.at("britain", 26), sp = m.at("spain", 34), po = m.at("portugal", 42), is = m.at("islands", 56), ot = m.at("other", 66);
  const cam = camMix(EU, ATL, m.lerp([is - 6, is + 22], [0, 1]));
  const W = p.tl.width, H = p.tl.height;
  return (
    <Stage p={p} bg={SEA} vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01)}>
        <TZMap w={W} h={H} center={cam.center} scale={cam.scale} data={d} hit={eu}
          flagged={{ "United Kingdom": { flag: "United Kingdom", k: m.lerp([bri - 4, bri + 6], [0, 1]), trace: m.lerp([bri, bri + 18], [0, 1]) }, Spain: { flag: "Spain", k: m.lerp([sp - 4, sp + 6], [0, 1]), trace: m.lerp([sp, sp + 18], [0, 1]) }, Portugal: { flag: "Portugal", k: m.lerp([po - 4, po + 6], [0, 1]), trace: m.lerp([po, po + 18], [0, 1]) } }}>
          <On at={[10.4, 51.2]} draw={(x, y) => <Clock x={x} y={y} r={46} t={m.t} seed="de" k={m.pop(on)} out={is} />} />
          <Callout name="United Kingdom" text={d.text?.["United Kingdom"]} k={m.pop(bri)} out={ot + 10} w={W} h={H} dy={-180} minY={520} />
          <Callout name="Spain" text={d.text?.Spain} k={m.pop(sp)} w={W} h={H} dy={160} dx={160} minY={520} maxY={1300} />
          <Callout name="Portugal" text={d.text?.Portugal} k={m.pop(po)} w={W} h={H} dy={-160} dx={-200} minY={520} />
          <MapPin at={[-15.5, 28.2]} k={m.pop(is + 4)} color="#ffd84a" r={24} />
          <MapPin at={[-27.5, 38.6]} k={m.pop(is + 10)} color="#ffd84a" r={24} />
          <MapLabel at={[-15.5, 25.4]} text="CANARIES" size={46} k={m.pop(is + 8)} />
          <MapLabel at={[-27.5, 35.8]} text="AZORES" size={46} k={m.pop(is + 14)} />
          <On at={[-19.5, 29.5]} draw={(x, y) => <Clock x={x} y={y} r={30} t={m.t} seed="ca" k={m.pop(ot)} />} />
          <On at={[-31.5, 40.2]} draw={(x, y) => <Clock x={x} y={y} r={30} t={m.t + 20} seed="az" k={m.pop(ot + 6)} />} />
        </TZMap>
      </View>
      <Legend title="Time zones" data={d} x={60} y={150} k={1} colors={COLORS} hi={m.t > ot ? 1 : 0} />
    </Stage>
  );
};
export default Europe;
