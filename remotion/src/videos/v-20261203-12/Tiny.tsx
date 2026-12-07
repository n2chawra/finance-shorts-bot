// "Kiribati is a string of tiny coral islands in the middle of the Pacific, with just {fact2} square kilometres of
// land." Close on the Gilbert Islands: Kiribati's flag on Tarawa, KIRIBATI writes on; a line strings the atolls; a
// coral atoll with palms pops up big; the equator draws across; waves roll; the sign drops in with the figure.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapLabel, MapRoute } from "../../flat/map";
import { Atoll, GILBERT, Map, On, Pole, Rings, Sign, Surf, TARAWA, mix } from "./props";

type Params = { fig?: { land?: string } };

const Tiny: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const land = (p.beat.params as Params).fig?.land ?? "";
  const ki = m.at("kiribati", 2), st = m.at("string", 20), ti = m.at("tiny", 30), co = m.at("coral", 38), mi = m.at("middle", 54), pa = m.at("pacific", 66), ju = m.at("just", 80), sq = m.at("square", 110), la = m.at("land", 130);
  const f = mix(mix({ center: [-168.5, -1.5], scale: 1250 }, { center: [174.5, 0.2], scale: 5200 }, m.lerp([0, ki + 24], [0, 1])), { center: [174.2, 0.6], scale: 5800 }, m.lerp([co - 4, co + 20], [0, 1]));
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.03 + m.wave(70, 0.008)}>
        <Map f={f} detail="50m">
          <MapRoute via={[GILBERT[1]!, ...GILBERT.slice(0, 1), ...GILBERT.slice(2)]} k={m.lerp([st, st + 24], [0, 1])} color="#fff6c8" width={6} />
          <Rings id="kg" pts={GILBERT} look={{ dots: 0, glow: m.pulse(ti, 14) + m.pulse(la, 16) }} />
          <MapRoute via={[[170, 0], [179, 0]]} k={m.lerp([mi, mi + 20], [0, 1])} color="#ffe08a" width={5} />
          <MapLabel at={[171.6, 0.35]} text="EQUATOR" size={44} k={m.pop(mi + 10, 12)} />
          <On at={TARAWA} draw={(x, y) => <g>
            <Pole x={x + 30} y={y + 10} flag="Kiribati" k={m.pop(ki, 12)} t={m.t} s={1.4} />
            <Atoll x={x + 170} y={y + 330} s={230} k={m.pop(co, 14)} t={m.t} />
            <Surf x={x + 170} y={y + 330} r={300} k={m.lerp([pa, pa + 8], [0, 1])} t={m.t} />
          </g>} />
          <MapLabel at={[176.2, 2.6]} text="KIRIBATI" size={70} k={m.pop(ki + 4, 12)} type={m.lerp([ki + 4, ki + 16], [0, 1])} />
        </Map>
      </View>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <Sign x={560} y={420} label="KM² OF LAND" value={m.t >= sq ? land : ""} k={m.pop(ju, 12)} pulse={m.pulse(sq, 10)} />
      </svg>
    </Stage>
  );
};
export default Tiny;
