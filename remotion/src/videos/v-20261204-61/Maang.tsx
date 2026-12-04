// "पर ऊपर का इलाका, तेलंगाना, बरसों से अपना अलग स्टेट माँग रहा था। तो हैदराबाद किसका?" The camera tilts up to the
// plateau on "ऊपर"; the region glows on "इलाका"; its tag pops on "तेलंगाना"; a crowd rises with a तेलंगाना placard on
// "अलग"; it waves and a crack starts on "माँग"; a question mark pops over the capital star on "किसका".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { StateTag } from "../../flat/india";
import { AT, CutHint, Crowd, F, MapView, OnMap, Question, Star, TG, TG_C, United, lerpFrame } from "./props";

const Maang: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const up = m.at("upar", 4), il = m.at("ilaka", 16), tg = m.at("telangana", 26), al = m.at("alag", 50), mg = m.at("maang", 60), ks = m.at("kiska", 80);
  const frame = lerpFrame(lerpFrame(F.wide, F.north, m.lerp([up, up + 24], [0, 1])), F.hyd, m.lerp([mg, mg + 26], [0, 0.55]));
  const glow = m.lerp([il, il + 14], [0, 1]);
  return (
    <Stage p={p} bg="#18304a" vignette={0.32}>
      <View zoom={1.03 + m.wave(90, 0.01)}>
        <MapView frame={frame} states={{ [TG]: { fill: TG_C, k: 0.55 * glow, lift: 0.3 * glow } }} dim={0.5}>
          <United k={1} lift={0.3} fill="#e0803a" />
          <CutHint k={m.lerp([mg, mg + 30], [0, 0.45])} />
          <OnMap at={AT.hyd!}>{(x, y) => <Star x={x} y={y} r={44 + 3 * m.wave(40, 1)} k={1} />}</OnMap>
          <StateTag state={TG} at={[79.2, 18.6]} k={m.pop(tg, 10)} size={56} dy={-40} bg={TG_C} fg="#ffffff" />
          <OnMap at={[79.6, 18.0]}>{(x, y) => <Crowd x={x} y={y + 60} k={m.pop(al - 4, 14)} t={m.t} top={TG_C} sign="तेलंगाना" signK={m.pop(al + 4, 12)} wave={m.lerp([mg, mg + 8], [0, 1])} s={1} />}</OnMap>
          <OnMap at={AT.hyd!}>{(x, y) => <Question x={x - 10} y={y - 130} k={m.pop(ks, 10)} r={56} />}</OnMap>
        </MapView>
      </View>
    </Stage>
  );
};

export default Maang;
