// "फिर झारखंड और पश्चिम बंगाल। और फिर?" Jharkhand paints on its name; West Bengal paints on "पश्चिम" as the camera pushes in
// on the delta; the line's head blinks at the border on "और"; a question mark pops beyond it on "फिर?".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { CG, F, GJ, JH, LAT, MP, MapView, OnMap, Question, RJ, Tags, TropicLine, WB, lerpFrame, paint } from "./props";

const East: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const jh = m.at("jh", 2), wb = m.at("wb", 14), au = m.at("aur", 30), ph = m.at("phir2", 38);
  const head = 83.6 + 3 * m.lerp([0, jh + 12], [0, 1]) + 2.1 * m.lerp([wb, wb + 16], [0, 1]);
  const frame = lerpFrame(lerpFrame(F.mid, F.east, m.lerp([0, 20], [0, 1])), F.border, m.lerp([wb, wb + 24], [0, 0.7]));
  const on = [GJ, RJ, MP, CG, ...(m.t >= jh ? [JH] : []), ...(m.t >= wb ? [WB] : [])];
  const st = paint(on, { [JH]: { paint: m.lerp([jh, jh + 14], [0, 1]), from: [84.0, LAT] }, [WB]: { paint: m.lerp([wb, wb + 14], [0, 1]), from: [86.2, LAT] } });
  const blink = m.t >= au ? 0.5 + 0.5 * Math.sin((m.t - au) / 2) : 1;
  return (
    <Stage p={p} bg="#16354d" vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01) + 0.03 * m.pulse(wb + 2, 7)}>
        <MapView frame={frame} states={st}>
          <TropicLine head={head} t={m.t} o={0.7 + 0.3 * blink} />
          <Tags ks={{ [CG]: 1, [JH]: m.pop(jh + 2, 12), [WB]: m.pop(wb + 4, 12) }} size={50} />
          <OnMap at={[90.0, 23.9]}>{(x, y) => <Question x={Math.min(x, 860)} y={y - 120} k={m.pop(ph, 10)} r={80} />}</OnMap>
        </MapView>
      </View>
    </Stage>
  );
};

export default East;
