// "और पुर्तगाल ने हथियार डाल दिए।" Close on Goa's pole: the Portuguese flag sags on "पुर्तगाल", a white flag runs up
// on "हथियार", the Portuguese flag falls away and Goa paints saffron on "डाल".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { type StateFx } from "../../flat/india";
import { AT, F, GOA, MapView, OnMap, Pole, SAFF, TEAL, freeStates, lerpFrame } from "./props";

const Hathiyar: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const pt = m.at("purtgal", 2), ht = m.at("hathiyar", 10), dl = m.at("daal", 22);
  const frame = lerpFrame(F.close, F.coast, m.lerp([dl, dl + 18], [0, 1]));
  const paint = m.lerp([dl, dl + 16], [0, 1]);
  const states: Record<string, StateFx> = { ...freeStates(1), [GOA]: paint > 0 ? { fill: SAFF, paint, lift: 0.8 } : { fill: TEAL, lift: 0.6 } };
  return (
    <Stage p={p} bg="#1a2a40" vignette={0.34}>
      <View zoom={1.02 + m.wave(70, 0.012) + 0.03 * m.pulse(dl + 2, 7)}>
        <MapView frame={frame} states={states} dim={0.55}>
          <OnMap at={AT.pole}>{(x, y) => (
            <Alive x={x} y={y} hit={pt}>
              <Pole x={x} y={y} t={m.t} s={1.1} wave={1 - 0.6 * m.lerp([pt, pt + 10], [0, 1]) + 1.5 * m.lerp([ht, ht + 10], [0, 1])}
                flags={[
                  { name: "Portugal", h: 0.85 - 0.25 * m.lerp([pt, pt + 10], [0, 1]) - 0.6 * m.lerp([dl, dl + 14], [0, 1]), o: 1 - m.lerp([dl + 8, dl + 18], [0, 1]) },
                  { name: "white", white: true, h: m.lerp([ht, ht + 18], [0, 1]), o: m.lerp([ht, ht + 3], [0, 1]) },
                ]} />
            </Alive>
          )}</OnMap>
        </MapView>
      </View>
    </Stage>
  );
};

export default Hathiyar;
