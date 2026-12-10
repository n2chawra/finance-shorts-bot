// Promise: "It follows no river and no mountain. It's one line of latitude, the forty-ninth parallel." Closer on the
// prairie: a river winds across the border and gets a NO stamp, a peak rises beside it and gets one too; the map's
// parallels draw across, the camera pushes in and the one under the border glows gold; a PARALLEL sign drops on it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { Sign, Stamp } from "../../flat/life";
import { MapLabel } from "../../flat/map";
import { CONT, GOLD, LINE_49, Line, Map, On, PRAIRIE, PRAIRIE_CLOSE, Peak, River, SEA, along, mix, pair } from "./props";

const LATS = [45, 46, 47, 48, 50, 51, 52, 53];

const Parallel: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ri = m.at("river", 6), mo = m.at("mountain", 26), li = m.at("line", 44), la = m.at("latitude", 54), pa = m.at("parallel", 72);
  const f0 = mix(CONT, PRAIRIE, m.lerp([0, ri + 20], [0, 1]));
  const f = mix(f0, PRAIRIE_CLOSE, m.lerp([la - 2, la + 24], [0, 1]));
  const grid = m.lerp([li, li + 18], [0, 1]);
  return (
    <Stage p={p} bg={SEA} vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01)}>
        <Map f={f} colors={pair()}>
          <MapLabel at={[-110, 51.6]} text="CANADA" size={58} />
          <MapLabel at={[-110, 46.6]} text="USA" size={58} />
          {LATS.map((lat, i) => <Line key={lat} via={along(lat, -125, -80)} k={m.lerp([li + i * 1.5, li + i * 1.5 + 16], [0, 1])} color="#ffffff" width={4} o={0.75 * (1 - 0.5 * m.lerp([pa, pa + 10], [0, 1]))} />)}
          <Line via={LINE_49} k={1} width={12} glow={0.4 + grid * 0.6 + m.pulse(la + 6, 14)} color={grid > 0 ? GOLD : "#f7e6a8"} />
          <On at={[-97.6, 45.6]} draw={(x0, y0) => <On at={[-96.8, 52.4]} draw={(x1, y1) => (
            <g>
              <River x0={x0} y0={y0} x1={x1} y1={y1} k={m.lerp([0, ri + 8], [0.3, 1])} w={24} />
              <Stamp x={(x0 + x1) / 2 + 40} y={(y0 + y1) / 2 - 150} text="NO RIVER" size={58} k={m.pop(ri)} hit={li} out={la} />
            </g>
          )} />} />
          <On at={[-104.5, 49]} draw={(x, y) => (
            <g opacity={1 - m.lerp([la, la + 10], [0, 1])}>
              <Peak x={x} y={y - 20} s={150} k={m.lerp([0, mo + 6], [0.3, 1])} />
              <Stamp x={x} y={y - 260} text="NO MOUNTAIN" size={58} k={m.pop(mo)} />
            </g>
          )} />
          <On at={[-100, 49]} draw={(x, y) => <Sign x={x} y={y - 10} text="PARALLEL" size={62} h={120} pole={200} k={m.pop(pa - 2)} hit={pa + 10} />} />
        </Map>
      </View>
    </Stage>
  );
};
export default Parallel;
