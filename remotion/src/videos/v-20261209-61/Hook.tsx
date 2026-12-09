// Hook: "चिकन्स नेक: भारत का सबसे पतला गला कितना चौड़ा है?" Frame 0: eastern India with the corridor glowing between
// Nepal and Bangladesh and the northeast hanging off it. The strip traces on "नेक", the mainland brushes in on
// "भारत", the strip lifts on "पतला", the camera pushes in on "गला", pinch arrows close on "चौड़ा".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { Neighbour, StateTag } from "../../flat/india";
import { AT, F, MapView, NARROW, NE, OnMap, Pinch, Strip, lerpFrame, mainland, northeast } from "./props";

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const nk = m.at("neck", 2), bh = m.at("bharat", 10), pt = m.at("patla", 18), gl = m.at("gala", 24), ch = m.at("chauda", 32);
  const frame = lerpFrame(F.east, F.neighbours, m.lerp([gl - 2, gl + 18], [0, 1]));
  const states = { ...mainland(m.lerp([bh, bh + 22], [0, 1])), ...northeast(Object.fromEntries(NE.map((n) => [n, 1]))) };
  return (
    <Stage p={p} bg="#14324a" vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01) + 0.03 * m.pulse(pt + 2, 6)}>
        <MapView frame={frame} states={states} dim={0.5}>
          <Neighbour name="Nepal" fill="#cdbb9e" />
          <Neighbour name="Bangladesh" fill="#cdbb9e" />
          <Strip k={m.lerp([0, nk + 14], [0.75, 1])} glow={m.pulse(pt + 4, 12)} t={m.t} pinch={m.lerp([ch, ch + 10], [0, 1])} />
          <StateTag state="West Bengal" at={NARROW.mid} text="चिकन्स नेक" k={1 + 0.15 * m.pulse(nk + 2, 10)} size={58} dy={-90} bg="#e8453c" fg="#ffffff" />
          <StateTag state="Assam" at={AT.ne} text="नॉर्थ-ईस्ट" k={m.pop(bh, 10)} size={50} dy={-40} />
          <OnMap at={NARROW.mid}>{(x, y) => (
            <Alive x={x} y={y} hit={ch}><Pinch x={x} y={y} k={m.lerp([ch - 4, ch + 10], [0, 1])} rot={-30} /></Alive>
          )}</OnMap>
        </MapView>
      </View>
    </Stage>
  );
};

export default Hook;
