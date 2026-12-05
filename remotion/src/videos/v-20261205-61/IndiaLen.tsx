// "और भारत, कश्मीर से कन्याकुमारी तक, {fact4} किलोमीटर।" The camera swings east onto India on "और", India traces and lifts on
// "भारत", a pin drops on Kashmir on "कश्मीर", the ruler draws south to a pin on Kanyakumari on "कन्याकुमारी", the camera
// eases back on "तक" and India's length board drops on "किलोमीटर".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, countText, motion } from "../../flat/kit";
import { StateUnion } from "../../flat/india";
import { Board, Chile, F, IndiaView, KANYA, KASHMIR, OnMap, Pin, Ruler, SAFFRON, STATES, Tag, lerpFrame } from "./props";

type Params = { fig?: { len?: string } };

const IndiaLen: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const len = (p.beat.params as Params).fig?.len ?? "";
  const au = m.at("aur", 2), bh = m.at("bharat", 8), ks = m.at("kashmir", 18), kk = m.at("kanya", 32), tk = m.at("tak", 44), km = m.at("km", 70);
  const frame = lerpFrame(lerpFrame(F.chile, F.india, m.lerp([au, au + 18], [0, 1])), F.tall, m.lerp([tk, tk + 20], [0, 0.6]));
  return (
    <Stage p={p} bg="#14324a" vignette={0.3}>
      <View zoom={1.02 + m.wave(70, 0.012) + 0.1 * m.lerp([ks, ks + 12], [0, 1]) - 0.1 * m.lerp([tk, tk + 16], [0, 1])} cy={m.lerp([ks, ks + 12], [960, 820]) + m.lerp([tk, tk + 16], [0, 140])}>
        <IndiaView frame={frame} dim={0.5} t={m.t}>
          <StateUnion names={STATES} fill={SAFFRON} lift={0.2 + 0.4 * m.lerp([bh, bh + 10], [0, 1])} trace={m.lerp([bh, bh + 24], [0, 1])} />
          <Chile k={0} flagK={0.6} />
          <Ruler a={KASHMIR} b={KANYA} k={m.lerp([ks + 4, kk + 6], [0, 1])} glow={m.pulse(km + 4, 12)} />
          <OnMap at={KASHMIR}>{(x, y) => <><Pin x={x} y={y} k={m.pop(ks, 10)} hit={m.pulse(ks + 8, 8)} /><Tag x={x + 210} y={y - 40} k={m.pop(ks + 2, 10)} text="कश्मीर" /></>}</OnMap>
          <OnMap at={KANYA}>{(x, y) => <><Pin x={x} y={y} k={m.pop(kk, 10)} hit={m.pulse(kk + 8, 8)} /><Tag x={x + 260} y={y - 30} k={m.pop(kk + 2, 10)} text="कन्याकुमारी" /></>}</OnMap>
        </IndiaView>
      </View>
      <Board x={560} y={330} w={600} k={m.pop(km, 12)} label="भारत · किमी" value={m.t >= km + 36 ? len : countText(len, m.lerp([km + 4, km + 36], [0, 1]))} bg="#b5651d" pulse={m.pulse(km + 40, 10)} />
    </Stage>
  );
};

export default IndiaLen;
