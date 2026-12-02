// "दोनों भाषाओं के लोग अपना अलग स्टेट माँगने लगे। और मुंबई किसकी?" Close on the middle of the state: a crowd rises in the
// north and one in the south on "दोनों"; the crowds bob on "भाषाओं"; placards go up on "अलग" and wave on "माँगने" as
// the crack widens; on "मुंबई" the camera pushes to the Mumbai star, and on "किसकी" two arrows swing toward it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { AT, Arrow, Bombay, Crack, Crowd, F, GJ_C, MH_C, MapView, OnMap, PlacePin, Star, lerpFrame } from "./props";

const Andolan: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const dn = m.at("donon", 2), bh = m.at("bhashaon", 10), al = m.at("alag", 22), mg = m.at("maangne", 30), mu = m.at("mumbai", 46), ks = m.at("kiski", 54);
  const frame = lerpFrame(lerpFrame(F.mid, F.both, m.lerp([mg, mg + 14], [0, 0.6])), F.mumbai, m.lerp([mu - 4, mu + 16], [0, 1]));
  const wave = m.lerp([mg, mg + 6], [0, 1]);
  return (
    <Stage p={p} bg="#16354d" vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01) + 0.03 * m.pulse(ks + 2, 7)}>
        <MapView frame={frame} dim={0.5}>
          <Bombay lift={0.3} />
          <OnMap at={[72.6, 21.3]}>{(x1, y1) => <OnMap at={[78.0, 21.4]}>{(x2, y2) => (
            <Crack d={`M ${x1} ${y1} L ${x1 + (x2 - x1) * 0.25} ${y1 + 30} L ${x1 + (x2 - x1) * 0.5} ${y1 - 20} L ${x1 + (x2 - x1) * 0.75} ${y2 + 25} L ${x2} ${y2}`} k={1} w={10 + 6 * m.lerp([mg, mg + 20], [0, 1])} />
          )}</OnMap>}</OnMap>
          <OnMap at={[71.0, 22.4]}>{(x, y) => (
            <g>
              <Crowd x={x} y={y + 60} k={m.pop(dn, 12)} t={m.t} top={GJ_C} sign="ગુજરાત" signK={m.pop(al, 10)} wave={wave} s={0.75 + 0.05 * m.pulse(bh + 2, 10)} />
            </g>
          )}</OnMap>
          <OnMap at={[77.9, 20.4]}>{(x, y) => (
            <g>
              <Crowd x={x} y={y + 60} k={m.pop(dn + 4, 12)} t={m.t} top={MH_C} sign="महाराष्ट्र" signK={m.pop(al + 4, 10)} wave={wave} s={0.75 + 0.05 * m.pulse(bh + 2, 10)} />
            </g>
          )}</OnMap>
          <OnMap at={AT.mumbai!}>{(cx, cy) => (
            <g>
              <Star x={cx} y={cy - 10} r={50 + 8 * m.pulse(mu + 4, 10)} k={1} />
              <OnMap at={[72.0, 21.6]}>{(x1, y1) => <Arrow x1={x1} y1={y1} x2={cx - 30} y2={cy - 60} k={0.8 * m.lerp([ks, ks + 12], [0, 1])} color={GJ_C} />}</OnMap>
              <OnMap at={[76.4, 19.0]}>{(x1, y1) => <Arrow x1={x1} y1={y1} x2={cx + 40} y2={cy + 10} k={0.8 * m.lerp([ks + 3, ks + 15], [0, 1])} color={MH_C} />}</OnMap>
            </g>
          )}</OnMap>
          <PlacePin at={AT.mumbai!} k={1} name="मुंबई" t={m.t} side={1} />
        </MapView>
      </View>
    </Stage>
  );
};

export default Andolan;
