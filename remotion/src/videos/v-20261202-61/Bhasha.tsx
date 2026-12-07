// "पर ऊपर लोग गुजराती बोलते थे, और नीचे मराठी। तो एक स्टेट कैसे चलता?" The camera tilts up to the north on "ऊपर"; a crowd
// and a ગુજરાતી bubble pop there on "गुजराती"; the camera tilts down on "नीचे"; a crowd and a मराठी bubble pop on "मराठी";
// a crack runs across the middle of the state on "चलता".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { Bombay, Bubble, Crack, Crowd, F, GJ_C, MH_C, MapView, OnMap, lerpFrame } from "./props";

const Bhasha: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const up = m.at("upar", 4), gu = m.at("gujarati", 10), nc = m.at("neeche", 30), ma = m.at("marathi", 38), ch = m.at("chalta", 60);
  const toN = m.lerp([up, up + 14], [0, 1]), toS = m.lerp([nc, nc + 16], [0, 1]), toM = m.lerp([ch - 6, ch + 12], [0, 1]);
  const frame = lerpFrame(lerpFrame(lerpFrame(F.both, F.north, toN), F.south, toS), F.mid, toM);
  return (
    <Stage p={p} bg="#16354d" vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01) + 0.04 * m.pulse(ch + 2, 7)}>
        <MapView frame={frame} dim={0.5}>
          <Bombay lift={0.3} />
          <OnMap at={[71.9, 22.6]}>{(x, y) => (
            <g>
              <Crowd x={x} y={y + 90} k={m.pop(gu, 12)} t={m.t} top={GJ_C} />
              <Bubble x={x + 60} y={y - 240} w={340} h={130} k={m.pop(gu + 4, 10)} text="ગુજરાતી" size={62} />
            </g>
          )}</OnMap>
          <OnMap at={[75.9, 19.3]}>{(x, y) => (
            <g>
              <Crowd x={x} y={y + 90} k={m.pop(ma, 12)} t={m.t} top={MH_C} />
              <Bubble x={x - 40} y={y - 240} w={320} h={130} k={m.pop(ma + 4, 10)} text="मराठी" size={62} flip />
            </g>
          )}</OnMap>
          <OnMap at={[72.6, 21.3]}>{(x1, y1) => <OnMap at={[78.0, 21.4]}>{(x2, y2) => (
            <Crack d={`M ${x1} ${y1} L ${x1 + (x2 - x1) * 0.25} ${y1 + 30} L ${x1 + (x2 - x1) * 0.5} ${y1 - 20} L ${x1 + (x2 - x1) * 0.75} ${y2 + 25} L ${x2} ${y2}`} k={m.lerp([ch, ch + 18], [0, 1])} />
          )}</OnMap>}</OnMap>
        </MapView>
      </View>
    </Stage>
  );
};

export default Bhasha;
